import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import data from "./catalogue.json";
import team from "./team.json";
import { type Product, type Settings, type Lead } from "./trade";

let store: DatabaseSync | undefined;
function db() {
  if (!store) {
    const dir = process.env.DATA_DIR || join(process.cwd(), "data");
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    store = new DatabaseSync(join(dir, "videha.sqlite"));
    store.exec(
      "PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS leads(ref TEXT PRIMARY KEY, content TEXT NOT NULL);CREATE TABLE IF NOT EXISTS settings(id INTEGER PRIMARY KEY,content TEXT NOT NULL)",
    );
  }
  return store;
}
export function settings(): Settings {
  const row = db().prepare("SELECT content FROM settings WHERE id=1").get();
  return row ? JSON.parse(String(row.content)) : { team, changes: {} };
}
export function products(s = settings()): Product[] {
  return data.map((p) => ({ ...p, ...s.changes[p.id] }));
}
export function saveSettings(s: Settings) {
  db()
    .prepare("INSERT OR REPLACE INTO settings VALUES (1,?)")
    .run(JSON.stringify(s));
}
export function inbox(): Lead[] {
  return db()
    .prepare("SELECT content FROM leads ORDER BY rowid DESC")
    .all()
    .map((row) => JSON.parse(String(row.content)));
}
export function saveLead(r: Lead) {
  db().prepare("INSERT INTO leads VALUES (?,?)").run(r.ref, JSON.stringify(r));
}
export function updateStatus(ref: string, status: string) {
  return db()
    .prepare(
      "UPDATE leads SET content=json_set(content,'$.status',?) WHERE ref=?",
    )
    .run(status, ref).changes;
}
