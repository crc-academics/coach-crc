/**
 * Backend Dashboard Ruang Coach (baca saja).
 *
 * GET ?action=dashboardData&email=<email coach>
 * Membaca SSOT 2 (data coach) dan SSOT 4 (data kelas) saat itu juga, lalu mengirim
 * hanya data milik coach yang login: profil, availability, kelas, murid, absensi SCMS.
 * Seluruh cabang ikut dikirim karena dipakai untuk kontak SA dan alamat.
 * Kontak orang tua tidak pernah dikirim.
 *
 * GET ?action=dashboardMateri&email=<email coach> mengirim katalog kurikulum dari SSOT 1
 * (tab B2C_Robotics_Builder dan B2C_Robotics_Engineer), hanya untuk email coach aktif.
 *
 * Aturan sumber data: ruangan, SA, alamat (kolom Alamat), jadwal, murid, availability, dan
 * ID slide SOP (tab Dashboard_Config) semuanya diedit di sheet. Tidak ada yang disalin ke kode.
 */

const DASH_CONFIG = {
  SSOT2_ID: "1gn0LFna8A3FnXSROIhzFHyMjsvcXdqPDSr4hzX_3IHU", // SSOT 2 - CRC Coach Data
  SSOT4_ID: "1lUHKZLq2naBPvIZ8pv7b0A4hAEZiZxlvcL7yAvsJUf0", // SSOT 4 - CRC Class Tracker
  SSOT1_ID: "15Iiqozwsci2vp1lJohLI3BumKVPxq8SJfp_hgcyDueg", // SSOT 1 - Robotic Curriculum
  // tab -> [spreadsheet, kolom terakhir, baris terakhir]
  TABS: {
    coaches: ["SSOT2", "Data_Coach", 20, 50],
    availability: ["SSOT2", "Coach_Availability", 11, 500],
    classes: ["SSOT4", "Class_Database", 16, 100],
    students: ["SSOT4", "Student_Active", 14, 500],
    attendance: ["SSOT4", "SCMS_Attendance", 7, 3000],
    branches: ["SSOT4", "CRC_Branches", 14, 20],
    config: ["SSOT4", "Dashboard_Config", 4, 30]
  },
  DROP: ["Parent WA / Phone", "Parent Email", "Phone / WA"]
};

function dashTrim_(v) { return String(v == null ? "" : v).trim(); }

/** Baca satu tab jadi array objek berkunci header (baris 1). Nilai memakai teks seperti tampil di sheet. */
function dashReadTab_(spreadsheet, tabName, maxCols, maxRows, headerRow) {
  headerRow = headerRow || 1;
  const sh = spreadsheet.getSheetByName(tabName);
  if (!sh) return [];
  const rows = Math.min(sh.getLastRow(), maxRows);
  const cols = Math.min(sh.getLastColumn(), maxCols);
  if (rows <= headerRow || cols < 1) return [];
  const values = sh.getRange(headerRow, 1, rows - headerRow + 1, cols).getDisplayValues();
  const head = values[0].map(dashTrim_);
  const out = [];
  for (let i = 1; i < values.length; i++) {
    const rec = {};
    let any = false;
    for (let c = 0; c < head.length; c++) {
      const h = head[c];
      if (!h || DASH_CONFIG.DROP.indexOf(h) !== -1) continue;
      const v = dashTrim_(values[i][c]);
      rec[h] = v;
      if (v) any = true;
    }
    if (any) out.push(rec);
  }
  return out;
}

/**
 * Fungsi murni: dari semua tabel mentah jadi payload satu coach.
 * Dipisah dari akses sheet supaya bisa diuji tanpa Apps Script.
 */
function buildDashboardPayload_(email, t, nowText) {
  const mail = dashTrim_(email).toLowerCase();
  if (!mail) return { ok: false, message: "Isi email Akademia kamu." };

  const coach = t.coaches.filter(function (c) {
    return dashTrim_(c["Email (Google Account)"]).toLowerCase() === mail && c["Coach Name"] && c.Status !== "Inactive";
  })[0];
  if (!coach) return { ok: false, message: "Email belum terdaftar sebagai coach aktif." };

  const name = coach["Coach Name"];
  const classes = t.classes.filter(function (c) {
    return c["Class Code"] && (dashTrim_(c["Coach Email (Auto)"]).toLowerCase() === mail || c["Coach Name"] === name);
  });
  const codes = {};
  classes.forEach(function (c) { codes[c["Class Code"]] = true; });

  return {
    ok: true,
    syncedAt: nowText,
    coaches: [coach],
    availability: t.availability.filter(function (a) { return dashTrim_(a["Coach Email"]).toLowerCase() === mail; }),
    classes: classes,
    students: t.students.filter(function (s) { return codes[s["Class Code"]]; }),
    attendance: t.attendance.filter(function (a) { return codes[a["Class Code"]]; }),
    branches: t.branches,
    config: t.config
  };
}

function handleDashboardData(email) {
  const books = {
    SSOT2: SpreadsheetApp.openById(DASH_CONFIG.SSOT2_ID),
    SSOT4: SpreadsheetApp.openById(DASH_CONFIG.SSOT4_ID)
  };
  const tables = {};
  Object.keys(DASH_CONFIG.TABS).forEach(function (key) {
    const def = DASH_CONFIG.TABS[key];
    tables[key] = dashReadTab_(books[def[0]], def[1], def[2], def[3]);
  });
  const now = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm");
  return buildDashboardPayload_(email, tables, now);
}

/* ---------------- Katalog kurikulum (SSOT 1) ---------------- */

function dashLines_(text) {
  return String(text || "").split(/\r?\n/).map(function (raw) {
    return raw.replace(/^\s*(\d+[.)]|[\u2022\-\u2013])\s*/, "").trim();
  }).filter(function (x) { return x; });
}

function dashLink_(text) {
  const t = dashTrim_(text);
  return (!t || t.toUpperCase() === "BELUM ADA" || t === "-") ? "" : t;
}

function dashLessonPlan_(text) {
  const out = { id: "", en: "" };
  const re = /(ID|EN):\s*(\S+)/g;
  let m;
  let any = false;
  while ((m = re.exec(String(text || ""))) !== null) { out[m[1].toLowerCase()] = m[2]; any = true; }
  if (!any && dashLink_(text)) out.id = dashLink_(text);
  return out;
}

/**
 * Fungsi murni: baris tab B2C_Robotics_Builder / _Engineer (berkunci header) jadi struktur katalog
 * { "Term 1": { S01: {...} } } yang dipakai dashboard.
 */
function buildMateriBand_(rows) {
  const terms = {};
  rows.forEach(function (r) {
    const m = /^ROBO_[BE]_T([1-4])_S(\d\d)$/.exec(dashTrim_(r.unique_code));
    if (!m) return;
    const termNo = Number(m[1]);
    const n = Number(m[2]);
    const flow = dashTrim_(r.pedagogy_flow);
    const alur = termNo === 1 ? dashLines_(flow) : [];
    const target = String(r.misi_hari_ini || r.mastery_gate || "").replace(/^\s*TARGET DRAF[^:]*:\s*/i, "");
    const key = "Term " + termNo;
    terms[key] = terms[key] || {};
    const rec = {
      code: dashTrim_(r.unique_code),
      misi: "Misi " + (Math.floor((n - 1) / 3) + 1), // 4 mission x 3 sesi, challenge di S03/S06/S09/S12
      title: dashTrim_(r.mission_title),
      los: dashLines_(r.learning_objective),
      alur: alur.length >= 2 ? alur : [],
      target: dashLines_(target),
      lp: dashLessonPlan_(r.link_lesson_plan),
      lpOld: /^LAMA/i.test(dashTrim_(r.status_lesson_plan)),
      deck: dashLink_(r.link_deck),
      card: dashLink_(r.link_challenge_card),
      printables: dashLink_(r.link_printables),
      video: dashLink_(r.explainer_video)
    };
    if (termNo > 1) rec.draft = true; // target Term 2-4 belum lulus pilot
    terms[key]["S" + (n < 10 ? "0" : "") + n] = rec;
  });
  return terms;
}

function handleDashboardMateri(email) {
  const mail = dashTrim_(email).toLowerCase();
  const coaches = dashReadTab_(SpreadsheetApp.openById(DASH_CONFIG.SSOT2_ID), "Data_Coach", 20, 50);
  const ok = coaches.some(function (c) {
    return dashTrim_(c["Email (Google Account)"]).toLowerCase() === mail && c["Coach Name"] && c.Status !== "Inactive";
  });
  if (!ok) return { ok: false, message: "Email belum terdaftar sebagai coach aktif." };
  const book = SpreadsheetApp.openById(DASH_CONFIG.SSOT1_ID);
  // Baris 1 = judul bagian, baris 2 = nama kolom
  return {
    ok: true,
    syncedAt: Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm"),
    materi: {
      Builder: buildMateriBand_(dashReadTab_(book, "B2C_Robotics_Builder", 28, 100, 2)),
      Engineer: buildMateriBand_(dashReadTab_(book, "B2C_Robotics_Engineer", 28, 100, 2))
    }
  };
}

if (typeof module !== "undefined") module.exports = { buildDashboardPayload_: buildDashboardPayload_, buildMateriBand_: buildMateriBand_ };
