// Play-test for the deal finder: data invariants + filter/sort behaviour.
// Run: node --test tests/play.test.js   (from the repo root)
import test from "node:test";
import assert from "node:assert/strict";
import { DEALS, CATEGORIES, STORES, SIGNALS } from "../app/deals.js";
import { dealDiscount, dealSaving, applyFilters, sortDeals, formatMoney } from "../app/dealmath.js";

const F = (over = {}) => ({
  q: "", cat: "All", store: "All", band: "any", real: false, sort: "discount", ...over,
});

test("28 deals, unique ids and names", () => {
  assert.equal(DEALS.length, 28);
  assert.equal(new Set(DEALS.map((d) => d.id)).size, 28);
  assert.equal(new Set(DEALS.map((d) => d.name)).size, 28);
});

test("every deal has sane prices, links, category, store, signal and evidence", () => {
  for (const d of DEALS) {
    assert.ok(d.sale > 0 && d.usual > d.sale, `#${d.id} prices sane`);
    const off = dealDiscount(d);
    assert.ok(Number.isInteger(off) && off >= 9 && off <= 63, `#${d.id} discount ${off}`);
    assert.ok(d.link.startsWith("https://"), `#${d.id} store link https`);
    assert.ok(d.sourceUrl.startsWith("https://"), `#${d.id} source link https`);
    assert.ok(CATEGORIES.includes(d.category), `#${d.id} category known`);
    assert.ok(STORES.includes(d.store), `#${d.id} store known`);
    assert.ok(SIGNALS[d.signal], `#${d.id} signal known`);
    assert.ok(d.checked && d.source && d.note.length > 20, `#${d.id} fields present`);
  }
});

test("coverage: 8 categories, 4 stores, signals 15/10/3", () => {
  assert.equal(new Set(DEALS.map((d) => d.category)).size, 8);
  assert.equal(new Set(DEALS.map((d) => d.store)).size, 4);
  const sig = {};
  DEALS.forEach((d) => (sig[d.signal] = (sig[d.signal] || 0) + 1));
  assert.deepEqual(sig, { real: 15, good: 10, small: 3 });
});

test("total saving is $4,237.01", () => {
  const tot = DEALS.reduce((a, d) => a + dealSaving(d), 0);
  assert.equal(formatMoney(tot), "$4,237.01");
});

test("filters: real-only, category, store, discount band, search, no-match", () => {
  assert.equal(applyFilters(DEALS, F({ real: true })).length, 15);
  assert.equal(applyFilters(DEALS, F({ cat: "Home & kitchen" })).length, 7);
  assert.equal(applyFilters(DEALS, F({ store: "Macy's" })).length, 5);
  assert.equal(applyFilters(DEALS, F({ band: "40" })).length, 16);
  assert.equal(applyFilters(DEALS, F({ band: "25" })).length, 9);
  assert.equal(applyFilters(DEALS, F({ band: "under25" })).length, 3);
  assert.equal(applyFilters(DEALS, F({ q: "lego" })).length, 2);
  assert.equal(applyFilters(DEALS, F({ q: "dyson" })).length, 2);
  assert.equal(applyFilters(DEALS, F({ q: "zzzz" })).length, 0);
  assert.equal(applyFilters(DEALS, F({ cat: "Fashion", real: true })).length, 2);
});

test("sorts: discount, saving, price", () => {
  const byDiscount = sortDeals(DEALS, "discount");
  assert.equal(byDiscount[0].id, 19); // Circulon, 63%
  assert.equal(dealDiscount(byDiscount[0]), 63);
  const bySaving = sortDeals(DEALS, "saving");
  assert.equal(bySaving[0].id, 8); // HP OmniBook, $350.00 saved
  const cheapest = sortDeals(DEALS, "price-asc");
  assert.equal(cheapest[0].sale, 29.99);
  const priciest = sortDeals(DEALS, "price-desc");
  assert.equal(priciest[0].sale, 1049);
});
