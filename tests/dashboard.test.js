const test = require("node:test");
const assert = require("node:assert/strict");
const { buildDashboardPayload_ } = require("../dashboard.gs");

const base = () => ({
  coaches: [
    { "Coach Name": "Ani", "Email (Google Account)": "Ani@Mail.com", Status: "Active" },
    { "Coach Name": "Budi", "Email (Google Account)": "budi@mail.com", Status: "Active" },
    { "Coach Name": "Cici", "Email (Google Account)": "cici@mail.com", Status: "Inactive" }
  ],
  availability: [{ "Coach Email": "ani@mail.com", Hari: "Sabtu" }, { "Coach Email": "budi@mail.com", Hari: "Minggu" }],
  hpAvailability: [{ "Coach Name": "Ani", Week: "Week 1" }, { "Coach Name": "Budi", Week: "Week 1" }],
  classes: [
    { "Class Code": "A-1", "Coach Email (Auto)": "ani@mail.com", "Coach Name": "Ani" },
    { "Class Code": "B-1", "Coach Email (Auto)": "", "Coach Name": "Budi" },
    { "Class Code": "A-2", "Coach Email (Auto)": "", "Coach Name": "Ani" }
  ],
  students: [{ "Class Code": "A-1", "Student Full Name": "X" }, { "Class Code": "B-1", "Student Full Name": "Y" }],
  attendance: [{ "Class Code": "A-1", Session: "S01" }, { "Class Code": "B-1", Session: "S01" }],
  branches: [{ "Branch Name": "Bekasi", Alamat: "Jl. A" }],
  config: [{ Key: "sop_trial", "ID Publish to web": "2PACX" }]
});

test("email kosong ditolak", () => assert.equal(buildDashboardPayload_("  ", base(), "t").ok, false));
test("email tidak terdaftar ditolak", () => assert.equal(buildDashboardPayload_("x@mail.com", base(), "t").ok, false));
test("coach nonaktif ditolak", () => assert.equal(buildDashboardPayload_("cici@mail.com", base(), "t").ok, false));
test("email tidak peka huruf besar", () => assert.equal(buildDashboardPayload_("ANI@mail.com", base(), "t").ok, true));

test("hanya data milik coach itu yang keluar", () => {
  const p = buildDashboardPayload_("ani@mail.com", base(), "2026-12-23 10:00");
  assert.deepEqual(p.coaches.map(c => c["Coach Name"]), ["Ani"]);
  assert.deepEqual(p.classes.map(c => c["Class Code"]).sort(), ["A-1", "A-2"]);
  assert.deepEqual(p.students.map(s => s["Class Code"]), ["A-1"]);
  assert.deepEqual(p.attendance.map(a => a["Class Code"]), ["A-1"]);
  assert.deepEqual(p.availability.map(a => a.Hari), ["Sabtu"]);
  assert.deepEqual(p.hpAvailability.map(a => a["Coach Name"]), ["Ani"]);
  assert.equal(p.syncedAt, "2026-12-23 10:00");
});

test("cabang dan config ikut utuh", () => {
  const p = buildDashboardPayload_("ani@mail.com", base(), "t");
  assert.equal(p.branches[0].Alamat, "Jl. A");
  assert.equal(p.config[0].Key, "sop_trial");
});
