import { products } from "../data/product";
export const base = process.env.SITE_URL || "https://videhaoverseas.com";
export const indexSite = process.env.INDEX_SITE === "true";
export const names: Record<string, string> = {
  "": "Makhana, Food Ingredients & Agro Commodities",
  about: "About Us",
  shop: "Products",
  products: "Products",
  wholesale: "Wholesale Catalogue",
  clients: "Our Clients",
  contact: "Contact Us",
};
export const personal: Record<string, string> = {
  cart: "Your Cart",
  quote: "Request a Quote",
  checkout: "Checkout",
  search: "Search Products",
};
export const publicPaths = [
  ...Object.keys(names),
  ...products.map((p) => "product/" + p.id),
];
export function titleOf(route: string) {
  if (Object.hasOwn(names, route)) return names[route];
  if (Object.hasOwn(personal, route)) return personal[route];
  if (/^confirmation\/VO-[A-F0-9-]+$/.test(route)) return "Your Enquiry";
  if (/^contact\/(gifting|sample|market-[0-4])$/.test(route))
    return "Contact Us";
  return products.find((p) => "product/" + p.id === route)?.name;
}
