import { randomUUID } from "node:crypto";
import { z } from "zod";
import { products, saveLead } from "../../../lib/db";
import { contactOK, detail, valid, type Lead } from "../../../lib/trade";
export const runtime = "nodejs";
const index = z.number().int().nonnegative();
const schema = z.object({
  scope: z.enum(["single", "cart", "contact"]).default("cart"),
  data: z.object({
    name: z.string().trim().min(1).max(120),
    contact: z.string().trim().max(180).refine(contactOK),
    company: z.string().max(160).optional(),
    destination: z.string().max(180).optional(),
    intent: z.string().max(120).optional(),
    notes: z.string().max(2000).optional(),
  }),
  items: z
    .array(
      z.object({
        id: index,
        grade: index,
        pack: index,
        qty: index,
        grams: index.optional(),
        mix: z.array(index).length(4).optional(),
      }),
    )
    .max(120),
  amounts: z.array(z.string().max(100)).max(120),
});
export async function POST(req: Request) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 403 });
  if (Number(req.headers.get("content-length")) > 65000)
    return new Response(null, { status: 413 });
  const body = schema.safeParse(await req.json().catch(() => null));
  if (!body.success)
    return Response.json(
      { error: "Please check your name, contact and requested quantities." },
      { status: 400 },
    );
  const { items, data, amounts, scope } = body.data;
  if (scope === "single" && (items.length !== 1 || items[0].mix))
    return Response.json(
      { error: "A product request must contain one product." },
      { status: 400 },
    );
  const ps = products();
  if (!items.length && !data.notes?.trim())
    return Response.json(
      { error: "Please enter your request." },
      { status: 400 },
    );
  if (items.some((x) => !valid(ps, x)))
    return Response.json(
      {
        error:
          "Review the quantities and current minimum order before submitting.",
      },
      { status: 400 },
    );
  const lines = items.map((x) => detail(ps, x));
  if (lines.some((l, i) => l.amount !== amounts[i]))
    return Response.json(
      { error: "Rates have changed. Reload the page to review your estimate." },
      { status: 409 },
    );
  const lead: Lead = {
    ref: "VO-" + randomUUID().slice(0, 13).toUpperCase(),
    date: new Date().toISOString(),
    status: "New",
    scope,
    lines,
    items,
    data,
  };
  saveLead(lead);
  return Response.json(lead, {
    status: 201,
    headers: { "Cache-Control": "no-store" },
  });
}
