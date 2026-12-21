import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  pick,
  price,
  detail,
  valid,
  combine,
  contactOK,
  totals,
  groupIds,
} from "../lib/trade.ts";
const products = JSON.parse(fs.readFileSync("lib/catalogue.json", "utf8"));
const x = (i, qty) => ({ ...pick(products, i), qty });
const line = (item) => detail(products, item);
test("All catalogue images and orderable options", () => {
  assert.equal(products.length, 49);
  assert.equal(new Set(products.map((p) => p.id)).size, 49);
  assert.deepEqual(
    [0, 1, 2, 3].map((g) => groupIds(products, g).length),
    [22, 20, 3, 4],
  );
  products.forEach((p, id) => {
    assert.ok(fs.existsSync("public" + p.image));
    p.grades.forEach((_, grade) =>
      p.packs.forEach((_, pack) => {
        const a = { id, pack, grade, qty: 1 },
          min = price(products, a).minimum;
        assert.ok(valid(products, { ...a, qty: min }));
        assert.equal(valid(products, { ...a, qty: min - 1 }), false);
      }),
    );
  });
});
test("Combined estimates use rate bands and respect quantities", () => {
  assert.equal(line(x(11, 100)).amount, "₹52,000–₹62,000");
  assert.equal(line(x(11, 300)).amount, "₹1,56,000–₹1,86,000");
  assert.equal(
    totals([line(x(11, 100)), line(x(12, 150))]).amount,
    "₹1,24,000–₹1,47,500",
  );
  const sum = totals([line(x(11, 100)), line(x(4, 2))]);
  assert.equal(sum.label, "Priced items");
  assert.equal(sum.pending, 1);
  assert.equal(sum.weight, "102 kg");
  assert.equal(line(x(0, 100)).amount, line(x(11, 100)).amount);
});
test("Separate block, pouch, custom pack and mixed box conversions", () => {
  assert.equal(line(x(19, 100)).total, 65000);
  assert.equal(line(x(4, 1)).packing, "10 packs × 100 g = 1 kg");
  assert.match(line(x(11, 115)).packing, /5 kg remaining/);
  assert.match(line({ ...x(4, 5), pack: 3, grams: 250 }).packing, /20 packs/);
  assert.equal(line({ ...x(4, 3), mix: [1, 1, 1, 1] }).total, 1200);
  assert.equal(valid(products, { ...x(4, 1), mix: [0, 1, 1, 1] }), false);
  assert.equal(valid(products, x(11, 99)), false);
  assert.equal(valid(products, x(4, 1.5)), false);
  assert.equal(valid(products, x(4, 100000)), false);
});
test("Add increments, quick quote updates, different grades stay separate", () => {
  const items = [x(11, 100)];
  assert.equal(combine(items, x(11, 300))[0].qty, 400);
  assert.equal(combine(items, x(11, 300), true)[0].qty, 300);
  assert.equal(combine(items, x(12, 300)).length, 2);
  assert.equal(items[0].qty, 100);
});
test("Minimal contact validation", () => {
  assert.ok(contactOK("test@example.com"));
  assert.ok(contactOK("+91 99999 00000"));
  assert.ok(!contactOK("xx"));
  assert.ok(!contactOK("123"));
});
