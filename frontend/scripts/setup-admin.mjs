import { readFileSync, appendFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
const file = ".env.local";
const config = existsSync(file) ? readFileSync(file, "utf8") : "";
if (/^\s*(?:export\s+)?ADMIN_KEY\s*=/m.test(config) || process.env.ADMIN_KEY) {
  console.log(
    "ADMIN_KEY is already defined. Check your local environment. Nothing changed.",
  );
} else {
  appendFileSync(
    file,
    "\nADMIN_KEY=" + randomBytes(32).toString("hex") + "\n",
    { mode: 0o600 },
  );
  console.log(
    "Generated a private ADMIN_KEY in .env.local. Restart Next.js and use this key at /admin.",
  );
}
