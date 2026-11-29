// Tests for lib/common-foods.js (built-in per-100 g estimates + search).
const test = require("node:test");
const assert = require("node:assert");
const { COMMON_FOODS, searchCommonFoods } = require("../lib/common-foods.js");

test("every entry has sane per-100 g numbers", () => {
  for (const f of COMMON_FOODS) {
    assert.ok(f.name, "name");
    for (const k of ["cal", "p", "c", "f", "fiber", "na"]) {
      assert.ok(Number.isFinite(f[k]) && f[k] >= 0, `${f.name} ${k}`);
    }
    assert.ok(f.p + f.c + f.f <= 101, `${f.name} macros exceed 100 g`);
    // Calories should roughly match 4/4/9 (alcohol & rounding allowed)
    const est = f.p * 4 + f.c * 4 + f.f * 9;
    if (!/beer|wine|glühwein/i.test(f.name)) {
      assert.ok(Math.abs(est - f.cal) <= Math.max(45, f.cal * 0.15), `${f.name}: ${f.cal} vs ${Math.round(est)}`);
    }
  }
});

test("banana bread is found first", () => {
  const r = searchCommonFoods("banana bread");
  assert.equal(r[0].name, "Banana bread");
  assert.equal(r[0].cal, 326);
});

test("partial and German/umlaut queries match", () => {
  assert.equal(searchCommonFoods("banana b")[0].name, "Banana bread");
  assert.ok(searchCommonFoods("brezel").some((f) => /Brezel/.test(f.name)));
  assert.ok(searchCommonFoods("spatzle").some((f) => /Spätzle/.test(f.name)));
  assert.ok(searchCommonFoods("glühwein").length > 0);
});

test("short or unknown queries return nothing", () => {
  assert.deepEqual(searchCommonFoods("b"), []);
  assert.deepEqual(searchCommonFoods("zzzzqx"), []);
});
