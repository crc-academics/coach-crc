/**
 * Google Apps Script — Absen Coach CRC
 * Akun target: ahmadyazid.ruangguru@gmail.com
 *
 * Menyimpan data Form Absen Kelas ke:
 * - Spreadsheet SSOT: 1sN1tUtBXasz0h8tfncN_t6he_mcsrywl5eCsTdjoJpk
 * - Tab: [Dec-26] - Class Data (fallback gid: 1044030502)
 * - Folder Drive Bukti Foto: 1USPWMdJh_TldVsLJvHn7u3AgtAzZiQEy
 *
 * Cara deploy:
 * 1. Buka https://script.google.com dengan akun ahmadyazid.ruangguru@gmail.com
 * 2. Buat project baru, tempel seluruh isi file ini ke Code.gs, lalu Save.
 * 3. Klik Deploy -> New deployment -> Web app:
 *    - Execute as: Me (ahmadyazid.ruangguru@gmail.com)
 *    - Who has access: Anyone
 * 4. Copy URL Web App (/exec) lalu tempel ke DEFAULT_GAS_WEB_APP_URL di index.html.
 */

const CONFIG = {
  SPREADSHEET_ID: "1sN1tUtBXasz0h8tfncN_t6he_mcsrywl5eCsTdjoJpk",
  CLASS_DATA_SHEET_NAME: "[Dec-26] - Class Data",
  CLASS_DATA_FALLBACK_GID: 1044030502,
  COACH_DATA_SHEET_NAME: "[Dec-26] - Coach Data",
  DRIVE_FOLDER_ID: "1USPWMdJh_TldVsLJvHn7u3AgtAzZiQEy",
  TIMEZONE: "Asia/Jakarta",
  // Ubah ke true nanti jika tab [Dec-26] - Coach Data sudah terisi dan Hard Gate / Soft Gate ingin diaktifkan
  ENABLE_COACH_GATE: false
};

const CLASS_DATA_HEADERS = [
  "Timestamp",
  "Tanggal Sesi Kelas",
  "Start Time",
  "End Time",
  "Nama Lengkap Coach Champs",
  "Email Coach Champs",
  "Komponen Kelas",
  "Nama Cabang",
  "Kode Kelas",
  "Link Bukti Foto Kelas",
  "Status Validasi",
  "Alasan Beda Jadwal"
];

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonResponse({
    ok: true,
    service: "Absen Coach CRC",
    targetSheet: CONFIG.CLASS_DATA_SHEET_NAME,
    gateEnabled: CONFIG.ENABLE_COACH_GATE,
    timestamp: Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd HH:mm:ss 'WIB'")
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, message: "Payload kosong." });
    }

    const body = JSON.parse(e.postData.contents);
    const missing = validatePayload(body);
    if (missing.length > 0) {
      return jsonResponse({
        ok: false,
        message: "Field wajib belum lengkap: " + missing.join(", ")
      });
    }

    const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);

    // Optional Hard Gate / Soft Gate check terhadap [Dec-26] - Coach Data
    let statusValidasi = "Tercatat";
    if (CONFIG.ENABLE_COACH_GATE) {
      const gateResult = evaluateCoachGate(ss, body);
      if (gateResult.blocked) {
        return jsonResponse({
          ok: false,
          hardGateBlocked: true,
          message: gateResult.message
        });
      }
      if (gateResult.needsReason && !String(body.alasanBedaJadwal || "").trim()) {
        return jsonResponse({
          ok: false,
          needsReason: true,
          message: gateResult.message
        });
      }
      statusValidasi = gateResult.statusLabel;
    }

    // Upload foto ke Google Drive
    const photoUrl = savePhotoToDrive(body);

    // Ambil / buat tab [Dec-26] - Class Data dan pastikan header ada
    const sheet = getOrCreateClassDataSheet(ss);
    ensureHeaders(sheet);

    const nowWib = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy-MM-dd HH:mm:ss");
    sheet.appendRow([
      nowWib,
      body.tanggalSesi,
      body.startTime,
      body.endTime,
      body.namaCoach,
      body.emailCoach,
      body.komponenKelas,
      body.namaCabang,
      body.kodeKelas,
      photoUrl,
      statusValidasi,
      body.alasanBedaJadwal || ""
    ]);

    return jsonResponse({
      ok: true,
      message: "Absen berhasil disimpan.",
      photoUrl: photoUrl,
      statusValidasi: statusValidasi,
      sheetName: sheet.getName(),
      timestamp: nowWib
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      message: "Server error: " + (err && err.message ? err.message : String(err))
    });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function validatePayload(b) {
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

function ensureHeaders(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow === 0) {
    sheet.appendRow(CLASS_DATA_HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, CLASS_DATA_HEADERS.length);
    headerRange.setFontWeight("bold");
    headerRange.setBackground("#144A8C");
    headerRange.setFontColor("#FFFFFF");
    sheet.setFrozenRows(1);
  }
}

function sanitizeFilePart(str) {
  return String(str || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40) || "item";
}

function savePhotoToDrive(body) {
  const folder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
  const mimeType = (body.photo && body.photo.mimeType) || "image/jpeg";
  const ext = mimeType.indexOf("png") !== -1 ? "png" : (mimeType.indexOf("webp") !== -1 ? "webp" : "jpg");

  const fileName = [
    sanitizeFilePart(body.tanggalSesi),
    sanitizeFilePart(body.namaCabang),
    sanitizeFilePart(body.namaCoach),
    sanitizeFilePart(body.kodeKelas)
  ].join("_") + "." + ext;

  const bytes = Utilities.base64Decode(body.photo.base64);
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

/**
 * Placeholder terstruktur untuk Hard Gate (validasi training = "Oke")
 * dan Soft Gate (kecocokan cabang/sesi terhadap Coach Final) di [Dec-26] - Coach Data.
 * Aktifkan dengan mengubah CONFIG.ENABLE_COACH_GATE = true setelah struktur kolom Coach Data final.
 */
function evaluateCoachGate(ss, body) {
  const coachSheet = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
  if (!coachSheet || coachSheet.getLastRow() < 2) {
    return { blocked: false, needsReason: false, statusLabel: "Tercatat" };
  }

  const values = coachSheet.getDataRange().getValues();
  const headers = values[0].map(function (h) { return String(h || "").trim().toLowerCase(); });
  const colEmail = headers.findIndex(function (h) { return h.indexOf("email") !== -1; });
  const colMateri = headers.findIndex(function (h) { return h.indexOf("materi") !== -1 || h.indexOf("komponen") !== -1; });
  const colValidasi = headers.findIndex(function (h) { return h.indexOf("validasi") !== -1; });
  const colCabang = headers.findIndex(function (h) { return h.indexOf("cabang") !== -1; });

  if (colEmail === -1 || colValidasi === -1) {
    return { blocked: false, needsReason: false, statusLabel: "Tercatat" };
  }

  const targetEmail = String(body.emailCoach || "").trim().toLowerCase();
  const targetKomponen = String(body.komponenKelas || "").trim().toLowerCase();
  const targetCabang = String(body.namaCabang || "").trim().toLowerCase();

  let trainingOk = false;
  let branchMatch = false;

  for (let r = 1; r < values.length; r++) {
    const rowEmail = String(values[r][colEmail] || "").trim().toLowerCase();
    if (rowEmail !== targetEmail) continue;

    const rowValidasi = String(values[r][colValidasi] || "").trim().toLowerCase();
    const rowMateri = colMateri !== -1 ? String(values[r][colMateri] || "").trim().toLowerCase() : "";
    const rowCabang = colCabang !== -1 ? String(values[r][colCabang] || "").trim().toLowerCase() : "";

    if (rowValidasi === "oke" && (!rowMateri || rowMateri === targetKomponen)) {
      trainingOk = true;
    }
    if (rowCabang && rowCabang === targetCabang) {
      branchMatch = true;
    }
  }

  if (!trainingOk) {
    return {
      blocked: true,
      needsReason: false,
      message: "Submit ditolak: validasi training untuk " + body.komponenKelas + " belum berstatus 'Oke' di [Dec-26] - Coach Data."
    };
  }

  if (colCabang !== -1 && !branchMatch) {
    return {
      blocked: false,
      needsReason: true,
      statusLabel: "Beda Jadwal",
      message: "Cabang/sesi ini berbeda dari data draft/Coach Final kamu. Tulis alasannya supaya tim Academic langsung tahu."
    };
  }

  return { blocked: false, needsReason: false, statusLabel: "Sesuai" };
}
