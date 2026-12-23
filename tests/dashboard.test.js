const test = require("node:test");
const assert = require("node:assert/strict");
const { buildDashboardPayload_, buildMateriBand_ } = require("../dashboard.gs");

const base = () => ({
  coaches: [
    { "Coach Name": "Ani", "Email (Google Account)": "Ani@Mail.com", Status: "Active" },
    { "Coach Name": "Budi", "Email (Google Account)": "budi@mail.com", Status: "Active" },
    { "Coach Name": "Cici", "Email (Google Account)": "cici@mail.com", Status: "Inactive" }
  ],
  availability: [{ "Coach Email": "ani@mail.com", Hari: "Sabtu" }, { "Coach Email": "budi@mail.com", Hari: "Minggu" }],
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
  assert.equal(p.syncedAt, "2026-12-23 10:00");
});

test("cabang dan config ikut utuh", () => {
  const p = buildDashboardPayload_("ani@mail.com", base(), "t");
  assert.equal(p.branches[0].Alamat, "Jl. A");
  assert.equal(p.config[0].Key, "sop_trial");
});

test("materi: Term 1 Builder memakai alur bernomor dan target dari misi_hari_ini", () => {
  const out = buildMateriBand_([{
    unique_code: "ROBO_B_T1_S04", mission_title: "Sensor", pedagogy_flow: "1. Diskusi\n2. Praktik\n3. Refleksi",
    learning_objective: "1. Paham sensor\n2. Pakai variabel", misi_hari_ini: "• Robot berhenti 10 cm\n• Robot mundur",
    link_lesson_plan: "ID: https://a/id\nEN: https://a/en", status_lesson_plan: "LAMA", link_deck: "BELUM ADA", link_challenge_card: "https://card"
  }]);
  const s = out["Term 1"].S04;
  assert.equal(s.code, "ROBO_B_T1_S04");
  assert.equal(s.misi, "Misi 2");
  assert.deepEqual(s.alur, ["Diskusi", "Praktik", "Refleksi"]);
  assert.deepEqual(s.los, ["Paham sensor", "Pakai variabel"]);
  assert.deepEqual(s.target, ["Robot berhenti 10 cm", "Robot mundur"]);
  assert.deepEqual(s.lp, { id: "https://a/id", en: "https://a/en" });
  assert.equal(s.lpOld, true);
  assert.equal(s.deck, "");
  assert.equal(s.card, "https://card");
  assert.equal(s.draft, undefined);
});

test("materi: Term 2 ditandai draf, label draf dibuang, alur kosong", () => {
  const out = buildMateriBand_([{
    unique_code: "ROBO_E_T2_S01", mission_title: "Jalan", pedagogy_flow: "Misi 1 (S01–S03) | Quick-Win",
    learning_objective: "Satu tujuan", mastery_gate: "TARGET DRAF (belum lulus pilot): Robot lurus 1 m", link_lesson_plan: ""
  }, { unique_code: "bukan-kode", mission_title: "abaikan" }]);
  const s = out["Term 2"].S01;
  assert.equal(s.draft, true);
  assert.deepEqual(s.alur, []);
  assert.deepEqual(s.target, ["Robot lurus 1 m"]);
  assert.equal(s.misi, "Misi 1");
  assert.deepEqual(Object.keys(out), ["Term 2"]);
});
