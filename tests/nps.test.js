const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const ctx = { CONFIG: { SCHEDULE_SPREADSHEET_ID: "x" }, nowWibStr: () => "2026-12-21 13:30:00" };
vm.runInNewContext(fs.readFileSync(__dirname + "/../nps.gs", "utf8"), ctx);
const id = "12345678-1234-4123-8123-123456789abc";
const ok = { attempt: id, materi: "Robot Pendayung", stars: [null, 4, 5, null, 3], difficulty: "Pas", practice: "Cukup", message: "=1+1", idea: "robot kereta" };
function fakeSheet(rows) {
  return {
    getLastRow: () => rows.length + 1,
    getRange: () => ({ getDisplayValues: () => rows.map(r => [r[0]]) }),
    appendRow: r => rows.push(r),
    getParent: () => ({})
  };
}
test("kolom header cocok dengan 5 bintang dan 13 kolom", () => {
  assert.equal(vm.runInContext("NPS_HEADERS.length", ctx), 13);
  assert.equal(vm.runInContext("NPS_RATING_HEADERS.length", ctx), 5);
});
test("bintang tak disentuh jadi 5 dan nomornya dicatat, teks diawali = jadi teks biasa", () => {
  const rows = [];
  ctx.npsSheet_ = () => fakeSheet(rows);
  ctx.npsRekapSheet_ = () => {};
  assert.deepEqual({ ...ctx.handleSubmitNps(ok) }, { ok: true });
  assert.equal(rows.length, 1);
  assert.deepEqual([...rows[0].slice(3, 8)], [5, 4, 5, 5, 3]);
  assert.equal(rows[0][12], "1, 4");
  assert.equal(rows[0][10], "'=1+1");
});
test("kirim ulang ID yang sama tidak menambah baris", () => {
  const rows = [[id]];
  ctx.npsSheet_ = () => fakeSheet(rows);
  assert.equal(ctx.handleSubmitNps(ok).ok, true);
  assert.equal(rows.length, 1);
});
test("input tidak valid ditolak", () => {
  ctx.npsSheet_ = () => { throw new Error("tidak boleh dipanggil"); };
  for (const bad of [{ ...ok, attempt: "x" }, { ...ok, materi: "Lain" }, { ...ok, stars: [1, 2, 3] }, { ...ok, stars: [0, 1, 1, 1, 1] },
    { ...ok, difficulty: "?" }, { ...ok, practice: "" }]) assert.equal(ctx.handleSubmitNps(bad).ok, false);
});
