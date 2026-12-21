"use client";
import { useState, type FormEvent } from "react";
import { Page, useStore } from "./Store";
import { Cart, Receipt, PrintActions } from "./Enquiry";
import {
  type Settings,
  type Lead,
  type Product,
  type Team,
  totals,
} from "../lib/trade";
import { products as catalogue } from "../data/product";
type Board = { leads: Lead[]; settings: Settings };
type Send = (action?: unknown) => Promise<void>;
function Rates({ settings, send }: { settings: Settings; send: Send }) {
  const [id, choose] = useState(11);
  const p: Product = {
    ...catalogue[id],
    ...settings.changes[catalogue[id].id],
  };
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const details = p.details
      ? Object.fromEntries(
          Object.keys(p.details).map((k, i) => [k, f.get("spec" + i)]),
        )
      : undefined;
    send({
      type: "product",
      id: p.id,
      min: Number(f.get("min")),
      max: Number(f.get("max")) || Number(f.get("min")),
      moq: Number(f.get("moq")),
      summary: f.get("summary"),
      description: f.get("description"),
      details,
    });
  }
  return (
    <section className="max-w-4xl mx-auto">
      <label>
        Product
        <select value={id} onChange={(e) => choose(+e.target.value)}>
          {catalogue.map((p, i) => (
            <option key={p.id} value={i}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <form className="adminForm mt-6" key={JSON.stringify(p)} onSubmit={save}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label>
            Starting ₹ per {p.unit || "kg"}
            <input
              name="min"
              type="number"
              min="0"
              step=".01"
              defaultValue={p.min ?? 0}
            />
          </label>
          <label>
            Upper ₹ per {p.unit || "kg"}
            <input
              name="max"
              type="number"
              min="0"
              step=".01"
              defaultValue={p.max ?? 0}
            />
          </label>
          <label>
            Minimum {p.unit === "block" ? "blocks" : "kg"}
            <input
              name="moq"
              type="number"
              required
              min={1}
              max={99999}
              defaultValue={p.moq || 1}
            />
          </label>
        </div>
        <small>
          Set both rates to zero for price on request.{" "}
          {id < 3 &&
            "The default rates come from the equivalent bulk grades. A manual rate applies to all grades of this product."}
        </small>
        <label>
          Summary
          <input name="summary" maxLength={600} defaultValue={p.summary} />
        </label>
        <label>
          Description
          <textarea
            name="description"
            maxLength={2000}
            defaultValue={p.description}
          />
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Object.entries(p.details || {}).map(([k, v], j) => (
            <label key={k}>
              {k}
              <input
                name={"spec" + j}
                defaultValue={v}
                maxLength={500}
                readOnly={["Weight", "Packaging Size", "Grade"].includes(k)}
              />
            </label>
          ))}
        </div>
        <div className="actions">
          <button className="btn">Save product</button>
          <button
            className="under"
            type="button"
            onClick={() => {
              if (confirm("Restore the original product details and rates?"))
                send({ type: "reset", id: p.id });
            }}
          >
            Restore defaults
          </button>
        </div>
      </form>
    </section>
  );
}
function TeamEditor({ initial, send }: { initial: Team; send: Send }) {
  const [team, set] = useState(initial),
    [error, warn] = useState("");
  function update(i: number, field: string, value: string) {
    set((t) => ({
      ...t,
      people: t.people.map((p, j) => (j === i ? { ...p, [field]: value } : p)),
    }));
  }
  function pick(i: number, file?: File) {
    if (!file) return;
    if (
      file.size > 440000 ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    ) {
      warn("Use a JPEG, WebP or PNG up to 440 KB.");
      return;
    }
    warn("");
    const reader = new FileReader();
    reader.onload = () => update(i, "image", String(reader.result));
    reader.readAsDataURL(file);
  }
  return (
    <form
      className="adminForm"
      onSubmit={(e) => {
        e.preventDefault();
        send({ type: "team", team });
      }}
    >
      <label>
        Founder quote
        <textarea
          required
          maxLength={700}
          value={team.quote}
          onChange={(e) => set({ ...team, quote: e.target.value })}
        />
      </label>
      <label>
        Verified buyer count (blank to hide)
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]{0,8}"
          value={team.count}
          onChange={(e) => set({ ...team, count: e.target.value })}
        />
      </label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {team.people.map((p, i) => (
          <section
            key={i}
            className="rounded-2xl bg-[#f2f6ef] p-5 flex flex-col gap-3"
          >
            <h3>{i ? "Team member " + i : "Founder"}</h3>
            {p.image && (
              <>
                <img
                  className="size-32 object-cover rounded-xl"
                  src={p.image}
                  alt={p.role}
                />
                <button type="button" onClick={() => update(i, "image", "")}>
                  Remove photo
                </button>
              </>
            )}
            <label>
              Photo
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => pick(i, e.target.files?.[0])}
              />
            </label>
            <label>
              Name
              <input
                maxLength={100}
                value={p.name}
                onChange={(e) => update(i, "name", e.target.value)}
              />
            </label>
            <label>
              Role
              <input
                maxLength={140}
                value={p.role}
                onChange={(e) => update(i, "role", e.target.value)}
              />
            </label>
          </section>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      <button className="btn">Save company profile</button>
    </form>
  );
}
export function Admin() {
  const [key, setKey] = useState(""),
    [board, show] = useState<Board | null>(null),
    [error, warn] = useState(""),
    [tab, choose] = useState("Inbox"),
    [query, filter] = useState(""),
    [ref, select] = useState(""),
    { flash } = useStore();
  async function send(action?: unknown) {
    warn("");
    try {
      const res = await fetch("/api/admin", {
        method: action ? "POST" : "GET",
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        cache: "no-store",
        body: action ? JSON.stringify(action) : undefined,
      });
      if (!res.ok)
        throw Error(
          res.status === 401
            ? "Check your admin key."
            : "Check the fields, rates and upload sizes.",
        );
      show(await res.json());
      if (action) flash("Changes saved");
    } catch (e) {
      warn(e instanceof Error ? e.message : "Please try again.");
    }
  }
  if (!board)
    return (
      <Page title="Admin sign in">
        <form
          className="narrow adminForm"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <label>
            Admin key
            <input
              type="password"
              required
              autoComplete="current-password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
            />
          </label>
          <button className="btn">Sign in</button>
          <p role="alert">{error}</p>
        </form>
      </Page>
    );
  const lead = board.leads.find((l) => l.ref === ref);
  return (
    <section className="wrap section first">
      <div className="flex gap-3 justify-between items-center flex-wrap">
        <h1 className="!text-4xl">Videha admin</h1>
        <button className="under" onClick={() => location.reload()}>
          Sign out
        </button>
      </div>
      <div className="flex flex-wrap gap-2 my-7">
        {["Inbox", "New enquiry", "Products & rates", "About & team"].map(
          (t) => (
            <button
              key={t}
              className={t === tab ? "btn" : "btn outline"}
              onClick={() => {
                select("");
                choose(t);
                send();
              }}
            >
              {t}
            </button>
          ),
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {tab === "Inbox" &&
        (lead ? (
          <>
            <div className="flex items-center justify-between gap-5 mb-5">
              <button className="under" onClick={() => select("")}>
                All enquiries
              </button>
              <label>
                Status
                <select
                  value={lead.status}
                  onChange={(e) =>
                    send({
                      type: "status",
                      ref: lead.ref,
                      status: e.target.value,
                    })
                  }
                >
                  {["New", "In progress", "Quoted", "Closed"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            </div>
            <Receipt data={lead.data} lines={lead.lines} lead={lead} show />
            <PrintActions lead={lead} />
          </>
        ) : (
          <>
            <label>
              Search enquiries
              <input
                type="search"
                value={query}
                placeholder="Buyer, product, reference or status"
                onChange={(e) => filter(e.target.value)}
              />
            </label>
            <div className="my-6 flex flex-col gap-3">
              {!board.leads.length && <p>Your inbox is empty.</p>}
              {board.leads
                .filter((l) =>
                  JSON.stringify(l).toLowerCase().includes(query.toLowerCase()),
                )
                .map((l) => (
                  <button
                    key={l.ref}
                    onClick={() => select(l.ref)}
                    className="rounded-xl bg-[#f2f6ef] p-5 grid grid-cols-1 sm:grid-cols-4 text-left gap-4"
                  >
                    <span>
                      {l.data.name}
                      <br />
                      {l.ref}
                    </span>
                    <span>
                      {l.scope === "single"
                        ? "Single product"
                        : l.scope === "contact"
                          ? "Contact"
                          : "Cart"}
                      <br />
                      {l.lines.length}{" "}
                      {l.lines.length === 1 ? "product" : "products"} ·{" "}
                      {totals(l.lines).weight}
                    </span>
                    <span>{totals(l.lines).amount}</span>
                    <span>
                      {l.status} · {new Date(l.date).toLocaleDateString()}
                    </span>
                  </button>
                ))}
            </div>
          </>
        ))}
      {tab === "Products & rates" && (
        <Rates settings={board.settings} send={send} />
      )}
      {tab === "About & team" && (
        <TeamEditor initial={board.settings.team} send={send} />
      )}
      {tab === "New enquiry" && (
        <>
          <p>
            Uses this browser’s cart. Add or edit products before you confirm.
          </p>
          <Cart
            adminKey={key}
            onSaved={() => {
              choose("Inbox");
              send();
              flash("Enquiry saved");
            }}
          />
        </>
      )}
    </section>
  );
}
