"use client";
import { useRef, useState, type ReactNode } from "react";
import {
  Minus,
  Plus,
  ArrowRight,
  ArrowUpRight,
  PackageOpen,
  ShoppingBag,
  BadgeCheck,
  FileText,
  Info,
} from "lucide-react";
import {
  type Item,
  price,
  valid,
  detail,
  photo,
  art,
  path,
  pick,
  groupIds,
  fixed,
  totals,
  fmt,
} from "../lib/trade";
import { useStore, Favourite } from "./Store";
import { QuoteDialog } from "./QuoteDialog";
export const tabs = ["Makhana", "Food Ingredients", "Agro & Commodities"];
export function Controls({
  item: x,
  onChange,
}: {
  item: Item;
  onChange: (v: Item) => void;
}) {
  const { products } = useStore(),
    p = products[x.id],
    { unit, minimum } = price(products, x),
    input = useRef<HTMLInputElement>(null);
  const values =
    minimum === 1
      ? [1, 10, 25]
      : [minimum, minimum * 3, minimum * 5].filter((n) => n <= 99999);
  const adjust = (qty: number) => onChange({ ...x, qty });
  const label = x.mix
    ? "Boxes"
    : unit === "block"
      ? "Number of blocks"
      : "Total weight";
  return (
    <>
      <div className="orderfields">
        {!x.mix && p.grades.length > 1 && (
          <label>
            {x.id === 8 ? "Finish" : "Grade"}
            <select
              value={x.grade}
              onChange={(e) => {
                const v = { ...x, grade: +e.target.value };
                onChange({
                  ...v,
                  qty: Math.max(v.qty, price(products, v).minimum),
                });
              }}
            >
              {p.grades.map((s, i) => (
                <option key={i} value={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
        {!x.mix && (
          <label>
            Packaging
            <select
              value={x.pack}
              disabled={p.packs.length === 1}
              onChange={(e) =>
                onChange({ ...x, pack: +e.target.value, grams: undefined })
              }
            >
              {p.packs.map((s, i) => (
                <option key={i} value={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
        <div>
          <span className="qtyword">{label}</span>
          <div className="qstep">
            <button
              type="button"
              className="icon"
              disabled={x.qty <= minimum}
              aria-label="Decrease quantity"
              onClick={() => adjust(x.qty - 1)}
            >
              <Minus />
            </button>
            <input
              ref={input}
              type="number"
              name="amount"
              min={minimum}
              max={99999}
              required
              step={1}
              aria-label={label + " for " + p.name}
              value={x.qty || ""}
              onChange={(e) => adjust(+e.target.value)}
            />
            <span>{unit === "block" ? "blocks" : unit}</span>
            <button
              type="button"
              className="icon"
              disabled={x.qty >= 99999}
              aria-label="Increase quantity"
              onClick={() => adjust(Math.max(minimum, Math.floor(x.qty) + 1))}
            >
              <Plus />
            </button>
          </div>
        </div>
      </div>
      {!fixed(p, x) && (
        <label className="custompack">
          Requested grams per pack (optional)
          <input
            type="number"
            min={1}
            max={1000000}
            step={1}
            placeholder="e.g. 250"
            value={x.grams ?? ""}
            onChange={(e) =>
              onChange({
                ...x,
                grams: e.target.value ? +e.target.value : undefined,
              })
            }
          />
        </label>
      )}
      {!x.mix && (
        <div className="presets">
          {values.map((n) => (
            <button
              type="button"
              key={n}
              aria-pressed={x.qty === n}
              onClick={() => adjust(n)}
            >
              {n} {unit === "kg" ? "kg" : "blocks"}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={!values.includes(x.qty)}
            onClick={() => {
              input.current?.focus();
              input.current?.select();
            }}
          >
            Custom
          </button>
        </div>
      )}
      {!valid(products, x) ? (
        <p className="error" role="alert">
          Enter a whole quantity from {minimum} to 99,999 and check the pack
          weight.
        </p>
      ) : (
        <div className="packcalc" aria-live="polite">
          <PackageOpen />
          <span>{detail(products, x).packing}</span>
        </div>
      )}
    </>
  );
}
export function Purchase({
  id,
  children,
  mode = "productform",
  done,
}: {
  id: number;
  children?: ReactNode;
  mode?: string;
  done?: () => void;
}) {
  const { products, add } = useStore(),
    [x, update] = useState(() => pick(products, id)),
    p = products[id],
    l = detail(products, x),
    ok = valid(products, x);
  const [quoting, setQuoting] = useState(false);
  const submit = (quote: boolean) => {
    if (!ok) return;
    if (quote) {
      setQuoting(true);
      return;
    }
    if (add(x)) done?.();
  };

  if (mode === "productform") {
    const baseQtyText =
      l.unit === "kg" && l.minimum <= 1000
        ? "1,000 kg (1 MT)"
        : `${fmt(l.minimum)} ${l.unit}`;
    const deliveryTerms =
      p.details?.["Delivery Terms"] || "FOB Mundra / Nhava Sheva";
    const adjust = (qty: number) => update({ ...x, qty });

    return (
      <>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(false);
          }}
          className="flex flex-col"
        >
          {/* Wholesale Tier Discount Banner */}
          <div className="bg-[#fdf4d7] border border-[#ebd796] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2 text-[12px] font-semibold tracking-[0.04em] text-[#1f291e] uppercase mb-4">
            <BadgeCheck size={16} className="text-[#8b6d0d] shrink-0" />
            <span>WHOLESALE TIER DISCOUNT: 10% OFF BASE EXPORT RATE</span>
          </div>

          {/* Order & Quotation Summary Card */}
          <div className="bg-[#f8faf7] border border-[#e2e8e2] rounded-[12px] p-4 mb-5">
            <h2 className="text-[14px] font-semibold text-[#082616] m-0 mb-3">
              Order & Quotation Summary
            </h2>

            {(p.grades.length > 1 || p.packs.length > 1) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3 pb-3 border-b border-[#e5eae4]">
                {p.grades.length > 1 && (
                  <label className="text-[12px] text-[#536459] flex flex-col gap-1">
                    <span>{id === 8 ? "Finish" : "Grade"}</span>
                    <select
                      value={x.grade}
                      onChange={(e) => {
                        const v = { ...x, grade: +e.target.value };
                        update({
                          ...v,
                          qty: Math.max(v.qty, price(products, v).minimum),
                        });
                      }}
                      className="rounded-[8px] border border-[#cbd6cc] bg-white px-2.5 py-1.5 text-[13px] font-medium text-[#082616]"
                    >
                      {p.grades.map((s, i) => (
                        <option key={i} value={i}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {p.packs.length > 1 && (
                  <label className="text-[12px] text-[#536459] flex flex-col gap-1">
                    <span>Packaging</span>
                    <select
                      value={x.pack}
                      onChange={(e) =>
                        update({ ...x, pack: +e.target.value, grams: undefined })
                      }
                      className="rounded-[8px] border border-[#cbd6cc] bg-white px-2.5 py-1.5 text-[13px] font-medium text-[#082616]"
                    >
                      {p.packs.map((s, i) => (
                        <option key={i} value={i}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )}

            <div className="flex flex-col divide-y divide-[#e8ede8] text-[13.5px]">
              <div className="flex items-center justify-between py-2">
                <span className="text-[#536459]">Minimum Order Quantity (MOQ):</span>
                <strong className="text-[#082616] font-semibold">
                  {fmt(l.minimum)} {l.unit}
                </strong>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-[#536459]">Base Quotation Quantity:</span>
                <strong className="text-[#082616] font-semibold">{baseQtyText}</strong>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-[#536459]">Indicative Base Amount:</span>
                <span className="text-right">
                  <strong className="text-[#8b6d0d] font-bold">
                    {ok ? l.amount : "—"}
                  </strong>
                  {l.low > 0 && (
                    <span className="text-[12px] text-[#536459] ml-1.5">
                      ({l.rate})
                    </span>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 pb-0.5">
                <span className="text-[#536459]">Delivery Terms:</span>
                <strong className="text-[#082616] font-semibold">{deliveryTerms}</strong>
              </div>
            </div>
          </div>

          {/* Volume Stepper & Action Buttons */}
          <div className="mb-2.5">
            <div className="text-[11.5px] font-semibold tracking-[0.08em] uppercase text-[#082616] mb-2">
              EXPORT ORDER VOLUME ({l.unit.toUpperCase()})
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="flex items-center border border-[#cbd6cc] rounded-[8px] bg-white px-1.5 py-1 shrink-0">
                <button
                  type="button"
                  disabled={x.qty <= l.minimum}
                  aria-label="Decrease quantity"
                  onClick={() => adjust(x.qty - 1)}
                  className="p-1.5 text-[#082616] hover:bg-[#f4f7f2] rounded-[6px] disabled:opacity-40 cursor-pointer border-0 bg-transparent"
                >
                  <Minus size={15} />
                </button>
                <input
                  type="number"
                  name="amount"
                  min={l.minimum}
                  max={99999}
                  required
                  step={1}
                  aria-label={`Order volume in ${l.unit}`}
                  value={x.qty || ""}
                  onChange={(e) => adjust(+e.target.value)}
                  className="w-16 text-center text-[14px] font-semibold text-[#082616] border-0 py-1 focus:outline-none"
                />
                <span className="text-[13px] text-[#536459] pr-1">{l.unit}</span>
                <button
                  type="button"
                  disabled={x.qty >= 99999}
                  aria-label="Increase quantity"
                  onClick={() => adjust(Math.max(l.minimum, Math.floor(x.qty) + 1))}
                  className="p-1.5 text-[#082616] hover:bg-[#f4f7f2] rounded-[6px] disabled:opacity-40 cursor-pointer border-0 bg-transparent"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => submit(true)}
                disabled={!ok}
                className="flex-1 bg-[#8b6d0d] hover:bg-[#755b0a] text-white text-[13.5px] font-semibold rounded-[8px] px-4 py-2.5 flex items-center justify-center gap-2 border-0 cursor-pointer transition-colors disabled:opacity-50"
              >
                <FileText size={16} />
                <span>Request Quotation</span>
              </button>

              <button
                type="submit"
                disabled={!ok}
                className="flex-1 bg-[#082616] hover:bg-[#103b24] text-white text-[13.5px] font-semibold rounded-[8px] px-4 py-2.5 flex items-center justify-center gap-2 border-0 cursor-pointer transition-colors disabled:opacity-50"
              >
                <ShoppingBag size={16} />
                <span>Add To Cart</span>
              </button>
            </div>
          </div>

          {!ok ? (
            <p className="text-[12.5px] text-[#943900] m-0 mt-1" role="alert">
              Enter a whole quantity from {l.minimum} to 99,999.
            </p>
          ) : (
            <p className="text-[12px] text-[#536459] flex items-center gap-1.5 m-0 mt-1">
              <Info size={14} className="shrink-0" />
              <span>Custom consignment packaging & private labeling available on request.</span>
            </p>
          )}
        </form>
        {quoting && <QuoteDialog item={x} onClose={() => setQuoting(false)} />}
      </>
    );
  }

  return (
    <>
      <form
        className={"bizform " + mode}
        onSubmit={(e) => {
          e.preventDefault();
          submit(mode === "calculator");
        }}
      >
        {children}
        <div className="deal">
          <span>{l.rate}</span>
          {l.minimum > 1 && (
            <span>
              Minimum {l.minimum} {l.unit === "block" ? "blocks" : "kg"}
            </span>
          )}
        </div>
        {l.unit === "block" && (
          <small>
            One block is a 650 g brick of compressed coconut coir for growing
            plants.
          </small>
        )}
        <Controls item={x} onChange={update} />
        <div className="calcSum" aria-live="polite">
          <div>
            Estimated cost
            {ok && (
              <small>
                {l.low
                  ? l.quantity + " × " + l.rate
                  : "Quoted for your selection"}
              </small>
            )}
          </div>
          <strong>{ok ? l.amount : "—"}</strong>
        </div>
        {mode === "calculator" ? (
          <div className="calcActions">
            <button type="submit" className="btn" disabled={!ok}>
              Request a quote <ArrowRight />
            </button>
            <button
              type="button"
              className="addquiet"
              disabled={!ok}
              onClick={() => submit(false)}
            >
              <Plus /> Add to cart
            </button>
          </div>
        ) : (
          <div className="bizbuttons">
            <button type="submit" className="btn dark" disabled={!ok}>
              <ShoppingBag /> Add to cart
            </button>
            <button
              type="button"
              className="btn light"
              onClick={() => submit(true)}
              disabled={!ok}
            >
              Request a quote <ArrowRight />
            </button>
          </div>
        )}
      </form>
      {quoting && <QuoteDialog item={x} onClose={() => setQuoting(false)} />}
    </>
  );
}
export function Calculator({ standalone = false }: { standalone?: boolean }) {
  const { products, cart } = useStore(),
    [family, choose] = useState(0),
    [ids, select] = useState([11, 21, 30, 4]),
    i = ids[family],
    p = products[i],
    summary = totals(cart.map((x) => detail(products, x)));
  return (
    <section className="range" id="range">
      <div className="wrap section calcShell">
        <div className="calTitle">
          {standalone ? (
            <h1>Quote calculator</h1>
          ) : (
            <>
              <span className="overline">Quote calculator</span>
              <h2>Explore our range.</h2>
            </>
          )}
          <p>
            Choose a product and enter the total quantity to see your pack count
            and estimate.
          </p>
        </div>
        <div id="rangeMain">
          <div className="caltabs">
            {tabs.map((t, j) => (
              <button
                key={t}
                aria-pressed={family === j}
                onClick={() => choose(j)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="calcPane">
            <div className="calcPhoto">
              <a href={path(p)}>
                <img src={photo(p, i)} data-art={art(i)} alt={p.name} />
              </a>
              <div>
                <a href={path(p)} className="under">
                  Product details <ArrowUpRight />
                </a>
                <Favourite id={i} />
              </div>
            </div>
            <Purchase key={i} id={i} mode="calculator">
              <label>
                Product or grade
                <select
                  value={i}
                  onChange={(e) =>
                    select(
                      ids.map((old, k) =>
                        k === family ? +e.target.value : old,
                      ),
                    )
                  }
                >
                  {groupIds(products, family).map((j) => (
                    <option key={j} value={j}>
                      {products[j].name}
                    </option>
                  ))}
                </select>
              </label>
            </Purchase>
          </div>
        </div>
        {cart.length > 0 && (
          <div className="calcFooter">
            <ShoppingBag />
            {cart.length} items · {summary.weight} · {summary.amount}
            {summary.pending > 0 && " + pending rates"}
            <a href="/cart" className="under">
              Review cart <ArrowRight />
            </a>
          </div>
        )}
        <div className="calfoot">
          <span>Estimates exclude freight and taxes.</span>
          <a href="/wholesale" className="under">
            Full catalogue <ArrowRight />
          </a>
        </div>
      </div>
    </section>
  );
}
