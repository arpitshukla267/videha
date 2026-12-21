/* Run after npm run build. This test never opens the store's real database. */
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:net";
import { once } from "node:events";
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";

const dir = mkdtempSync(join(tmpdir(), "videha-test-"));
const key = randomBytes(32).toString("hex");
const socket = createServer().listen(0, "127.0.0.1");
await once(socket, "listening");
const port = socket.address().port;
await new Promise((done) => socket.close(done));
const base = "http://127.0.0.1:" + port;
const service = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    String(port),
  ],
  {
    env: {
      ...process.env,
      DATA_DIR: dir,
      ADMIN_KEY: key,
      NEXT_TELEMETRY_DISABLED: "1",
    },
    stdio: "inherit",
  },
);
const admin = (body) =>
  fetch(base + "/api/admin", {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
const create = (body) =>
  fetch(base + "/api/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
try {
  let ready = false;
  for (let i = 0; i < 80 && !ready && service.exitCode === null; i++) {
    try {
      ready = (await fetch(base + "/api/admin")).status === 401;
    } catch {
      await delay(125);
    }
  }
  assert.ok(ready);
  assert.deepEqual((await (await admin()).json()).leads, []);
  const body = {
    data: { name: "Local test buyer", contact: "buyer@example.com" },
    items: [
      { id: 11, qty: 300, pack: 0, grade: 0 },
      { id: 12, qty: 100, pack: 0, grade: 0 },
    ],
    amounts: ["₹1,56,000–₹1,86,000", "₹48,000–₹57,000"],
  };
  assert.equal(
    (await create({ ...body, items: [{ ...body.items[0], qty: 50 }] })).status,
    400,
  );
  assert.equal((await create({ ...body, amounts: ["₹1"] })).status, 409);
  const response = await create(body);
  assert.equal(response.status, 201);
  const lead = await response.json();
  assert.deepEqual(
    lead.lines.map((l) => l.amount),
    body.amounts,
  );
  assert.equal(
    (await admin({ type: "status", ref: lead.ref, status: "Quoted" })).status,
    200,
  );
  const change = {
    type: "product",
    id: "4-suta-classic-fox-nuts",
    min: 250,
    max: 290,
    moq: 120,
    summary: "Test",
    description: "Test",
  };
  assert.equal((await admin(change)).status, 200);
  assert.equal((await create(body)).status, 409);
  const next = await (await admin()).json();
  assert.equal(next.leads.length, 1);
  assert.equal(next.leads[0].status, "Quoted");
  assert.equal(next.leads[0].data.contact, body.data.contact);
  assert.equal(next.leads[0].lines[0].amount, body.amounts[0]);
  assert.equal(next.settings.changes[change.id].moq, 120);
  assert.equal((await admin({ type: "reset", id: change.id })).status, 200);
  assert.equal(
    (await admin({ type: "team", team: { ...next.settings.team, count: "7" } }))
      .status,
    200,
  );
  assert.equal((await (await admin()).json()).settings.team.count, "7");
  const single = {
    ...body,
    scope: "single",
    items: body.items.slice(0, 1),
    amounts: body.amounts.slice(0, 1),
  };
  assert.equal((await create({ ...body, scope: "single" })).status, 400);
  const accepted = await create(single);
  assert.equal(accepted.status, 201);
  const saved = await accepted.json();
  assert.equal(saved.scope, "single");
  assert.deepEqual(saved.items, single.items);
  const entry = (await (await admin()).json()).leads.find(
    (l) => l.ref === saved.ref,
  );
  assert.equal(entry.lines.length, 1);
  assert.equal(entry.lines[0].amount, single.amounts[0]);
  const html = await (await fetch(base + "/")).text();
  assert.ok(
    !html.includes(lead.ref) &&
      !html.includes(key) &&
      !html.includes(body.data.contact),
  );
  console.log(
    "PASS single and multi-product enquiries, local inbox, rate changes, quote snapshots, company profile, server validation and admin access",
  );
} finally {
  if (service.exitCode === null) {
    const end = once(service, "exit");
    service.kill();
    await end;
  }
  rmSync(dir, { recursive: true, force: true });
}
