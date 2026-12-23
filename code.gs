/**
 * Google Apps Script — Portal Holiday Program Coach CRC (SSOT Layout Standard)
 * Akun target: ahmadyazid.ruangguru@gmail.com
 *
 * Sumber & Target Data:
 * - SSOT6 Target      : 1sN1tUtBXasz0h8tfncN_t6he_mcsrywl5eCsTdjoJpk
 *   - Tab Academic    : [Dec-26] - Coach Data (2-row grouped SSOT layout, 23 kolom)
 *   (jadwal + absen kelas ada di SSOT 4, tab [DEC26]Class-Session)
 *   - Tab Sistem      : _Sync_Schedule, _Log_Availability, _Log_Training (auto-hidden)
 * - SSOT 2 (Master)   : 1gn0LFna8A3FnXSROIhzFHyMjsvcXdqPDSr4hzX_3IHU (tab: Data_Coach)
 * - Jadwal Sesi (SSOT 4): 1gHSmrPoXBt_Qsxoduq83hlSr6soi6DYUY6NPerVCa4s (tab: [DEC26]Class-Session)
 * - Drive Training    : 13ov5X2ZX27CZIgNgRz1_fqSxRySTihLu
 * - Drive Absen Kelas : 1USPWMdJh_TldVsLJvHn7u3AgtAzZiQEy
 */

const CONFIG = {
  SPREADSHEET_ID: "1sN1tUtBXasz0h8tfncN_t6he_mcsrywl5eCsTdjoJpk",
  COACH_DATA_SHEET_NAME: "[Dec-26] - Coach Data",

  SYNC_SCHEDULE_SHEET: "_Sync_Schedule",
  LOG_AVAILABILITY_SHEET: "_Log_Availability",
  LOG_TRAINING_SHEET: "_Log_Training",

  SSOT2_COACH_MASTER_ID: "1gn0LFna8A3FnXSROIhzFHyMjsvcXdqPDSr4hzX_3IHU",
  // Sumber jadwal: SSOT 4 - Holiday Program, tab [DEC26]Class-Session (1 baris = 1 sesi):
  // header baris 3, data mulai baris 4, kolom A..K tampil, L..N tersembunyi
  SCHEDULE_SPREADSHEET_ID: "1gHSmrPoXBt_Qsxoduq83hlSr6soi6DYUY6NPerVCa4s",
  SCHEDULE_TAB: "[DEC26]Class-Session",
  SCHEDULE_TAB_GID: 1046408687,
  STUDENT_TAB: "[DEC26]DATA-STUDENT-ALL",
  STUDENT_OPTIONS_TAB: "_Opsi_Student",
  HP_TABLE_HEADER_ROW: 3,

  TRAINING_DRIVE_FOLDER_ID: "13ov5X2ZX27CZIgNgRz1_fqSxRySTihLu",
  CLASS_DRIVE_FOLDER_ID: "1USPWMdJh_TldVsLJvHn7u3AgtAzZiQEy",
  // Folder "absen-student": foto anak, foto robot, foto kode untuk report card
  STUDENT_DRIVE_FOLDER_ID: "1xmj1uHiI5aIUHo3U95NryXb7wNyjQOZn",
  // Template report card (Google Slides). File asli tidak diubah, setiap anak dibuatkan salinan.
  REPORT_TEMPLATE_ID: "1adrelml1BKiWsH2NrOY_oanBaVlpS_qvsz4o6F0Yhks",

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

// Layout tab [DEC26]Class-Session: A-N jadwal (L-N sistem), O-T data siswa (Student 1-6),
// U-AD absen kelas. Dropdown siswa mengikuti nama cabang di kolom B.
const STUDENT_COL_START = 15;
const STUDENT_COUNT = 6;
const ABSEN_COL_START = STUDENT_COL_START + STUDENT_COUNT;
// Urutan absen: Status Kehadiran, Tanggal Absen, Jam Aktual, Coach yang Mengajar, Email Coach,
// Kode Kelas, Foto Kelas (Geotag), Validasi Training, Catatan / Alasan Beda Jadwal, Timestamp Submit
const ABSEN_HEADERS = [
  "Status Kehadiran", "Tanggal Absen", "Jam Aktual", "Coach yang Mengajar", "Email Coach",
  "Kode Kelas", "Foto Kelas (Geotag)", "Validasi Training", "Catatan / Alasan Beda Jadwal", "Timestamp Submit"
];
const ABSEN_COL_WIDTHS = [120, 105, 115, 175, 195, 90, 125, 110, 240, 145];
const STUDENT_WIDTH = 170;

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
      .addSeparator()
      .addItem("Pasang Trigger Sync (15 Menit + Edit Jadwal)", "installSyncTrigger")
      .addToUi();
  } catch (_) {}
}

function onEdit(e) {
  try {
    if (!e || !e.range) return;
    const sheet = e.range.getSheet();
    if (sheet.getName() === CONFIG.COACH_DATA_SHEET_NAME) {
      const coachSheet = sheet;
      const col = e.range.getColumn();
      if (col === 11 || col === 14 || col === 17 || col === 20) {
        writeCoachesToSchedule(coachSheet);
      }
    }
  } catch (_) {}
}

function installSyncTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    const fn = t.getHandlerFunction();
    if (fn === "syncExternalData" || fn === "onScheduleSheetEdit") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("syncExternalData").timeBased().everyMinutes(15).create();
  // Trigger dari SSOT 4: SA mengubah jadwal di [DEC26]Class-Session, sync jalan tanpa menunggu 15 menit
  ScriptApp.newTrigger("onScheduleSheetEdit")
    .forSpreadsheet(SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID))
    .onEdit().create();
}

// Installable onEdit untuk SSOT 4. Perubahan jadwal dan coach memperbarui pilihan. Data siswa dan absen cukup disalin.
// Tulisan dari script tidak memicu trigger ini, jadi tidak ada loop.
function onScheduleSheetEdit(e) {
  try {
    if (!e || !e.range) return;
    const sh = e.range.getSheet();
    if (sh.getName() === ANAK_SHEET_NAME) {
      ensureStudentOptionsSheet(sh.getParent());
      queueHqRefresh_();
      return;
    }
    if (sh.getSheetId() !== CONFIG.SCHEDULE_TAB_GID && sh.getName() !== CONFIG.SCHEDULE_TAB) return;
    if (e.range.getLastRow() <= CONFIG.HP_TABLE_HEADER_ROW) return;
    if (e.range.getColumn() > 10) {
      mirrorClassData_(SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID));
      queueHqRefresh_();
      return;
    }
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(25000)) return;
    try { syncExternalData(); } finally { lock.releaseLock(); }
  } catch (err) {
    Logger.log("onScheduleSheetEdit: " + err);
  }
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
  feedbackSheet_(ss);
  const coachSheet = prepareCoachDataSheet(ss);
  const syncSheet = getOrCreateSupportSheet(ss, CONFIG.SYNC_SCHEDULE_SHEET, SYNC_SCHEDULE_HEADERS);

  const masterCoaches = readMasterCoachesFromSSOT2();
  rebuildOrMergeCoachData(coachSheet, masterCoaches);
  formatCoachDataSheet(coachSheet);

  const scheduleSlots = readSchedule();
  writeSyncedSchedule(syncSheet, scheduleSlots);
  const allLead = writeCoachesToSchedule(coachSheet);

  const hq = {};
  try { ensureStudentOptionsSheet(SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID)); }
  catch (err) { hq.optionsError = err.message; console.error(err); }
  try { hq.autoRefresh = ensureHqChangeTrigger_(ss); }
  catch (err) { hq.triggerError = err.message; console.error(err); }
  try { hq.dashboard = refreshHqLocked_(ss); }
  catch (err) { hq.dashboardError = err.message; console.error(err); }
  return {
    ok: true,
    hq: hq,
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

function getScheduleSheet(ext, tabName, gid) {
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

// "Week 1 · 14–20 Des" -> "Week 1 (14-20 Des)" (format label sesi)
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

// Baris tab [DEC26]Class-Session yang valid (punya cabang + Slot ID), lengkap dengan posisi barisnya.
function readHpTableRowsDetailed() {
  const ext = SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID);
  const sh = getScheduleSheet(ext, CONFIG.SCHEDULE_TAB, CONFIG.SCHEDULE_TAB_GID);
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
        iso: iso,
        materi: normalizeMateri(track + " Day " + day)
      }
    });
  });
  return { sheet: sh, startR: startR, total: total, vals: vals, rows: rows };
}

// Baris sesi + kolom absen (O-X) dalam bentuk array: 0 Slot ID, 1 Cabang, 2 Week, 3 Hari & Tanggal, 4 Jam,
// 5 Materi, 6 Coach Tersedia, 7 Coach Lolos Training (nama saja), 8 Coach Final, 9 kosong,
// 10 Status Kehadiran, 11 Tanggal Absen, 12 Jam Aktual, 13 Coach yang Mengajar, 14 Email Coach.
function readSessionRows() {
  const src = readHpTableRowsDetailed();
  const sh = src.sheet;
  if (!sh) return { sheet: null, rows: [] };
  const hasAbsenCols = sh.getMaxColumns() >= ABSEN_COL_START + ABSEN_HEADERS.length - 1;
  const absen = (hasAbsenCols && src.total > 0)
    ? sh.getRange(src.startR, ABSEN_COL_START, src.total, ABSEN_HEADERS.length).getDisplayValues() : [];
  const stuCols = (src.total > 0 && sh.getMaxColumns() >= STUDENT_COL_START + STUDENT_COUNT - 1)
    ? sh.getRange(src.startR, STUDENT_COL_START, src.total, STUDENT_COUNT).getDisplayValues() : [];
  const rows = src.rows.map(function (x) {
    const v = src.vals[x.idx];
    const a = absen[x.idx] || [];
    const s = x.slot;
    const valid = String(v[8] || "").split("\n").map(coachNameFromCell).filter(Boolean).join(", ");
    return {
      row: src.startR + x.idx,
      slot: s,
      iso: s.iso,
      students: (stuCols[x.idx] || []).map(function (n) { return String(n || "").trim(); }).filter(Boolean),
      v: [
        s.slotId, s.branch, s.week, s.dayDate, s.time, s.materi,
        String(v[7] || "").trim(), valid, coachNameFromCell(v[9]), "",
        a[0] || "Belum Absen", a[1] || "", a[2] || "", a[3] || "", a[4] || ""
      ]
    };
  });
  return { sheet: sh, rows: rows };
}

// Menyiapkan kolom O-AD di tab jadwal: Student 1-6 (O-T) dan absen (U-AD), plus status awal "Belum Absen".
// Layout lama (absen langsung di kolom O) dirapikan dulu dengan menyisipkan 6 kolom siswa sebelum absen.
function ensureAbsenColumns(sh) {
  const hr = CONFIG.HP_TABLE_HEADER_ROW;
  const need = ABSEN_COL_START + ABSEN_HEADERS.length - 1;
  if (sh.getMaxColumns() >= STUDENT_COL_START &&
      String(sh.getRange(hr, STUDENT_COL_START).getDisplayValue()) === ABSEN_HEADERS[0]) {
    sh.insertColumnsBefore(STUDENT_COL_START, STUDENT_COUNT);
  }
  if (sh.getMaxColumns() < need) sh.insertColumnsAfter(sh.getMaxColumns(), need - sh.getMaxColumns());

  const style = function (rng) {
    rng.setBackground(HP_NAVY).setFontColor("#FFFFFF").setFontWeight("bold").setFontFamily("Arial")
      .setFontSize(10).setHorizontalAlignment("center").setVerticalAlignment("middle").setWrap(true);
  };
  const studentHead = [];
  for (let i = 1; i <= STUDENT_COUNT; i++) studentHead.push("Student " + i);
  const sHead = sh.getRange(hr, STUDENT_COL_START, 1, STUDENT_COUNT);
  if (String(sh.getRange(hr, STUDENT_COL_START).getDisplayValue()) !== studentHead[0]) {
    sHead.setValues([studentHead]);
    style(sHead);
    for (let i = 0; i < STUDENT_COUNT; i++) sh.setColumnWidth(STUDENT_COL_START + i, STUDENT_WIDTH);
  }
  const aHead = sh.getRange(hr, ABSEN_COL_START, 1, ABSEN_HEADERS.length);
  if (String(sh.getRange(hr, ABSEN_COL_START).getDisplayValue()) !== ABSEN_HEADERS[0]) {
    aHead.setValues([ABSEN_HEADERS]);
    style(aHead);
    ABSEN_COL_WIDTHS.forEach(function (px, i) { sh.setColumnWidth(ABSEN_COL_START + i, px); });
  }
  try {
    sh.getRange(hr - 1, STUDENT_COL_START).setValue("Data siswa (pilih dari dropdown, daftar mengikuti cabang)");
    sh.getRange(hr - 1, ABSEN_COL_START).setValue("Absen kelas (diisi otomatis dari portal coach, jangan diubah manual)");
  } catch (e) {}

  const startR = hr + 1;
  const last = sh.getLastRow();
  if (last < startR) return;
  const n = last - startR + 1;
  const ids = sh.getRange(startR, 11, n, 1).getDisplayValues();
  const st = sh.getRange(startR, ABSEN_COL_START, n, 1).getDisplayValues();
  const out = ids.map(function (r, i) {
    const has = String(r[0] || "").indexOf("HP-") === 0;
    return [has && !String(st[i][0] || "").trim() ? "Belum Absen" : st[i][0]];
  });
  sh.getRange(startR, ABSEN_COL_START, n, 1).setValues(out);
}

// Tab bantu _Opsi_Student: satu kolom per cabang, isinya nama siswa dari [DEC26]DATA-STUDENT-ALL
// A–F mengikuti data pendaftaran. H–M menyimpan nama yang sudah hadir di kedua hari.
function ensureStudentOptionsSheet(ext) {
  let opt = ext.getSheetByName(CONFIG.STUDENT_OPTIONS_TAB);
  if (!opt) opt = ext.insertSheet(CONFIG.STUDENT_OPTIONS_TAB);
  const q = "'" + CONFIG.STUDENT_TAB + "'!";
  const cols = HP_BRANCH_LIST.length;
  const attendance = testRows_(ext.getSheetByName(ANAK_SHEET_NAME),21);
  const registry = testRows_(ext.getSheetByName(CONFIG.STUDENT_TAB),14).map(r=>({
    branch:testCleanBranch(r[1]),name:String(r[13]||"").trim(),id:r[7]
  }));
  const done = finishedStudents_(attendance,registry);
  const completed = HP_BRANCH_LIST.map(branch=>Array.from(new Set(registry.filter(s=>
    s.branch===branch && done.has(testKey_("",branch,"",s.name))).map(s=>s.name))));
  const height = Math.max(2,opt.getLastRow(),...completed.map(v=>v.length+1));
  ensureGridDimensions(opt,Math.max(401,height),cols*2+1);
  const helper = opt.getRange(1,cols+2,height,cols);
  const header = HP_BRANCH_LIST.map(branch=>"Selesai · "+branch);
  if (!helper.isBlank() && helper.getDisplayValues()[0].join("|")!==header.join("|"))
    throw new Error("Kolom daftar selesai sudah digunakan.");
  const values = [header];
  for(let i=0;i<height-1;i++) values.push(completed.map(list=>{
    const name = list[i] || "";
    return name.startsWith("=") ? "'"+name : name;
  }));
  helper.setValues(values);
  opt.getRange(1, 1, 1, cols).setValues([HP_BRANCH_LIST]).setFontWeight("bold");
  const formulas = HP_BRANCH_LIST.map(function (_, i) {
    const c = columnLetter_(i + 1);
    const exclude = columnLetter_(cols + 2 + i);
    return '=IFERROR(SORT(UNIQUE(FILTER(' + q + '$N$2:$N, LEFT(' + q + '$B$2:$B, LEN(' + c + '$1))=' + c + '$1, ' + q + '$N$2:$N<>"", ARRAYFORMULA(COUNTIF(' + exclude + '$2:' + exclude + ',' + q + '$N$2:$N)=0)))),"")';
  });
  const cur = opt.getRange(2, 1, 1, cols).getFormulas()[0];
  if (cur.join("|") !== formulas.join("|")) opt.getRange(2, 1, 1, cols).setFormulas([formulas]);
  if (!opt.isSheetHidden() && ext.getSheets().length > 1) opt.hideSheet();
  return opt;
}

function columnLetter_(n) {
  let s = "";
  while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
  return s;
}

// Dropdown Student 1-6 per baris: daftar nama dari kolom cabang yang sama dengan kolom B baris itu.
function applyStudentDropdowns(ext, table, n, startR) {
  const opt = ensureStudentOptionsSheet(ext);
  const branches = table.getRange(startR, 2, n, 1).getDisplayValues();
  const maxOpt = 400;
  const rules = branches.map(function (r) {
    const bi = HP_BRANCH_LIST.indexOf(String(r[0] || "").trim());
    if (bi === -1) return null;
    return SpreadsheetApp.newDataValidation()
      .requireValueInRange(opt.getRange(2, bi + 1, maxOpt, 1), true).setAllowInvalid(true)
      .setHelpText("Pilih siswa dari cabang ini.").build();
  });
  const grid = rules.map(function (rule) {
    const row = [];
    for (let i = 0; i < STUDENT_COUNT; i++) row.push(rule);
    return row;
  });
  table.getRange(startR, STUDENT_COL_START, n, STUDENT_COUNT).setDataValidations(grid);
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
 * Tab [DEC26]Class-Session adalah sumber jadwal. SA mengisi kolom Week, Cabang, Track, Sesi, Tanggal, Jam.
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
  ensureAbsenColumns(table);
  applyStudentDropdowns(ext, table, n + 60, startR);
  try {
    table.getRange(2, 1).setValue("1 baris = 1 sesi. SA mengisi kolom Week, Cabang, Track, Sesi, Tanggal, dan Jam (baris baru ditulis di bawah baris terakhir). Hari dan Slot ID terisi otomatis. Coach Lolos Training otomatis dari status Oke tim HQ. Coach Final diisi HQ. Kolom L-N untuk sistem (jangan diubah).");
  } catch (e) {}

}

// Sumber jadwal = tab [DEC26]Class-Session di SSOT 4.
function readSchedule() {
  try {
    const ext = SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID);
    const table = getScheduleSheet(ext, CONFIG.SCHEDULE_TAB, CONFIG.SCHEDULE_TAB_GID);
    if (table) prepareHpSourceTable(ext, table);
  } catch (err) {
    Logger.log("prepareHpSourceTable: " + err);
  }
  const slots = readScheduleFromHpTable();
  return slots.length ? deduplicateSlots(slots) : getFallbackHolidaySlots();
}


const ID_DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jum'at", "Sabtu"];
const ID_MONTH_NAMES = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];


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

function organizeWorkbookTabs(ss, hiddenSheets) {
  // Urutkan tab utama di depan: Read Me! -> [Dec-26] - Materials -> [Dec-26] - Coach Data
  const preferredOrder = [
    "Read Me!",
    "[Dec-26] - Materials",
    CONFIG.COACH_DATA_SHEET_NAME,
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

    // Coba ulang report card yang GAGAL: kosongkan selnya lalu proses lagi
    if (action === "buildReportCards") {
      const ext = SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID);
      const sh = ext.getSheetByName(ANAK_SHEET_NAME);
      if (sh && sh.getLastRow() >= 2) {
        const c = sh.getRange(2, RC_COL_LINK, sh.getLastRow() - 1, 1);
        c.setValues(c.getValues().map(function (v) { return [String(v[0]).indexOf("GAGAL") === 0 ? "" : v[0]]; }));
      }
      scheduleReportCards(5000);
      return jsonResponse({ ok: true, message: "Report card dijadwalkan, cek kolom Report Card di tab Absen-Anak." });
    }

    if (action === "dashboardMateri") {
      return jsonResponse(handleDashboardMateri(String((e.parameter && e.parameter.email) || "")));
    }
    // Dashboard Ruang Coach: data satu coach dari SSOT 2 dan SSOT 4 (lihat dashboard.gs)
    if (action === "dashboardData") {
      return jsonResponse(handleDashboardData(String((e.parameter && e.parameter.email) || "")));
    }

    if (action === "myClasses") {
      const mail = String((e.parameter && e.parameter.email) || "").trim().toLowerCase();
      return jsonResponse(listClassesForCoach(ss, mail));
    }

    // Hook sekali pakai untuk migrasi jadwal ke SSOT 4 (fungsinya hanya ada saat file migrasi ikut di-push)
    if (action === "migrateSsot4" && typeof handleMigrateSsot4 === "function") {
      return jsonResponse(handleMigrateSsot4(e.parameter || {}));
    }

    if (action === "coachStatus") {
      const email = String((e.parameter && e.parameter.email) || "").trim().toLowerCase();
      const name = String((e.parameter && e.parameter.name) || "").trim().toLowerCase();
      return jsonResponse({ ok: true, status: getSingleCoachStatus(ss, email, name) });
    }

    const coachSheet = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
    const syncSheet = ss.getSheetByName(CONFIG.SYNC_SCHEDULE_SHEET);
    let slots = readSessionRows().rows.map(function (x) { return x.slot; });
    if (!slots.length && syncSheet && syncSheet.getLastRow() >= 2) {
      const sVals = syncSheet.getRange(2, 1, syncSheet.getLastRow() - 1, 6).getDisplayValues();
      slots = sVals.filter(function (r) { return r[0] && r[1]; }).map(function (r) {
        return { slotId: r[0], branch: r[1], week: r[2], dayDate: r[3], time: r[4], materi: r[5] };
      });
    }
    if (!slots.length) slots = getFallbackHolidaySlots();

    const draftMap = {};
    readSessionRows().rows.forEach(function (x) {
      draftMap[x.v[0]] = {
        draft: x.v[6],
        valid: x.v[7],
        finalCoach: x.v[8]
      };
    });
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

    if (action === "submitNps") return jsonResponse(handleSubmitNps(body));
    if (action === "submitAvailability") return jsonResponse(handleSubmitAvailability(ss, body));
    if (action === "submitTraining") return jsonResponse(handleSubmitTraining(ss, body));
    if (action === "uploadAnakFoto") return jsonResponse(handleUploadAnakFoto(ss, body));
    const result = action === "submitFeedback" ? submitFeedback_(ss, body)
      : action === "submitTest" ? handleSubmitTest(ss, body) : handleSubmitAbsen(ss, body);
    if (result.ok) queueHqRefresh_();
    return jsonResponse(result);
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
  const allLead = writeCoachesToSchedule(coachSheet);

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
 * SSOT 4: tab [DEC26]Class-Session (jadwal sesi, ketersediaan coach, Coach Final)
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
    const ext = SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID);
    const sh = getScheduleSheet(ext, CONFIG.SCHEDULE_TAB, CONFIG.SCHEDULE_TAB_GID);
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

function mirrorClassData_(ss) {
  const dest = ss.getSheetByName("[Dec-26] - Class Data");
  const src = readHpTableRowsDetailed();
  if (!dest || !src.rows.length) throw new Error("Sumber atau tujuan Class Data tidak tersedia.");
  const head = dest.getRange(2, 1, 1, 20).getDisplayValues()[0];
  if (head[0] !== "Kode Sesi" || head[10] !== "Status Kehadiran" || head[19] !== "Timestamp Submit")
    throw new Error("Header Class Data berubah.");
  const range = src.sheet.getRange(src.startR, 1, src.total, 30);
  const values = range.getDisplayValues();
  const photos = src.sheet.getRange(src.startR, 27, src.total, 1).getFormulas();
  const coaches = buildCoachIndex(ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME)).byName;
  const slots = new Map();
  src.rows.forEach(function (x) {
    const r = values[x.idx], s = x.slot;
    if (slots.has(s.slotId) || r[10] !== s.slotId) throw new Error("Periksa Slot ID " + s.slotId);
    const name = coachNameFromCell(r[9]);
    const phone = (r[9].match(/\((\+?\d+)\)/) || [])[1] || (coaches[name.toLowerCase()] || {}).phone;
    const approved = r[8].split("\n").map(coachNameFromCell).filter(Boolean).join(", ");
    const row = [s.slotId, s.branch, s.week, s.dayDate, s.time, s.materi, r[7] || "-", approved || "-", name,
      name && phone ? "'" + normalizeWaNumber(phone) : ""].concat(r.slice(20, 30), r.slice(14, 20))
      .map(function (v) { return /^=/.test(v) ? "'" + v : v; });
    const link = photos[x.idx][0].match(/^=HYPERLINK\("(https:\/\/drive\.google\.com\/[^"]+)"/i);
    if (link) row[16] = link[1];
    slots.set(s.slotId, row);
  });
  const output = [];
  const count = dest.getLastRow() - 2;
  if (count > 0) dest.getRange(3, 1, count, 20).getDisplayValues().forEach(function (old) {
    const row = slots.get(old[0]);
    if (!row || (old[11] && !row[11])) throw new Error("Periksa data lama " + old[0]);
    output.push(row);
    slots.delete(old[0]);
  });
  slots.forEach(function (row) { output.push(row); });
  if (dest.getMaxColumns() < 26) dest.insertColumnsAfter(20, 6);
  if (dest.getMaxRows() < output.length + 2) dest.insertRowsAfter(dest.getMaxRows(), output.length + 2 - dest.getMaxRows());
  const students = dest.getRange(2, 21, 1, 6);
  const headers = ["Student 1","Student 2","Student 3","Student 4","Student 5","Student 6"];
  if (students.isBlank() && dest.getRange(3, 21, output.length, 6).isBlank()) students.setValues([headers]);
  if (students.getDisplayValues()[0].join("|") !== headers.join("|")) throw new Error("Periksa kolom U–Z.");
  dest.getRange(3, 1, output.length, 26).setValues(output);
  return output.length;
}

// Mengisi kolom H (Coach Tersedia) dan I (Coach Lolos Training) di tab [DEC26]Class-Session.
// Kolom A-G dan K diisi SA, kolom J (Coach Final) diisi HQ. Fungsi ini tidak menimpa ketiganya,
// kecuali Day 2 yang kosong disalin dari Coach Final Day 1 pada sesi yang sama.
function writeCoachesToSchedule(coachSheet) {
  const result = { ok: false, tableRows: 0, legacyCells: 0, finalMap: {}, message: "" };
  try {
    const ext = SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID);
    const src = readHpTableRowsDetailed();
    const table = src.sheet;
    if (!table) { result.message = "Tab [DEC26]Class-Session tidak ditemukan."; return result; }
    if (!src.rows.length) { result.message = "Tab [DEC26]Class-Session kosong; tidak ada yang diubah."; return result; }

    const infos = collectCoachInfos(coachSheet);
    const waByEmail = {};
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
    const choicesByRow = [];
    rows.forEach(function (r) {
      const materi = r.track + " Day " + r.day;
      const baseId = r.slot.slotId.replace(/-X\d+$/, "");
      const avail = infos.filter(function (c) {
        return c.draftCodes.indexOf(r.slot.slotId) !== -1 || (baseId !== r.slot.slotId && c.draftCodes.indexOf(baseId) !== -1);
      });
      const approved = avail.filter(function (c) { return c.validasi[materi] === "oke"; });
      r.vals[7] = avail.map(function (c) { return c.name; }).join(", ");
      r.vals[8] = approved.map(function (c) { return formatCoachLine(c, waByEmail); }).join("\n");
      choicesByRow.push(avail.map(function (c) { return formatCoachLine(c, waByEmail); }));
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
      const names = choicesByRow[i] || [];
      if (names.length) jCell.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(names, true).setAllowInvalid(true).build());
      else jCell.clearDataValidations();
    });
    result.tableRows = rows.length;
    SpreadsheetApp.flush();
    result.mirrored = mirrorClassData_(coachSheet.getParent());

    rows.forEach(function (r) {
      const name = coachNameFromCell(r.vals[9]);
      if (name) result.finalMap[r.slot.slotId] = name;
    });
    result.ok = true;
    result.message = "Tabel jadwal terbarui.";
  } catch (err) {
    result.message = "Gagal menulis ke SSOT 4: " + (err && err.message ? err.message : String(err));
    Logger.log(result.message);
  }
  return result;
}

/* ============================================================================
 * ABSEN KELAS (sesi dibaca dari [DEC26]Class-Session di SSOT 4, Coach Final ditetapkan HQ)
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
  const out = { ok: true, mine: [], substitute: [], all: [] };
  const attendanceRows = [];
  const susulanMap = susulanBySlot(attendanceRows);
  const coachSheet = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
  if (!coachSheet) return out;
  const info = buildCoachIndex(coachSheet).byEmail[emailLower];
  if (!info) { out.ok = false; out.message = "Email belum terdaftar."; return out; }
  readSessionRows().rows.forEach(function (x) {
    const r = x.v;
    const slotId = String(r[0] || "").trim();
    if (slotId) out.all.push({ slotId: slotId, branch: r[1], dayDate: r[3], time: r[4], materi: normalizeMateri(r[5]), iso: x.iso || "" });
    const finalCoach = String(r[8] || "").trim();
    if (!slotId || !finalCoach || !isSessionStarted(r[3], r[4])) return;
    const materi = normalizeMateri(r[5]);
    const absenBy = String(r[14] || "").trim().toLowerCase();
    const done = Boolean(String(r[11] || "").trim());
    const item = {
      slotId: slotId, branch: r[1], week: r[2], dayDate: r[3], time: r[4], materi: materi,
      finalCoach: finalCoach, status: String(r[10] || ""), done: done,
      iso: x.iso || "",
      students: x.students || [], susulan: susulanMap[slotId] || [], day2: /day 2$/i.test(materi)
    };
    if (finalCoach.toLowerCase() === info.name.toLowerCase()) {
      out.mine.push(item);
    } else if (info.validasi[materi] === "oke" && (!done || absenBy === emailLower)) {
      out.substitute.push(item);
    }
  });
  try {
    attachTestStatus_(out.mine.concat(out.substitute), testRows_(ss.getSheetByName(testResultSheetName()),17),
      new Set(testRows_(ss.getSheetByName("Feedback Siswa"),1).map(r => r[0])),
      studentIndex_(testReadStudents(ss)), attendanceRows);
  } catch (err) { console.error("Status tes: " + err); }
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

  const sessions = readSessionRows();
  const classSheet = sessions.sheet;
  let hit = null;
  sessions.rows.forEach(function (x) { if (!hit && String(x.v[0] || "").trim() === slotId) hit = x; });
  if (!classSheet || !hit) return { ok: false, message: "Sesi tidak ditemukan. Muat ulang halaman." };
  const rowIdx = hit.row;
  const row = hit.v;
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

  const susulanNames = susulanBySlot()[slotId] || [];
  const anakCheck = validateAnakInput(body.anak, (hit.students || []).concat(susulanNames), /day 2$/i.test(materi), sessions.rows, slotId, String(body.fotoRobot || "").trim(), String(body.fotoRobotSlide || "").trim());
  if (!anakCheck.ok) return anakCheck;

  const tp = hpTimeParts(row[4]);
  const start = String(body.jamMulai || tp.start || "").trim();
  const end = String(body.jamSelesai || tp.end || "").trim();
  if (start && end && end <= start) return { ok: false, message: "Jam selesai harus lebih akhir dari jam mulai." };

  const photoUrl = savePhotoToDrive(CONFIG.CLASS_DRIVE_FOLDER_ID, body.photo,
    [todayWibIso(), getBranchShortCode(row[1]), info.name, slotId]);
  const note = (String(body.catatan || "").trim());
  const catatan = (isFinal ? "" : "Menggantikan " + finalCoach + ". ") + (note || "-");
  const nowWib = nowWibStr();

  ensureAbsenColumns(classSheet);
  classSheet.getRange(rowIdx, ABSEN_COL_START, 1, ABSEN_HEADERS.length).setValues([[
    status, todayWibIso(), (start && end) ? start + " - " + end : (row[4] || "-"), info.name, info.email,
    "-", "", info.validasi[materi] === "oke" ? "Oke" : (info.validasi[materi] || "belum"), catatan, nowWib
  ]]);
  classSheet.getRange(rowIdx, ABSEN_COL_START + 6).setFormula(makePhotoFormula(photoUrl));

  const anakSaved = saveAnakRows(ss, {
    slotId: slotId, branch: row[1], dayDate: row[3], materi: materi, coach: info.name, email: info.email, nowWib: nowWib,
    fotoRobot: anakCheck.fotoRobot || "", fotoRobotSlide: anakCheck.fotoRobotSlide || ""
  }, anakCheck.items);

  try {
    SpreadsheetApp.flush();
    ensureStudentOptionsSheet(classSheet.getParent());
  } catch (err) { console.error("Daftar siswa: " + err.message); }
  try { recordFeedbackCoach_(ss, slotId, info.name); } catch (err) { console.error("Feedback: " + err); }
  try { SpreadsheetApp.flush(); mirrorClassData_(ss); } catch (err) { console.error("Class Data: " + err); }
  if (anakSaved && /day 2$/i.test(materi)) scheduleReportCards(30000);

  return {
    ok: true,
    message: "Absen kelas tersimpan.",
    anakSaved: anakSaved,
    photoUrl: photoUrl,
    summary: { slotId: slotId, branch: row[1], dayDate: row[3], materi: materi, status: status, coach: info.name },
    timestamp: nowWib
  };
}


// ===== Absen anak + nilai report card (Day 2) =====
const ANAK_SHEET_NAME = "[DEC26]Absen-Anak";
const ANAK_HEADERS = [
  "Timestamp", "Slot ID", "Cabang", "Tanggal Sesi", "Materi", "Nama Anak", "Kehadiran",
  "Membaca & Mengubah Kode (1-3)", "Merakit & Menguji Robot (1-3)", "Mencari & Memperbaiki Masalah (1-3)", "Kerja Sama & Tantangan (1-3)",
  "Total (dari 12)", "Level", "Pre-Test (dari 15)", "Post-Test (dari 15)", "Yang Menonjol (Keunikan)",
  "Coach", "Email Coach", "Alasan Tidak Hadir", "Susulan ke Slot ID", "Status Susulan",
  "Nama Panggilan", "Saran di Rumah", "Foto Anak", "Foto Robot", "Foto Kode", "Judul Materi Day 1", "Judul Materi Day 2", "Kenaikan",
  "Foto Anak (Slide)", "Foto Robot (Slide)", "Foto Kode (Slide)", "Report Card"
];
// Kolom 16 ("Keunikan Anak di Kelas") dipakai sebagai "Yang menonjol" di report card.
const ANAK_JUDUL_MATERI = {
  "Builder Day 1": "Code Goal Game & Robot Pendayung",
  "Builder Day 2": "micro:bit & Robot Sepak Bola",
  "Engineer Day 1": "Code Basketball Game & Robot Pull-up",
  "Engineer Day 2": "Robot Pelempar Basket & Ring Penghitung Skor"
};
function isDriveUrl(u) { return /^https:\/\/drive\.google\.com\//.test(String(u || "")); }

function reportLevel(total) {
  return total >= 10 ? "Mahir" : total >= 7 ? "Berkembang" : "Mulai Berkembang";
}

// anak: [{nama, hadir:true|false, skor:[a,b,c,d], keunikan}]. Day 2: anak yang hadir wajib punya 4 skor 1-3.
function validateAnakInput(anak, students, day2, sessionRows, slotId, fotoRobot, fotoRobotSlide) {
  if (!students.length) return { ok: true, items: [] };
  if (!Array.isArray(anak) || !anak.length) return { ok: false, message: "Absen anak belum diisi. Tandai hadir atau tidak hadir untuk tiap anak." };
  const byName = {};
  students.forEach(function (n) { byName[n.toLowerCase()] = n; });
  const items = [];
  const seen = {};
  for (let i = 0; i < anak.length; i++) {
    const a = anak[i] || {};
    const nama = byName[String(a.nama || "").trim().toLowerCase()];
    if (!nama) return { ok: false, message: "Nama anak \"" + String(a.nama || "") + "\" tidak ada di daftar sesi ini. Muat ulang halaman." };
    seen[nama] = true;
    const hadir = a.hadir === true;
    const it = { nama: nama, hadir: hadir, skor: null, keunikan: "", alasan: "", susulan: "", panggilan: "", saran: "", fotoAnak: "", fotoKode: "", fotoAnakSlide: "", fotoKodeSlide: "" };
    if (!hadir) {
      it.alasan = String(a.alasan || "").replace(/\s+/g, " ").trim().slice(0, 200);
      const target = String(a.susulan || "").trim();
      if (target) {
        const cur = (sessionRows || []).filter(function (x) { return x.v[0] === slotId; })[0];
        const tg = (sessionRows || []).filter(function (x) { return x.v[0] === target; })[0];
        if (!cur || !tg || target === slotId || tg.v[5] !== cur.v[5] || tg.v[1] !== cur.v[1]) {
          return { ok: false, message: "Sesi susulan untuk " + nama + " tidak valid. Pilih sesi dengan cabang dan materi yang sama." };
        }
        it.susulan = target;
      }
    }
    if (day2 && hadir) {
      const sk = (Array.isArray(a.skor) ? a.skor : []).map(Number);
      if (sk.length !== 4 || sk.some(function (n) { return n !== 1 && n !== 2 && n !== 3; })) {
        return { ok: false, message: "Nilai report card " + nama + " belum lengkap. Isi 4 keterampilan dengan skor 1 sampai 3." };
      }
      it.skor = sk;
      it.panggilan = String(a.panggilan || "").replace(/\s+/g, " ").trim().slice(0, 30);
      it.keunikan = String(a.menonjol || "").replace(/\s+/g, " ").trim();
      it.saran = String(a.saran || "").replace(/\s+/g, " ").trim().slice(0, 200);
      it.fotoAnak = String(a.fotoAnak || "").trim();
      it.fotoKode = String(a.fotoKode || "").trim();
      if (it.panggilan.length < 2) return { ok: false, message: "Nama panggilan " + nama + " belum diisi." };
      if (it.keunikan.length < 30) return { ok: false, message: "Komentar \"yang menonjol\" untuk " + nama + " minimal 30 karakter, tulis satu kalimat utuh." };
      if (it.keunikan.length > 140) return { ok: false, message: "Kalimat \"yang menonjol\" untuk " + nama + " maksimal 140 huruf (sekarang " + it.keunikan.length + "), supaya muat di report card." };
      if (!isDriveUrl(it.fotoAnak)) return { ok: false, message: "Foto " + nama + " belum diunggah." };
      if (!isDriveUrl(it.fotoKode)) return { ok: false, message: "Foto kode " + nama + " belum diunggah." };
      it.fotoAnakSlide = String(a.fotoAnakSlide || "").trim();
      it.fotoKodeSlide = String(a.fotoKodeSlide || "").trim();
      if (!isDriveUrl(it.fotoAnakSlide) || !isDriveUrl(it.fotoKodeSlide)) return { ok: false, message: "Foto " + nama + " belum selesai diproses. Pilih ulang fotonya." };
    }
    items.push(it);
  }
  const missing = students.filter(function (n) { return !seen[n]; });
  if (missing.length) return { ok: false, message: "Anak belum diabsen: " + missing.join(", ") + "." };
  const needRobot = day2 && items.some(function (x) { return x.hadir; });
  if (needRobot && (!isDriveUrl(fotoRobot) || !isDriveUrl(fotoRobotSlide))) return { ok: false, message: "Foto robot tim belum diunggah." };
  return { ok: true, items: items, fotoRobot: needRobot ? fotoRobot : "", fotoRobotSlide: needRobot ? fotoRobotSlide : "" };
}

// Nilai pre/post dari tab hasil tes (cocokkan nama + jalur Builder/Engineer; pre dari Day 1, post dari Day 2).
function lookupPrePost(ss, nama, materi, branch, slotId, identify) {
  const out = { pre: "", post: "" };
  const sh = ss.getSheetByName(testResultSheetName());
  if (!sh || sh.getLastRow() < 2) return out;
  const prefix = /engineer/i.test(materi) ? "ED" : "BD";
  const vals = testRows_(sh,17);
  const id = identify(branch,nama);
  const key = nama.toLowerCase();
  vals.forEach(function (r) {
    if (r[3] !== branch || (r[15] && id ? r[15] !== id : String(r[6]).trim().toLowerCase() !== key)) return;
    if (r[16] && r[16].split("-")[1] !== slotId.split("-")[1]) return;
    const code = String(r[4]);
    if (code.indexOf(prefix) !== 0) return;
    if (r[5] === "pre" && (code === prefix + "1" || !out.pre)) out.pre = Number(r[9]);
    if (r[5] === "post" && (code === prefix + "2" || !out.post)) out.post = Number(r[9]);
  });
  return out;
}

function saveAnakRows(ss, meta, items) {
  if (!items.length) return 0;
  const ext = SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID);
  const sh = getOrCreateSupportSheet(ext, ANAK_SHEET_NAME, ANAK_HEADERS);
  const hdr = sh.getRange(1, 1, 1, ANAK_HEADERS.length);
  if (hdr.getDisplayValues()[0].join("|") !== ANAK_HEADERS.join("|")) {
    hdr.setValues([ANAK_HEADERS]).setBackground("#334155").setFontColor("#FFFFFF").setFontWeight("bold");
  }
  const last = sh.getLastRow();
  const existing = {};
  if (last >= 2) {
    sh.getRange(2, 2, last - 1, 5).getDisplayValues().forEach(function (r, i) {
      existing[String(r[0]) + "|" + String(r[4]).toLowerCase()] = i + 2;
    });
  }
  const isDay2 = /day 2$/i.test(meta.materi);
  const identify = isDay2 ? studentIndex_(testReadStudents(ss)) : null;
  // Anak yang tadinya dijadwalkan susulan ke sesi ini: tutup baris lamanya.
  if (last >= 2) {
    const old = sh.getRange(2, 1, last - 1, ANAK_HEADERS.length).getDisplayValues();
    old.forEach(function (r, i) {
      if (r[19] !== meta.slotId || r[20] !== "Dijadwalkan") return;
      const it = items.filter(function (x) { return x.nama.toLowerCase() === String(r[5]).toLowerCase(); })[0];
      if (it) sh.getRange(i + 2, 21).setValue(it.hadir ? "Sudah hadir susulan" : "Dijadwalkan ulang");
    });
  }
  items.forEach(function (it) {
    const sk = it.skor || ["", "", "", ""];
    const total = it.skor ? sk[0] + sk[1] + sk[2] + sk[3] : "";
    const pp = (isDay2 && it.hadir) ? lookupPrePost(ss, it.nama, meta.materi, meta.branch, meta.slotId, identify) : { pre: "", post: "" };
    const row = [
      meta.nowWib, meta.slotId, meta.branch, meta.dayDate, meta.materi, it.nama, it.hadir ? "Hadir" : "Tidak Hadir",
      sk[0], sk[1], sk[2], sk[3], total, it.skor ? reportLevel(total) : "", pp.pre, pp.post, it.keunikan,
      meta.coach, meta.email,
      it.hadir ? "" : it.alasan, it.hadir ? "" : it.susulan,
      it.hadir ? "" : (it.susulan ? "Dijadwalkan" : "Belum dijadwalkan"),
      it.panggilan, it.saran, it.fotoAnak, it.skor ? meta.fotoRobot : "", it.fotoKode,
      judulMateriHari(meta.materi, 1), judulMateriHari(meta.materi, 2), kenaikanTeks(pp.pre, pp.post),
      it.fotoAnakSlide, it.skor ? meta.fotoRobotSlide : "", it.fotoKodeSlide
    ];
    const at = existing[meta.slotId + "|" + it.nama.toLowerCase()];
    if (at && !it.hadir && !it.alasan) row[18] = sh.getRange(at,19).getValue();
    const r = at || (sh.getLastRow() + 1);
    sh.getRange(r, 1, 1, row.length).setValues([row]);
    sh.getRange(r, 1, 1, row.length).setBackground(it.hadir ? null : "#FEE2E2");
    if (!at) existing[meta.slotId + "|" + it.nama.toLowerCase()] = r;
  });
  return items.length;
}


// Peta Slot ID sesi susulan -> nama anak yang dijadwalkan ke sesi itu dan belum hadir.
function susulanBySlot(attendanceRows) {
  const map = {};
  const ext = SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID);
  const sh = ext.getSheetByName(ANAK_SHEET_NAME);
  if (!sh || sh.getLastRow() < 2) return map;
  sh.getRange(2, 1, sh.getLastRow() - 1, ANAK_HEADERS.length).getDisplayValues().forEach(function (r) {
    if (attendanceRows) attendanceRows.push(r);
    if (r[20] !== "Dijadwalkan" || !r[19]) return;
    (map[r[19]] = map[r[19]] || []).push(r[5]);
  });
  return map;
}


function judulMateriHari(materi, day) {
  const track = /engineer/i.test(materi) ? "Engineer" : "Builder";
  return ANAK_JUDUL_MATERI[track + " Day " + day] || "";
}

function kenaikanTeks(pre, post) {
  if (pre === "" || post === "" || isNaN(pre) || isNaN(post)) return "";
  const d = Number(post) - Number(pre);
  return d > 0 ? "Naik " + d + " poin" : d === 0 ? "Tetap" : "Perlu diulang";
}

// Unggah satu foto (anak, kode, atau robot) ke folder absen-student, dikirim terpisah supaya paket absen tidak besar.
function handleUploadAnakFoto(ss, body) {
  const jenis = String(body.jenis || "").trim();
  if (["anak", "kode", "robot", "anak-slide", "kode-slide", "robot-slide"].indexOf(jenis) === -1) return { ok: false, message: "Jenis foto tidak dikenali." };
  if (!body.photo || !body.photo.base64) return { ok: false, message: "Foto kosong." };
  if (String(body.photo.base64).length > 14 * 1024 * 1024) return { ok: false, message: "Foto terlalu besar." };
  const email = String(body.emailCoach || "").trim().toLowerCase();
  const info = buildCoachIndex(prepareCoachDataSheet(ss)).byEmail[email];
  if (!info) return { ok: false, message: "Email kamu belum terdaftar sebagai coach." };
  const slotId = String(body.slotId || "").trim();
  let hit = null;
  readSessionRows().rows.forEach(function (x) { if (!hit && String(x.v[0] || "").trim() === slotId) hit = x; });
  if (!hit) return { ok: false, message: "Sesi tidak ditemukan." };
  const nama = jenis.indexOf("robot") === 0 ? "tim" : String(body.nama || "").trim();
  if (!nama) return { ok: false, message: "Nama anak kosong." };
  const url = savePhotoToDrive(CONFIG.STUDENT_DRIVE_FOLDER_ID, body.photo,
    [todayWibIso(), getBranchShortCode(hit.v[1]), slotId, nama, "foto-" + jenis, Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "HHmmss")]);
  return { ok: true, photoUrl: url };
}


// ===== Report card otomatis (Google Slides dari template) =====
const RC_KEEP_SLIDES = ["h1d65c17325fe6e8a_2_17", "h1d65c17325fe6e8a_2_53", "h1d65c17325fe6e8a_2_126"];
const RC_COVER_REMOVE = ["h1d65c17325fe6e8a_2_25", "h1d65c17325fe6e8a_2_26"]; // foto stok dua orang di cover
const RC_COVER_PHOTO = { left: 311, top: 590, width: 259, height: 191 };       // rasio 239:176 sama dengan foto slide
const RC_SCORE_SHAPES = ["h1d65c17325fe6e8a_2_74", "h1d65c17325fe6e8a_2_77", "h1d65c17325fe6e8a_2_80", "h1d65c17325fe6e8a_2_83"];
const RC_COL_LINK = 33; // kolom "Report Card" di tab Absen-Anak (1-based)

function scheduleReportCards(ms) {
  try {
    ScriptApp.getProjectTriggers().forEach(function (t) {
      if (t.getHandlerFunction() === "buildPendingReportCards") ScriptApp.deleteTrigger(t);
    });
    ScriptApp.newTrigger("buildPendingReportCards").timeBased().after(ms || 30000).create();
  } catch (e) {
    Logger.log("scheduleReportCards gagal: " + e);
  }
}

function driveIdFromUrl(u) {
  const m = String(u || "").match(/\/d\/([\w-]+)/) || String(u || "").match(/[?&]id=([\w-]+)/);
  return m ? m[1] : "";
}

function rcFindShape(slide, text) {
  const els = slide.getShapes();
  for (let i = 0; i < els.length; i++) {
    if (els[i].getText && els[i].getText().asString().indexOf(text) !== -1) return els[i];
  }
  return null;
}

function rcPutImage(slide, shape, url, sampleBlob) {
  const id = driveIdFromUrl(url);
  if ((!id && !sampleBlob) || !shape) return false;
  const blob = sampleBlob || DriveApp.getFileById(id).getBlob();
  const box = { l: shape.getLeft(), t: shape.getTop(), w: shape.getWidth(), h: shape.getHeight() };
  shape.remove();
  slide.insertImage(blob, box.l, box.t, box.w, box.h);
  return true;
}

function rcOutputFolder() {
  const root = DriveApp.getFolderById(CONFIG.STUDENT_DRIVE_FOLDER_ID);
  const it = root.getFoldersByName("report-card");
  return it.hasNext() ? it.next() : root.createFolder("report-card");
}

// Isian coach disisipkan di tengah kalimat template, jadi huruf awal dikecilkan (kecuali singkatan
// seperti LED) dan tanda baca di ujung dibuang. Sama dengan flowText di form coach.
function rcFlow(text) {
  const t = String(text || "").replace(/\s+/g, " ").trim().replace(/[.!? ]+$/, "");
  return t.length > 1 && /[A-Z]/.test(t[0]) && !/[A-Z]/.test(t[1]) ? t[0].toLowerCase() + t.slice(1) : t;
}

// r = baris Absen-Anak (array 0-based sesuai ANAK_HEADERS)
function buildReportCard(r, sampleBlob) {
  const nama = String(r[21] || String(r[5]).split(" ")[0]);
  const track = /engineer/i.test(r[4]) ? "Engineer" : "Builder";
  const total = Number(r[11]);
  const menonjol = rcFlow(r[15]);
  const kenaikan = String(r[28] || "") || "-";
  const file = DriveApp.getFileById(CONFIG.REPORT_TEMPLATE_ID)
    .makeCopy("Report Card - " + nama + " - " + r[2] + " - " + track + " - " + r[1], rcOutputFolder());
  const pres = SlidesApp.openById(file.getId());

  pres.getSlides().forEach(function (sl) {
    if (RC_KEEP_SLIDES.indexOf(sl.getObjectId()) === -1) sl.remove();
  });
  const slides = pres.getSlides();
  const cover = slides[0], skor = slides[1], karya = slides[2];

  // Foto anak di cover: ganti foto stok dua orang
  cover.getPageElements().forEach(function (el) {
    if (RC_COVER_REMOVE.indexOf(el.getObjectId()) !== -1) el.remove();
  });
  const cid = driveIdFromUrl(r[29]);
  if (cid || sampleBlob) {
    cover.insertImage(sampleBlob || DriveApp.getFileById(cid).getBlob(), RC_COVER_PHOTO.left, RC_COVER_PHOTO.top, RC_COVER_PHOTO.width, RC_COVER_PHOTO.height);
  }

  // Skor per keterampilan (4 kotak "<<1–3>>" dibedakan lewat objectId)
  skor.getShapes().forEach(function (sh) {
    const k = RC_SCORE_SHAPES.indexOf(sh.getObjectId());
    if (k !== -1) sh.getText().replaceAllText("<<1–3>>", String(r[7 + k]));
  });

  // Slot foto di halaman Karya: kiri robot, kanan kode
  rcPutImage(karya, rcFindShape(karya, "<<foto anak>>"), r[30], sampleBlob);
  rcPutImage(karya, rcFindShape(karya, "<<kode robot>>"), r[31], sampleBlob);

  const pairs = [
    // Teks evaluasi, judul, dan caption sudah ditulis untuk orang tua langsung di template.
    // Yang diisi di sini hanya nilai: kalimat "menonjol" sudah dirapikan lewat rcFlow.
    ["<<Keunikan Anak di kelas>>", menonjol],
    ["+<<Selisih>> poin", kenaikan],
    ["+<<Selisih>>", kenaikan],
    ["<<Nilai Pre-Test>>", r[13] === "" ? "-" : String(r[13])],
    ["<<Nilai Post-Test>>", r[14] === "" ? "-" : String(r[14])],
    ["<<Nilai Perkembangan>>", String(r[12])],
    ["<<Total>>", String(total)],
    ["<<Builder / Engineer>>", track],
    ["<<Materi Day 1>>", String(r[26])],
    ["<<Materi Day 2>>", String(r[27])],
    ["<<Nama Coach>>", String(r[16])],
    ["<<Nama Panggilan Anak>>", nama]
  ];
  pairs.forEach(function (p) { pres.replaceAllText(p[0], p[1]); });
  // Template menulis "+<<Selisih>> poin"; teks kenaikan sudah memuat kata "poin" sendiri
  [" ", "\u00a0"].forEach(function (sp) { pres.replaceAllText(kenaikan + sp + "poin", kenaikan); });
  // Kotak evaluasi punya tinggi tetap: kecilkan font kalau komentar panjang
  const evalShape = rcFindShape(karya, "Kepada Bapak/Ibu");
  if (evalShape) {
    const n = evalShape.getText().asString().length;
    const size = n > 520 ? 9.5 : n > 430 ? 10.5 : 0; // template memakai 11.5
    if (size) evalShape.getText().getTextStyle().setFontSize(size);
  }
  pres.saveAndClose();
  return file.getUrl();
}

// Membuat report card untuk semua baris Day 2 yang hadir dan belum punya link. Dipanggil trigger setelah absen.
function buildPendingReportCards() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "buildPendingReportCards") ScriptApp.deleteTrigger(t);
  });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) { scheduleReportCards(60000); return { ok: false, message: "Sedang diproses." }; }
  try {
    const ext = SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID);
    const sh = ext.getSheetByName(ANAK_SHEET_NAME);
    if (!sh || sh.getLastRow() < 2) return { ok: true, built: 0 };
    const vals = sh.getRange(2, 1, sh.getLastRow() - 1, ANAK_HEADERS.length).getDisplayValues();
    let built = 0, left = 0;
    const start = Date.now();
    for (let i = 0; i < vals.length; i++) {
      const r = vals[i];
      const ready = r[6] === "Hadir" && /day 2$/i.test(r[4]) && r[11] !== "" && r[29] && r[30] && r[31];
      if (!ready || String(r[32] || "") !== "") continue;
      if (Date.now() - start > 240000) { left++; continue; }
      try {
        sh.getRange(i + 2, RC_COL_LINK).setValue(buildReportCard(r));
        built++;
      } catch (e) {
        sh.getRange(i + 2, RC_COL_LINK).setValue("GAGAL: " + String(e.message || e).slice(0, 120));
      }
    }
    if (left) scheduleReportCards(30000);
    return { ok: true, built: built, left: left };
  } finally {
    lock.releaseLock();
  }
}
