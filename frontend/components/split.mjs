// Use: node split.mjs path/to/your-file.tsx   (writes Sections.tsx beside it)
import fs from "node:fs";
import path from "node:path";

const file = process.argv[2];
let src = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");

const cut = (name) => {
  src = src.replace(
    new RegExp(
      `export function ${name}\\([\\s\\S]*?(?=export function |$(?![\\s\\S]))`,
    ),
    "",
  );
};
cut("Footer");
cut("Process");

// About us: remove stats and eyebrow
src = src.replace(
  /\s*<div className="counterRow">[\s\S]*?(?=\s*<div className="companyblock">)/,
  "",
);
src = src.replace(/\s*<div className="tag">About us · Pune, India<\/div>/, "");
src = src.replace(
  "CompanyIntro({ count }: { count: number })",
  "CompanyIntro()",
);

// Move the "Global delivery" link to the end
const link = src.match(
  /\s*<a className="" href="#presence">[\s\S]*?<\/a>/,
)?.[0];
if (link)
  src = src
    .replace(link, "")
    .replace(/(href="#team">[\s\S]*?<\/a>)/, `$1${link}`);

src += `\nexport { Footer } from "./Footer";\nexport { Process } from "./Process";\n`;
fs.writeFileSync(path.join(path.dirname(file), "Sections.tsx"), src);
console.log("Sections.tsx ready");
