import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { products as catalogue } from "../data/product";
import team from "./team.json";
import { type Product, type Settings, type Lead } from "./trade";

type SqliteDb = {
  exec: (sql: string) => void;
  prepare: (sql: string) => {
    get: (...args: unknown[]) => Record<string, unknown> | undefined;
    all: (...args: unknown[]) => Record<string, unknown>[];
    run: (...args: unknown[]) => { changes: number };
  };
};

let store: SqliteDb | null | undefined;
let memorySettings: Settings = { team, changes: {} };
const memoryLeads: Lead[] = [];

function db(): SqliteDb | null {
  if (store !== undefined) return store;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { DatabaseSync } = require("node:sqlite") as {
      DatabaseSync: new (path: string) => SqliteDb;
    };
    const defaultDir = process.env.VERCEL
      ? join("/tmp", "videha-data")
      : join(process.cwd(), "data");
    const dir = process.env.DATA_DIR || defaultDir;
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const instance = new DatabaseSync(join(dir, "videha.sqlite"));
    instance.exec(
      "PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS leads(ref TEXT PRIMARY KEY, content TEXT NOT NULL);CREATE TABLE IF NOT EXISTS settings(id INTEGER PRIMARY KEY,content TEXT NOT NULL)",
    );
    store = instance;
  } catch {
    store = null;
  }
  return store;
}

export function settings(): Settings {
  try {
    const conn = db();
    if (!conn) return memorySettings;
    const row = conn.prepare("SELECT content FROM settings WHERE id=1").get();
    return row ? JSON.parse(String(row.content)) : { team, changes: {} };
  } catch {
    return memorySettings;
  }
}

export function products(s = settings()): Product[] {
  return catalogue.map((p) => ({ ...p, ...s.changes[p.id] }));
}

export function saveSettings(s: Settings) {
  memorySettings = s;
  try {
    const conn = db();
    if (!conn) return;
    conn
      .prepare("INSERT OR REPLACE INTO settings VALUES (1,?)")
      .run(JSON.stringify(s));
  } catch {
    // Ignore write failures on ephemeral/read-only runtimes
  }
}

export function inbox(): Lead[] {
  try {
    const conn = db();
    if (!conn) return [...memoryLeads];
    return conn
      .prepare("SELECT content FROM leads ORDER BY rowid DESC")
      .all()
      .map((row) => JSON.parse(String(row.content)));
  } catch {
    return [...memoryLeads];
  }
}

export function saveLead(r: Lead) {
  memoryLeads.unshift(r);
  try {
    const conn = db();
    if (!conn) return;
    conn
      .prepare("INSERT INTO leads VALUES (?,?)")
      .run(r.ref, JSON.stringify(r));
  } catch {
    // Fallback already saved in memoryLeads
  }
}

export function updateStatus(ref: string, status: string) {
  const item = memoryLeads.find((l) => l.ref === ref);
  if (item) item.status = status;
  try {
    const conn = db();
    if (!conn) return item ? 1 : 0;
    return conn
      .prepare(
        "UPDATE leads SET content=json_set(content,'$.status',?) WHERE ref=?",
      )
      .run(status, ref).changes;
  } catch {
    return item ? 1 : 0;
  }
}
