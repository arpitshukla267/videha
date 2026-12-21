import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Store } from "../../components/Store";
import { Hero } from "../../components/Hero";
import {
  Shelf,
  Catalogue,
  ProductPage,
} from "../../components/Catalogue";
import { Story, Buyers } from "../../components/Story";
import { Voyage } from "../../components/Voyage";
import { Personal } from "../../components/Personal";
import * as Sections from "../../components/Sections";
import { settings, products } from "../../lib/db";
import { type Product, featured } from "../../lib/trade";
import { base, indexSite, titleOf, publicPaths } from "../../lib/routes";
import company from "../../lib/company.json";
export const dynamic = "force-dynamic";
type Params = { params: Promise<{ path?: string[] }> };
const descriptions: Record<string, string> = {
  "": "Shop Lotus Pop makhana from Mithila, mix a gift box or calculate a wholesale estimate for Indian fox nuts and guar gum powder.",
  wholesale:
    "Compare 39 bulk products, choose grades, check packing and include multiple lines in a single quotation.",
  about:
    "Meet Videha Overseas, an Indian exporter and supplier. Follow makhana from the ponds of Mithila to international shipments.",
  calculator:
    "Enter your preferred grade and weight to estimate pack counts and the cost of a wholesale order before freight and taxes.",
  contact:
    "Reach the Videha Overseas team in Pune for product samples, wholesale sourcing and export enquiries.",
  "build-a-box":
    "Mix four or six 100 g Lotus Pop makhana pouches in Peri Peri, Cream & Onion, Mint Masala and Roasted flavours.",
};
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const route = ((await params).path || []).join("/"),
    title = titleOf(route);
  if (!title) return { title: "Page not found", robots: { index: false } };
  const list = products(),
    p = list.find((x) => "product/" + x.id === route);
  const description = (
    p
      ? [p.name, p.summary, p.description].filter(Boolean).join(" · ")
      : descriptions[route] ||
        title +
          " at Videha Overseas. Explore Indian makhana, guar gum, product grades, packing options and export enquiries."
  ).slice(0, 160);
  const canonical = new URL("/" + route, base).href,
    visible = publicPaths.includes(route);
  return {
    title,
    description,
    robots: { index: indexSite && visible, follow: visible },
    alternates: visible ? { canonical } : undefined,
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Videha Overseas",
      type: "website",
      images: [p?.image || list[4].image],
    },
  };
}
function view(route: string, list: Product[], s: ReturnType<typeof settings>) {
  const [root, part = ""] = route.split("/");
  switch (root) {
    case "":
      return (
        <>
          <Hero />
          <Sections.Ticker />
          <Shelf ids={featured} title="Find your" accent="flavour." />
          <Sections.Mithila />
          <Voyage />
          <Sections.HomeCollections />
          <Shelf
            ids={[11, 10, 8, 7]}
            title="For your"
            accent="business."
            target="/shop"
            label="View all products"
          />
        </>
      );
    case "product":
      return <ProductPage id={list.findIndex((p) => p.id === part)} />;
    case "shop":
    case "products":
    case "search":
      return <Catalogue route={root === "products" ? "shop" : root} />;
    case "about":
      return <Story team={s.team} />;
    case "clients":
      return <Buyers page />;
  }
  return <Personal route={root} part={part} />;
}
export default async function Page({ params }: Params) {
  const route = ((await params).path || []).join("/");
  if (!titleOf(route)) notFound();
  const s = settings(),
    list = products(s),
    p = list.find((x) => "product/" + x.id === route);
  const entity = {
    "@context": "https://schema.org",
    ...(p
      ? {
          "@type": "Product",
          name: p.name,
          sku: p.id,
          image: new URL(p.image, base).href,
          description: p.description || p.summary,
          category: p.category,
          url: new URL("/" + route, base).href,
        }
      : {
          "@type": "Organization",
          name: company.company,
          url: base,
          logo: new URL("/images/logo.png", base).href,
          email: company.mail,
          telephone: company.phone,
        }),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(entity).replace(/</g, "\\u003c"),
        }}
      />
      <Store products={list} route={route}>
        {view(route, list, s)}
      </Store>
      <Sections.Footer />
    </>
  );
}
