import type { MetadataRoute } from "next";
import { base, publicPaths } from "../lib/routes";
export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((p) => ({ url: new URL("/" + p, base).href }));
}
