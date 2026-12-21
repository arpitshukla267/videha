# Videha Overseas

This source package contains a Next.js App Router storefront with strict TypeScript, React, Tailwind CSS 4, additional responsive styles and local photography and fonts. The site handles enquiries. It takes no payments, sends no emails and makes no shipping bookings.

## Local setup

Use Node.js 24 LTS and npm. Run these commands in the directory containing package.json.

```sh
npm ci
npm run admin:setup
npm run dev -- -H 127.0.0.1
```

Open http://127.0.0.1:3000 and http://127.0.0.1:3000/admin. The setup command generates a random ADMIN_KEY in .env.local if none exists. Use the value after the equals sign to sign in. Keep it private. Never put this key in a NEXT_PUBLIC variable. Restart Next after changing the environment. Admin sign-in lasts until reload or sign out.

## Storefront

- Start at / for a group banner and four individual flavour banners, flavours, the quote calculator, Mithila, global shipping, collections, wholesale and gifting.
- /shop covers 52 products across Makhana, Food Ingredients and Agro & Commodities. Each product has its own /product/slug route. The delivery map illustrates routes and customer types. It does not report shipment locations.
- /calculator estimates line pricing, pack counts and net weight. Request a quote on a product, quick view or calculator opens the shared contact fields for just that selection. Sending a single request leaves the cart intact. Add to cart increments a matching item. Unpriced lines remain separate from any partial estimate. Freight and taxes require confirmation.
- /cart accepts multiple products. Use Edit for pack settings and weight. A 100 g pouch is a packing format. Ordering 1 kg of that flavour means ten pouches. One coco peat block weighs 650 g. Gift boxes contain four or six 100 g pouches.
- /quote requires a name and a working email address or phone number. A separate review precedes submission. Print and text download use the saved line items. Contact requests can be submitted without products.
- /account, /wishlist, /quotes and /track use browser storage. They do not create customer accounts. Clearing the local profile leaves records in the admin inbox.
- /admin shows submitted enquiries, lets staff create enquiries from a cart and update status, product rates, minimums, descriptions, product specifications, buyer count, names and portraits. Product edits appear on the next page load. Saved enquiries retain the original rate and pack snapshot.

## Code and operations

- app/[[...path]]/page.tsx resolves public routes and metadata. Semantic page components include header, main, nav, headings, paragraphs and footer. Product and organisation JSON-LD, canonical URLs, Open Graph tags, robots and sitemap are included.
- components/ contains the React storefront, calculator, cart, receipt, story, voyage and admin views. app/globals.css loads Tailwind through PostCSS and styles/ holds the brand and responsive rules.
- data/product.ts is the source of truth for product records, their categories and product families. Keep item order and slugs stable because cart and grade references use numeric positions. Change packaging weights, base grades and block definitions in the source with the corresponding checks in lib/trade.ts. CMS changes override seed data until restored. The first three makhana products use the corresponding raw-grade rates unless explicitly overridden.
- lib/ocean.ts and lib/globe.ts draw the moving sea and dotted globe and respect pause and reduced-motion controls. Local assets and font licences live in public/.
- POST /api/enquiries validates requests, recalculates prices and refuses stale estimates. GET and POST /api/admin require a bearer key. The SQLite database defaults to data/videha.sqlite and can be moved with DATA_DIR. Use one Node instance on a writable persistent disk. Use managed storage or migrate the database for ephemeral or multi-instance hosting. Keep backups and protect the database and any profiles containing personal data.
- The separate portable HTML file is an independent design preview. Its demo inbox and state are not synchronised with Next.js. Never publish it as an admin portal or collect real customer information through it.

## Checks

```sh
npm run typecheck
npm test
npm run build
npm run test:inbox
npm run start -- -H 127.0.0.1
```

With that server running, execute `npm run check:pages` from a second terminal. For another port set CHECK_URL to its local base URL. The inbox test starts its own loopback server on an ephemeral port with sample data and removes the temporary database after testing.

## Launch review

Set SITE_URL to the approved domain without a trailing slash. Keep INDEX_SITE=false while reviewing. Set INDEX_SITE=true before the release build to allow indexing of public pages. Review HTTPS, admin access, abuse protection, retention and backup arrangements before public use.

The makhana bowl, guar gum and jaggery collection images are illustrative generated visuals. Confirm final catalogue grades, pricing, minimums, product photos, image permissions, company details, policy copy and the founder quotation with Videha. Add the approved founder and team portraits through the admin panel. A blank buyer count is hidden. No invented client logos or buyer totals are included.

