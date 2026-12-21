import { categories as productCategories } from "../data/product.ts";

export type Product = {
  id: string;
  name: string;
  category: string;
  family: string;
  image: string;
  grades: string[];
  packs: string[];
  summary: string;
  description: string;
  unit?: string;
  moq?: number;
  min?: number;
  max?: number;
  reference?: boolean;
  details?: Record<string, string | undefined>;
};
export type Item = {
  id: number;
  grade: number;
  pack: number;
  qty: number;
  grams?: number;
  mix?: number[];
};
export type Contact = {
  name: string;
  contact: string;
  company?: string;
  destination?: string;
  notes?: string;
  intent?: string;
};
export type Team = {
  quote: string;
  count: string;
  people: { role: string; name: string; image: string }[];
};
export type Settings = {
  team: Team;
  changes: Record<string, Partial<Product>>;
};
export const featured = [4, 5, 6, 3];
export const categories: string[] = productCategories.map(
  (category) => category.name,
);
export const groups: string[] = productCategories.flatMap(
  (category) => category.products,
);
export const groupIds = (products: Product[], g: number) =>
  products.flatMap((p, i) =>
    g === categories.length
      ? [i]
      : p.category === categories[g]
        ? [i]
        : [],
  );
export const slug = (s: string) => s.toLowerCase().replaceAll(" ", "-");
export const path = (p: Product) => "/product/" + p.id;
export const art = (i: number) =>
  i === 11 ? "fox" : i === 10 || i === 21 ? "gum" : i === 30 ? "jaggery" : "";
export const photo = (p: Product, i: number) =>
  art(i) ? "/images/" + art(i) + ".webp" : p.image;
export const fmt = (n: number) =>
  n.toLocaleString("en-IN", { maximumFractionDigits: 3 });
export function band(low: number, high: number) {
  return low
    ? "₹" + fmt(low) + (high > low ? "–₹" + fmt(high) : "")
    : "On request";
}
export const weight = (g: number) =>
  g >= 1000 ? fmt(g / 1000) + " kg" : fmt(g) + " g";
export function price(list: Product[], x: Item) {
  const p = list[x.id];
  if (x.mix) return { unit: "box", low: 0, high: 0, minimum: 1 };
  const linked = [[11, 12, 16], [13, 15], [17]][x.id]?.[x.grade];
  const r = linked !== undefined && p.min === undefined ? list[linked] : p;
  return {
    unit: p.unit || "kg",
    low: r.min || 0,
    high: r.max || r.min || 0,
    minimum: p.moq || r.moq || 1,
  };
}
export function pick(list: Product[], id: number) {
  const x: Item = { id, grade: 0, pack: 0, qty: 1 };
  x.qty = price(list, x).minimum;
  return x;
}
export function fixed(p: Product, x: Item) {
  if (x.mix) return 100 * x.mix.reduce((s, n) => s + n, 0);
  if (p.unit === "block") return 650;
  const m = p.packs[x.pack].match(/^([\d.]+)\s*(kg|kilograms?|grams?|g)\b/i);
  return m ? Math.round(Number(m[1]) * (/^k/i.test(m[2]) ? 1000 : 1)) : 0;
}
export function valid(list: Product[], x: Item) {
  const p = list[x.id];
  if (
    !p ||
    !Number.isInteger(x.id) ||
    !Number.isInteger(x.grade) ||
    !Number.isInteger(x.pack) ||
    !p.grades[x.grade] ||
    !p.packs[x.pack]
  )
    return false;
  if (
    x.mix &&
    (x.id !== 4 ||
      x.grade !== 0 ||
      x.pack !== 0 ||
      x.mix.length !== 4 ||
      x.mix.some((n) => !Number.isInteger(n) || n < 0) ||
      ![4, 6].includes(x.mix.reduce((s, n) => s + n, 0)))
  )
    return false;
  if (
    x.grams !== undefined &&
    (fixed(p, x) > 0 ||
      !Number.isInteger(x.grams) ||
      x.grams < 1 ||
      x.grams > 1000000)
  )
    return false;
  return (
    Number.isInteger(x.qty) && x.qty >= price(list, x).minimum && x.qty <= 99999
  );
}
export function detail(list: Product[], x: Item) {
  const { low, high, unit, minimum } = price(list, x),
    p = list[x.id],
    qty = x.qty;
  const pack = fixed(p, x) || x.grams || 0;
  const total = unit === "kg" ? qty * 1000 : qty * pack;
  const n = pack ? Math.floor(total / pack) : 0;
  const name = x.mix ? "Lotus Pop Mix Box" : p.name;
  const spec = x.mix
    ? x.mix
        .map((v, j) => (v ? v + " × " + list[featured[j]].grades[0] : ""))
        .filter(Boolean)
        .join(" · ")
    : p.grades[x.grade] + " · " + p.packs[x.pack];
  const packing = x.mix
    ? total / 100 + " pouches × 100 g = " + weight(total)
    : unit === "block"
      ? fmt(qty) + " blocks × 650 g = " + weight(total)
      : !pack
        ? weight(total) + " · Pack size to be confirmed"
        : !n
          ? weight(total) + " requested · Smaller pack required"
          : fmt(n) +
            " " +
            (n === 1 ? "pack" : "packs") +
            " × " +
            weight(pack) +
            (total % pack
              ? " + " + weight(total % pack) + " remaining · Confirm split"
              : " = " + weight(total));
  return {
    name,
    spec,
    packing,
    minimum,
    unit,
    total,
    quantity:
      fmt(qty) +
      " " +
      (unit === "box" && qty > 1
        ? "boxes"
        : unit === "block" && qty > 1
          ? "blocks"
          : unit),
    rate: low ? band(low, high) + " / " + unit : "Price on request",
    amount: band(qty * low, qty * high),
    low: qty * low,
    high: qty * high,
  };
}
export type Line = ReturnType<typeof detail>;
export type Lead = {
  scope?: "single" | "cart" | "contact";
  ref: string;
  date: string;
  data: Contact;
  items: Item[];
  lines: Line[];
  status: string;
};
export function totals(lines: Line[]) {
  let low = 0,
    high = 0,
    grams = 0,
    pending = 0;
  for (const l of lines) {
    low += l.low;
    high += l.high;
    grams += l.total;
    if (!l.low) pending++;
  }
  return {
    amount: band(low, high),
    label: pending && low ? "Priced items" : "Estimated cost",
    pending,
    weight: weight(grams),
  };
}
export const itemKey = (x: Item) =>
  [x.id, x.grade, x.pack, x.grams, x.mix?.join(",")].join(":");
export function combine(items: Item[], x: Item, replace = false) {
  const i = items.findIndex((y) => itemKey(x) === itemKey(y));
  if (i < 0) return [...items, x];
  return items.map((y, k) =>
    k === i ? { ...x, qty: replace ? x.qty : x.qty + y.qty } : y,
  );
}
export function contactOK(value: string) {
  return (
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ||
    (/^\+?[\d\s().-]+$/.test(value.trim()) &&
      /^\d{7,15}$/.test(value.replace(/\D/g, "")))
  );
}
