/**
 * Google Apps Script — Portal Holiday Program Coach CRC (3 Form + Auto-Sync SSOT)
 * Akun target: ahmadyazid.ruangguru@gmail.com
 *
 * Sumber & Target Data:
 * - SSOT Target       : 1sN1tUtBXasz0h8tfncN_t6he_mcsrywl5eCsTdjoJpk
 *   - Tab 1 (Academic): [Dec-26] - Coach Data
 *   - Tab 2 (Cabang)  : [Dec-26] - Class Data (fallback gid: 1044030502)
 *   - Tab Sistem      : _Sync_Schedule, _Log_Availability, _Log_Training
 * - SSOT 2 (Master)   : 1gn0LFna8A3FnXSROIhzFHyMjsvcXdqPDSr4hzX_3IHU
 * - All Lead Schedule : 1L95EZpUTdzmBKqtGgG99jTHduD01J03ChaaxIVW8bIc (tab: Holiday Program Schedule, gid: 513044843)
 * - Drive Training    : 13ov5X2ZX27CZIgNgRz1_fqSxRySTihLu (Foto bukti training ber-geotag)
 * - Drive Absen Kelas : 1USPWMdJh_TldVsLJvHn7u3AgtAzZiQEy (Foto bukti absen kelas ber-geotag)
 *
 * Cara Setup & Deploy:
 * 1. Buka Spreadsheet SSOT Target -> Extensions -> Apps Script (atau script.google.com dengan akun ahmadyazid.ruangguru@gmail.com).
 * 2. Tempel seluruh isi file ini ke Code.gs, lalu Save.
 * 3. Jalankan fungsi `setupAllSheets` sekali (beri izin akses Sheets & Drive).
 * 4. Jalankan `installSyncTrigger` sekali agar jadwal & master coach auto-sync tiap 15 menit.
 * 5. Klik Deploy -> New deployment -> Web app:
 *    - Execute as: Me (ahmadyazid.ruangguru@gmail.com)
 *    - Who has access: Anyone
 * 6. Copy URL Web App (/exec) dan tempel ke DEFAULT_GAS_WEB_APP_URL di index.html.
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

  TRAINING_DRIVE_FOLDER_ID: "13ov5X2ZX27CZIgNgRz1_fqSxRySTihLu",
  CLASS_DRIVE_FOLDER_ID: "1USPWMdJh_TldVsLJvHn7u3AgtAzZiQEy",

  TIMEZONE: "Asia/Jakarta",
  ENABLE_COACH_GATE: true
};

const MATERI_LIST = [
  { key: "Builder Day 1", short: "B-D1", colStart: 10 },
  { key: "Builder Day 2", short: "B-D2", colStart: 14 },
  { key: "Engineer Day 1", short: "E-D1", colStart: 18 },
  { key: "Engineer Day 2", short: "E-D2", colStart: 22 }
];

const COACH_DATA_HEADERS = [
  "Coach_ID",
  "Nama Lengkap Coach Champs",
  "Email Coach Champs",
  "No. HP",
  "Cabang Utama",
  "Cabang Dipilih",
  "Total Sesi Diajukan",
  "Daftar Sesi (Draft)",
  "Catatan Ketersediaan",
  "B-D1 Tgl Latihan",
  "B-D1 Cabang",
  "B-D1 Foto Geotag",
  "B-D1 Validasi",
  "B-D2 Tgl Latihan",
  "B-D2 Cabang",
  "B-D2 Foto Geotag",
  "B-D2 Validasi",
  "E-D1 Tgl Latihan",
  "E-D1 Cabang",
  "E-D1 Foto Geotag",
  "E-D1 Validasi",
  "E-D2 Tgl Latihan",
  "E-D2 Cabang",
  "E-D2 Foto Geotag",
  "E-D2 Validasi",
  "Catatan Kendala Kit",
  "Skor Training",
  "Status Siap"
];

const CLASS_DATA_HEADERS = [
  "Slot_ID",
  "Nama Cabang",
  "Week",
  "Hari & Tanggal Sesi",
  "Jam Jadwal",
  "Rombel / Komponen Kelas",
  "Draft Pendaftar",
  "Coach Valid (Training Oke)",
  "Coach Final",
  "No. HP Coach Final",
  "Timestamp Absen",
  "Tanggal Sesi Kelas",
  "Start Time",
  "End Time",
  "Nama Lengkap Coach Champs",
  "Email Coach Champs",
  "Komponen Kelas (Absen)",
  "Kode Kelas",
  "Link Bukti Foto Kelas (Geotag)",
  "Status Validasi Training",
  "Status Kecocokan Jadwal",
  "Alasan Jika Beda"
];

const LOG_AVAILABILITY_HEADERS = [
  "Timestamp",
  "Nama Coach",
  "Email Coach",
  "No. HP",
  "Cabang",
  "Slot_ID",
  "Week",
  "Tanggal Sesi",
  "Jam",
  "Materi",
  "Catatan"
];

const LOG_TRAINING_HEADERS = [
  "Timestamp",
  "Nama Coach",
  "Email Coach",
  "Cabang Latihan",
  "Materi",
  "Tanggal Latihan",
  "Latihan Bareng",
  "Link Foto Geotag",
  "Catatan Kit"
];

const SYNC_SCHEDULE_HEADERS = [
  "Slot_ID",
  "Nama Cabang",
  "Week",
  "Hari & Tanggal Sesi",
  "Jam Jadwal",
  "Rombel / Komponen Kelas",
  "Synced At"
];

/* ============================================================================
 * MENU & TRIGGERS (GOOGLE SHEETS)
 * ============================================================================ */

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu("CRC Holiday Ops")
      .addItem("1. Setup / Repair Semua Tab", "setupAllSheets")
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
    const name = sheet.getName();
    if (name === CONFIG.COACH_DATA_SHEET_NAME) {
      const col = e.range.getColumn();
      // Kolom Validasi: 13 (B-D1), 17 (B-D2), 21 (E-D1), 25 (E-D2)
      if (col === 13 || col === 17 || col === 21 || col === 25) {
        refreshClassAssignments();
      }
    }
  } catch (_) {}
}

function installSyncTrigger() {
  const existing = ScriptApp.getProjectTriggers();
  existing.forEach(function (t) {
    if (t.getHandlerFunction() === "syncExternalData") {
      ScriptApp.deleteTrigger(t);
    }
  });
  ScriptApp.newTrigger("syncExternalData")
    .timeBased()
    .everyMinutes(15)
    .create();
}

/* ============================================================================
 * SETUP & EXTERNAL SYNC
 * ============================================================================ */

function setupAllSheets() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const coachSheet = getOrCreateSheet(ss, CONFIG.COACH_DATA_SHEET_NAME, COACH_DATA_HEADERS, "#144A8C");
  const classSheet = getOrCreateClassDataSheet(ss);
  ensureSheetHeaders(classSheet, CLASS_DATA_HEADERS, "#12673A");
  getOrCreateSheet(ss, CONFIG.SYNC_SCHEDULE_SHEET, SYNC_SCHEDULE_HEADERS, "#334155");
  getOrCreateSheet(ss, CONFIG.LOG_AVAILABILITY_SHEET, LOG_AVAILABILITY_HEADERS, "#334155");
  getOrCreateSheet(ss, CONFIG.LOG_TRAINING_SHEET, LOG_TRAINING_HEADERS, "#334155");

  applyCoachValidationDropdowns(coachSheet);
  syncExternalData();
  return { ok: true, message: "Semua tab berhasil disiapkan dan disinkronkan." };
}

function syncExternalData() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const coachSheet = getOrCreateSheet(ss, CONFIG.COACH_DATA_SHEET_NAME, COACH_DATA_HEADERS, "#144A8C");
  const classSheet = getOrCreateClassDataSheet(ss);
  ensureSheetHeaders(classSheet, CLASS_DATA_HEADERS, "#12673A");
  const syncSheet = getOrCreateSheet(ss, CONFIG.SYNC_SCHEDULE_SHEET, SYNC_SCHEDULE_HEADERS, "#334155");

  const masterCoaches = readMasterCoachesFromSSOT2();
  mergeMasterCoachesIntoSheet(coachSheet, masterCoaches);
  applyCoachValidationDropdowns(coachSheet);

  const scheduleSlots = readScheduleFromAllLead();
  writeSyncedSchedule(syncSheet, scheduleSlots);
  mergeSlotsIntoClassData(classSheet, scheduleSlots);
  refreshClassAssignments();

  return {
    ok: true,
    coachesSynced: masterCoaches.length,
    slotsSynced: scheduleSlots.length,
    syncedAt: nowWibStr()
  };
}

function readMasterCoachesFromSSOT2() {
  const out = [];
  try {
    const ext = SpreadsheetApp.openById(CONFIG.SSOT2_COACH_MASTER_ID);
    const sheets = ext.getSheets();
    // Cari tab yang memiliki kolom nama coach & email/hp
    for (let s = 0; s < sheets.length; s++) {
      const sh = sheets[s];
      if (sh.getLastRow() < 2) continue;
      const values = sh.getDataRange().getDisplayValues();
      const headerInfo = findHeaderRow(values, ["nama", "coach"], ["email", "hp", "phone", "wa", "cabang", "branch"]);
      if (!headerInfo) continue;

      const hdr = headerInfo.headers;
      const colName = findCol(hdr, ["nama lengkap", "nama coach", "coach name", "nama"]);
      const colEmail = findCol(hdr, ["email"]);
      const colPhone = findCol(hdr, ["no. hp", "no hp", "nomor hp", "whatsapp", "wa", "phone", "telp", "telepon"]);
      const colBranch = findCol(hdr, ["cabang", "branch", "center", "lokasi"]);

      if (colName === -1) continue;

      const seen = {};
      for (let r = headerInfo.rowIndex + 1; r < values.length; r++) {
        const name = String(values[r][colName] || "").trim();
        if (!name || name.toLowerCase() === "nama") continue;
        const email = colEmail !== -1 ? String(values[r][colEmail] || "").trim() : "";
        const phone = colPhone !== -1 ? String(values[r][colPhone] || "").trim() : "";
        const branch = colBranch !== -1 ? String(values[r][colBranch] || "").trim() : "";
        const key = (email || name).toLowerCase();
        if (seen[key]) continue;
        seen[key] = true;
        out.push({ name: name, email: email, phone: phone, branch: branch });
      }
      if (out.length > 0) break;
    }
  } catch (err) {
    Logger.log("SSOT2 sync warning: " + err);
  }
  return out;
}

function mergeMasterCoachesIntoSheet(coachSheet, masterCoaches) {
  if (!masterCoaches || !masterCoaches.length) return;
  const lastRow = coachSheet.getLastRow();
  const existing = lastRow >= 2 ? coachSheet.getRange(2, 1, lastRow - 1, COACH_DATA_HEADERS.length).getValues() : [];

  const byEmail = {};
  const byName = {};
  existing.forEach(function (row, idx) {
    const e = String(row[2] || "").trim().toLowerCase();
    const n = String(row[1] || "").trim().toLowerCase();
    if (e) byEmail[e] = idx + 2;
    if (n) byName[n] = idx + 2;
  });

  masterCoaches.forEach(function (c) {
    const eKey = c.email.toLowerCase();
    const nKey = c.name.toLowerCase();
    const rowIdx = (eKey && byEmail[eKey]) || byName[nKey];
    if (rowIdx) {
      if (c.email && !coachSheet.getRange(rowIdx, 3).getValue()) coachSheet.getRange(rowIdx, 3).setValue(c.email);
      if (c.phone) coachSheet.getRange(rowIdx, 4).setValue(c.phone);
      if (c.branch) coachSheet.getRange(rowIdx, 5).setValue(c.branch);
    } else {
      const nextRow = coachSheet.getLastRow() + 1;
      const coachId = "CRC-" + String(nextRow - 1).padStart(3, "0");
      const newRow = new Array(COACH_DATA_HEADERS.length).fill("");
      newRow[0] = coachId;
      newRow[1] = c.name;
      newRow[2] = c.email;
      newRow[3] = c.phone;
      newRow[4] = c.branch;
      coachSheet.appendRow(newRow);
      applyCoachSummaryFormulas(coachSheet, nextRow);
      if (eKey) byEmail[eKey] = nextRow;
      byName[nKey] = nextRow;
    }
  });
}

function readScheduleFromAllLead() {
  const slots = [];
  try {
    const ext = SpreadsheetApp.openById(CONFIG.ALL_LEAD_SCHEDULE_ID);
    let sh = ext.getSheetByName(CONFIG.ALL_LEAD_SCHEDULE_TAB);
    if (!sh) {
      const all = ext.getSheets();
      for (let i = 0; i < all.length; i++) {
        if (all[i].getSheetId() === CONFIG.ALL_LEAD_SCHEDULE_GID) {
          sh = all[i];
          break;
        }
      }
    }
    if (!sh || sh.getLastRow() < 2) return getFallbackHolidaySlots();

    const values = sh.getDataRange().getDisplayValues();
    const headerInfo = findHeaderRow(values, ["cabang", "branch"], ["week", "hari", "tanggal", "builder", "engineer", "sesi", "jam"]);
    if (!headerInfo) return getFallbackHolidaySlots();

    const hdr = headerInfo.headers;
    const colBranch = findCol(hdr, ["nama cabang", "cabang", "branch", "center"]);
    const colWeek = findCol(hdr, ["week", "minggu"]);
    const colDay = findCol(hdr, ["hari", "day", "tanggal", "date", "jadwal"]);
    const colBuilder = findCol(hdr, ["jam builder", "builder"]);
    const colEngineer = findCol(hdr, ["jam engineer", "engineer"]);
    const colRombel = findCol(hdr, ["rombel", "komponen", "materi", "program", "level"]);
    const colTime = findCol(hdr, ["jam", "waktu", "time", "sesi"]);

    if (colBranch === -1) return getFallbackHolidaySlots();

    for (let r = headerInfo.rowIndex + 1; r < values.length; r++) {
      const branch = String(values[r][colBranch] || "").trim();
      if (!branch) continue;
      const weekVal = colWeek !== -1 ? String(values[r][colWeek] || "").trim() : "";
      const dayVal = colDay !== -1 ? String(values[r][colDay] || "").trim() : "";

      // Pola 1: tabel sudah per sesi (ada kolom rombel/materi eksplisit)
      if (colRombel !== -1 && String(values[r][colRombel] || "").trim()) {
        const materi = normalizeMateri(values[r][colRombel]);
        const timeVal = colTime !== -1 ? String(values[r][colTime] || "").trim() : "";
        const weekLabel = weekVal || "Week 1";
        slots.push({
          slotId: makeSlotId(branch, weekLabel, materi),
          branch: branch,
          week: weekLabel,
          dayDate: dayVal || "-",
          time: timeVal || "-",
          materi: materi
        });
        continue;
      }

      // Pola 2: tabel ringkas per cabang (kolom Jam Builder & Jam Engineer) -> ekspansi ke Week 1-3 x Day 1 & Day 2
      const bTime = colBuilder !== -1 ? String(values[r][colBuilder] || "").trim() : "";
      const eTime = colEngineer !== -1 ? String(values[r][colEngineer] || "").trim() : "";
      const weeks = weekVal ? [weekVal] : ["Week 1 (14-20 Des)", "Week 2 (21-27 Des)", "Week 3 (28-31 Des)"];
      const dayParts = dayVal.split(/&|dan|,/i).map(function (s) { return s.trim(); }).filter(Boolean);
      const d1Label = dayParts[0] || dayVal || "Day 1";
      const d2Label = dayParts[1] || dayVal || "Day 2";

      weeks.forEach(function (wk) {
        if (bTime || (!bTime && !eTime)) {
          slots.push({ slotId: makeSlotId(branch, wk, "Builder Day 1"), branch: branch, week: wk, dayDate: d1Label, time: bTime || "Belum diatur", materi: "Builder Day 1" });
          slots.push({ slotId: makeSlotId(branch, wk, "Builder Day 2"), branch: branch, week: wk, dayDate: d2Label, time: bTime || "Belum diatur", materi: "Builder Day 2" });
        }
        if (eTime || (!bTime && !eTime)) {
          slots.push({ slotId: makeSlotId(branch, wk, "Engineer Day 1"), branch: branch, week: wk, dayDate: d1Label, time: eTime || "Belum diatur", materi: "Engineer Day 1" });
          slots.push({ slotId: makeSlotId(branch, wk, "Engineer Day 2"), branch: branch, week: wk, dayDate: d2Label, time: eTime || "Belum diatur", materi: "Engineer Day 2" });
        }
      });
    }
  } catch (err) {
    Logger.log("Schedule sync warning: " + err);
  }
  return slots.length ? deduplicateSlots(slots) : getFallbackHolidaySlots();
}

function getFallbackHolidaySlots() {
  const branches = [
    { name: "Bintaro", days: ["Senin", "Rabu"], b: "09.00-11.30", e: "12.00-14.30" },
    { name: "Taman Anggrek", days: ["Senin", "Rabu"], b: "10.00-12.30", e: "13.30-16.00" },
    { name: "Summarecon Bekasi", days: ["Senin", "Selasa"], b: "09.30-12.00", e: "13.00-15.30" },
    { name: "Resinda Karawang", days: ["Senin", "Rabu"], b: "10.00-12.30", e: "13.00-15.30" },
    { name: "Kelapa Gading", days: ["Senin", "Selasa"], w1Days: ["Kamis", "Jumat"], b: "09.00-11.30", e: "14.00-16.30" }
  ];
  const weeks = ["Week 1 (14-20 Des)", "Week 2 (21-27 Des)", "Week 3 (28-31 Des)"];
  const out = [];
  branches.forEach(function (br) {
    weeks.forEach(function (wk, wIdx) {
      const days = (wIdx === 0 && br.w1Days) ? br.w1Days : br.days;
      out.push({ slotId: makeSlotId(br.name, wk, "Builder Day 1"), branch: br.name, week: wk, dayDate: days[0], time: br.b, materi: "Builder Day 1" });
      out.push({ slotId: makeSlotId(br.name, wk, "Builder Day 2"), branch: br.name, week: wk, dayDate: days[1], time: br.b, materi: "Builder Day 2" });
      out.push({ slotId: makeSlotId(br.name, wk, "Engineer Day 1"), branch: br.name, week: wk, dayDate: days[0], time: br.e, materi: "Engineer Day 1" });
      out.push({ slotId: makeSlotId(br.name, wk, "Engineer Day 2"), branch: br.name, week: wk, dayDate: days[1], time: br.e, materi: "Engineer Day 2" });
    });
  });
  return out;
}

function writeSyncedSchedule(syncSheet, slots) {
  syncSheet.clearContents();
  syncSheet.appendRow(SYNC_SCHEDULE_HEADERS);
  styleHeaderRow(syncSheet, SYNC_SCHEDULE_HEADERS.length, "#334155");
  if (!slots.length) return;
  const ts = nowWibStr();
  const rows = slots.map(function (s) {
    return [s.slotId, s.branch, s.week, s.dayDate, s.time, s.materi, ts];
  });
  syncSheet.getRange(2, 1, rows.length, SYNC_SCHEDULE_HEADERS.length).setValues(rows);
}

function mergeSlotsIntoClassData(classSheet, slots) {
  if (!slots.length) return;
  const lastRow = classSheet.getLastRow();
  const existing = lastRow >= 2 ? classSheet.getRange(2, 1, lastRow - 1, 6).getDisplayValues() : [];
  const rowBySlot = {};
  existing.forEach(function (row, idx) {
    const sid = String(row[0] || "").trim();
    if (sid) rowBySlot[sid] = idx + 2;
  });

  slots.forEach(function (s) {
    const r = rowBySlot[s.slotId];
    if (r) {
      classSheet.getRange(r, 2, 1, 5).setValues([[s.branch, s.week, s.dayDate, s.time, s.materi]]);
    } else {
      const newRow = new Array(CLASS_DATA_HEADERS.length).fill("");
      newRow[0] = s.slotId;
      newRow[1] = s.branch;
      newRow[2] = s.week;
      newRow[3] = s.dayDate;
      newRow[4] = s.time;
      newRow[5] = s.materi;
      classSheet.appendRow(newRow);
      rowBySlot[s.slotId] = classSheet.getLastRow();
    }
  });
}

function refreshClassAssignments() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const coachSheet = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
  const classSheet = getOrCreateClassDataSheet(ss);
  const availSheet = ss.getSheetByName(CONFIG.LOG_AVAILABILITY_SHEET);
  if (!coachSheet || !classSheet || classSheet.getLastRow() < 2) return;

  // Map status validasi & nomor HP per coach
  const coachInfo = buildCoachIndex(coachSheet);

  // Kumpulkan daftar pendaftar per Slot_ID dari _Log_Availability
  const applicantsBySlot = {};
  if (availSheet && availSheet.getLastRow() >= 2) {
    const aRows = availSheet.getRange(2, 1, availSheet.getLastRow() - 1, LOG_AVAILABILITY_HEADERS.length).getDisplayValues();
    aRows.forEach(function (r) {
      const slotId = String(r[5] || "").trim();
      const nama = String(r[1] || "").trim();
      const email = String(r[2] || "").trim().toLowerCase();
      if (!slotId || !nama) return;
      if (!applicantsBySlot[slotId]) applicantsBySlot[slotId] = [];
      const exists = applicantsBySlot[slotId].some(function (x) {
        return (email && x.email === email) || x.nama.toLowerCase() === nama.toLowerCase();
      });
      if (!exists) {
        applicantsBySlot[slotId].push({ nama: nama, email: email });
      }
    });
  }

  const lastClassRow = classSheet.getLastRow();
  const classRows = classSheet.getRange(2, 1, lastClassRow - 1, 10).getValues();
  const updates = [];

  for (let i = 0; i < classRows.length; i++) {
    const row = classRows[i];
    const slotId = String(row[0] || "").trim();
    const materi = normalizeMateri(row[5]);
    const currentFinal = String(row[8] || "").trim();
    const applicants = applicantsBySlot[slotId] || [];

    const draftNames = applicants.map(function (a) { return a.nama; });
    const validCoaches = applicants.filter(function (a) {
      const info = (a.email && coachInfo.byEmail[a.email]) || coachInfo.byName[a.nama.toLowerCase()];
      return info && info.validasi[materi] === "oke";
    });
    const validNames = validCoaches.map(function (a) { return a.nama; });

    let finalName = currentFinal;
    if (!finalName && validCoaches.length === 1) {
      finalName = validCoaches[0].nama;
    }

    let finalPhone = String(row[9] || "").trim();
    if (finalName) {
      const fInfo = coachInfo.byName[finalName.toLowerCase()];
      if (fInfo && fInfo.phone) finalPhone = fInfo.phone;
    }

    updates.push([
      draftNames.join(", "),
      validNames.join(", "),
      finalName,
      finalPhone
    ]);
  }

  if (updates.length) {
    classSheet.getRange(2, 7, updates.length, 4).setValues(updates);
  }
}

/* ============================================================================
 * HTTP HANDLERS (WEB APP API)
 * ============================================================================ */

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action).trim() : "bootstrap";
    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

    if (action === "sync") {
      return jsonResponse(syncExternalData());
    }

    if (action === "coachStatus") {
      const email = String((e.parameter && e.parameter.email) || "").trim().toLowerCase();
      const name = String((e.parameter && e.parameter.name) || "").trim().toLowerCase();
      return jsonResponse({
        ok: true,
        status: getSingleCoachStatus(ss, email, name)
      });
    }

    // Default: bootstrap payload untuk Form 1, Form 2, Form 3
    const coachSheet = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
    const syncSheet = ss.getSheetByName(CONFIG.SYNC_SCHEDULE_SHEET);
    const classSheet = getOrCreateClassDataSheet(ss);

    let slots = [];
    if (syncSheet && syncSheet.getLastRow() >= 2) {
      const sVals = syncSheet.getRange(2, 1, syncSheet.getLastRow() - 1, 6).getDisplayValues();
      slots = sVals.filter(function (r) { return r[0] && r[1]; }).map(function (r) {
        return {
          slotId: r[0],
          branch: r[1],
          week: r[2],
          dayDate: r[3],
          time: r[4],
          materi: r[5]
        };
      });
    }
    if (!slots.length) slots = getFallbackHolidaySlots();

    // Tambah info pendaftar per slot agar coach bisa melihat siapa saja yang sudah daftar di sesi itu
    const draftMap = {};
    if (classSheet && classSheet.getLastRow() >= 2) {
      const cVals = classSheet.getRange(2, 1, classSheet.getLastRow() - 1, 9).getDisplayValues();
      cVals.forEach(function (r) {
        if (r[0]) {
          draftMap[r[0]] = { draft: r[6] || "", valid: r[7] || "", finalCoach: r[8] || "" };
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

    const coaches = [];
    if (coachSheet && coachSheet.getLastRow() >= 2) {
      const vals = coachSheet.getRange(2, 1, coachSheet.getLastRow() - 1, 5).getDisplayValues();
      vals.forEach(function (r) {
        if (r[1]) {
          coaches.push({ id: r[0], name: r[1], email: r[2], phone: r[3], branch: r[4] });
        }
      });
    }

    const emailParam = String((e && e.parameter && e.parameter.email) || "").trim().toLowerCase();
    const nameParam = String((e && e.parameter && e.parameter.name) || "").trim().toLowerCase();
    const coachStatus = (emailParam || nameParam) ? getSingleCoachStatus(ss, emailParam, nameParam) : null;

    return jsonResponse({
      ok: true,
      service: "CRC Holiday Program Ops",
      gateEnabled: CONFIG.ENABLE_COACH_GATE,
      branches: branches,
      slots: slots,
      coaches: coaches,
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

    if (action === "submitAvailability") {
      return jsonResponse(handleSubmitAvailability(ss, body));
    }
    if (action === "submitTraining") {
      return jsonResponse(handleSubmitTraining(ss, body));
    }
    return jsonResponse(handleSubmitAbsen(ss, body));
  } catch (err) {
    return jsonResponse({
      ok: false,
      message: "Server error: " + (err && err.message ? err.message : String(err))
    });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* ============================================================================
 * FORM 1: KETERSEDIAAN MENGAJAR (DRAFT SESI)
 * ============================================================================ */

function handleSubmitAvailability(ss, body) {
  const nama = String(body.namaCoach || "").trim();
  const email = String(body.emailCoach || "").trim();
  const phone = String(body.noHp || "").trim();
  const slots = Array.isArray(body.selectedSlots) ? body.selectedSlots : [];
  const catatan = String(body.catatan || "").trim();

  if (!nama || !email) {
    return { ok: false, message: "Nama lengkap dan email coach wajib diisi." };
  }
  if (!slots.length) {
    return { ok: false, message: "Pilih minimal 1 sesi Holiday Program yang bersedia kamu pegang." };
  }

  const coachSheet = getOrCreateSheet(ss, CONFIG.COACH_DATA_SHEET_NAME, COACH_DATA_HEADERS, "#144A8C");
  const availSheet = getOrCreateSheet(ss, CONFIG.LOG_AVAILABILITY_SHEET, LOG_AVAILABILITY_HEADERS, "#334155");
  const ts = nowWibStr();

  // Pastikan baris coach ada di [Dec-26] - Coach Data
  const rowIdx = findOrCreateCoachRow(coachSheet, nama, email, phone, slots[0].branch || "");

  // Catat ke _Log_Availability (cegah duplikat persis email + slotId)
  const existingKeys = {};
  if (availSheet.getLastRow() >= 2) {
    const existing = availSheet.getRange(2, 2, availSheet.getLastRow() - 1, 5).getDisplayValues();
    existing.forEach(function (r) {
      const k = (String(r[1] || r[0]).trim().toLowerCase()) + "::" + String(r[4] || "").trim();
      existingKeys[k] = true;
    });
  }

  const branchesPicked = {};
  const draftLabels = [];
  slots.forEach(function (s) {
    if (s.branch) branchesPicked[s.branch] = true;
    draftLabels.push(s.branch + " | " + s.week + " | " + s.materi);
    const key = email.toLowerCase() + "::" + s.slotId;
    if (!existingKeys[key]) {
      availSheet.appendRow([
        ts, nama, email, phone, s.branch || "", s.slotId || "",
        s.week || "", s.dayDate || "", s.time || "", s.materi || "", catatan
      ]);
      existingKeys[key] = true;
    }
  });

  // Update ringkasan ketersediaan di [Dec-26] - Coach Data (kolom 6-9)
  const prevBranches = String(coachSheet.getRange(rowIdx, 6).getValue() || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
  prevBranches.forEach(function (b) { branchesPicked[b] = true; });
  const prevDraft = String(coachSheet.getRange(rowIdx, 8).getValue() || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
  draftLabels.forEach(function (l) {
    if (prevDraft.indexOf(l) === -1) prevDraft.push(l);
  });

  coachSheet.getRange(rowIdx, 6, 1, 4).setValues([[
    Object.keys(branchesPicked).join(", "),
    prevDraft.length,
    prevDraft.join("\n"),
    catatan
  ]]);

  refreshClassAssignments();

  return {
    ok: true,
    message: "Ketersediaan sesi berhasil dicatat sebagai Draft di [Dec-26] - Coach Data.",
    totalSlots: prevDraft.length,
    timestamp: ts
  };
}

/* ============================================================================
 * FORM 2: UPLOAD BUKTI TRAINING ROBOT (BER-GEOTAG -> DRIVE 13ov5X2Z...)
 * ============================================================================ */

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
    return { ok: false, message: "Materi harus salah satu dari: Builder Day 1, Builder Day 2, Engineer Day 1, Engineer Day 2." };
  }

  // Simpan foto ke folder Drive khusus training
  const photoUrl = savePhotoToDrive(
    CONFIG.TRAINING_DRIVE_FOLDER_ID,
    body.photo,
    [tglLatihan, cabang, nama, materiMeta.short]
  );

  const coachSheet = getOrCreateSheet(ss, CONFIG.COACH_DATA_SHEET_NAME, COACH_DATA_HEADERS, "#144A8C");
  const trainLog = getOrCreateSheet(ss, CONFIG.LOG_TRAINING_SHEET, LOG_TRAINING_HEADERS, "#334155");
  const ts = nowWibStr();

  trainLog.appendRow([ts, nama, email, cabang, materi, tglLatihan, latihanBareng, photoUrl, catatanKit]);

  // Update baris coach pengirim di [Dec-26] - Coach Data
  const rowIdx = findOrCreateCoachRow(coachSheet, nama, email, phone, cabang);
  coachSheet.getRange(rowIdx, materiMeta.colStart, 1, 4).setValues([[
    tglLatihan,
    cabang,
    photoUrl,
    "Menunggu"
  ]]);
  if (catatanKit) {
    coachSheet.getRange(rowIdx, 26).setValue(catatanKit);
  }
  applyCoachSummaryFormulas(coachSheet, rowIdx);

  // Jika latihan bareng coach lain (pisahkan koma), ikut perbarui link foto mereka jika barisnya ada
  if (latihanBareng) {
    const partners = latihanBareng.split(",").map(function (x) { return x.trim(); }).filter(Boolean);
    const idx = buildCoachIndex(coachSheet);
    partners.forEach(function (pName) {
      const pInfo = idx.byName[pName.toLowerCase()];
      if (pInfo && pInfo.row !== rowIdx) {
        const curStatus = String(coachSheet.getRange(pInfo.row, materiMeta.colStart + 3).getValue() || "").trim().toLowerCase();
        if (curStatus !== "oke") {
          coachSheet.getRange(pInfo.row, materiMeta.colStart, 1, 4).setValues([[
            tglLatihan, cabang, photoUrl, "Menunggu"
          ]]);
        }
      }
    });
  }

  return {
    ok: true,
    message: "Bukti training " + materi + " berhasil diunggah dan menunggu validasi tim Academic.",
    photoUrl: photoUrl,
    materi: materi,
    statusValidasi: "Menunggu Validasi",
    timestamp: ts
  };
}

/* ============================================================================
 * FORM 3: ABSENSI KELAS HOLIDAY PROGRAM (HARD GATE + SOFT GATE)
 * ============================================================================ */

function handleSubmitAbsen(ss, body) {
  const missing = validateAbsenPayload(body);
  if (missing.length > 0) {
    return { ok: false, message: "Field wajib belum lengkap: " + missing.join(", ") };
  }

  const materi = normalizeMateri(body.komponenKelas);
  const coachSheet = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
  const classSheet = getOrCreateClassDataSheet(ss);
  ensureSheetHeaders(classSheet, CLASS_DATA_HEADERS, "#12673A");

  let statusTraining = "Tercatat";
  let statusJadwal = "Sesuai";
  let matchedRow = -1;

  if (CONFIG.ENABLE_COACH_GATE) {
    // 1. HARD GATE: cek validasi training = "Oke" di [Dec-26] - Coach Data
    const coachStatus = getSingleCoachStatus(
      ss,
      String(body.emailCoach || "").trim().toLowerCase(),
      String(body.namaCoach || "").trim().toLowerCase()
    );
    const materiState = coachStatus && coachStatus.validasi ? (coachStatus.validasi[materi] || "belum") : "belum";

    if (materiState !== "oke") {
      return {
        ok: false,
        hardGateBlocked: true,
        materi: materi,
        message: "Absen ditolak: bukti training kamu untuk materi " + materi + " belum divalidasi 'Oke' di [Dec-26] - Coach Data (status saat ini: " + (materiState === "menunggu" ? "Menunggu Validasi" : "Belum Upload") + ")."
      };
    }
    statusTraining = "Oke";

    // 2. SOFT GATE: cocokkan dengan slot di [Dec-26] - Class Data (Cabang + Materi)
    const match = findMatchingClassRow(classSheet, body.namaCabang, materi, body.namaCoach, body.tanggalSesi);
    matchedRow = match.rowIndex;

    if (!match.isAssignedCoach) {
      if (!String(body.alasanBedaJadwal || "").trim()) {
        return {
          ok: false,
          needsReason: true,
          message: match.reasonPrompt || "Sesi/cabang ini berbeda dari jadwal Draft atau Coach Final kamu. Tulis alasannya dulu sebelum kirim absen."
        };
      }
      statusJadwal = matchedRow !== -1 ? "Beda Jadwal" : "Tambahan";
    } else {
      statusJadwal = "Sesuai";
    }
  }

  // 3. Upload foto absen kelas ke folder Drive absensi
  const photoUrl = savePhotoToDrive(
    CONFIG.CLASS_DRIVE_FOLDER_ID,
    body.photo,
    [body.tanggalSesi, body.namaCabang, body.namaCoach, body.kodeKelas]
  );

  const nowWib = nowWibStr();
  const absenCols = [
    nowWib,
    body.tanggalSesi,
    body.startTime,
    body.endTime,
    body.namaCoach,
    body.emailCoach,
    body.komponenKelas,
    body.kodeKelas,
    photoUrl,
    statusTraining,
    statusJadwal,
    body.alasanBedaJadwal || ""
  ];

  // Jika cocok dengan baris slot jadwal yang masih kosong absennya, isi langsung di baris sesi tersebut
  if (matchedRow !== -1 && !String(classSheet.getRange(matchedRow, 11).getValue() || "").trim()) {
    classSheet.getRange(matchedRow, 11, 1, absenCols.length).setValues([absenCols]);
  } else {
    const newRow = [
      makeSlotId(body.namaCabang, body.tanggalSesi, materi),
      body.namaCabang,
      "Tambahan",
      body.tanggalSesi,
      body.startTime + "-" + body.endTime,
      materi,
      "",
      body.namaCoach,
      body.namaCoach,
      ""
    ].concat(absenCols);
    classSheet.appendRow(newRow);
  }

  return {
    ok: true,
    message: "Absen kelas berhasil disimpan ke [Dec-26] - Class Data.",
    photoUrl: photoUrl,
    statusValidasi: statusTraining + " · " + statusJadwal,
    sheetName: classSheet.getName(),
    timestamp: nowWib
  };
}

function validateAbsenPayload(b) {
  const required = [
    ["tanggalSesi", "Tanggal Sesi Kelas"],
    ["startTime", "Start Time"],
    ["endTime", "End Time"],
    ["namaCoach", "Nama Lengkap Coach"],
    ["emailCoach", "Email Coach"],
    ["komponenKelas", "Komponen Kelas"],
    ["namaCabang", "Nama Cabang"],
    ["kodeKelas", "Kode Kelas"]
  ];
  const missing = [];
  required.forEach(function (pair) {
    if (!b[pair[0]] || !String(b[pair[0]]).trim()) missing.push(pair[1]);
  });
  if (!b.photo || !b.photo.base64) missing.push("Bukti Foto Kelas");
  return missing;
}

/* ============================================================================
 * HELPERS
 * ============================================================================ */

function getSingleCoachStatus(ss, emailLower, nameLower) {
  const coachSheet = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
  const empty = {
    found: false,
    validasi: { "Builder Day 1": "belum", "Builder Day 2": "belum", "Engineer Day 1": "belum", "Engineer Day 2": "belum" },
    score: 0,
    draftCount: 0
  };
  if (!coachSheet || coachSheet.getLastRow() < 2) return empty;
  const idx = buildCoachIndex(coachSheet);
  const info = (emailLower && idx.byEmail[emailLower]) || (nameLower && idx.byName[nameLower]);
  if (!info) return empty;
  let score = 0;
  Object.keys(info.validasi).forEach(function (k) {
    if (info.validasi[k] === "oke") score++;
  });
  return {
    found: true,
    name: info.name,
    email: info.email,
    phone: info.phone,
    branch: info.branch,
    validasi: info.validasi,
    score: score,
    draftCount: info.draftCount
  };
}

function buildCoachIndex(coachSheet) {
  const byEmail = {};
  const byName = {};
  if (!coachSheet || coachSheet.getLastRow() < 2) return { byEmail: byEmail, byName: byName };
  const vals = coachSheet.getRange(2, 1, coachSheet.getLastRow() - 1, COACH_DATA_HEADERS.length).getDisplayValues();
  vals.forEach(function (r, i) {
    const info = {
      row: i + 2,
      name: String(r[1] || "").trim(),
      email: String(r[2] || "").trim(),
      phone: String(r[3] || "").trim(),
      branch: String(r[4] || "").trim(),
      draftCount: Number(r[6] || 0) || 0,
      validasi: {
        "Builder Day 1": String(r[12] || "").trim().toLowerCase() || (r[11] ? "menunggu" : "belum"),
        "Builder Day 2": String(r[16] || "").trim().toLowerCase() || (r[15] ? "menunggu" : "belum"),
        "Engineer Day 1": String(r[20] || "").trim().toLowerCase() || (r[19] ? "menunggu" : "belum"),
        "Engineer Day 2": String(r[24] || "").trim().toLowerCase() || (r[23] ? "menunggu" : "belum")
      }
    };
    if (info.email) byEmail[info.email.toLowerCase()] = info;
    if (info.name) byName[info.name.toLowerCase()] = info;
  });
  return { byEmail: byEmail, byName: byName };
}

function findMatchingClassRow(classSheet, cabang, materi, namaCoach, tanggalSesi) {
  if (!classSheet || classSheet.getLastRow() < 2) {
    return { rowIndex: -1, isAssignedCoach: false, reasonPrompt: "Sesi ini belum terdaftar di jadwal. Tulis alasan pengisian sesi tambahan." };
  }
  const vals = classSheet.getRange(2, 1, classSheet.getLastRow() - 1, 11).getDisplayValues();
  const cLower = String(cabang || "").trim().toLowerCase();
  const mLower = String(materi || "").trim().toLowerCase();
  const nLower = String(namaCoach || "").trim().toLowerCase();

  let fallbackSlotRow = -1;
  for (let i = 0; i < vals.length; i++) {
    const rBranch = String(vals[i][1] || "").trim().toLowerCase();
    const rMateri = normalizeMateri(vals[i][5]).toLowerCase();
    const hasAbsen = Boolean(String(vals[i][10] || "").trim());

    const branchMatches = rBranch === cLower || rBranch.indexOf(cLower) !== -1 || cLower.indexOf(rBranch) !== -1;
    if (!branchMatches || rMateri !== mLower) continue;

    if (fallbackSlotRow === -1 && !hasAbsen) fallbackSlotRow = i + 2;

    const draft = String(vals[i][6] || "").toLowerCase();
    const finalCoach = String(vals[i][8] || "").toLowerCase();
    if (finalCoach.indexOf(nLower) !== -1 || draft.indexOf(nLower) !== -1) {
      return { rowIndex: i + 2, isAssignedCoach: true };
    }
  }
  return {
    rowIndex: fallbackSlotRow,
    isAssignedCoach: false,
    reasonPrompt: "Nama kamu tidak tercatat sebagai Coach Final atau Draft di cabang " + cabang + " (" + materi + "). Tulis alasannya supaya tim Academic langsung tahu."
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
  const nextRow = coachSheet.getLastRow() + 1;
  const newRow = new Array(COACH_DATA_HEADERS.length).fill("");
  newRow[0] = "CRC-" + String(nextRow - 1).padStart(3, "0");
  newRow[1] = nama;
  newRow[2] = email;
  newRow[3] = phone;
  newRow[4] = branch;
  coachSheet.appendRow(newRow);
  applyCoachSummaryFormulas(coachSheet, nextRow);
  return nextRow;
}

function applyCoachSummaryFormulas(coachSheet, rowIdx) {
  const r = rowIdx;
  const scoreFormula = '=COUNTIF(M' + r + ',"Oke")+COUNTIF(Q' + r + ',"Oke")+COUNTIF(U' + r + ',"Oke")+COUNTIF(Y' + r + ',"Oke")&"/4"';
  const statusFormula = '=IF((COUNTIF(M' + r + ',"Oke")+COUNTIF(Q' + r + ',"Oke")+COUNTIF(U' + r + ',"Oke")+COUNTIF(Y' + r + ',"Oke"))=4,"Siap Semua",IF((COUNTIF(M' + r + ',"Oke")+COUNTIF(Q' + r + ',"Oke")+COUNTIF(U' + r + ',"Oke")+COUNTIF(Y' + r + ',"Oke"))>0,"Parsial","Belum"))';
  coachSheet.getRange(r, 27).setFormula(scoreFormula);
  coachSheet.getRange(r, 28).setFormula(statusFormula);
}

function applyCoachValidationDropdowns(coachSheet) {
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["Menunggu", "Oke", "Revisi"], true)
    .setAllowInvalid(false)
    .build();
  const maxRows = Math.max(coachSheet.getMaxRows() - 1, 50);
  [13, 17, 21, 25].forEach(function (col) {
    coachSheet.getRange(2, col, maxRows, 1).setDataValidation(rule);
  });
}

function getOrCreateSheet(ss, name, headers, colorHex) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  ensureSheetHeaders(sh, headers, colorHex);
  return sh;
}

function getOrCreateClassDataSheet(ss) {
  let sheet = ss.getSheetByName(CONFIG.CLASS_DATA_SHEET_NAME);
  if (sheet) return sheet;
  const all = ss.getSheets();
  for (let i = 0; i < all.length; i++) {
    if (all[i].getSheetId() === CONFIG.CLASS_DATA_FALLBACK_GID) {
      return all[i];
    }
  }
  return ss.insertSheet(CONFIG.CLASS_DATA_SHEET_NAME);
}

function ensureSheetHeaders(sheet, headers, colorHex) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    styleHeaderRow(sheet, headers.length, colorHex);
  }
}

function styleHeaderRow(sheet, colCount, colorHex) {
  const headerRange = sheet.getRange(1, 1, 1, colCount);
  headerRange.setFontWeight("bold");
  headerRange.setBackground(colorHex || "#144A8C");
  headerRange.setFontColor("#FFFFFF");
  sheet.setFrozenRows(1);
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

function makeSlotId(branch, week, materi) {
  return [sanitizeFilePart(branch), sanitizeFilePart(week), sanitizeFilePart(materi)].join("_").toUpperCase();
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
  return String(str || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 36) || "item";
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
    try {
      file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (__) {}
  }
  return file.getUrl();
}

function nowWibStr() {
  return Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd HH:mm:ss");
}
