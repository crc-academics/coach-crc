/**
 * Backend Dashboard Ruang Coach (baca saja).
 *
 * GET ?action=dashboardData&email=<email coach>
 * Membaca SSOT 2 (data coach) dan SSOT 4 (data kelas) saat itu juga, lalu mengirim
 * hanya data milik coach yang login: profil, availability, kelas, murid, absensi SCMS.
 * Seluruh cabang ikut dikirim karena dipakai untuk kontak SA dan alamat.
 * Kontak orang tua tidak pernah dikirim.
 *
 * Aturan sumber data: ruangan, SA, alamat (kolom Alamat), jadwal, murid, availability, dan
 * ID slide SOP (tab Dashboard_Config) semuanya diedit di sheet. Tidak ada yang disalin ke kode.
 */

const DASH_CONFIG = {
  SSOT2_ID: "1gn0LFna8A3FnXSROIhzFHyMjsvcXdqPDSr4hzX_3IHU", // SSOT 2 - CRC Coach Data
  SSOT4_ID: "1lUHKZLq2naBPvIZ8pv7b0A4hAEZiZxlvcL7yAvsJUf0", // SSOT 4 - CRC Class Tracker
  // tab -> [spreadsheet, kolom terakhir, baris terakhir]
  TABS: {
    coaches: ["SSOT2", "Data_Coach", 20, 50],
    availability: ["SSOT2", "Coach_Availability", 11, 500],
    hpAvailability: ["SSOT2", "HP_Coach_Availability", 11, 300],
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
function dashReadTab_(spreadsheet, tabName, maxCols, maxRows) {
  const sh = spreadsheet.getSheetByName(tabName);
  if (!sh) return [];
  const rows = Math.min(sh.getLastRow(), maxRows);
  const cols = Math.min(sh.getLastColumn(), maxCols);
  if (rows < 2 || cols < 1) return [];
  const values = sh.getRange(1, 1, rows, cols).getDisplayValues();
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
    hpAvailability: t.hpAvailability.filter(function (r) { return r["Coach Name"] === name; }),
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
  tables.hpAvailability = tables.hpAvailability.filter(function (r) { return r["Coach Name"]; });
  const now = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm");
  return buildDashboardPayload_(email, tables, now);
}

if (typeof module !== "undefined") module.exports = { buildDashboardPayload_: buildDashboardPayload_ };
