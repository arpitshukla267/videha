import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { settings, saveSettings, updateStatus, inbox } from "../../../lib/db";
import { products as catalogue } from "../../../data/product";
export const runtime = "nodejs";
function allowed(req: Request) {
  const secret = process.env.ADMIN_KEY;
  if (!secret || secret.length < 24) return false;
  const key = Buffer.from(req.headers.get("authorization") || "");
  const match = Buffer.from("Bearer " + secret);
  return key.length === match.length && timingSafeEqual(key, match);
}
const reply = () =>
  Response.json(
    { settings: settings(), leads: inbox() },
    { headers: { "Cache-Control": "private, no-store" } },
  );
export function GET(req: Request) {
  return allowed(req) ? reply() : new Response(null, { status: 401 });
}
const amount = z.number().nonnegative().max(10000000);
const action = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("status"),
    ref: z.string().max(60),
    status: z.enum(["New", "In progress", "Quoted", "Closed"]),
  }),
  z.object({ type: z.literal("reset"), id: z.string() }),
  z.object({
    type: z.literal("product"),
    id: z.string(),
    min: amount,
    max: amount,
    moq: z.number().int().min(1).max(99999),
    summary: z.string().max(600),
    description: z.string().max(2000),
    details: z.record(z.string().max(100), z.string().max(500)).optional(),
  }),
  z.object({
    type: z.literal("team"),
    team: z.object({
      quote: z.string().trim().min(1).max(700),
      count: z.string().regex(/^\d{0,8}$/),
      people: z
        .array(
          z.object({
            name: z.string().max(100),
            role: z.string().max(140),
            image: z
              .string()
              .max(600000)
              .regex(
                /^(?:data:image\/(?:jpeg|webp|png);base64,[A-Za-z0-9+/=]+)?$/,
              ),
          }),
        )
        .length(4),
    }),
  }),
]);
export async function POST(req: Request) {
  if (!allowed(req)) return new Response(null, { status: 401 });
  if (Number(req.headers.get("content-length")) > 2700000)
    return new Response(null, { status: 413 });
  const a = action.safeParse(await req.json().catch(() => null));
  if (!a.success) return new Response(null, { status: 400 });
  const v = a.data,
    s = settings();
  if (v.type === "status") {
    if (!updateStatus(v.ref, v.status))
      return new Response(null, { status: 404 });
  } else {
    if (v.type === "team") s.team = v.team;
    else {
      if (!catalogue.some((p) => p.id === v.id))
        return new Response(null, { status: 400 });
      if (v.type === "reset") delete s.changes[v.id];
      else {
        const { id, type, ...changes } = v;
        if (changes.max < changes.min || (!changes.min && changes.max))
          return new Response(null, { status: 400 });
        const original = catalogue.find((p) => p.id === id);
        if (original?.details && changes.details) {
          for (const k of ["Weight", "Packaging Size", "Grade"]) {
            const val = (
              original.details as Record<string, string | undefined>
            )[k];
            if (val) changes.details[k] = val;
          }
        }
        s.changes[id] = changes;
      }
    }
    saveSettings(s);
  }
  return reply();
}
