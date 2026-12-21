"use client";
import { useState, type FormEvent } from "react";
import { Receipt, date } from "./Receipt";
export { Receipt } from "./Receipt";
import {
  ArrowRight,
  ArrowDown,
  Scale,
  Check,
  ShoppingBag,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Trash2,
  Plus,
  Printer,
  Download,
} from "lucide-react";
import {
  type Lead,
  type Item,
  type Contact,
  detail,
  pick,
  photo,
  path,
  groupIds,
  valid,
  price,
  totals,
  contactOK,
  combine,
} from "../lib/trade";
import { Controls, tabs } from "./Calculator";
import { Page, useStore } from "./Store";
import company from "../lib/company.json";
import hints from "../lib/hints.json";

import { ContactFields } from "./ContactFields";
const regions = [
  "North America",
  "Europe",
  "Middle East",
  "Southeast Asia",
  "Australia & Oceania",
];
export function PrintActions({ lead }: { lead: Lead }) {
  function download() {
    const text = [
      "Videha Overseas",
      lead.ref + " · " + date(lead.date),
      ...Object.values(lead.data).filter(Boolean),
      "",
      ...lead.lines.map((l) =>
        [l.name, l.spec, l.quantity, l.packing, l.rate, l.amount].join(" · "),
      ),
      totals(lead.lines).label + " — " + totals(lead.lines).amount,
      "Freight and taxes excluded. Pending rates are quoted separately.",
    ].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    link.download = lead.ref + ".txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return (
    <div className="actions">
      <button className="btn" onClick={() => window.print()}>
        <Printer /> Print enquiry
      </button>
      <button className="under" onClick={download}>
        <Download /> Download enquiry
      </button>
    </div>
  );
}
function Picker({
  edit,
  collapsed,
}: {
  edit: (i: number) => void;
  collapsed: boolean;
}) {
  const { products, cart, add } = useStore(),
    [group, setGroup] = useState(0),
    [query, search] = useState(""),
    [page, move] = useState(0);
  const ids = (
    query.trim() || group === tabs.length
      ? products.map((_, j) => j)
      : groupIds(products, group)
  ).filter((i) =>
    [
      products[i].name,
      products[i].category,
      products[i].family,
      ...products[i].grades,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <details className="pickarea" id="moreItems" open={!collapsed}>
      <summary>
        <span>
          <Plus /> Add more products
        </span>
        <ChevronDown />
      </summary>
      <div className="pickbody">
        <label className="findlead">
          <Search />
          <input
            type="search"
            aria-label="Find another product"
            placeholder="Search by product, flavour or grade"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              move(0);
            }}
          />
        </label>
        <div className="picktabs">
          {[...tabs, "All"].map((name, j) => (
            <button
              key={name}
              aria-pressed={group === j && !query}
              onClick={() => {
                setGroup(j);
                search("");
                move(0);
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="addlist">
          {ids.slice(page * 6, page * 6 + 6).map((i) => {
            const p = products[i],
              j = cart.findIndex((x) => x.id === i && !x.mix),
              x = pick(products, i);
            return (
              <article key={i} className="pickMini">
                <a href={path(p)}>
                  <img loading="lazy" src={photo(p, i)} alt={p.name} />
                </a>
                <div>
                  <h3>
                    <a href={path(p)}>{p.name}</a>
                  </h3>
                  <small>
                    {i === 19
                      ? hints[i]
                      : p.packs[0] + " · From " + x.qty + " kg"}
                  </small>
                </div>
                {j < 0 ? (
                  <button
                    className="smallAdd"
                    aria-label={"Add " + p.name}
                    onClick={() => add(x)}
                  >
                    <Plus /> Add
                  </button>
                ) : (
                  <button
                    className="smallAdd inBag"
                    aria-label={"Edit " + p.name}
                    onClick={() => edit(j)}
                  >
                    <Check /> Edit
                  </button>
                )}
              </article>
            );
          })}
          {!ids.length && <p>No matches. Try another product or grade.</p>}
        </div>
        {ids.length > 6 && (
          <div className="morepages">
            <button
              className="icon"
              disabled={!page}
              aria-label="Previous products"
              onClick={() => move(page - 1)}
            >
              <ChevronLeft />
            </button>
            <span>
              {page * 6 + 1}–{Math.min(page * 6 + 6, ids.length)} of{" "}
              {ids.length}
            </span>
            <button
              className="icon"
              disabled={(page + 1) * 6 >= ids.length}
              aria-label="Next products"
              onClick={() => move(page + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
    </details>
  );
}
export function Cart({
  quote = false,
  contact,
  adminKey,
  onSaved,
}: {
  quote?: boolean;
  contact?: string;
  adminKey?: string;
  onSaved?: () => void;
}) {
  const { products, cart, save, profile, draft, history, ready } = useStore();
  const direct = contact !== undefined,
    admin = !!adminKey;
  const init: Contact = {
    ...profile,
    ...(direct || admin ? {} : draft),
    intent:
      contact === "sample"
        ? "Sample request"
        : contact === "gifting"
          ? "Gifting"
          : direct
            ? "Product quotation"
            : draft?.intent || "Bulk supply",
  };
  if (contact?.startsWith("market-"))
    init.destination = regions[Number(contact.slice(7))];
  const [data, change] = useState<Contact>(
      admin ? { name: "", contact: "" } : init,
    ),
    [edit, open] = useState(-1),
    [pending, set] = useState<Item | null>(null),
    [review, confirm] = useState(false),
    [error, warn] = useState(""),
    [busy, wait] = useState(false),
    [include, toggle] = useState(false);
  const items = (direct && !include ? [] : cart).map((x, i) =>
    i === edit && pending ? pending : x,
  );
  const ok = items.every((x) => valid(products, x)),
    lines = ok ? items.map((x) => detail(products, x)) : [],
    sum = totals(lines);
  function editLine(i: number, scroll = false) {
    if (!ok) return;
    open(i);
    set(null);
    if (scroll)
      requestAnimationFrame(() =>
        document
          .getElementById("selection" + i)
          ?.scrollIntoView({ block: "center", behavior: "smooth" }),
      );
  }
  function update(x: Item) {
    set(x);
    if (valid(products, x))
      save({ cart: cart.map((y, k) => (k === edit ? x : y)) });
  }
  function setData(d: Contact) {
    change(d);
    if (!direct && !admin) save({ draft: d });
  }
  function start(e: FormEvent) {
    e.preventDefault();
    if (!data.name.trim() || !contactOK(data.contact)) {
      warn("Enter a name and a valid email or phone number with 7–15 digits.");
      return;
    }
    if (!ok || (!items.length && !data.notes?.trim())) {
      warn("Check your selection or enter a message.");
      return;
    }
    warn("");
    confirm(true);
    window.scrollTo(0, 0);
  }
  async function submit() {
    if (busy) return;
    wait(true);
    warn("");
    try {
      const r = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data,
          items,
          scope: direct ? "contact" : "cart",
          amounts: lines.map((l) => l.amount),
        }),
      });
      const body = await r.json();
      if (!r.ok) throw Error(body.error || "Could not save the enquiry.");
      if (admin) {
        onSaved?.();
        return;
      }
      save({
        history: [body, ...history].slice(0, 100),
        ...(!direct || include ? { cart: [], draft: undefined } : {}),
      });
      location.assign("/confirmation/" + body.ref);
    } catch (e) {
      warn(e instanceof Error ? e.message : "Could not save. Try again.");
      wait(false);
    }
  }
  if (!ready)
    return (
      <Page title="Your enquiry">
        <p>Loading selections…</p>
      </Page>
    );
  const bill = <Receipt data={data} lines={lines} show={review} />;
  if (review)
    return (
      <Page title="Review your enquiry">
        {bill}
        <div className="actions">
          <button className="btn" disabled={busy} onClick={submit}>
            {busy ? "Saving…" : "Send enquiry"} <ArrowRight />
          </button>
          <button
            className="under"
            disabled={busy}
            onClick={() => confirm(false)}
          >
            Edit details
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </Page>
    );
  const form = (
    <section id="buyerForm">
      <h2>Contact details</h2>
      <form id="checkout" onSubmit={start}>
        <ContactFields
          data={data}
          set={setData}
          extra={direct && !include}
          expanded={direct}
        />
        {direct && (
          <p>
            <a className="under" href="/cart">
              Choose one or more products <ArrowRight />
            </a>
          </p>
        )}
        {direct && cart.length > 0 && (
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              style={{ width: 18 }}
              checked={include}
              onChange={(e) => toggle(e.target.checked)}
            />{" "}
            Include {cart.length} cart items
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="btn" disabled={!ok || busy}>
          Review enquiry <ArrowRight />
        </button>
      </form>
    </section>
  );
  if (direct)
    return (
      <Page title="Contact us">
        <div className="cols">
          {form}
          <aside className="paper">
            <h2>Videha Overseas</h2>
            <p>{company.address}</p>
            <p>
              <a className="under" href={"mailto:" + company.mail}>
                {company.mail}
              </a>
            </p>
            <p>
              <a href={"tel:" + company.phone.replaceAll(" ", "")}>
                {company.phone}
              </a>
            </p>
            <a className="under" href={company.whatsapp}>
              WhatsApp <ArrowRight />
            </a>
          </aside>
        </div>
        {bill}
      </Page>
    );
  return (
    <div className={"wrap cartwrap " + (quote ? "quotemode" : "")}>
      <div className="carttitle">
        <h1>
          {admin ? "New enquiry" : quote ? "Request a quote" : "Your cart"}
        </h1>
        <a className="under" href="/calculator">
          <Scale /> Calculator
        </a>
      </div>
      <div className="cartlayout">
        <div className="cartmain">
          <section id="yourItems">
            {!cart.length && (
              <div className="bagEmpty">
                <ShoppingBag />
                <div>
                  Your cart is empty.
                  <br />
                  <small>Choose a product below to start your quote.</small>
                </div>
              </div>
            )}
            {items.map((x, j) => {
              const p = products[x.id],
                l = detail(products, x),
                to = x.mix ? "/build-a-box/edit-" + j : path(p);
              return (
                <section
                  key={j}
                  className="chosenLine compactLine"
                  id={"selection" + j}
                >
                  <div className="chosenHead">
                    <a href={to}>
                      <img src={photo(p, x.id)} alt={l.name} />
                    </a>
                    <div>
                      <h3>
                        <a href={to}>{l.name}</a>
                      </h3>
                      <div data-rate="">
                        {l.rate} · {l.spec}
                      </div>
                      <div className="shortpack">{l.packing}</div>
                      {x.mix && (
                        <a href={to} className="textlink">
                          Edit box
                        </a>
                      )}
                    </div>
                    <button
                      className="changeLine"
                      disabled={!ok}
                      aria-expanded={edit === j}
                      onClick={() => editLine(edit === j ? -1 : j)}
                    >
                      {edit === j ? "Done" : "Edit"}
                    </button>
                    <button
                      className="icon"
                      disabled={!ok && edit !== j}
                      aria-label={"Remove " + l.name}
                      onClick={() => {
                        open(-1);
                        set(null);
                        save({ cart: cart.filter((_, i) => i !== j) });
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                  {edit === j && (
                    <div className="priceControl">
                      <Controls item={x} onChange={update} />
                      {ok && (
                        <div className="est">
                          <span>Estimated amount</span>
                          <span>{l.amount}</span>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </section>
          <Picker
            edit={(i) => editLine(i, true)}
            collapsed={quote && cart.length > 0}
          />
        </div>
        <aside className="paper qbill" id="quoteTotals" aria-live="polite">
          <h2>Quote summary</h2>
          {!ok ? (
            <p>Check the quantity or pack size.</p>
          ) : !cart.length ? (
            <p>Select products to see weight and cost.</p>
          ) : (
            <>
              <div className="miniList">
                {lines.map((l, i) => (
                  <div key={i}>
                    <span>
                      {l.name}
                      <small>
                        {l.quantity} ·{" "}
                        <button
                          className="textlink"
                          onClick={() => editLine(i, true)}
                        >
                          Edit
                        </button>
                      </small>
                    </span>
                    <span>{l.amount}</span>
                  </div>
                ))}
              </div>
              <div className="totWeight">
                Total weight <span>{sum.weight}</span>
              </div>
              <div className="miniTotal">
                <span>{sum.label}</span>
                <strong>{sum.amount}</strong>
              </div>
              <p>
                {sum.pending ? sum.pending + " awaiting pricing. " : ""}Freight
                and taxes are separate.
              </p>
              <a className="btn wide" href="#buyerForm">
                Contact details <ArrowDown />
              </a>
            </>
          )}
          <small>
            <Check /> No payment required
          </small>
        </aside>
        {!!cart.length && form}
      </div>
      {ok ? (
        bill
      ) : (
        <Receipt
          lines={[]}
          data={{ name: "Check the quantity before printing.", contact: "" }}
        />
      )}
    </div>
  );
}
export function Account({ route, refId }: { route: string; refId?: string }) {
  const { history, profile, cart, save, flash, products } = useStore(),
    [editedProfile, setEditedProfile] = useState(profile),
    [text, find] = useState(""),
    [error, warn] = useState("");
  if (route === "confirmation") {
    const lead = history.find((x) => x.ref === refId);
    if (!lead)
      return (
        <Page title="Enquiry unavailable">
          <a className="under" href="/quotes">
            View saved enquiries
          </a>
        </Page>
      );
    return (
      <Page
        title="Enquiry received"
        intro="Keep your reference to follow up with Videha."
      >
        <Receipt lines={lead.lines} lead={lead} data={lead.data} show />
        <PrintActions lead={lead} />
        <div className="actions">
          <a href="/quotes" className="under">
            Saved enquiries <ArrowRight />
          </a>
          {lead.items.length > 0 && (
            <button
              className="under"
              onClick={() => {
                const next = lead.items.reduce(
                  (arr, x) =>
                    combine(arr, {
                      ...x,
                      qty: Math.max(x.qty, price(products, x).minimum),
                    }),
                  cart,
                );
                if (next.length > 120 || !next.every((x) => valid(products, x)))
                  return flash(
                    "Review current rates and quantities in your cart.",
                  );
                save({ cart: next });
                location.assign("/cart");
              }}
            >
              Add items again
            </button>
          )}
        </div>
      </Page>
    );
  }
  if (route === "quotes")
    return (
      <Page
        title="Saved enquiries"
        intro="Enquiries submitted from this browser."
      >
        {history.length ? (
          history.map((l) => (
            <a key={l.ref} href={"/confirmation/" + l.ref} className="record">
              <span>
                {l.ref} · {date(l.date)}
              </span>
              <ArrowRight />
            </a>
          ))
        ) : (
          <a href="/shop" className="under">
            Browse products <ArrowRight />
          </a>
        )}
      </Page>
    );
  if (route === "track")
    return (
      <Page
        title="Find a quote"
        intro="Look up an enquiry saved in this browser."
      >
        <form
          className="narrow"
          onSubmit={(e) => {
            e.preventDefault();
            if (history.some((l) => l.ref === text.trim().toUpperCase()))
              location.assign("/confirmation/" + text.trim().toUpperCase());
            else warn("No match on this device.");
          }}
        >
          <label>
            Enquiry reference
            <input
              required
              value={text}
              onChange={(e) => find(e.target.value)}
            />
          </label>
          <button className="btn">Find quote</button>
          <p role="status">{error}</p>
        </form>
      </Page>
    );
  return (
    <Page
      title="My account"
      intro="Save your details on this device for future enquiries."
    >
      <div className="cols">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (
              !editedProfile.name.trim() ||
              !contactOK(editedProfile.contact)
            ) {
              flash("Enter a valid name and email or phone.");
              return;
            }
            save({ profile: editedProfile, draft: undefined });
            flash("Profile saved");
          }}
        >
          <ContactFields data={editedProfile} set={setEditedProfile} />
          <div className="actions">
            <button className="btn">Save profile</button>
            <button
              type="button"
              className="under"
              onClick={() => {
                if (
                  window.confirm(
                    "Clear this browser’s cart, wishlist, profile and history?",
                  )
                ) {
                  save({
                    profile: { name: "", contact: "" },
                    cart: [],
                    draft: undefined,
                    saved: [],
                    history: [],
                  });
                  location.reload();
                }
              }}
            >
              Clear local data
            </button>
          </div>
        </form>
        <aside className="paper">
          <h2>My store</h2>
          {[
            ["wishlist", "Wishlist"],
            ["cart", "Cart"],
            ["quotes", "Saved enquiries"],
            ["track", "Find a quote"],
          ].map(([r, t]) => (
            <a className="record" key={r} href={"/" + r}>
              {t}
              <ArrowRight />
            </a>
          ))}
        </aside>
      </div>
    </Page>
  );
}
