/**
 * Google Apps Script — Portal Holiday Program Coach CRC (SSOT Layout Standard)
 * Akun target: ahmadyazid.ruangguru@gmail.com
 *
 * Sumber & Target Data:
 * - SSOT6 Target      : 1sN1tUtBXasz0h8tfncN_t6he_mcsrywl5eCsTdjoJpk
 *   - Tab Academic    : [Dec-26] - Coach Data (2-row grouped SSOT layout, 23 kolom)
 *   - Tab Cabang      : [Dec-26] - Class Data (2-row grouped SSOT layout, 20 kolom)
 *   - Tab Sistem      : _Sync_Schedule, _Log_Availability, _Log_Training (auto-hidden)
 * - SSOT 2 (Master)   : 1gn0LFna8A3FnXSROIhzFHyMjsvcXdqPDSr4hzX_3IHU (tab: Data_Coach)
 * - All Lead Schedule : 1L95EZpUTdzmBKqtGgG99jTHduD01J03ChaaxIVW8bIc (tab: Holiday Program Schedule)
 * - Drive Training    : 13ov5X2ZX27CZIgNgRz1_fqSxRySTihLu
 * - Drive Absen Kelas : 1USPWMdJh_TldVsLJvHn7u3AgtAzZiQEy
 */

const CONFIG = {
  SPREADSHEET_ID: "1sN1tUtBXasz0h8tfncN_t6he_mcsrywl5eCsTdjoJpk",
  COACH_DATA_SHEET_NAME: "[Dec-26] - Coach Data",
  CLASS_DATA_SHEET_NAME: "[Dec-26] - Class Data",
  CLASS_DATA_FALLBACK_GID: 1044030502,

  SYNC_SCHEDULE_SHEET: "_Sync_Schedule",
  LOG_AVAILABILITY_SHEET: "_Log_Availability",
  LOG_TRAINING_SHEET: "_Log_Training",

  SSOT2_COACH_MASTER_ID: "1gn0LFna8A3FnXSROIhzFHyMjsvcXdqPDSr4hzX_3IHU",
  ALL_LEAD_SCHEDULE_ID: "1L95EZpUTdzmBKqtGgG99jTHduD01J03ChaaxIVW8bIc",
  ALL_LEAD_SCHEDULE_TAB: "Holiday Program Schedule",
  ALL_LEAD_SCHEDULE_GID: 513044843,
  // Tab tabel baru (1 baris = 1 sesi): header baris 3, data mulai baris 4, kolom A..K tampil, L..N tersembunyi
  ALL_LEAD_HP_TABLE_TAB: "Jadwal Holiday Program Cabang",
  ALL_LEAD_HP_TABLE_GID: 372893047,
  HP_TABLE_HEADER_ROW: 3,

  TRAINING_DRIVE_FOLDER_ID: "13ov5X2ZX27CZIgNgRz1_fqSxRySTihLu",
  CLASS_DRIVE_FOLDER_ID: "1USPWMdJh_TldVsLJvHn7u3AgtAzZiQEy",

  TIMEZONE: "Asia/Jakarta",
  ENABLE_COACH_GATE: true,
  DATA_START_ROW: 3
};

// Posisi kolom di [Dec-26] - Coach Data (1-based):
// 1:ID, 2:Nama, 3:Email, 4:NoHP, 5:CabangUtama
// 6:CabangDiajukan, 7:JmlSesi, 8:RincianDraft
// 9:BD1 Info, 10:BD1 Foto, 11:BD1 Validasi
// 12:BD2 Info, 13:BD2 Foto, 14:BD2 Validasi
// 15:ED1 Info, 16:ED1 Foto, 17:ED1 Validasi
// 18:ED2 Info, 19:ED2 Foto, 20:ED2 Validasi
// 21:SkorTraining, 22:StatusKelayakan, 23:CatatanKit
const MATERI_LIST = [
  { key: "Builder Day 1", short: "BD1", label: "B-D1", colStart: 9, valCol: 11, colLetter: "K" },
  { key: "Builder Day 2", short: "BD2", label: "B-D2", colStart: 12, valCol: 14, colLetter: "N" },
  { key: "Engineer Day 1", short: "ED1", label: "E-D1", colStart: 15, valCol: 17, colLetter: "Q" },
  { key: "Engineer Day 2", short: "ED2", label: "E-D2", colStart: 18, valCol: 20, colLetter: "T" }
];

const COACH_GROUP_ROW = [
  "1. PROFIL MASTER COACH (AUTO-SYNC SSOT 2)", "", "", "", "",
  "2. KETERSEDIAAN SESI (FORM 1)", "", "",
  "3. BUKTI TRAINING BUILDER (FORM 2)", "", "", "", "", "",
  "4. BUKTI TRAINING ENGINEER (FORM 2)", "", "", "", "", "",
  "5. RINGKASAN KELAYAKAN", "", ""
];

const COACH_DATA_HEADERS = [
  "ID Coach",
  "Nama Lengkap Coach",
  "Email Coach",
  "No. HP / WA",
  "Cabang Utama",
  "Cabang Diajukan",
  "Jml Sesi",
  "Rincian Sesi (Draft) & Catatan",
  "B-D1 Tgl & Cabang",
  "B-D1 Bukti Foto",
  "B-D1 Status",
  "B-D2 Tgl & Cabang",
  "B-D2 Bukti Foto",
  "B-D2 Status",
  "E-D1 Tgl & Cabang",
  "E-D1 Bukti Foto",
  "E-D1 Status",
  "E-D2 Tgl & Cabang",
  "E-D2 Bukti Foto",
  "E-D2 Status",
  "Skor Latihan",
  "Status Siap Assign",
  "Catatan Kendala Kit"
];

const COACH_COL_WIDTHS = [
  82, 185, 205, 125, 195,
  175, 78, 250,
  140, 108, 108, 140, 108, 108,
  140, 108, 108, 140, 108, 108,
  96, 138, 200
];

// Posisi kolom di [Dec-26] - Class Data (1-based, 20 kolom):
// 1:Kode Sesi, 2:Nama Cabang, 3:Minggu, 4:Hari & Tanggal, 5:Jam Jadwal, 6:Komponen Kelas
// 7:Pendaftar (Draft), 8:Coach Lolos Training, 9:Coach Final, 10:No. HP Coach Final
// 11:Status Kehadiran, 12:Tanggal Absen, 13:Jam Aktual, 14:Coach Pengajar, 15:Email Coach,
// 16:Kode Kelas, 17:Foto Kelas (Geotag), 18:Validasi Training, 19:Alasan Beda Jadwal, 20:Timestamp Submit
const CLASS_GROUP_ROW = [
  "1. JADWAL SESI HOLIDAY PROGRAM (AUTO-SYNC ALL LEAD)", "", "", "", "", "",
  "2. PENUGASAN COACH CABANG (ACUAN AGENT)", "", "", "",
  "3. REALISASI & ABSENSI MENGAJAR KELAS (FORM 3)", "", "", "", "", "", "", "", "", ""
];

const CLASS_DATA_HEADERS = [
  "Kode Sesi",
  "Nama Cabang",
  "Minggu",
  "Hari & Tanggal",
  "Jam Jadwal",
  "Komponen Kelas",
  "Pendaftar (Draft)",
  "Coach Lolos Training",
  "Coach Final",
  "No. HP Coach Final",
  "Status Kehadiran",
  "Tanggal Absen",
  "Jam Aktual",
  "Coach yang Mengajar",
  "Email Coach",
  "Kode Kelas",
  "Foto Kelas (Geotag)",
  "Validasi Training",
  "Alasan Jika Beda Jadwal",
  "Timestamp Submit"
];

const CLASS_COL_WIDTHS = [
  132, 215, 148, 145, 115, 132,
  175, 175, 175, 132,
  132, 112, 115, 175, 195, 108, 125, 118, 220, 145
];

const LOG_AVAILABILITY_HEADERS = [
  "Timestamp", "Nama Coach", "Email Coach", "No. HP",
  "Cabang", "Slot_ID", "Week", "Tanggal Sesi", "Jam", "Materi", "Catatan"
];

const LOG_TRAINING_HEADERS = [
  "Timestamp", "Nama Coach", "Email Coach", "Cabang Latihan",
  "Materi", "Tanggal Latihan", "Latihan Bareng", "Link Foto Geotag", "Catatan Kit"
];

const SYNC_SCHEDULE_HEADERS = [
  "Slot_ID", "Nama Cabang", "Week", "Hari & Tanggal Sesi",
  "Jam Jadwal", "Rombel / Komponen Kelas", "Synced At"
];

/* ============================================================================
 * MENU & TRIGGERS
 * ============================================================================ */

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu("CRC Holiday Ops")
      .addItem("1. Rapikan Layout & Sync Semua Data", "setupAllSheets")
      .addItem("2. Sync Jadwal & Master Coach Sekarang", "syncExternalData")
      .addItem("3. Refresh Coach Final di Class Data", "refreshClassAssignments")
      .addSeparator()
      .addItem("Pasang Auto-Sync Tiap 15 Menit", "installSyncTrigger")
      .addToUi();
  } catch (_) {}
}

function onEdit(e) {
  try {
    if (!e || !e.range) return;
    const sheet = e.range.getSheet();
    if (sheet.getName() === CONFIG.COACH_DATA_SHEET_NAME) {
      const col = e.range.getColumn();
      if (col === 11 || col === 14 || col === 17 || col === 20) {
        refreshClassAssignments();
      }
    }
  } catch (_) {}
}

function installSyncTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "syncExternalData") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("syncExternalData").timeBased().everyMinutes(15).create();
}

/* ============================================================================
 * SETUP, MIGRATION & EXTERNAL SYNC
 * ============================================================================ */

function setupAllSheets() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

  const syncSheet = getOrCreateSupportSheet(ss, CONFIG.SYNC_SCHEDULE_SHEET, SYNC_SCHEDULE_HEADERS);
  const availSheet = getOrCreateSupportSheet(ss, CONFIG.LOG_AVAILABILITY_SHEET, LOG_AVAILABILITY_HEADERS);
  const trainSheet = getOrCreateSupportSheet(ss, CONFIG.LOG_TRAINING_SHEET, LOG_TRAINING_HEADERS);

  const coachSheet = prepareCoachDataSheet(ss);
  const classSheet = prepareClassDataSheet(ss);

  const res = syncExternalData();
  organizeWorkbookTabs(ss, [syncSheet, availSheet, trainSheet]);

  return {
    ok: true,
    message: "Layout SSOT berhasil dirapikan dan disinkronkan.",
    coachesSynced: res.coachesSynced,
    slotsSynced: res.slotsSynced
  };
}

function syncExternalData() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const coachSheet = prepareCoachDataSheet(ss);
  const classSheet = prepareClassDataSheet(ss);
  const syncSheet = getOrCreateSupportSheet(ss, CONFIG.SYNC_SCHEDULE_SHEET, SYNC_SCHEDULE_HEADERS);

  const masterCoaches = readMasterCoachesFromSSOT2();
  rebuildOrMergeCoachData(coachSheet, masterCoaches);
  formatCoachDataSheet(coachSheet);

  const scheduleSlots = readScheduleFromAllLead();
  writeSyncedSchedule(syncSheet, scheduleSlots);
  rebuildOrMergeClassData(classSheet, scheduleSlots);
  const allLead = writeCoachesToAllLead(coachSheet, scheduleSlots);
  refreshClassAssignments(allLead.ok ? allLead.finalMap : undefined);
  formatClassDataSheet(classSheet);

  return {
    ok: true,
    coachesSynced: masterCoaches.length,
    slotsSynced: scheduleSlots.length,
    allLead: allLead,
    syncedAt: nowWibStr()
  };
}

function prepareCoachDataSheet(ss) {
  let sh = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
  if (!sh) sh = ss.insertSheet(CONFIG.COACH_DATA_SHEET_NAME);
  sh.setTabColor("#1E3A8A");

  // Deteksi apakah baris 1 masih skema lama (1-baris header lama "Coach_ID") -> bersihkan data non-training lama atau migrasi
  const r1First = sh.getLastRow() >= 1 ? String(sh.getRange(1, 1).getDisplayValue() || "").trim() : "";
  if (r1First !== COACH_GROUP_ROW[0]) {
    const preserved = extractExistingCoachProgress(sh, r1First === "Coach_ID");
    if (sh.getFilter()) sh.getFilter().remove();
    sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).clearDataValidations();
    if (sh.getFilter()) sh.getFilter().remove();
    sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).clearDataValidations();
    sh.clear();
    ensureGridDimensions(sh, Math.max(20, preserved.length + 5), COACH_DATA_HEADERS.length);
    sh.getRange(1, 1, 1, COACH_DATA_HEADERS.length).setValues([COACH_GROUP_ROW]);
    sh.getRange(2, 1, 1, COACH_DATA_HEADERS.length).setValues([COACH_DATA_HEADERS]);
    if (preserved.length) {
      sh.getRange(3, 1, preserved.length, COACH_DATA_HEADERS.length).setValues(preserved);
    }
  } else {
    sh.getRange(1, 1, 2, COACH_DATA_HEADERS.length).clearDataValidations();
    ensureGridDimensions(sh, Math.max(15, sh.getLastRow() + 2), COACH_DATA_HEADERS.length);
    sh.getRange(1, 1, 1, COACH_DATA_HEADERS.length).setValues([COACH_GROUP_ROW]);
    sh.getRange(2, 1, 1, COACH_DATA_HEADERS.length).setValues([COACH_DATA_HEADERS]);
  }
  return sh;
}

function extractExistingCoachProgress(sh, isLegacy28) {
  if (sh.getLastRow() < 2) return [];
  const startR = isLegacy28 ? 2 : 3;
  if (sh.getLastRow() < startR) return [];
  const width = Math.min(sh.getLastColumn(), isLegacy28 ? 28 : COACH_DATA_HEADERS.length);
  const raw = sh.getRange(startR, 1, sh.getLastRow() - startR + 1, width).getValues();
  const rows = [];
  raw.forEach(function (r) {
    const name = String(r[1] || "").trim();
    const email = String(r[2] || "").trim();
    if (!name || isDummyCoach(name, email, r[4])) return;
    if (isLegacy28) {
      const nr = new Array(COACH_DATA_HEADERS.length).fill("");
      nr[0] = "CRC-" + String(rows.length + 1).padStart(3, "0");
      nr[1] = name;
      nr[2] = email;
      nr[3] = r[3] || "";
      nr[4] = r[4] || "";
      nr[5] = r[5] || "";
      nr[6] = r[6] || "";
      nr[7] = [r[7], r[8]].filter(Boolean).join(" | ");
      // Map 4 materi dari skema 28 kolom ke skema 23 kolom
      [[9, 9], [13, 12], [17, 15], [21, 18]].forEach(function (pair) {
        const oldIdx = pair[0];
        const newIdx = pair[1] - 1;
        const tgl = String(r[oldIdx] || "").trim();
        const cab = String(r[oldIdx + 1] || "").trim();
        const foto = String(r[oldIdx + 2] || "").trim();
        const val = String(r[oldIdx + 3] || "").trim() || "Belum";
        nr[newIdx] = [tgl, cab].filter(Boolean).join(" · ");
        nr[newIdx + 1] = foto ? makePhotoFormula(foto) : "";
        nr[newIdx + 2] = val;
      });
      nr[22] = r[25] || "";
      rows.push(nr);
    } else {
      rows.push(r);
    }
  });
  return rows;
}

function prepareClassDataSheet(ss) {
  let sh = getOrCreateClassDataSheet(ss);
  sh.setTabColor("#059669");

  const r1First = sh.getLastRow() >= 1 ? String(sh.getRange(1, 1).getDisplayValue() || "").trim() : "";
  if (r1First !== CLASS_GROUP_ROW[0]) {
    // Simpan absensi valid (bukan baris [TEST] dan bukan baris slot mentah) jika ada
    const validAttendances = [];
    if (sh.getLastRow() >= 2) {
      const w = Math.min(sh.getLastColumn(), 22);
      const raw = sh.getRange(2, 1, sh.getLastRow() - 1, w).getDisplayValues();
      raw.forEach(function (r) {
        const joined = r.join(" ");
        if (joined.indexOf("[TEST]") !== -1 || joined.indexOf("TEST-001") !== -1) return;
        // Jika baris dari skema 22 kolom lama yang punya Timestamp Absen di col 11
        if (w >= 20 && r[10] && r[14]) {
          validAttendances.push(r);
        }
      });
    }
    if (sh.getFilter()) sh.getFilter().remove();
    sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).clearDataValidations();
    sh.clear();
    ensureGridDimensions(sh, 65, CLASS_DATA_HEADERS.length);
    sh.getRange(1, 1, 1, CLASS_DATA_HEADERS.length).setValues([CLASS_GROUP_ROW]);
    sh.getRange(2, 1, 1, CLASS_DATA_HEADERS.length).setValues([CLASS_DATA_HEADERS]);
  } else {
    ensureGridDimensions(sh, Math.max(65, sh.getLastRow() + 2), CLASS_DATA_HEADERS.length);
    sh.getRange(1, 1, 1, CLASS_DATA_HEADERS.length).setValues([CLASS_GROUP_ROW]);
    sh.getRange(2, 1, 1, CLASS_DATA_HEADERS.length).setValues([CLASS_DATA_HEADERS]);
  }
  return sh;
}

function isDummyCoach(name, email, branch) {
  const n = String(name || "").trim().toLowerCase();
  const e = String(email || "").trim().toLowerCase();
  const b = String(branch || "").trim().toLowerCase();
  return n === "admin123" || e.indexOf("admin123") !== -1 || n.indexOf("[test]") !== -1 || b === "hq";
}

function readMasterCoachesFromSSOT2() {
  const out = [];
  try {
    const ext = SpreadsheetApp.openById(CONFIG.SSOT2_COACH_MASTER_ID);
    const preferred = ext.getSheetByName("Data_Coach");
    const sheets = preferred ? [preferred] : ext.getSheets();
    for (let s = 0; s < sheets.length; s++) {
      const sh = sheets[s];
      if (sh.getLastRow() < 2) continue;
      const values = sh.getDataRange().getDisplayValues();
      const headerInfo = findHeaderRow(values, ["coach name", "nama", "coach"], ["email", "phone", "wa", "branch", "cabang"]);
      if (!headerInfo) continue;

      const hdr = headerInfo.headers;
      const colName = findCol(hdr, ["coach name", "nama lengkap", "nama coach", "nama"]);
      const colEmail = findCol(hdr, ["email"]);
      const colPhone = findCol(hdr, ["phone", "no. hp", "no hp", "whatsapp", "wa", "telp"]);
      const colBranch1 = findCol(hdr, ["primary branch", "cabang utama", "cabang", "branch"]);
      const colBranch2 = findCol(hdr, ["secondary branch", "cabang 2"]);
      const colStatus = findCol(hdr, ["status"]);

      if (colName === -1) continue;

      const seen = {};
      for (let r = headerInfo.rowIndex + 1; r < values.length; r++) {
        const name = String(values[r][colName] || "").trim();
        if (!name || name.toLowerCase() === "coach name" || name.toLowerCase() === "nama") continue;
        const status = colStatus !== -1 ? String(values[r][colStatus] || "").trim().toLowerCase() : "";
        if (status && status.indexOf("inactive") !== -1) continue;

        const email = colEmail !== -1 ? String(values[r][colEmail] || "").trim() : "";
        const phone = colPhone !== -1 ? String(values[r][colPhone] || "").trim() : "";
        const b1 = colBranch1 !== -1 ? String(values[r][colBranch1] || "").trim() : "";
        const b2 = colBranch2 !== -1 ? String(values[r][colBranch2] || "").trim() : "";
        const branch = [b1, b2].filter(function (x) { return x && x.toLowerCase() !== "belum diisi"; }).join(", ");
        if (isDummyCoach(name, email, branch)) continue;

        const key = (email || name).toLowerCase();
        if (seen[key]) continue;
        seen[key] = true;
        out.push({ name: name, email: email, phone: phone, branch: branch || "-" });
      }
      if (out.length > 0) break;
    }
  } catch (err) {
    Logger.log("SSOT2 sync warning: " + err);
  }
  return out;
}

function rebuildOrMergeCoachData(coachSheet, masterCoaches) {
  const startR = CONFIG.DATA_START_ROW;
  const lastRow = coachSheet.getLastRow();

  // Bersihkan baris dummy jika sempat ada
  if (lastRow >= startR) {
    const cur = coachSheet.getRange(startR, 1, lastRow - startR + 1, 5).getDisplayValues();
    for (let i = cur.length - 1; i >= 0; i--) {
      if (!cur[i][1] || isDummyCoach(cur[i][1], cur[i][2], cur[i][4])) {
        coachSheet.deleteRow(startR + i);
      }
    }
  }

  const afterCleanLast = coachSheet.getLastRow();
  const existing = afterCleanLast >= startR
    ? coachSheet.getRange(startR, 1, afterCleanLast - startR + 1, COACH_DATA_HEADERS.length).getValues()
    : [];

  const byEmail = {};
  const byName = {};
  existing.forEach(function (row, idx) {
    const rNum = startR + idx;
    const e = String(row[2] || "").trim().toLowerCase();
    const n = String(row[1] || "").trim().toLowerCase();
    if (e) byEmail[e] = rNum;
    if (n) byName[n] = rNum;
  });

  masterCoaches.forEach(function (c) {
    const eKey = c.email.toLowerCase();
    const nKey = c.name.toLowerCase();
    const rowIdx = (eKey && byEmail[eKey]) || byName[nKey];
    if (rowIdx) {
      if (c.email) coachSheet.getRange(rowIdx, 3).setValue(c.email);
      if (c.phone) coachSheet.getRange(rowIdx, 4).setValue(c.phone);
      if (c.branch && c.branch !== "-") coachSheet.getRange(rowIdx, 5).setValue(c.branch);
      ensureDefaultValidationValues(coachSheet, rowIdx);
      applyCoachSummaryFormulas(coachSheet, rowIdx);
    } else {
      const nextRow = Math.max(startR, coachSheet.getLastRow() + 1);
      ensureGridDimensions(coachSheet, nextRow + 2, COACH_DATA_HEADERS.length);
      const nr = new Array(COACH_DATA_HEADERS.length).fill("");
      nr[0] = "CRC-" + String(nextRow - startR + 1).padStart(3, "0");
      nr[1] = c.name;
      nr[2] = c.email;
      nr[3] = c.phone || "-";
      nr[4] = c.branch || "-";
      nr[6] = 0;
      nr[10] = "Belum";
      nr[13] = "Belum";
      nr[16] = "Belum";
      nr[19] = "Belum";
      coachSheet.getRange(nextRow, 1, 1, COACH_DATA_HEADERS.length).setValues([nr]);
      applyCoachSummaryFormulas(coachSheet, nextRow);
      if (eKey) byEmail[eKey] = nextRow;
      byName[nKey] = nextRow;
    }
  });

  // Rapikan ulang penomoran CRC-001..CRC-012
  const finalLast = coachSheet.getLastRow();
  if (finalLast >= startR) {
    for (let r = startR; r <= finalLast; r++) {
      coachSheet.getRange(r, 1).setValue("CRC-" + String(r - startR + 1).padStart(3, "0"));
      ensureDefaultValidationValues(coachSheet, r);
      applyCoachSummaryFormulas(coachSheet, r);
    }
  }
}

function ensureDefaultValidationValues(coachSheet, rowIdx) {
  [11, 14, 17, 20].forEach(function (col) {
    const v = String(coachSheet.getRange(rowIdx, col).getValue() || "").trim();
    if (!v) coachSheet.getRange(rowIdx, col).setValue("Belum");
  });
}

function getAllLeadSheetByTabOrGid(ext, tabName, gid) {
  let sh = ext.getSheetByName(tabName);
  if (sh) return sh;
  const all = ext.getSheets();
  for (let i = 0; i < all.length; i++) {
    if (all[i].getSheetId() === gid) {
      // tab ditemukan lewat gid tapi namanya lama: samakan dengan nama di CONFIG
      try { all[i].setName(tabName); } catch (e) {}
      return all[i];
    }
  }
  return null;
}

// "Week 1 · 14–20 Des" -> "Week 1 (14-20 Des)" (format label yang dipakai Class Data)
function normalizeHpWeekLabel(raw) {
  const m = String(raw || "").match(/week\s*(\d+)\D+(\d+)\s*[\u2013\-]\s*(\d+)\s*des/i);
  if (m) return "Week " + m[1] + " (" + m[2] + "-" + m[3] + " Des)";
  return formatWeekLabel(raw);
}

// "14 Des 2026" + "Senin" -> "Senin, 14 Desember"
function composeHpDayDate(hari, tanggal) {
  const d = String(tanggal || "").match(/(\d{1,2})\s*des/i);
  const h = String(hari || "").trim();
  if (!d || !h || /belum/i.test(h)) return "";
  return h + ", " + parseInt(d[1], 10) + " Desember";
}

// Baris tab Jadwal Holiday Program Cabang yang valid (punya cabang + Slot ID), lengkap dengan posisi barisnya.
function readHpTableRowsDetailed() {
  const ext = SpreadsheetApp.openById(CONFIG.ALL_LEAD_SCHEDULE_ID);
  const sh = getAllLeadSheetByTabOrGid(ext, CONFIG.ALL_LEAD_HP_TABLE_TAB, CONFIG.ALL_LEAD_HP_TABLE_GID);
  if (!sh) return { sheet: null, startR: 0, total: 0, vals: [], rows: [] };
  const startR = CONFIG.HP_TABLE_HEADER_ROW + 1;
  if (sh.getLastRow() < startR) return { sheet: sh, startR: startR, total: 0, vals: [], rows: [] };
  const total = sh.getLastRow() - startR + 1;
  const vals = sh.getRange(startR, 1, total, 14).getDisplayValues();
  const rows = [];
  vals.forEach(function (r, idx) {
    const slotId = String(r[10] || "").trim();
    const branch = String(r[1] || "").trim();
    if (!slotId || slotId.indexOf("HP-") !== 0 || !branch) return;
    const track = /engineer/i.test(String(r[2] || "")) ? "Engineer" : "Builder";
    const day = String(r[3] || "").replace(/\D/g, "") || "1";
    const iso = String(r[11] || "").trim();
    const hari = String(r[4] || "").trim();
    const mi = parseInt(iso.slice(5, 7), 10);
    const dd = parseInt(iso.slice(8, 10), 10);
    const dayDate = (iso && hari && !/belum/i.test(hari) && mi >= 1 && mi <= 12 && dd)
      ? hari + ", " + dd + " " + ID_MONTH_NAMES[mi - 1] : "";
    rows.push({
      idx: idx,
      slot: {
        slotId: slotId,
        branch: branch,
        week: normalizeHpWeekLabel(r[0]),
        dayDate: dayDate || "-",
        time: String(r[6] || "").trim() || "Belum diatur",
        materi: normalizeMateri(track + " Day " + day)
      }
    });
  });
  return { sheet: sh, startR: startR, total: total, vals: vals, rows: rows };
}

function readScheduleFromHpTable() {
  return readHpTableRowsDetailed().rows.map(function (x) { return x.slot; });
}

const HP_WEEK_LABELS = ["Week 1 · 14–20 Des", "Week 2 · 21–27 Des", "Week 3 · 28–31 Des"];
const HP_BRANCH_LIST = [
  "Tangerang Selatan - Bintaro Plus", "Jakarta Barat - Taman Anggrek Mall", "Bekasi - Summarecon Plus",
  "Karawang - Resinda Park Mall", "Jakarta Utara - Kelapa Gading Plus", "Bogor - Air Mancur Plus"
];

// Tanggal di kolom F: tanggal asli dari kalender, atau teks lama "14 Des 2026". Hasil: {iso, hari, y, m, d} atau null.
function parseHpDateCell(rawVal, dispVal, tz) {
  let y, m, d;
  if (rawVal instanceof Date) {
    const p = Utilities.formatDate(rawVal, tz, "yyyy-M-d").split("-").map(Number);
    y = p[0]; m = p[1]; d = p[2];
  } else {
    const t = String(dispVal || "").match(/(\d{1,2})\s*des/i);
    if (!t) return null;
    y = 2026; m = 12; d = parseInt(t[1], 10);
  }
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const pad = function (x) { return (x < 10 ? "0" : "") + x; };
  return { iso: y + "-" + pad(m) + "-" + pad(d), hari: ID_DAY_NAMES[wd], y: y, m: m, d: d };
}

/**
 * Tab Jadwal Holiday Program Cabang adalah sumber jadwal. SA mengisi kolom Week, Cabang, Track, Sesi, Tanggal, Jam.
 * Script melengkapi Hari, Slot ID (unik, baris tambahan diberi akhiran -X2, -X3), dan kolom sistem L-N,
 * lalu memasang dropdown dan kalender supaya isian seragam.
 */
function prepareHpSourceTable(ext, table) {
  const startR = CONFIG.HP_TABLE_HEADER_ROW + 1;
  const last = table.getLastRow();
  if (last < startR) return;
  const n = last - startR + 1;
  const tz = ext.getSpreadsheetTimeZone();
  const sameTz = tz === Session.getScriptTimeZone();
  const rng = table.getRange(startR, 1, n, 14);
  const raw = rng.getValues();
  const disp = rng.getDisplayValues();

  const used = {};
  disp.forEach(function (r) { const k = String(r[10] || "").trim(); if (k) used[k] = true; });

  const colE = [], colG = [], colK = [], colF = [], colLN = [];
  let fChanged = false;
  disp.forEach(function (r, i) {
    const branch = String(r[1] || "").trim();
    let e = r[4], g = r[6], k = String(r[10] || "").trim();
    let f = raw[i][5];
    let L = r[11], M = r[12], N = r[13];
    if (branch) {
      const track = /engineer/i.test(String(r[2] || "")) ? "Engineer" : "Builder";
      const day = String(r[3] || "").replace(/\D/g, "") || "1";
      const dt = parseHpDateCell(raw[i][5], r[5], tz);
      e = dt ? dt.hari : "Belum dijadwalkan";
      L = dt ? dt.iso : "";
      if (dt && !(raw[i][5] instanceof Date)) {
        f = sameTz ? new Date(dt.y, dt.m - 1, dt.d) : new Date(Date.UTC(dt.y, dt.m - 1, dt.d, 12));
        fChanged = true;
      }
      const tp = hpTimeParts(r[6]);
      if (tp.text) { g = tp.text; M = tp.start; N = tp.end; } else { M = ""; N = ""; }
      if (!k) {
        const base = makeCleanSlotCode(branch, normalizeHpWeekLabel(r[0]), track + " Day " + day);
        k = base;
        for (let c = 2; used[k]; c++) k = base + "-X" + c;
        used[k] = true;
      }
    }
    colE.push([e]); colG.push([g]); colK.push([k]); colF.push([f]); colLN.push([L, M, N]);
  });
  table.getRange(startR, 12, n, 3).setNumberFormat("@");
  table.getRange(startR, 5, n, 1).setValues(colE);
  table.getRange(startR, 7, n, 1).setValues(colG);
  table.getRange(startR, 11, n, 1).setNumberFormat("@").setValues(colK);
  table.getRange(startR, 12, n, 3).setValues(colLN);
  if (fChanged) table.getRange(startR, 6, n, 1).setValues(colF);

  // Dropdown + kalender untuk baris yang ada dan 60 baris kosong di bawahnya (tempat baris tambahan)
  const m = n + 60;
  if (table.getMaxRows() < startR + m - 1) table.insertRowsAfter(table.getMaxRows(), startR + m - 1 - table.getMaxRows());
  const list = function (vals) { return SpreadsheetApp.newDataValidation().requireValueInList(vals, true).setAllowInvalid(false).build(); };
  table.getRange(startR, 1, m, 1).setDataValidation(list(HP_WEEK_LABELS));
  table.getRange(startR, 2, m, 1).setDataValidation(list(HP_BRANCH_LIST));
  table.getRange(startR, 3, m, 1).setDataValidation(list(["Builder", "Engineer"]));
  table.getRange(startR, 4, m, 1).setDataValidation(list(["Day 1", "Day 2"]));
  table.getRange(startR, 6, m, 1)
    .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(true)
      .setHelpText("Klik dua kali untuk memilih tanggal dari kalender.").build())
    .setNumberFormat("ddd, d mmm yyyy");
  table.getRange(startR, 7, m, 1).setNumberFormat("@");
  try { table.setColumnWidth(6, 140); } catch (e) {}
  try {
    table.getRange(2, 1).setValue("1 baris = 1 sesi. SA mengisi kolom Week, Cabang, Track, Sesi, Tanggal, dan Jam (baris baru ditulis di bawah baris terakhir). Hari dan Slot ID terisi otomatis. Coach Lolos Training otomatis dari status Oke tim HQ. Coach Final diisi HQ. Kolom L-N untuk sistem (jangan diubah).");
  } catch (e) {}

  // Tab lama disembunyikan satu kali, supaya SA tidak bingung memilih tab
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty("hpLegacyHidden") !== "1") {
    try {
      const old = getAllLeadSheetByTabOrGid(ext, CONFIG.ALL_LEAD_SCHEDULE_TAB, CONFIG.ALL_LEAD_SCHEDULE_GID);
      if (old && !old.isSheetHidden() && ext.getSheets().length > 1) old.hideSheet();
      props.setProperty("hpLegacyHidden", "1");
    } catch (e) { Logger.log("hide legacy tab: " + e); }
  }
}

// Sumber jadwal = tab "Jadwal Holiday Program Cabang". Tab lama "Holiday Program Schedule" sudah tidak dibaca (disembunyikan).
function readScheduleFromAllLead() {
  try {
    const ext = SpreadsheetApp.openById(CONFIG.ALL_LEAD_SCHEDULE_ID);
    const table = getAllLeadSheetByTabOrGid(ext, CONFIG.ALL_LEAD_HP_TABLE_TAB, CONFIG.ALL_LEAD_HP_TABLE_GID);
    if (table) prepareHpSourceTable(ext, table);
  } catch (err) {
    Logger.log("prepareHpSourceTable: " + err);
  }
  const slots = readScheduleFromHpTable();
  return slots.length ? deduplicateSlots(slots) : getFallbackHolidaySlots();
}

function readScheduleFromLegacyAllLead() {
  const slots = [];
  try {
    const ext = SpreadsheetApp.openById(CONFIG.ALL_LEAD_SCHEDULE_ID);
    let sh = ext.getSheetByName(CONFIG.ALL_LEAD_SCHEDULE_TAB);
    if (!sh) {
      const all = ext.getSheets();
      for (let i = 0; i < all.length; i++) {
        if (all[i].getSheetId() === CONFIG.ALL_LEAD_SCHEDULE_GID) { sh = all[i]; break; }
      }
    }
    if (!sh || sh.getLastRow() < 2) return getFallbackHolidaySlots();

    try { prepareLegacyDatePickers(ext, sh); } catch (pe) { Logger.log("Date picker setup warning: " + pe); }
    const values = sh.getDataRange().getDisplayValues();
    const rawValues = sh.getDataRange().getValues();
    const tzLegacy = ext.getSpreadsheetTimeZone();
    const cm = legacyColumnMap(values);
    let currentWeek = "";

    for (let r = 0; r < values.length; r++) {
      const row = values[r];
      const rawRow = rawValues[r];
      const c0 = String(row[0] || "").trim();
      const c1 = String(row[1] || "").trim();
      const c0Lower = c0.toLowerCase();

      if (c0Lower === "branch" || c0Lower === "cabang") {
        currentWeek = formatWeekLabel(c1);
        continue;
      }
      if (!currentWeek || !c0 || !/ - /.test(c0)) continue;
      if (c0Lower === "holiday program schedule" || c0Lower === "builder" || c0Lower === "day 1") continue;

      const pairs = [
        { materi: "Builder Day 1", dayDate: legacyDayDateText(rawRow[cm.bd1], row[cm.bd1], tzLegacy), time: String(row[cm.bd1 + 1] || "").trim() },
        { materi: "Builder Day 2", dayDate: legacyDayDateText(rawRow[cm.bd2], row[cm.bd2], tzLegacy), time: String(row[cm.bd2 + 1] || "").trim() },
        { materi: "Engineer Day 1", dayDate: legacyDayDateText(rawRow[cm.ed1], row[cm.ed1], tzLegacy), time: String(row[cm.ed1 + 1] || "").trim() },
        { materi: "Engineer Day 2", dayDate: legacyDayDateText(rawRow[cm.ed2], row[cm.ed2], tzLegacy), time: String(row[cm.ed2 + 1] || "").trim() }
      ];

      pairs.forEach(function (p) {
        slots.push({
          slotId: makeCleanSlotCode(c0, currentWeek, p.materi),
          branch: c0,
          week: currentWeek,
          dayDate: p.dayDate || "-",
          time: p.time || "Belum diatur",
          materi: p.materi
        });
      });
    }
  } catch (err) {
    Logger.log("Schedule sync warning: " + err);
  }
  return slots.length ? deduplicateSlots(slots) : getFallbackHolidaySlots();
}

const ID_DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jum'at", "Sabtu"];
const ID_MONTH_NAMES = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

/** Tanggal di tab SA bisa berupa teks lama ("Senin, 14 Desember") atau tanggal asli dari kalender. */
function legacyDayDateText(rawVal, displayVal, tz) {
  if (rawVal instanceof Date) {
    const p = Utilities.formatDate(rawVal, tz, "yyyy-M-d").split("-").map(Number);
    const d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return ID_DAY_NAMES[d.getUTCDay()] + ", " + p[2] + " " + ID_MONTH_NAMES[p[1] - 1];
  }
  return String(displayVal || "").trim();
}

function parseLegacyDayDateText(txt, year) {
  const m = String(txt || "").match(/(\d{1,2})\s+([A-Za-z]+)/);
  if (!m) return null;
  const mi = ID_MONTH_NAMES.findIndex(function (n) { return n.toLowerCase().indexOf(m[2].toLowerCase().slice(0, 3)) === 0; });
  return mi === -1 ? null : { y: year, m: mi, d: Number(m[1]) };
}

/**
 * Pasang kalender (validasi tanggal) di kolom tanggal tab SA dan ubah teks lama jadi tanggal asli.
 * Aman dijalankan berulang: sel yang sudah tanggal hanya dipasangi ulang validasi dan formatnya.
 */
function prepareLegacyDatePickers(ext, sh) {
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return;
  const disp = sh.getRange(1, 1, lastRow, 10).getDisplayValues();
  const cm = legacyColumnMap(disp);
  const tz = ext.getSpreadsheetTimeZone();
  const sameTz = tz === Session.getScriptTimeZone();
  const loc = String(ext.getSpreadsheetLocale() || "").toLowerCase();
  const fmt = /^(id|in)/.test(loc) ? "dddd, d mmmm yyyy" : "ddd, d mmm yyyy";
  const rule = SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(true)
    .setHelpText("Klik dua kali untuk memilih tanggal dari kalender.").build();
  let inBlock = false;
  for (let r = 0; r < disp.length; r++) {
    const c0 = String(disp[r][0] || "").trim();
    const c0l = c0.toLowerCase();
    if (c0l === "branch" || c0l === "cabang") { inBlock = true; continue; }
    if (!inBlock || !c0 || !/ - /.test(c0)) continue;
    [cm.bd1 + 1, cm.bd2 + 1, cm.ed1 + 1, cm.ed2 + 1].forEach(function (col) {
      const cell = sh.getRange(r + 1, col);
      const txt = String(disp[r][col - 1] || "").trim();
      const cur = cell.getValue();
      if (!(cur instanceof Date) && txt && txt !== "-") {
        const p = parseLegacyDayDateText(txt, 2026);
        if (p) cell.setValue(sameTz ? new Date(p.y, p.m, p.d) : new Date(Date.UTC(p.y, p.m, p.d, 12)));
      }
      cell.setDataValidation(rule);
      cell.setNumberFormat(fmt);
      // kolom Sesi di sebelah kanan tanggal: bersihkan sisa validasi tanggal dari versi sebelumnya
      const sesi = sh.getRange(r + 1, col + 1);
      if (sesi.getDataValidation()) sesi.clearDataValidations();
      if (sesi.getNumberFormat() !== "@") sesi.setNumberFormat("@");
    });
  }
}

/** Posisi kolom tanggal (0-based) tiap Day. Dibaca dari baris sub-header "Day 1 / Sesi / Day 2 / Sesi" supaya tahan kalau kolom disisipkan atau dihapus. */
function legacyColumnMap(disp) {
  for (let r = 0; r < disp.length; r++) {
    const pos = [];
    disp[r].forEach(function (c, i) { if (String(c || "").trim().toLowerCase() === "day 1") pos.push(i); });
    if (pos.length >= 2) return { bd1: pos[0], bd2: pos[0] + 2, ed1: pos[1], ed2: pos[1] + 2 };
  }
  return { bd1: 1, bd2: 3, ed1: 5, ed2: 7 };
}

function formatWeekLabel(raw) {
  const clean = String(raw || "").replace(/\s+/g, " ").trim();
  const m = clean.match(/week\s*(\d+)\s*\(([^)]+)\)/i);
  if (m) {
    const range = m[2].replace(/desember/ig, "Des").trim();
    return "Week " + m[1] + " (" + range + ")";
  }
  return clean || "Week 1";
}

function getBranchShortCode(branchName) {
  const s = String(branchName || "").toLowerCase();
  if (s.indexOf("bintaro") !== -1) return "BIN";
  if (s.indexOf("taman anggrek") !== -1) return "MTA";
  if (s.indexOf("bekasi") !== -1) return "BKS";
  if (s.indexOf("karawang") !== -1) return "KRW";
  if (s.indexOf("kelapa gading") !== -1) return "KGD";
  if (s.indexOf("bogor") !== -1) return "BGR";
  if (s.indexOf("buahbatu") !== -1 || s.indexOf("bandung") !== -1) return "BDG";
  const letters = branchName.replace(/[^A-Za-z]/g, "").toUpperCase();
  return (letters.slice(0, 3) || "CAB");
}

function makeCleanSlotCode(branch, weekLabel, materi) {
  const bCode = getBranchShortCode(branch);
  const wMatch = String(weekLabel || "").match(/(\d+)/);
  const wCode = "W" + (wMatch ? wMatch[1] : "1");
  const mNorm = normalizeMateri(materi);
  const mCode = mNorm === "Builder Day 1" ? "BD1"
    : (mNorm === "Builder Day 2" ? "BD2"
      : (mNorm === "Engineer Day 1" ? "ED1" : "ED2"));
  return ["HP", wCode, bCode, mCode].join("-");
}

function getFallbackHolidaySlots() {
  const branches = [
    { name: "Tangerang Selatan - Bintaro Plus", days: ["Senin", "Rabu"], b: "09.00 - 11.30", e: "12.00 - 14.30" },
    { name: "Jakarta Barat - Taman Anggrek Mall", days: ["Senin", "Rabu"], b: "10.00 - 12.30", e: "13.30 - 16.00" },
    { name: "Bekasi - Summarecon Plus", days: ["Senin", "Selasa"], b: "09.30 - 12.00", e: "13.00 - 15.30" },
    { name: "Karawang - Resinda Park Mall", days: ["Senin", "Rabu"], b: "10.00 - 12.30", e: "13.00 - 15.30" },
    { name: "Jakarta Utara - Kelapa Gading Plus", days: ["Senin", "Selasa"], w1Days: ["Kamis", "Jumat"], b: "09.00 - 11.30", e: "14.00 - 16.30" }
  ];
  const weeks = ["Week 1 (14-20 Des)", "Week 2 (21-27 Des)", "Week 3 (28-31 Des)"];
  const out = [];
  branches.forEach(function (br) {
    weeks.forEach(function (wk, wIdx) {
      const days = (wIdx === 0 && br.w1Days) ? br.w1Days : br.days;
      out.push({ slotId: makeCleanSlotCode(br.name, wk, "Builder Day 1"), branch: br.name, week: wk, dayDate: days[0], time: br.b, materi: "Builder Day 1" });
      out.push({ slotId: makeCleanSlotCode(br.name, wk, "Builder Day 2"), branch: br.name, week: wk, dayDate: days[1], time: br.b, materi: "Builder Day 2" });
      out.push({ slotId: makeCleanSlotCode(br.name, wk, "Engineer Day 1"), branch: br.name, week: wk, dayDate: days[0], time: br.e, materi: "Engineer Day 1" });
      out.push({ slotId: makeCleanSlotCode(br.name, wk, "Engineer Day 2"), branch: br.name, week: wk, dayDate: days[1], time: br.e, materi: "Engineer Day 2" });
    });
  });
  return out.map(function (x) { x.fallback = true; return x; });
}

function writeSyncedSchedule(syncSheet, slots) {
  syncSheet.clearContents();
  syncSheet.appendRow(SYNC_SCHEDULE_HEADERS);
  if (!slots.length) return;
  const ts = nowWibStr();
  const rows = slots.map(function (s) {
    return [s.slotId, s.branch, s.week, s.dayDate, s.time, s.materi, ts];
  });
  syncSheet.getRange(2, 1, rows.length, SYNC_SCHEDULE_HEADERS.length).setValues(rows);
}

function rebuildOrMergeClassData(classSheet, slots) {
  if (!slots.length) return;
  const startR = CONFIG.DATA_START_ROW;
  const validIds = {};
  slots.forEach(function (s) { validIds[s.slotId] = true; });

  const lastBefore = classSheet.getLastRow();
  if (lastBefore >= startR) {
    const existingAll = classSheet.getRange(startR, 1, lastBefore - startR + 1, 14).getDisplayValues();
    for (let i = existingAll.length - 1; i >= 0; i--) {
      const sid = String(existingAll[i][0] || "").trim();
      const hasAbsen = Boolean(String(existingAll[i][11] || "").trim() && String(existingAll[i][13] || "").trim());
      if (!hasAbsen && !validIds[sid]) {
        classSheet.deleteRow(startR + i);
      }
    }
  }

  const lastRow = classSheet.getLastRow();
  const existing = lastRow >= startR ? classSheet.getRange(startR, 1, lastRow - startR + 1, 6).getDisplayValues() : [];
  const rowBySlot = {};
  existing.forEach(function (row, idx) {
    const sid = String(row[0] || "").trim();
    if (sid) rowBySlot[sid] = startR + idx;
  });

  ensureGridDimensions(classSheet, startR + slots.length + 4, CLASS_DATA_HEADERS.length);

  slots.forEach(function (s) {
    const r = rowBySlot[s.slotId];
    if (r) {
      classSheet.getRange(r, 2, 1, 5).setValues([[s.branch, s.week, s.dayDate, s.time, s.materi]]);
    } else {
      const nextR = Math.max(startR, classSheet.getLastRow() + 1);
      ensureGridDimensions(classSheet, nextR + 1, CLASS_DATA_HEADERS.length);
      const nr = new Array(CLASS_DATA_HEADERS.length).fill("");
      nr[0] = s.slotId;
      nr[1] = s.branch;
      nr[2] = s.week;
      nr[3] = s.dayDate;
      nr[4] = s.time;
      nr[5] = s.materi;
      nr[10] = "Belum Absen";
      classSheet.getRange(nextR, 1, 1, CLASS_DATA_HEADERS.length).setValues([nr]);
      rowBySlot[s.slotId] = nextR;
    }
  });
}

function refreshClassAssignments(finalMap) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const coachSheet = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
  const classSheet = getOrCreateClassDataSheet(ss);
  const availSheet = ss.getSheetByName(CONFIG.LOG_AVAILABILITY_SHEET);
  const startR = CONFIG.DATA_START_ROW;
  if (!coachSheet || !classSheet || classSheet.getLastRow() < startR) return;

  const coachInfo = buildCoachIndex(coachSheet);

  const applicantsBySlot = {};
  if (availSheet && availSheet.getLastRow() >= 2) {
    const aRows = availSheet.getRange(2, 1, availSheet.getLastRow() - 1, LOG_AVAILABILITY_HEADERS.length).getDisplayValues();
    aRows.forEach(function (r) {
      let slotId = String(r[5] || "").trim();
      if (slotId.indexOf("HP-") !== 0 && r[4] && r[6] && r[9]) {
        slotId = makeCleanSlotCode(r[4], r[6], r[9]);
      }
      const nama = String(r[1] || "").trim();
      const email = String(r[2] || "").trim().toLowerCase();
      if (!slotId || !nama) return;
      if (!applicantsBySlot[slotId]) applicantsBySlot[slotId] = [];
      const exists = applicantsBySlot[slotId].some(function (x) {
        return (email && x.email === email) || x.nama.toLowerCase() === nama.toLowerCase();
      });
      if (!exists) applicantsBySlot[slotId].push({ nama: nama, email: email });
    });
  }

  const numRows = classSheet.getLastRow() - startR + 1;
  const classRows = classSheet.getRange(startR, 1, numRows, 11).getValues();
  const updates = [];
  const statusUpdates = [];

  for (let i = 0; i < classRows.length; i++) {
    const row = classRows[i];
    const slotId = String(row[0] || "").trim();
    const materi = normalizeMateri(row[5]);
    const currentFinal = String(row[8] || "").trim();
    const curKehadiran = String(row[10] || "").trim();
    const applicants = applicantsBySlot[slotId] || [];

    const draftNames = applicants.map(function (a) { return a.nama; });
    const validCoaches = applicants.filter(function (a) {
      const info = (a.email && coachInfo.byEmail[a.email]) || coachInfo.byName[a.nama.toLowerCase()];
      return info && info.validasi[materi] === "oke";
    });
    const validNames = validCoaches.map(function (a) { return a.nama; });

    // Coach Final murni keputusan HQ (kolom J tabel Holiday Program); tanpa peta, nilai yang ada dipertahankan
    let finalName = finalMap ? (finalMap[slotId] || "") : currentFinal;

    let finalPhone = String(row[9] || "").trim();
    if (finalName) {
      const fInfo = coachInfo.byName[finalName.toLowerCase()];
      if (fInfo && fInfo.phone) finalPhone = fInfo.phone;
    }

    updates.push([
      draftNames.join(", ") || "-",
      validNames.join(", ") || "-",
      finalName || "",
      finalPhone || ""
    ]);
    statusUpdates.push([curKehadiran || "Belum Absen"]);
  }

  if (updates.length) {
    classSheet.getRange(startR, 7, updates.length, 4).setValues(updates);
    classSheet.getRange(startR, 11, statusUpdates.length, 1).setValues(statusUpdates);
  }
}

/* ============================================================================
 * VISUAL STYLING ENGINE (SSOT STANDARD)
 * ============================================================================ */

function formatCoachDataSheet(sh) {
  const cols = COACH_DATA_HEADERS.length;
  const startR = CONFIG.DATA_START_ROW;
  const lastR = Math.max(startR, sh.getLastRow());
  const dataCount = Math.max(1, lastR - startR + 1);

  trimExcessGrid(sh, lastR + 3, cols);

  // Lepas freeze kolom dulu: Sheets menolak merge yang melewati batas kolom beku
  sh.setFrozenColumns(0);
  // Unmerge & merge ulang Row 1 group banners
  sh.getRange(1, 1, 1, cols).breakApart();
  const groups = [
    { a1: "A1:E1", h1: "#1E3A8A", h2: "#172554" },
    { a1: "F1:H1", h1: "#0369A1", h2: "#0C4A6E" },
    { a1: "I1:N1", h1: "#0F766E", h2: "#115E59" },
    { a1: "O1:T1", h1: "#4338CA", h2: "#312E81" },
    { a1: "U1:W1", h1: "#047857", h2: "#064E3B" }
  ];
  groups.forEach(function (g) {
    const r1 = sh.getRange(g.a1);
    r1.merge();
    r1.setBackground(g.h1).setFontColor("#FFFFFF").setFontFamily("Arial").setFontSize(10).setFontWeight("bold")
      .setHorizontalAlignment("center").setVerticalAlignment("middle");
    const r2 = sh.getRange(2, r1.getColumn(), 1, r1.getNumColumns());
    r2.setBackground(g.h2).setFontColor("#FFFFFF").setFontFamily("Arial").setFontSize(9.5).setFontWeight("bold")
      .setHorizontalAlignment("center").setVerticalAlignment("middle").setWrap(true);
  });

  sh.setRowHeight(1, 32);
  sh.setRowHeight(2, 34);
  sh.setFrozenRows(2);
  // Kolom tidak dibekukan: banner grup di baris 1 di-merge melewati batas kolom beku dan Sheets menolaknya
  sh.setFrozenColumns(0);

  COACH_COL_WIDTHS.forEach(function (px, i) { sh.setColumnWidth(i + 1, px); });

  // Format data rows (hanya pada baris aktif, TIDAK sampai 1000 baris kosong!)
  const body = sh.getRange(startR, 1, dataCount, cols);
  body.setFontFamily("Arial").setFontSize(9.5).setFontColor("#0F172A").setVerticalAlignment("middle").setWrap(true);
  for (let r = startR; r <= lastR; r++) {
    sh.setRowHeight(r, 32);
    const zebra = (r - startR) % 2 === 1 ? "#F8FAFC" : "#FFFFFF";
    sh.getRange(r, 1, 1, cols).setBackground(zebra);
  }

  // Alignment & penekanan kolom kunci
  sh.getRange(startR, 1, dataCount, 1).setHorizontalAlignment("center").setFontWeight("bold").setFontColor("#1E3A8A");
  sh.getRange(startR, 2, dataCount, 1).setFontWeight("bold");
  sh.getRange(startR, 4, dataCount, 1).setHorizontalAlignment("center");
  sh.getRange(startR, 7, dataCount, 1).setHorizontalAlignment("center").setFontWeight("bold");
  [10, 11, 13, 14, 16, 17, 19, 20, 21, 22].forEach(function (c) {
    sh.getRange(startR, c, dataCount, 1).setHorizontalAlignment("center");
  });
  sh.getRange(startR, 21, dataCount, 2).setFontWeight("bold");

  // Bersihkan data validation di baris bawah yang kosong, pasang HANYA di baris coach aktif
  sh.getRange(startR, 1, sh.getMaxRows() - startR + 1, cols).clearDataValidations();
  const valRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["Belum", "Menunggu", "Oke", "Revisi"], true)
    .setAllowInvalid(false)
    .build();
  [11, 14, 17, 20].forEach(function (c) {
    sh.getRange(startR, c, dataCount, 1).setDataValidation(valRule);
  });

  // Conditional formatting warna badge status
  const statusRanges = [
    sh.getRange(startR, 11, dataCount, 1),
    sh.getRange(startR, 14, dataCount, 1),
    sh.getRange(startR, 17, dataCount, 1),
    sh.getRange(startR, 20, dataCount, 1),
    sh.getRange(startR, 22, dataCount, 1)
  ];
  const cfRules = [
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Oke").setBackground("#DCFCE7").setFontColor("#166534").setBold(true).setRanges(statusRanges).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Siap Semua").setBackground("#DCFCE7").setFontColor("#166534").setBold(true).setRanges(statusRanges).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Menunggu").setBackground("#FEF3C7").setFontColor("#92400E").setBold(true).setRanges(statusRanges).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Parsial").setBackground("#FEF3C7").setFontColor("#92400E").setBold(true).setRanges(statusRanges).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Revisi").setBackground("#FEE2E2").setFontColor("#991B1B").setBold(true).setRanges(statusRanges).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Belum").setBackground("#F1F5F9").setFontColor("#64748B").setRanges(statusRanges).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Belum Siap").setBackground("#F1F5F9").setFontColor("#64748B").setRanges(statusRanges).build()
  ];
  sh.setConditionalFormatRules(cfRules);

  sh.getRange(1, 1, lastR, cols).setBorder(true, true, true, true, true, true, "#CBD5E1", SpreadsheetApp.BorderStyle.SOLID);
  ensureBasicFilterOnRow2(sh, cols, lastR);
}

function formatClassDataSheet(sh) {
  const cols = CLASS_DATA_HEADERS.length;
  const startR = CONFIG.DATA_START_ROW;
  const lastR = Math.max(startR, sh.getLastRow());
  const dataCount = Math.max(1, lastR - startR + 1);

  trimExcessGrid(sh, lastR + 4, cols);

  sh.setFrozenColumns(0);
  sh.getRange(1, 1, 1, cols).breakApart();
  const groups = [
    { a1: "A1:F1", h1: "#1E3A8A", h2: "#172554" },
    { a1: "G1:J1", h1: "#047857", h2: "#064E3B" },
    { a1: "K1:T1", h1: "#B45309", h2: "#78350F" }
  ];
  groups.forEach(function (g) {
    const r1 = sh.getRange(g.a1);
    r1.merge();
    r1.setBackground(g.h1).setFontColor("#FFFFFF").setFontFamily("Arial").setFontSize(10).setFontWeight("bold")
      .setHorizontalAlignment("center").setVerticalAlignment("middle");
    const r2 = sh.getRange(2, r1.getColumn(), 1, r1.getNumColumns());
    r2.setBackground(g.h2).setFontColor("#FFFFFF").setFontFamily("Arial").setFontSize(9.5).setFontWeight("bold")
      .setHorizontalAlignment("center").setVerticalAlignment("middle").setWrap(true);
  });

  sh.setRowHeight(1, 32);
  sh.setRowHeight(2, 34);
  sh.setFrozenRows(2);
  sh.setFrozenColumns(0);

  CLASS_COL_WIDTHS.forEach(function (px, i) { sh.setColumnWidth(i + 1, px); });

  const body = sh.getRange(startR, 1, dataCount, cols);
  body.setFontFamily("Arial").setFontSize(9.5).setFontColor("#0F172A").setVerticalAlignment("middle").setWrap(true);
  for (let r = startR; r <= lastR; r++) {
    sh.setRowHeight(r, 30);
    const zebra = (r - startR) % 2 === 1 ? "#F8FAFC" : "#FFFFFF";
    sh.getRange(r, 1, 1, cols).setBackground(zebra);
    // Highlight lembut di kolom Coach Final & No HP Coach Final agar cabang langsung fokus ke situ
    sh.getRange(r, 9, 1, 2).setBackground("#ECFDF5");
  }

  sh.getRange(startR, 1, dataCount, 1).setHorizontalAlignment("center").setFontWeight("bold").setFontColor("#1E3A8A");
  sh.getRange(startR, 2, dataCount, 1).setFontWeight("bold");
  [3, 5, 6, 10, 11, 12, 13, 16, 17, 18, 20].forEach(function (c) {
    sh.getRange(startR, c, dataCount, 1).setHorizontalAlignment("center");
  });
  sh.getRange(startR, 6, dataCount, 1).setFontWeight("bold");
  sh.getRange(startR, 9, dataCount, 2).setFontWeight("bold").setFontColor("#065F46");
  sh.getRange(startR, 11, dataCount, 1).setFontWeight("bold");

  const komponenRange = [sh.getRange(startR, 6, dataCount, 1)];
  const absenStatusRange = [sh.getRange(startR, 11, dataCount, 1), sh.getRange(startR, 18, dataCount, 1)];
  const cfRules = [
    SpreadsheetApp.newConditionalFormatRule().whenTextContains("Builder").setBackground("#EFF6FF").setFontColor("#1D4ED8").setBold(true).setRanges(komponenRange).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextContains("Engineer").setBackground("#F5F3FF").setFontColor("#5B21B6").setBold(true).setRanges(komponenRange).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Sesuai").setBackground("#DCFCE7").setFontColor("#166534").setBold(true).setRanges(absenStatusRange).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Oke").setBackground("#DCFCE7").setFontColor("#166534").setBold(true).setRanges(absenStatusRange).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Beda Jadwal").setBackground("#FEF3C7").setFontColor("#92400E").setBold(true).setRanges(absenStatusRange).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Tambahan").setBackground("#E0F2FE").setFontColor("#0369A1").setBold(true).setRanges(absenStatusRange).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Belum Absen").setBackground("#F1F5F9").setFontColor("#64748B").setRanges(absenStatusRange).build()
  ];
  sh.setConditionalFormatRules(cfRules);

  sh.getRange(1, 1, lastR, cols).setBorder(true, true, true, true, true, true, "#CBD5E1", SpreadsheetApp.BorderStyle.SOLID);
  ensureBasicFilterOnRow2(sh, cols, lastR);
}

function organizeWorkbookTabs(ss, hiddenSheets) {
  // Urutkan tab utama di depan: Read Me! -> [Dec-26] - Materials -> [Dec-26] - Coach Data -> [Dec-26] - Class Data
  const preferredOrder = [
    "Read Me!",
    "[Dec-26] - Materials",
    CONFIG.COACH_DATA_SHEET_NAME,
    CONFIG.CLASS_DATA_SHEET_NAME,
    CONFIG.SYNC_SCHEDULE_SHEET,
    CONFIG.LOG_AVAILABILITY_SHEET,
    CONFIG.LOG_TRAINING_SHEET
  ];
  let pos = 1;
  preferredOrder.forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (sh) {
      ss.setActiveSheet(sh);
      ss.moveActiveSheet(pos++);
    }
  });
  hiddenSheets.forEach(function (sh) {
    if (sh && !sh.isSheetHidden()) sh.hideSheet();
  });
}

function trimExcessGrid(sh, keepRows, keepCols) {
  const maxR = sh.getMaxRows();
  if (maxR > keepRows) {
    sh.deleteRows(keepRows + 1, maxR - keepRows);
  } else if (maxR < keepRows) {
    sh.insertRowsAfter(maxR, keepRows - maxR);
  }
  const maxC = sh.getMaxColumns();
  if (maxC > keepCols) {
    sh.deleteColumns(keepCols + 1, maxC - keepCols);
  } else if (maxC < keepCols) {
    sh.insertColumnsAfter(maxC, keepCols - maxC);
  }
}

function ensureBasicFilterOnRow2(sh, cols, lastR) {
  const existing = sh.getFilter();
  if (existing) existing.remove();
  sh.getRange(2, 1, Math.max(2, lastR - 1), cols).createFilter();
}

/* ============================================================================
 * HTTP HANDLERS (WEB APP API)
 * ============================================================================ */

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action).trim() : "bootstrap";
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

    if (action === "setup") return jsonResponse(setupAllSheets());
    if (action === "sync") return jsonResponse(syncExternalData());

    if (action === "testSetup") return jsonResponse(handleTestSetup(ss));
    if (action === "testNames") return jsonResponse(handleTestNames(ss, String((e.parameter && e.parameter.branch) || "").trim()));
    if (action === "testQuestions") {
      return jsonResponse(handleTestQuestions(String((e.parameter && e.parameter.materi) || "").trim(), String((e.parameter && e.parameter.tes) || "").trim()));
    }

    if (action === "myClasses") {
      const mail = String((e.parameter && e.parameter.email) || "").trim().toLowerCase();
      return jsonResponse(listClassesForCoach(ss, mail));
    }

    if (action === "coachStatus") {
      const email = String((e.parameter && e.parameter.email) || "").trim().toLowerCase();
      const name = String((e.parameter && e.parameter.name) || "").trim().toLowerCase();
      return jsonResponse({ ok: true, status: getSingleCoachStatus(ss, email, name) });
    }

    const coachSheet = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
    const syncSheet = ss.getSheetByName(CONFIG.SYNC_SCHEDULE_SHEET);
    const classSheet = getOrCreateClassDataSheet(ss);
    const startR = CONFIG.DATA_START_ROW;

    let slots = [];
    if (syncSheet && syncSheet.getLastRow() >= 2) {
      const sVals = syncSheet.getRange(2, 1, syncSheet.getLastRow() - 1, 6).getDisplayValues();
      slots = sVals.filter(function (r) { return r[0] && r[1]; }).map(function (r) {
        return { slotId: r[0], branch: r[1], week: r[2], dayDate: r[3], time: r[4], materi: r[5] };
      });
    }
    if (!slots.length) slots = getFallbackHolidaySlots();

    const draftMap = {};
    if (classSheet && classSheet.getLastRow() >= startR) {
      const cVals = classSheet.getRange(startR, 1, classSheet.getLastRow() - startR + 1, 9).getDisplayValues();
      cVals.forEach(function (r) {
        if (r[0]) {
          draftMap[r[0]] = {
            draft: r[6] === "-" ? "" : (r[6] || ""),
            valid: r[7] === "-" ? "" : (r[7] || ""),
            finalCoach: r[8] || ""
          };
        }
      });
    }
    slots.forEach(function (s) {
      const m = draftMap[s.slotId];
      s.draft = m ? m.draft : "";
      s.valid = m ? m.valid : "";
      s.finalCoach = m ? m.finalCoach : "";
    });

    const branchSet = {};
    slots.forEach(function (s) { if (s.branch) branchSet[s.branch] = true; });
    const branches = Object.keys(branchSet);

    const emailParam = String((e && e.parameter && e.parameter.email) || "").trim().toLowerCase();
    const nameParam = String((e && e.parameter && e.parameter.name) || "").trim().toLowerCase();
    const coachStatus = (emailParam || nameParam) ? getSingleCoachStatus(ss, emailParam, nameParam) : null;

    return jsonResponse({
      ok: true,
      service: "CRC Holiday Program Ops",
      gateEnabled: CONFIG.ENABLE_COACH_GATE,
      branches: branches,
      slots: slots,
      coachStatus: coachStatus,
      timestamp: nowWibStr()
    });
  } catch (err) {
    return jsonResponse({ ok: false, message: "GET error: " + err.message });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, message: "Payload kosong." });
    }
    const body = JSON.parse(e.postData.contents);
    const action = String(body.action || "submitAbsen").trim();
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

    if (action === "submitAvailability") return jsonResponse(handleSubmitAvailability(ss, body));
    if (action === "submitTraining") return jsonResponse(handleSubmitTraining(ss, body));
    if (action === "submitTest") return jsonResponse(handleSubmitTest(ss, body));
    return jsonResponse(handleSubmitAbsen(ss, body));
  } catch (err) {
    return jsonResponse({ ok: false, message: "Server error: " + (err && err.message ? err.message : String(err)) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* ============================================================================
 * FORM 1, FORM 2, FORM 3 HANDLERS
 * ============================================================================ */

function handleSubmitAvailability(ss, body) {
  const nama = String(body.namaCoach || "").trim();
  const email = String(body.emailCoach || "").trim();
  const phone = String(body.noHp || "").trim();
  const slots = Array.isArray(body.selectedSlots) ? body.selectedSlots : [];
  const catatan = String(body.catatan || "").trim();

  if (!nama || !email) return { ok: false, message: "Nama lengkap dan email coach wajib diisi." };
  if (!slots.length) return { ok: false, message: "Pilih minimal 1 sesi Holiday Program." };
  if (body.replaceAll === true) {
    const problem = validateAvailabilitySelection(slots);
    if (problem) return { ok: false, message: problem };
  }

  const coachSheet = prepareCoachDataSheet(ss);
  const availSheet = getOrCreateSupportSheet(ss, CONFIG.LOG_AVAILABILITY_SHEET, LOG_AVAILABILITY_HEADERS);
  const ts = nowWibStr();

  const rowIdx = findOrCreateCoachRow(coachSheet, nama, email, phone, slots[0].branch || "");

  const existingKeys = {};
  if (availSheet.getLastRow() >= 2) {
    const existing = availSheet.getRange(2, 2, availSheet.getLastRow() - 1, 5).getDisplayValues();
    existing.forEach(function (r) {
      const k = String(r[1] || r[0]).trim().toLowerCase() + "::" + String(r[4] || "").trim();
      existingKeys[k] = true;
    });
  }

  const branchesPicked = {};
  const draftCodes = [];
  slots.forEach(function (s) {
    const code = (s.slotId && s.slotId.indexOf("HP-") === 0) ? s.slotId : makeCleanSlotCode(s.branch, s.week, s.materi);
    if (s.branch) branchesPicked[getBranchShortCode(s.branch) + " (" + s.branch.split("-").pop().trim() + ")"] = true;
    draftCodes.push(code);
    const key = email.toLowerCase() + "::" + code;
    if (!existingKeys[key]) {
      availSheet.appendRow([ts, nama, email, phone, s.branch || "", code, s.week || "", s.dayDate || "", s.time || "", s.materi || "", catatan]);
      existingKeys[key] = true;
    }
  });

  const prevSummary = String(coachSheet.getRange(rowIdx, 8).getValue() || "").split(" | ")[0];
  let prevCodes = prevSummary ? prevSummary.split(",").map(function (x) { return x.trim(); }).filter(Boolean) : [];
  if (body.replaceAll === true) {
    // Coach mengubah ketersediaan: daftar baru menggantikan daftar lama (bisa menghapus sesi)
    prevCodes = [];
    Object.keys(branchesPicked).forEach(function (k) { delete branchesPicked[k]; });
    slots.forEach(function (s) {
      if (s.branch) branchesPicked[getBranchShortCode(s.branch) + " (" + s.branch.split("-").pop().trim() + ")"] = true;
    });
  } else {
    const prevBranchesMerge = String(coachSheet.getRange(rowIdx, 6).getValue() || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
    prevBranchesMerge.forEach(function (b) { branchesPicked[b] = true; });
  }
  draftCodes.forEach(function (c) { if (prevCodes.indexOf(c) === -1) prevCodes.push(c); });

  const detailText = prevCodes.join(", ") + (catatan ? " | Catatan: " + catatan : "");
  coachSheet.getRange(rowIdx, 6, 1, 3).setValues([[
    Object.keys(branchesPicked).join(", "),
    prevCodes.length,
    detailText
  ]]);

  formatCoachDataSheet(coachSheet);
  refreshClassAssignments();
  const allLead = writeCoachesToAllLead(coachSheet);

  return { ok: true, message: "Ketersediaan sesi berhasil dicatat sebagai Draft.", totalSlots: prevCodes.length, allLead: allLead, timestamp: ts };
}

// Satu cabang, satu track, dan tiap week wajib lengkap Day 1 + Day 2 (coach tidak boleh ganti di Day 2)
function validateAvailabilitySelection(slots) {
  const branches = {}, tracks = {}, weeks = {};
  const re = /^HP-W(\d)-([A-Z]{3})-([BE])D([12])$/;
  for (let i = 0; i < slots.length; i++) {
    const code = String(slots[i].slotId || "");
    const m = code.match(re);
    if (!m) return "Kode sesi tidak dikenali: " + code;
    branches[m[2]] = true; tracks[m[3]] = true;
    if (!weeks[m[1]]) weeks[m[1]] = {};
    weeks[m[1]][m[4]] = true;
  }
  if (Object.keys(branches).length > 1) return "Pilih satu cabang saja.";
  if (Object.keys(tracks).length > 1) return "Pilih salah satu track: Builder atau Engineer.";
  const incomplete = Object.keys(weeks).filter(function (w) { return !(weeks[w]["1"] && weeks[w]["2"]); });
  if (incomplete.length) return "Week " + incomplete.join(", ") + " harus mencakup Day 1 dan Day 2 (coach yang sama).";
  return "";
}

function handleSubmitTraining(ss, body) {
  const nama = String(body.namaCoach || "").trim();
  const email = String(body.emailCoach || "").trim();
  const phone = String(body.noHp || "").trim();
  const cabang = String(body.cabangLatihan || "").trim();
  const materi = normalizeMateri(body.materiTraining);
  const tglLatihan = String(body.tanggalLatihan || "").trim();
  const latihanBareng = String(body.latihanBareng || "").trim();
  const catatanKit = String(body.catatanKit || "").trim();

  if (!nama || !email || !cabang || !materi || !tglLatihan) {
    return { ok: false, message: "Nama, email, cabang latihan, materi, dan tanggal latihan wajib diisi." };
  }
  if (!body.photo || !body.photo.base64) {
    return { ok: false, message: "Bukti foto robot ber-geotag wajib diunggah." };
  }

  const materiMeta = MATERI_LIST.filter(function (m) { return m.key === materi; })[0];
  if (!materiMeta) {
    return { ok: false, message: "Materi harus Builder Day 1/2 atau Engineer Day 1/2." };
  }

  const photoUrl = savePhotoToDrive(CONFIG.TRAINING_DRIVE_FOLDER_ID, body.photo, [tglLatihan, getBranchShortCode(cabang), nama, materiMeta.short]);

  const coachSheet = prepareCoachDataSheet(ss);
  const trainLog = getOrCreateSupportSheet(ss, CONFIG.LOG_TRAINING_SHEET, LOG_TRAINING_HEADERS);
  const ts = nowWibStr();
  trainLog.appendRow([ts, nama, email, cabang, materi, tglLatihan, latihanBareng, photoUrl, catatanKit]);

  const rowIdx = findOrCreateCoachRow(coachSheet, nama, email, phone, cabang);
  const infoLabel = tglLatihan + " · " + getBranchShortCode(cabang);

  coachSheet.getRange(rowIdx, materiMeta.colStart).setValue(infoLabel);
  coachSheet.getRange(rowIdx, materiMeta.colStart + 1).setFormula(makePhotoFormula(photoUrl));
  coachSheet.getRange(rowIdx, materiMeta.colStart + 2).setValue("Menunggu");
  if (catatanKit) coachSheet.getRange(rowIdx, 23).setValue(catatanKit);
  applyCoachSummaryFormulas(coachSheet, rowIdx);

  if (latihanBareng) {
    const partners = latihanBareng.split(",").map(function (x) { return x.trim(); }).filter(Boolean);
    const idx = buildCoachIndex(coachSheet);
    partners.forEach(function (pName) {
      const pInfo = idx.byName[pName.toLowerCase()];
      if (pInfo && pInfo.row !== rowIdx && pInfo.validasi[materi] !== "oke") {
        coachSheet.getRange(pInfo.row, materiMeta.colStart).setValue(infoLabel);
        coachSheet.getRange(pInfo.row, materiMeta.colStart + 1).setFormula(makePhotoFormula(photoUrl));
        coachSheet.getRange(pInfo.row, materiMeta.colStart + 2).setValue("Menunggu");
      }
    });
  }

  formatCoachDataSheet(coachSheet);

  return {
    ok: true,
    message: "Bukti training " + materi + " berhasil diunggah dan menunggu validasi tim Academic.",
    photoUrl: photoUrl,
    materi: materi,
    statusValidasi: "Menunggu",
    timestamp: ts
  };
}

/* ============================================================================
 * DATA INDEX & HELPERS
 * ============================================================================ */

function getSingleCoachStatus(ss, emailLower, nameLower) {
  const coachSheet = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
  const empty = {
    found: false,
    validasi: { "Builder Day 1": "belum", "Builder Day 2": "belum", "Engineer Day 1": "belum", "Engineer Day 2": "belum" },
    score: 0,
    draftCount: 0
  };
  if (!coachSheet || coachSheet.getLastRow() < CONFIG.DATA_START_ROW) return empty;
  const idx = buildCoachIndex(coachSheet);
  const info = (emailLower && idx.byEmail[emailLower]) || (nameLower && idx.byName[nameLower]);
  if (!info) return empty;
  let score = 0;
  Object.keys(info.validasi).forEach(function (k) { if (info.validasi[k] === "oke") score++; });
  return {
    found: true,
    name: info.name,
    email: info.email,
    hasPhone: Boolean(info.phone),
    phoneMasked: maskPhone(info.phone),
    branch: info.branch,
    validasi: info.validasi,
    training: readTrainingForEmail(ss, String(info.email || "").toLowerCase()),
    score: score,
    draftCount: info.draftCount,
    availableSlots: info.draftCodes
  };
}

// Bukti training terakhir per materi (dari _Log_Training), supaya coach bisa melihat dan menggantinya
function readTrainingForEmail(ss, emailLower) {
  const out = {};
  const sh = ss.getSheetByName(CONFIG.LOG_TRAINING_SHEET);
  if (!sh || sh.getLastRow() < 2 || !emailLower) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 9).getDisplayValues().forEach(function (r) {
    if (String(r[2] || "").trim().toLowerCase() !== emailLower) return;
    out[normalizeMateri(r[4])] = { uploadedAt: r[0], cabang: r[3], tanggal: r[5], photoUrl: r[7] };
  });
  return out;
}

function buildCoachIndex(coachSheet) {
  const byEmail = {};
  const byName = {};
  const startR = CONFIG.DATA_START_ROW;
  if (!coachSheet || coachSheet.getLastRow() < startR) return { byEmail: byEmail, byName: byName };
  const vals = coachSheet.getRange(startR, 1, coachSheet.getLastRow() - startR + 1, COACH_DATA_HEADERS.length).getDisplayValues();
  vals.forEach(function (r, i) {
    const info = {
      row: startR + i,
      name: String(r[1] || "").trim(),
      email: String(r[2] || "").trim(),
      phone: String(r[3] || "").trim() === "-" ? "" : String(r[3] || "").trim(),
      branch: String(r[4] || "").trim(),
      draftCount: Number(r[6] || 0) || 0,
      draftCodes: String(r[7] || "").split(" | ")[0].split(",").map(function (x) { return x.trim(); }).filter(function (x) { return x.indexOf("HP-") === 0; }),
      validasi: {
        "Builder Day 1": String(r[10] || "belum").trim().toLowerCase(),
        "Builder Day 2": String(r[13] || "belum").trim().toLowerCase(),
        "Engineer Day 1": String(r[16] || "belum").trim().toLowerCase(),
        "Engineer Day 2": String(r[19] || "belum").trim().toLowerCase()
      }
    };
    if (info.email) byEmail[info.email.toLowerCase()] = info;
    if (info.name) byName[info.name.toLowerCase()] = info;
  });
  return { byEmail: byEmail, byName: byName };
}

function findMatchingClassRow(classSheet, cabang, materi, namaCoach) {
  const startR = CONFIG.DATA_START_ROW;
  if (!classSheet || classSheet.getLastRow() < startR) {
    return { rowIndex: -1, isAssignedCoach: false, reasonPrompt: "Sesi belum terdaftar di jadwal. Tulis alasan pengisian sesi tambahan." };
  }
  const vals = classSheet.getRange(startR, 1, classSheet.getLastRow() - startR + 1, 13).getDisplayValues();
  const cLower = String(cabang || "").trim().toLowerCase();
  const mLower = String(materi || "").trim().toLowerCase();
  const nLower = String(namaCoach || "").trim().toLowerCase();

  let fallbackSlotRow = -1;
  for (let i = 0; i < vals.length; i++) {
    const rBranch = String(vals[i][1] || "").trim().toLowerCase();
    const rMateri = normalizeMateri(vals[i][5]).toLowerCase();
    const hasAbsen = Boolean(String(vals[i][11] || "").trim());

    const branchMatches = rBranch === cLower || rBranch.indexOf(cLower) !== -1 || cLower.indexOf(rBranch) !== -1;
    if (!branchMatches || rMateri !== mLower) continue;

    if (fallbackSlotRow === -1 && !hasAbsen) fallbackSlotRow = startR + i;

    const draft = String(vals[i][6] || "").toLowerCase();
    const finalCoach = String(vals[i][8] || "").toLowerCase();
    if (finalCoach.indexOf(nLower) !== -1 || draft.indexOf(nLower) !== -1) {
      return { rowIndex: startR + i, isAssignedCoach: true };
    }
  }
  return {
    rowIndex: fallbackSlotRow,
    isAssignedCoach: false,
    reasonPrompt: "Nama kamu belum tercatat sebagai Coach Final atau Draft di cabang " + cabang + " (" + materi + "). Tulis alasannya supaya tim Academic langsung tahu."
  };
}

function findOrCreateCoachRow(coachSheet, nama, email, phone, branch) {
  const idx = buildCoachIndex(coachSheet);
  const found = (email && idx.byEmail[email.toLowerCase()]) || idx.byName[nama.toLowerCase()];
  if (found) {
    if (phone && !found.phone) coachSheet.getRange(found.row, 4).setValue(phone);
    if (email && !found.email) coachSheet.getRange(found.row, 3).setValue(email);
    return found.row;
  }
  const startR = CONFIG.DATA_START_ROW;
  const nextRow = Math.max(startR, coachSheet.getLastRow() + 1);
  ensureGridDimensions(coachSheet, nextRow + 2, COACH_DATA_HEADERS.length);
  const nr = new Array(COACH_DATA_HEADERS.length).fill("");
  nr[0] = "CRC-" + String(nextRow - startR + 1).padStart(3, "0");
  nr[1] = nama;
  nr[2] = email;
  nr[3] = phone || "-";
  nr[4] = branch || "-";
  nr[6] = 0;
  nr[10] = "Belum";
  nr[13] = "Belum";
  nr[16] = "Belum";
  nr[19] = "Belum";
  coachSheet.getRange(nextRow, 1, 1, COACH_DATA_HEADERS.length).setValues([nr]);
  applyCoachSummaryFormulas(coachSheet, nextRow);
  return nextRow;
}

function applyCoachSummaryFormulas(coachSheet, rowIdx) {
  const r = rowIdx;
  const countExpr = '(COUNTIF(K' + r + ',"Oke")+COUNTIF(N' + r + ',"Oke")+COUNTIF(Q' + r + ',"Oke")+COUNTIF(T' + r + ',"Oke"))';
  coachSheet.getRange(r, 21).setFormula('=' + countExpr + '&" / 4"');
  coachSheet.getRange(r, 22).setFormula('=IF(' + countExpr + '=4,"Siap Semua",IF(' + countExpr + '>0,"Parsial","Belum Siap"))');
}

function makePhotoFormula(url) {
  const safe = String(url || "").replace(/"/g, '""');
  return '=HYPERLINK("' + safe + '","Buka Foto")';
}

function getOrCreateSupportSheet(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.getRange(1, 1, 1, headers.length).setBackground("#334155").setFontColor("#FFFFFF").setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

function getOrCreateClassDataSheet(ss) {
  let sheet = ss.getSheetByName(CONFIG.CLASS_DATA_SHEET_NAME);
  if (sheet) return sheet;
  const all = ss.getSheets();
  for (let i = 0; i < all.length; i++) {
    if (all[i].getSheetId() === CONFIG.CLASS_DATA_FALLBACK_GID) return all[i];
  }
  return ss.insertSheet(CONFIG.CLASS_DATA_SHEET_NAME);
}

function ensureGridDimensions(sh, minRows, minCols) {
  if (sh.getMaxRows() < minRows) sh.insertRowsAfter(sh.getMaxRows(), minRows - sh.getMaxRows());
  if (sh.getMaxColumns() < minCols) sh.insertColumnsAfter(sh.getMaxColumns(), minCols - sh.getMaxColumns());
}

function findHeaderRow(values, groupA, groupB) {
  const limit = Math.min(values.length, 10);
  for (let r = 0; r < limit; r++) {
    const lower = values[r].map(function (c) { return String(c || "").trim().toLowerCase(); });
    const hasA = lower.some(function (c) { return groupA.some(function (k) { return c.indexOf(k) !== -1; }); });
    const hasB = lower.some(function (c) { return groupB.some(function (k) { return c.indexOf(k) !== -1; }); });
    if (hasA && hasB) return { rowIndex: r, headers: lower };
  }
  return null;
}

function findCol(headers, keywords) {
  for (let k = 0; k < keywords.length; k++) {
    for (let i = 0; i < headers.length; i++) {
      if (headers[i].indexOf(keywords[k]) !== -1) return i;
    }
  }
  return -1;
}

function normalizeMateri(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (s.indexOf("builder") !== -1 && (s.indexOf("2") !== -1 || s.indexOf("day 2") !== -1)) return "Builder Day 2";
  if (s.indexOf("builder") !== -1) return "Builder Day 1";
  if (s.indexOf("engineer") !== -1 && (s.indexOf("2") !== -1 || s.indexOf("day 2") !== -1)) return "Engineer Day 2";
  if (s.indexOf("engineer") !== -1) return "Engineer Day 1";
  return String(raw || "").trim();
}

function deduplicateSlots(slots) {
  const seen = {};
  return slots.filter(function (s) {
    if (seen[s.slotId]) return false;
    seen[s.slotId] = true;
    return true;
  });
}

function sanitizeFilePart(str) {
  return String(str || "").trim().replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 36) || "item";
}

function savePhotoToDrive(folderId, photoObj, nameParts) {
  const folder = DriveApp.getFolderById(folderId);
  const mimeType = (photoObj && photoObj.mimeType) || "image/jpeg";
  const ext = mimeType.indexOf("png") !== -1 ? "png" : (mimeType.indexOf("webp") !== -1 ? "webp" : "jpg");
  const fileName = nameParts.map(sanitizeFilePart).join("_") + "." + ext;

  const bytes = Utilities.base64Decode(photoObj.base64);
  const blob = Utilities.newBlob(bytes, mimeType, fileName);
  const file = folder.createFile(blob);

  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (_) {
    try { file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW); } catch (__) {}
  }
  return file.getUrl();
}

function nowWibStr() {
  return Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd HH:mm:ss");
}

/* ============================================================================
 * ALL LEAD: tab "Jadwal Holiday Program Cabang" (dibangun ulang dari jadwal SA) + kolom F/K tabel lama
 * ============================================================================ */

const HP_WEEK_COLORS = ["#DCEBFA", "#DDF0DF", "#FFF1CC", "#F3E5F5"];
const HP_NAVY = "#1F3A5F";

function normalizeWaNumber(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.charAt(0) === "0") d = "62" + d.slice(1);
  return d;
}

function maskPhone(raw) {
  const d = normalizeWaNumber(raw);
  if (d.length < 8) return "";
  return "+" + d.slice(0, 5) + "•••••" + d.slice(-4);
}

// Fallback nomor WA dari daftar manual di tab lama (kolom L ke kanan: nama, email, no.WA)
function readWaFallbackByEmail(oldSheet) {
  const map = {};
  if (!oldSheet) return map;
  const vals = oldSheet.getDataRange().getDisplayValues();
  vals.forEach(function (row) {
    for (let c = 11; c < row.length - 1; c++) {
      const cell = String(row[c] || "").trim();
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cell)) {
        const wa = normalizeWaNumber(row[c + 1]);
        if (wa) map[cell.toLowerCase()] = wa;
      }
    }
  });
  return map;
}

function formatCoachLine(info, waByEmail) {
  const wa = normalizeWaNumber(info.phone) || waByEmail[String(info.email || "").toLowerCase()] || "";
  return wa ? info.name + " (" + wa + ")" : info.name;
}

function collectCoachInfos(coachSheet) {
  const idx = buildCoachIndex(coachSheet);
  const seen = {};
  const list = [];
  Object.keys(idx.byEmail).concat(Object.keys(idx.byName)).forEach(function (k) {
    const info = idx.byEmail[k] || idx.byName[k];
    if (info && !seen[info.row]) { seen[info.row] = true; list.push(info); }
  });
  return list.filter(function (i) { return i.name && !isDummyCoach(i.name, i.email, i.branch); });
}

// "Lidya Nur Hayati (62895...)" atau "Lidya Nur Hayati" -> "Lidya Nur Hayati"
function coachNameFromCell(text) {
  const first = String(text || "").split("\n")[0].trim();
  return first.replace(/\s*\(.*\)\s*$/, "").trim();
}

function parseSlotTrackDay(slot) {
  const m = String(slot.materi || "");
  return { track: m.indexOf("Engineer") !== -1 ? "Engineer" : "Builder", day: m.indexOf("2") !== -1 ? 2 : 1 };
}

function hpWeekLabelForTable(weekLabel) {
  const m = String(weekLabel || "").match(/week\s*(\d+)\s*\((\d+)-(\d+)\s*des\)/i);
  return m ? "Week " + m[1] + " · " + m[2] + "–" + m[3] + " Des" : String(weekLabel || "");
}

function hpDayParts(dayDate) {
  const m = String(dayDate || "").match(/^([^,]+),\s*(\d{1,2})\s*desember/i);
  if (!m) return { hari: "", tanggal: "", iso: "" };
  const d = parseInt(m[2], 10);
  return { hari: m[1].trim(), tanggal: d + " Des 2026", iso: "2026-12-" + (d < 10 ? "0" + d : d) };
}

function hpTimeParts(time) {
  const m = String(time || "").match(/(\d{1,2})[.:](\d{2})\s*-\s*(\d{1,2})[.:](\d{2})/);
  if (!m) return { text: "", start: "", end: "", sMin: -1, eMin: -1 };
  const pad = function (x) { return (x.length < 2 ? "0" : "") + x; };
  return {
    text: pad(m[1]) + "." + m[2] + " - " + pad(m[3]) + "." + m[4],
    start: pad(m[1]) + ":" + m[2],
    end: pad(m[3]) + ":" + m[4],
    sMin: parseInt(m[1], 10) * 60 + parseInt(m[2], 10),
    eMin: parseInt(m[3], 10) * 60 + parseInt(m[4], 10)
  };
}

function readCoachFinalMap() {
  const map = {};
  try {
    const ext = SpreadsheetApp.openById(CONFIG.ALL_LEAD_SCHEDULE_ID);
    const sh = getAllLeadSheetByTabOrGid(ext, CONFIG.ALL_LEAD_HP_TABLE_TAB, CONFIG.ALL_LEAD_HP_TABLE_GID);
    if (!sh || sh.getLastRow() <= CONFIG.HP_TABLE_HEADER_ROW) return map;
    const startR = CONFIG.HP_TABLE_HEADER_ROW + 1;
    sh.getRange(startR, 10, sh.getLastRow() - startR + 1, 2).getDisplayValues().forEach(function (r) {
      const slotId = String(r[1] || "").trim();
      const name = coachNameFromCell(r[0]);
      if (slotId && name) map[slotId] = name;
    });
  } catch (err) {
    Logger.log("readCoachFinalMap: " + err);
  }
  return map;
}

// Mengisi kolom H (Coach Tersedia) dan I (Coach Lolos Training) di tab Jadwal Holiday Program Cabang.
// Kolom A-G dan K diisi SA, kolom J (Coach Final) diisi HQ. Fungsi ini tidak menimpa ketiganya,
// kecuali Day 2 yang kosong disalin dari Coach Final Day 1 pada sesi yang sama.
function writeCoachesToAllLead(coachSheet) {
  const result = { ok: false, tableRows: 0, legacyCells: 0, finalMap: {}, message: "" };
  try {
    const ext = SpreadsheetApp.openById(CONFIG.ALL_LEAD_SCHEDULE_ID);
    const src = readHpTableRowsDetailed();
    const table = src.sheet;
    if (!table) { result.message = "Tab Jadwal Holiday Program Cabang tidak ditemukan."; return result; }
    if (!src.rows.length) { result.message = "Tab Jadwal Holiday Program Cabang kosong; tidak ada yang diubah."; return result; }

    const infos = collectCoachInfos(coachSheet);
    const oldSheet = getAllLeadSheetByTabOrGid(ext, CONFIG.ALL_LEAD_SCHEDULE_TAB, CONFIG.ALL_LEAD_SCHEDULE_GID);
    const waByEmail = readWaFallbackByEmail(oldSheet);
    const infoByName = {};
    infos.forEach(function (c) { infoByName[c.name.toLowerCase()] = c; });
    const startR = src.startR;
    const total = src.total;

    // 1) susun baris dari tab itu sendiri
    const rows = src.rows.map(function (x) {
      const v = src.vals[x.idx];
      const s = x.slot;
      const td = parseSlotTrackDay(s);
      const dp = hpDayParts(s.dayDate);
      const tp = hpTimeParts(s.time);
      return {
        idx: x.idx, slot: s, track: td.track, day: td.day, orphan: false, dp: dp, tp: tp,
        week: parseInt((String(s.week).match(/\d+/) || ["1"])[0], 10),
        vals: v.slice(0, 14)
      };
    });

    // 2) Coach Tersedia (H), Coach Lolos Training (I), default Coach Final Day 2 = Day 1
    // Slot tambahan (akhiran -X2) memakai ketersediaan slot dasarnya bila coach belum memilih slot tambahan itu.
    const slotKey = function (r) { return r.slot.branch + "|" + r.week + "|" + r.track; };
    const finalByKeyDay = {};
    rows.forEach(function (r) { if (r.vals[9]) finalByKeyDay[slotKey(r) + "|" + r.day] = r.vals[9]; });
    const approvedNamesByRow = [];
    rows.forEach(function (r) {
      const materi = r.track + " Day " + r.day;
      const baseId = r.slot.slotId.replace(/-X\d+$/, "");
      const avail = infos.filter(function (c) {
        return c.draftCodes.indexOf(r.slot.slotId) !== -1 || (baseId !== r.slot.slotId && c.draftCodes.indexOf(baseId) !== -1);
      });
      const approved = avail.filter(function (c) { return c.validasi[materi] === "oke"; });
      r.vals[7] = avail.map(function (c) { return c.name; }).join(", ");
      r.vals[8] = approved.map(function (c) { return formatCoachLine(c, waByEmail); }).join("\n");
      approvedNamesByRow.push(approved.map(function (c) { return c.name; }));
      if (!r.vals[9] && r.day === 2 && finalByKeyDay[slotKey(r) + "|1"]) {
        r.vals[9] = finalByKeyDay[slotKey(r) + "|1"];
      }
    });

    // 3) tandai Coach Final: bentrok jadwal (merah) / belum lolos training hari itu (kuning)
    const flags = rows.map(function () { return { color: null, note: "" }; });
    rows.forEach(function (r, i) {
      const name = coachNameFromCell(r.vals[9]);
      if (!name) return;
      const info = infoByName[name.toLowerCase()];
      const materi = r.track + " Day " + r.day;
      if (info && info.validasi[materi] !== "oke") {
        flags[i] = { color: "#FDE68A", note: name + " belum lolos training " + materi + " (status: " + info.validasi[materi] + ")." };
      }
      rows.forEach(function (o, j) {
        if (j === i || coachNameFromCell(o.vals[9]).toLowerCase() !== name.toLowerCase()) return;
        if (!r.dp.iso || r.dp.iso !== o.dp.iso || r.tp.sMin < 0 || o.tp.sMin < 0) return;
        if (r.tp.sMin < o.tp.eMin && o.tp.sMin < r.tp.eMin) {
          flags[i] = { color: "#FCA5A5", note: "Bentrok dengan " + o.slot.slotId + " (" + o.slot.branch + ", " + o.vals[6] + ")." };
        }
      });
    });

    // 4) tulis hanya kolom H, I, J; warna dasar per week untuk semua baris valid
    const hij = src.vals.map(function (v) { return [v[7], v[8], v[9]]; });
    rows.forEach(function (r) { hij[r.idx] = [r.vals[7], r.vals[8], r.vals[9]]; });
    table.getRange(startR, 8, total, 3).setValues(hij);

    const body = table.getRange(startR, 1, total, 14);
    body.setFontFamily("Arial").setFontSize(10).setVerticalAlignment("middle");
    const bgs = body.getBackgrounds();
    rows.forEach(function (r, i) {
      const base = HP_WEEK_COLORS[(r.week - 1) % HP_WEEK_COLORS.length];
      bgs[r.idx] = new Array(14).fill(base);
      if (flags[i].color) bgs[r.idx][9] = flags[i].color;
    });
    body.setBackgrounds(bgs);
    table.getRange(startR, 1, total, 1).setFontWeight("bold");
    table.getRange(startR, 4, total, 4).setHorizontalAlignment("center");
    table.getRange(startR, 9, total, 1).setWrap(true);
    table.getRange(startR, 11, total, 4).setFontColor("#999999");
    table.getRange(startR, 11, total, 1).setFontSize(8);
    const notes = new Array(total).fill(null).map(function () { return [""]; });
    rows.forEach(function (r, i) { notes[r.idx] = [flags[i].note]; });
    table.getRange(startR, 10, total, 1).setNotes(notes);
    let prevWeek = null;
    rows.forEach(function (r, i) {
      if (r.week !== prevWeek) {
        table.getRange(startR + r.idx, 1, 1, 14).setBorder(true, null, null, null, null, null, HP_NAVY, SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
        prevWeek = r.week;
      }
      const jCell = table.getRange(startR + r.idx, 10);
      const names = approvedNamesByRow[i] || [];
      if (names.length) jCell.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(names, true).setAllowInvalid(true).build());
      else jCell.clearDataValidations();
    });
    result.tableRows = rows.length;

    rows.forEach(function (r) {
      const name = coachNameFromCell(r.vals[9]);
      if (name) result.finalMap[r.slot.slotId] = name;
    });
    result.ok = true;
    result.message = "Tabel jadwal terbarui.";
  } catch (err) {
    result.message = "Gagal menulis ke All Lead: " + (err && err.message ? err.message : String(err));
    Logger.log(result.message);
  }
  return result;
}

/* ============================================================================
 * ABSEN KELAS (dropdown sesi dari Class Data, Coach Final ditetapkan HQ)
 * ============================================================================ */

function todayWibIso() {
  return Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd");
}

function nowWibMinutes() {
  const p = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "HH:mm").split(":");
  return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
}

// Sesi boleh diabsen bila sudah dimulai (tanggal lewat, atau hari ini dan jam mulai sudah tiba)
function isSessionStarted(dayDate, time) {
  const dp = hpDayParts(dayDate);
  if (!dp.iso) return false;
  const today = todayWibIso();
  if (dp.iso < today) return true;
  if (dp.iso > today) return false;
  const tp = hpTimeParts(time);
  return tp.sMin < 0 ? true : nowWibMinutes() >= tp.sMin;
}

function listClassesForCoach(ss, emailLower) {
  const out = { ok: true, mine: [], substitute: [] };
  const coachSheet = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
  const classSheet = ss.getSheetByName(CONFIG.CLASS_DATA_SHEET_NAME);
  if (!coachSheet || !classSheet) return out;
  const info = buildCoachIndex(coachSheet).byEmail[emailLower];
  if (!info) { out.ok = false; out.message = "Email belum terdaftar."; return out; }
  const startR = CONFIG.DATA_START_ROW;
  if (classSheet.getLastRow() < startR) return out;
  const vals = classSheet.getRange(startR, 1, classSheet.getLastRow() - startR + 1, 15).getDisplayValues();
  vals.forEach(function (r) {
    const slotId = String(r[0] || "").trim();
    const finalCoach = String(r[8] || "").trim();
    if (!slotId || !finalCoach || !isSessionStarted(r[3], r[4])) return;
    const materi = normalizeMateri(r[5]);
    const absenBy = String(r[14] || "").trim().toLowerCase();
    const done = Boolean(String(r[11] || "").trim());
    const item = {
      slotId: slotId, branch: r[1], week: r[2], dayDate: r[3], time: r[4], materi: materi,
      finalCoach: finalCoach, status: String(r[10] || ""), done: done
    };
    if (finalCoach.toLowerCase() === info.name.toLowerCase()) {
      out.mine.push(item);
    } else if (info.validasi[materi] === "oke" && (!done || absenBy === emailLower)) {
      out.substitute.push(item);
    }
  });
  return out;
}

function handleSubmitAbsen(ss, body) {
  const slotId = String(body.slotId || "").trim();
  const email = String(body.emailCoach || "").trim().toLowerCase();
  if (!slotId) return { ok: false, message: "Form absen versi lama sudah tidak dipakai. Muat ulang halaman ini lalu pilih sesi dari daftar." };
  if (!email) return { ok: false, message: "Email coach wajib ada. Masuk ulang ke portal." };
  if (!body.photo || !body.photo.base64) return { ok: false, message: "Foto kelas ber-geotag wajib diunggah." };
  const status = String(body.status || "").trim();
  if (["Hadir", "Terlambat", "Digantikan"].indexOf(status) === -1) return { ok: false, message: "Status kehadiran tidak dikenali." };

  const coachSheet = prepareCoachDataSheet(ss);
  const info = buildCoachIndex(coachSheet).byEmail[email];
  if (!info) return { ok: false, message: "Email kamu belum terdaftar sebagai coach." };

  const classSheet = prepareClassDataSheet(ss);
  const startR = CONFIG.DATA_START_ROW;
  const vals = classSheet.getLastRow() >= startR
    ? classSheet.getRange(startR, 1, classSheet.getLastRow() - startR + 1, 15).getDisplayValues() : [];
  let rowIdx = -1;
  for (let i = 0; i < vals.length; i++) {
    if (String(vals[i][0] || "").trim() === slotId) { rowIdx = startR + i; break; }
  }
  if (rowIdx === -1) return { ok: false, message: "Sesi tidak ditemukan. Muat ulang halaman." };
  const row = vals[rowIdx - startR];
  const finalCoach = String(row[8] || "").trim();
  const materi = normalizeMateri(row[5]);
  if (!finalCoach) return { ok: false, message: "Sesi ini belum punya Coach Final dari HQ." };
  if (!isSessionStarted(row[3], row[4])) return { ok: false, message: "Sesi ini belum dimulai, absen belum bisa dikirim." };

  const isFinal = finalCoach.toLowerCase() === info.name.toLowerCase();
  const alreadyBy = String(row[14] || "").trim().toLowerCase();
  const alreadyDone = Boolean(String(row[11] || "").trim());
  if (alreadyDone && alreadyBy !== email) return { ok: false, message: "Sesi ini sudah diabsen oleh " + (row[13] || "coach lain") + "." };
  if (isFinal && status === "Digantikan") return { ok: false, message: "Kamu adalah Coach Final sesi ini. Pilih Hadir atau Terlambat." };
  if (!isFinal) {
    if (status !== "Digantikan") return { ok: false, message: "Untuk sesi coach lain, status harus Digantikan." };
    if (info.validasi[materi] !== "oke") return { ok: false, message: "Bukti training " + materi + " kamu belum berstatus Oke, jadi belum bisa menggantikan." };
  }

  const tp = hpTimeParts(row[4]);
  const start = String(body.jamMulai || tp.start || "").trim();
  const end = String(body.jamSelesai || tp.end || "").trim();
  if (start && end && end <= start) return { ok: false, message: "Jam selesai harus lebih akhir dari jam mulai." };

  const photoUrl = savePhotoToDrive(CONFIG.CLASS_DRIVE_FOLDER_ID, body.photo,
    [todayWibIso(), getBranchShortCode(row[1]), info.name, slotId]);
  const note = (String(body.catatan || "").trim());
  const catatan = (isFinal ? "" : "Menggantikan " + finalCoach + ". ") + (note || "-");
  const nowWib = nowWibStr();

  classSheet.getRange(rowIdx, 11, 1, 10).setValues([[
    status, todayWibIso(), (start && end) ? start + " - " + end : (row[4] || "-"), info.name, info.email,
    "-", "", "Oke", catatan, nowWib
  ]]);
  classSheet.getRange(rowIdx, 17).setFormula(makePhotoFormula(photoUrl));

  return {
    ok: true,
    message: "Absen kelas tersimpan.",
    photoUrl: photoUrl,
    summary: { slotId: slotId, branch: row[1], dayDate: row[3], materi: materi, status: status, coach: info.name },
    timestamp: nowWib
  };
}
