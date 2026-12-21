import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const base = process.env.CHECK_URL || "http://127.0.0.1:3000";
const list = JSON.parse(readFileSync("lib/catalogue.json", "utf8"));
const urls = new Set([
  "/",
  "/admin",
  "/cart",
  "/quote",
  "/shop",
  "/contact",
  "/contact/sample",
  "/search",
  "/wishlist",
  "/account",
  "/quotes",
  "/track",
  ...list.map((p) => "/product/" + p.id),
]);
let count = 0;
for (const u of urls) {
  const res = await fetch(base + u);
  assert.equal(res.status, 200, u);
  const source = (await res.text()).replace(
    /<script\b[^>]*>[\s\S]*?<\/script>/gi,
    "",
  );
  assert.equal(source.match(/<h1\b/g)?.length, 1, u + " heading");
  assert.ok(source.includes("<main") && source.includes("<title>"), u);
  for (const a of source.matchAll(/<a[^>]* href="(\/[^"]*)"/g)) urls.add(a[1]);
  if (u === "/") {
    assert.ok(source.includes("/images/hero.webp"));
    for (const name of [
      "all four flavours",
      "Peri Peri Makhana",
      "Mint Masala Makhana",
      "Roasted Makhana",
      "Cream &amp; Onion Makhana",
    ])
      assert.ok(source.includes("Show " + name), name);
    const order = [
      "Find your",
      "Explore our range",
      "Rooted in",
      "Planning a shipment",
      "Shop by",
      "For your",
    ];
    let prev = 0;
    for (const title of order) {
      const index = source.indexOf(title);
      assert.ok(index > prev, title);
      prev = index;
    }
  }
  if (u.startsWith("/product/")) {
    assert.ok(
      source.includes('rel="canonical"') &&
        source.includes('name="description"'),
      u + " metadata",
    );
    for (const label of [
      "Add to cart",
      "Request a quote",
      "Additional Information",
      "Certifications &amp; Origin",
    ])
      assert.ok(source.includes(label), u + " " + label);
    count++;
  }
}
assert.equal(count, 49);
assert.equal((await fetch(base + "/not-a-product")).status, 404);
assert.equal((await fetch(base + "/api/admin")).status, 401);
for (const path of ["/sitemap.xml", "/robots.txt"])
  assert.equal((await fetch(base + path)).status, 200);
console.log(
  "PASS",
  urls.size,
  "routes,",
  count,
  "product pages, home order, metadata, robots, sitemap, 404 and admin access",
);
