"use client";
import { useState, useRef, useEffect } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  Minus,
  X,
  ZoomIn,
  ZoomOut,
  ShoppingBag,
} from "lucide-react";
import { useStore } from "./Store";
import { Purchase } from "./Calculator";
import {
  type Item,
  featured,
  photo,
  art,
  path,
  pick,
  price,
  fmt,
  band,
  fixed,
  categories,
  groups,
} from "../lib/trade";
import hints from "../lib/hints.json";

function ProductCard({ id }: { id: number }) {
  const { products, add, flash } = useStore();
  const p = products[id];

  // Build dropdown options from grades and packs (excluding generic "Custom" since we have "+ Add your amount")
  const options: { grade: number; pack: number; label: string; rateText: string; low: number; high: number; unit: string; minimum: number }[] = [];
  const nonCustomPacks = p.packs
    .map((label, idx) => ({ label, idx }))
    .filter((x) => !/^custom/i.test(x.label));
  const packsToUse = nonCustomPacks.length > 0 ? nonCustomPacks : [{ label: p.packs[0], idx: 0 }];

  if (p.grades.length > 1) {
    p.grades.forEach((gLabel, gIdx) => {
      const pIdx = packsToUse[0].idx;
      const info = price(products, { id, grade: gIdx, pack: pIdx, qty: 1 });
      const rateText = info.low ? `${band(info.low, info.high)} / ${info.unit}` : "Price on request";
      options.push({
        grade: gIdx,
        pack: pIdx,
        label: `${gLabel} · ${rateText}`,
        rateText,
        low: info.low,
        high: info.high,
        unit: info.unit,
        minimum: info.minimum,
      });
    });
  } else {
    packsToUse.forEach(({ label: pLabel, idx: pIdx }) => {
      const info = price(products, { id, grade: 0, pack: pIdx, qty: 1 });
      const rateText = info.low ? `${band(info.low, info.high)} / ${info.unit}` : "Price on request";
      const prefix = p.grades[0] && packsToUse.length === 1 ? p.grades[0] : pLabel;
      options.push({
        grade: 0,
        pack: pIdx,
        label: `${prefix} · ${rateText}`,
        rateText,
        low: info.low,
        high: info.high,
        unit: info.unit,
        minimum: info.minimum,
      });
    });
  }

  const [selectedOpt, setSelectedOpt] = useState<string>("0");
  const isCustom = selectedOpt === "custom";
  const activeOpt = options[Number(selectedOpt)] || options[0];

  const getDefaultQty = (opt: typeof options[number]) => {
    const packGrams = fixed(p, { id, grade: opt.grade, pack: opt.pack, qty: 1 });
    const packKg = opt.unit === "kg" && packGrams >= 1000 ? Math.round(packGrams / 1000) : 0;
    return Math.max(opt.minimum, packKg || opt.minimum);
  };

  const [qty, setQty] = useState<number>(() => getDefaultQty(options[0]));

  const handleSelectChange = (val: string) => {
    setSelectedOpt(val);
    if (val !== "custom") {
      const opt = options[Number(val)] || options[0];
      setQty(getDefaultQty(opt));
    }
  };

  const safeQty = Number.isFinite(qty) && qty >= activeOpt.minimum ? Math.floor(qty) : activeOpt.minimum;
  const totalLow = safeQty * activeOpt.low;
  const totalHigh = safeQty * activeOpt.high;
  const totalText = activeOpt.low ? band(totalLow, totalHigh) : "Price on request";

  const handleAddToCart = () => {
    if (qty < activeOpt.minimum || qty > 99999 || !Number.isFinite(qty)) {
      flash(`Minimum order quantity is ${activeOpt.minimum} ${activeOpt.unit}.`);
      return;
    }
    const item: Item = {
      id,
      grade: activeOpt.grade,
      pack: activeOpt.pack,
      qty: Math.floor(qty),
    };
    add(item);
  };

  return (
    <article className="bg-white border border-[#dce4dc] rounded-[18px] p-3.5 flex flex-col justify-between transition-shadow hover:shadow-md">
      <div>
        <a
          href={path(p)}
          className="block rounded-[12px] overflow-hidden bg-[#f5f6f3] aspect-[4/3] mb-3"
        >
          <img
            loading="lazy"
            data-art={art(id)}
            src={photo(p, id)}
            alt={p.name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
          />
        </a>
        <h3 className="text-[18px] font-semibold text-[#082616] leading-snug mb-1">
          <a href={path(p)} className="no-underline text-inherit hover:underline">
            {p.name}
          </a>
        </h3>
        <p className="text-[12px] font-semibold text-[#536459] mb-1">
          {p.family}
        </p>
        <p className="text-[13.5px] text-[#536459] leading-relaxed mb-3.5 line-clamp-2 m-0">
          {id < 10 ? p.summary : hints[id] || p.summary}
        </p>
      </div>

      <div className="flex flex-col gap-2.5 mt-auto">
        <select
          aria-label={`Select weight or grade for ${p.name}`}
          value={selectedOpt}
          onChange={(e) => handleSelectChange(e.target.value)}
          className="w-full rounded-[10px] border border-[#cbd6cc] bg-white px-3 py-2.5 text-[13.5px] font-medium text-[#082616] focus:outline-none focus:border-[#082616]"
        >
          {options.map((opt, idx) => (
            <option key={idx} value={String(idx)}>
              {opt.label}
            </option>
          ))}
          <option value="custom">+ Add your amount</option>
        </select>

        {isCustom && (
          <div className="bg-[#f4f7f2] border border-[#dce4dc] rounded-[10px] p-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-[#536459]">
                Amount ({activeOpt.unit})
              </span>
              <div className="flex items-center border border-[#cbd6cc] rounded-[8px] bg-white overflow-hidden">
                <button
                  type="button"
                  aria-label="Decrease amount"
                  disabled={qty <= activeOpt.minimum}
                  onClick={() => setQty(Math.max(activeOpt.minimum, Math.floor(qty) - 1))}
                  className="px-2 py-1 text-[#082616] hover:bg-[#f4f7f2] disabled:opacity-40 cursor-pointer border-0 bg-transparent"
                >
                  <Minus size={14} />
                </button>
                <input
                  type="number"
                  min={activeOpt.minimum}
                  max={99999}
                  value={qty || ""}
                  onChange={(e) => setQty(Number(e.target.value))}
                  aria-label={`Custom amount in ${activeOpt.unit}`}
                  className="w-16 text-center text-[13px] font-semibold text-[#082616] border-0 py-1 focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Increase amount"
                  disabled={qty >= 99999}
                  onClick={() => setQty(Math.min(99999, Math.max(activeOpt.minimum, Math.floor(qty) + 1)))}
                  className="px-2 py-1 text-[#082616] hover:bg-[#f4f7f2] disabled:opacity-40 cursor-pointer border-0 bg-transparent"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-[12.5px] pt-1 border-t border-[#dce4dc]">
              <span className="text-[#536459]">Calculated Amount:</span>
              <strong className="text-[#082616] font-semibold">{totalText}</strong>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleAddToCart}
          className="w-full rounded-[10px] bg-[#082616] hover:bg-[#103b24] text-white font-semibold text-[14px] py-2.5 px-4 transition-colors cursor-pointer border-0"
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
}

export function Cards({ ids }: { ids: number[] }) {
  return (
    <>
      <div className="productGrid">
        {ids.map((i) => (
          <ProductCard key={i} id={i} />
        ))}
      </div>
      {!ids.length && (
        <p className="py-10">
          No matching products.{" "}
          <a className="textlink" href="/shop">
            Explore products
          </a>
        </p>
      )}
    </>
  );
}
export function Shelf({
  ids,
  title,
  accent,
  target = "/shop",
  label = "Shop all",
}: {
  ids: number[];
  title: string;
  accent: string;
  target?: string;
  label?: string;
}) {
  return (
    <section className="wrap section">
      <div className="row">
        <h2>
          {title} <em>{accent}</em>
        </h2>
        <a href={target} className="under">
          {label} <ArrowRight />
        </a>
      </div>
      <Cards ids={ids} />
    </section>
  );
}
export function Catalogue({
  route,
  filter = "All",
}: {
  route: string;
  filter?: string;
}) {
  const { products, saved } = useStore(),
    [group, setGroup] = useState(filter),
    [sort, sortBy] = useState("Featured"),
    [query, search] = useState("");
  useEffect(() => {
    const category = new URLSearchParams(window.location.search).get("category");
    if (category && (categories.includes(category) || groups.includes(category)))
      setGroup(category);
  }, []);
  const wholesale = route === "wholesale",
    wish = route === "wishlist";
  const title = wholesale
    ? "Wholesale catalogue"
    : wish
      ? "Wishlist"
      : route === "search"
        ? "Search products"
        : filter !== "All"
          ? filter
          : "Shop all";
  const order = [
    ...new Set([
      ...featured,
      11,
      12,
      14,
      10,
      1,
      0,
      2,
      7,
      8,
      9,
      ...products.map((_, i) => i),
    ]),
  ];
  const ids = order.filter((i) => {
    const p = products[i];
    const full = [
      p.name,
      p.summary,
      p.category,
      p.family,
      ...p.grades,
      ...p.packs,
      ...Object.values(p.details || {}),
    ]
      .join(" ")
      .toLowerCase();
    return (
      (!wish || saved.includes(i)) &&
      (group === "All" || group === p.category || group === p.family) &&
      query
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .every((w) => full.includes(w))
    );
  });
  const rate = (i: number) =>
    price(products, pick(products, i)).low || Infinity;
  if (sort !== "Featured")
    ids.sort((i, j) =>
      sort === "Price, low to high"
        ? rate(i) - rate(j)
        : sort === "Makhana size"
          ? parseInt(products[i].name || "") - parseInt(products[j].name || "")
          : products[i].name.localeCompare(products[j].name) *
            (sort === "A–Z" ? 1 : -1),
    );
  return (
    <section className="wrap section first wholesale">
      <div className="whintro">
        <div>
          <h1>{title}</h1>
          <p>
            {wish
              ? "Products saved on this device."
              : "Choose a product to set the quantity and packaging."}
          </p>
        </div>
        <a className="btn outline" href="/cart">
          View cart <ArrowRight />
        </a>
      </div>
      {!wish && (
        <div className="browsebar">
          <div className="cats whcats">
            {["All", ...categories, ...groups].map(
              (name) => (
                <button
                  className={group === name ? "active" : ""}
                  aria-pressed={group === name}
                  key={name}
                  onClick={() => setGroup(name)}
                >
                  {name}
                </button>
              ),
            )}
          </div>
          <div className="filters">
            <label className="findlead">
              <Search />
              <input
                type="search"
                aria-label="Search catalogue"
                placeholder="Search products"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => sortBy(e.target.value)}
            >
              {["Featured", "Price, low to high", "A–Z", "Z–A"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>
      )}
      <div id="results">
        <p className="resultcount" role="status">
          {ids.length} products
        </p>
        <Cards ids={ids} />
      </div>
    </section>
  );
}
export function ProductPage({ id }: { id: number }) {
  const { products } = useStore(),
    p = products[id],
    pics = [
      p.image,
      ...(art(id)
        ? [photo(p, id)]
        : id < 10
          ? ["/images/" + (featured.includes(id) ? "pond" : "source") + ".webp"]
          : []),
    ];
  const [index, set] = useState(0),
    [zoom, scale] = useState(1),
    dialog = useRef<HTMLDialogElement>(null);
  const others = products
    .map((_, i) => i)
    .filter((i) => i !== id)
    .sort(
      (a, b) =>
        Number(products[b].category === p.category) -
        Number(products[a].category === p.category),
    )
    .slice(0, 4);

  const gradeBadge = p.details?.Grade || p.grades[0] || "Export Grade";
  const thumbSlots = Array.from({ length: 4 }, (_, idx) => pics[idx] || null);

  return (
    <>
      <nav className="wrap crumb" aria-label="Breadcrumb">
        <a href="/shop">Catalog</a>
        <span aria-hidden="true">/</span>
        <a href="/shop">{p.category}</a>
        <span aria-hidden="true">/</span>
        <span>{p.name}</span>
      </nav>

      <section className="wrap grid grid-cols-1 lg:grid-cols-2 gap-10 pb-14 items-start">
        {/* Left column: Gallery */}
        <div className="flex flex-col gap-3.5">
          <div className="relative bg-[#f6f6f2] border border-[#e5eae4] rounded-[16px] aspect-[4/3.6] flex items-center justify-center overflow-hidden p-6">
            <span className="absolute top-4 right-4 z-10 bg-white/95 border border-[#dce4dc] rounded-[6px] px-3 py-1 text-[11px] font-semibold tracking-[0.06em] uppercase text-[#082616] shadow-xs">
              {gradeBadge}
            </span>

            {pics.length > 1 && (
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => set((index - 1 + pics.length) % pics.length)}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-[8px] bg-white/90 hover:bg-white border border-[#dce4dc] flex items-center justify-center text-[#082616] shadow-xs cursor-pointer"
              >
                <ChevronLeft size={18} />
              </button>
            )}

            <button
              type="button"
              aria-label="Zoom photo"
              onClick={() => {
                scale(1);
                dialog.current?.showModal();
              }}
              className="w-full h-full flex items-center justify-center bg-transparent border-0 cursor-zoom-in p-0"
            >
              <img
                src={pics[index]}
                alt={p.name}
                className="max-h-full max-w-full object-contain rounded-[10px]"
              />
            </button>

            {pics.length > 1 && (
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => set((index + 1) % pics.length)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-[8px] bg-[#3f5949] hover:bg-[#082616] flex items-center justify-center text-white shadow-xs cursor-pointer border-0"
              >
                <ChevronRight size={18} />
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-3">
            {thumbSlots.map((src, j) =>
              src ? (
                <button
                  key={j}
                  type="button"
                  aria-label={"Photo " + (j + 1)}
                  onClick={() => set(j)}
                  className={`aspect-square rounded-[10px] overflow-hidden bg-[#f6f6f2] p-1.5 cursor-pointer transition-all ${
                    index === j
                      ? "border-2 border-[#082616]"
                      : "border border-[#e5eae4] hover:border-[#9eb3a4]"
                  }`}
                >
                  <img
                    src={src}
                    alt=""
                    className="w-full h-full object-cover rounded-[6px]"
                  />
                </button>
              ) : (
                <div
                  key={j}
                  aria-hidden="true"
                  className="aspect-square rounded-[10px] bg-[#f8f9f7] border border-[#edf1ed]"
                />
              ),
            )}
          </div>
        </div>

        {/* Right column: Product info + Order & Quotation Summary */}
        <div className="flex flex-col">
          <div className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#536459] mb-2">
            {p.category} · {p.family}
          </div>
          <h1 className="text-[32px] sm:text-[40px] font-semibold text-[#082616] leading-[1.1] tracking-tight mb-3 mt-0">
            {p.name}
          </h1>
          <p className="text-[15px] text-[#536459] leading-relaxed mb-5 mt-0">
            {p.description || p.summary}
          </p>

          <Purchase id={id} />
        </div>
      </section>
      <ProductTabs key={id} id={id} />
      <dialog ref={dialog} className="viewDialog">
        <div className="viewHead">
          <b>{p.name}</b>
          <div>
            <button
              className="icon"
              aria-label="Zoom out"
              disabled={zoom <= 0.75}
              onClick={() => scale(zoom - 0.25)}
            >
              <ZoomOut />
            </button>
            <button onClick={() => scale(1)}>{zoom * 100}%</button>
            <button
              className="icon"
              aria-label="Zoom in"
              disabled={zoom >= 3}
              onClick={() => scale(zoom + 0.25)}
            >
              <ZoomIn />
            </button>
            <button
              className="icon"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
        </div>
        <div className="viewScroll">
          <img
            className="bigShot"
            style={{
              width: zoom * 100 + "%",
              height: zoom * 100 + "%",
              objectFit: "contain",
              maxWidth: "none",
            }}
            src={pics[index]}
            alt={p.name}
          />
        </div>
      </dialog>
      <Shelf title="You may also" accent="like." ids={others} />
    </>
  );
}
export function BuildBox({ line = -1 }: { line?: number }) {
  const { products, cart, save, add } = useStore();
  const editing = cart[line]?.mix ? cart[line] : undefined;
  const [slots, fill] = useState<number[]>(
      () => editing?.mix?.flatMap((n, j) => Array(n).fill(j)) || [],
    ),
    [size, choose] = useState(slots.length || 4);
  const counts = featured.map((_, n) => slots.filter((v) => v === n).length);
  function finish() {
    const item: Item = {
      ...pick(products, 4),
      qty: editing?.qty || 1,
      mix: counts,
    };
    if (editing) save({ cart: cart.map((x, i) => (i === line ? item : x)) });
    else if (!add(item)) return;
    location.assign("/cart");
  }
  return (
    <section className="wrap mixpage">
      <div className="mixintro">
        <h1>{editing ? "Edit your box" : "Build your box"}</h1>
        <p>Mix four or six 100 g pouches. Pick a favourite more than once.</p>
      </div>
      <div className="mixgrid">
        <div className="mixVisual">
          <div className="mixphotos">
            {featured.map((i) => (
              <img key={i} src={products[i].image} alt={products[i].name} />
            ))}
          </div>
          <div className="traypanel">
            <div className="traytext">
              <span role="status">
                {slots.length} of {size} selected
              </span>
              <button className="textlink" onClick={() => fill([])}>
                Reset
              </button>
            </div>
            <div
              id="tray"
              style={{
                gridTemplateColumns: "repeat(" + size + ", minmax(0,1fr))",
              }}
            >
              {Array.from({ length: size }, (_, j) =>
                slots[j] === undefined ? (
                  <span key={j}>{j + 1}</span>
                ) : (
                  <button
                    key={j}
                    className="filledSlot"
                    aria-label={"Remove pouch " + (j + 1)}
                    onClick={() => fill(slots.filter((_, k) => k !== j))}
                  >
                    <img alt="" src={products[featured[slots[j]]].image} />
                    <X />
                  </button>
                ),
              )}
            </div>
          </div>
        </div>
        <div className="mixcontrols">
          <h2 className="!text-xl">Box size</h2>
          <div className="mixsizes">
            {[4, 6].map((n) => (
              <button
                key={n}
                disabled={slots.length > n}
                aria-pressed={size === n}
                onClick={() => choose(n)}
              >
                <span>{n} pouches</span>
                <small>{n * 100} g</small>
              </button>
            ))}
          </div>
          {slots.length > 4 && (
            <small>Remove pouches to switch to a four-pack.</small>
          )}
          <div className="mixlabel">
            <h3>Choose flavours</h3>
            <button
              className="textlink"
              disabled={!!slots.length}
              onClick={() => fill([0, 1, 2, 3])}
            >
              One of each
            </button>
          </div>
          {featured.map((i, j) => (
            <div className="flavour" key={i}>
              <img src={products[i].image} alt="" />
              <b>{products[i].grades[0]}</b>
              <div className="step">
                <button
                  className="icon"
                  aria-label={"Remove " + products[i].name}
                  disabled={!counts[j]}
                  onClick={() =>
                    fill(slots.filter((_, k) => k !== slots.lastIndexOf(j)))
                  }
                >
                  <Minus />
                </button>
                <span>{counts[j]}</span>
                <button
                  className="icon"
                  aria-label={"Add " + products[i].name}
                  disabled={slots.length >= size}
                  onClick={() => fill([...slots, j])}
                >
                  <Plus />
                </button>
              </div>
            </div>
          ))}
          <div className="mixend">
            <button
              className="btn wide"
              disabled={slots.length !== size}
              onClick={finish}
            >
              <ShoppingBag />
              {editing ? "Save changes" : "Add box to cart"}
            </button>
            <div>
              <span>On request · {size * 100} g per box</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductTabs({ id }: { id: number }) {
  const { products } = useStore(),
    p = products[id];
  const [i, choose] = useState(0);
  const origin =
    p.details?.Origin ||
    (id < 9 || p.category === "Makhana"
      ? "Mithila, Bihar, India"
      : "India");
  const rows = Object.entries(
    p.details || {
      Grade: p.grades.join(", "),
      Packaging: p.packs.join(", "),
      Origin: origin,
    },
  ).filter(([, v]) => v);
  return (
    <section className="wrap infoTabs" aria-label="Product information">
      <div className="infoNav">
        {[
          "Description",
          "Additional Information",
          "Certifications & Origin",
        ].map((label, n) => (
          <button
            type="button"
            key={n}
            aria-pressed={i === n}
            aria-controls={"info" + n}
            onClick={() => choose(n)}
          >
            {label}
          </button>
        ))}
      </div>
      <div id="info0" hidden={i !== 0} className="infoBody">
        <p>{p.description || p.summary}</p>
        <p>
          For a sample, select “Sample request” in the quote form. Share your
          destination so we can confirm freight and delivery time.
        </p>
      </div>
      <div id="info1" hidden={i !== 1} className="infoBody">
        <table>
          <thead>
            <tr>
              <th scope="col">Attribute</th>
              <th scope="col">Details</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div id="info2" hidden={i !== 2} className="infoBody">
        <p>Origin · {origin}</p>
        <p>
          List the certificates and origin documents your market requires in the
          quote form. We’ll confirm which documents are available for this grade
          and shipment.
        </p>
      </div>
    </section>
  );
}
