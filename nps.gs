/**
 * NPS Holiday Class with Champions (trial class 1 jam).
 * Halaman: nps/index.html. Hasil masuk ke SSOT 4, tab [DEC26]NPS-Holiday-Class,
 * rekap per robot di tab [DEC26]NPS-Rekap.
 */

const NPS_TAB = "[DEC26]NPS-Holiday-Class";
const NPS_REKAP_TAB = "[DEC26]NPS-Rekap";
const NPS_MATERI = ["Robot Pendayung", "Robot Penendang", "Robot Pelempar Basket", "Robot Pull-up"];
const NPS_DIFFICULTY = ["Terlalu mudah", "Pas", "Agak sulit", "Sulit banget"];
const NPS_PRACTICE = ["Belum", "Sebentar", "Cukup"];
// Urutan bintang sama dengan prompts di nps/index.html
const NPS_RATING_HEADERS = ["Paham Penjelasan Coach", "Nyaman Bareng Coach", "Seru Bareng Champions", "Seru Rakit dan Coding", "Ingin Ikut Lagi"];
const NPS_HEADERS = ["ID", "Waktu (WIB)", "Robot"].concat(NPS_RATING_HEADERS, [
  "Tantangan", "Kebagian Coba Robot", "Pesan untuk Coach dan Champions", "Ide Robot Berikutnya", "Nomor Rating Default"
]);

function npsSheet_() {
  const ss = SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID);
  let sh = ss.getSheetByName(NPS_TAB);
  if (!sh) {
    sh = ss.insertSheet(NPS_TAB);
    sh.getRange(1, 1, 1, NPS_HEADERS.length).setValues([NPS_HEADERS]).setFontWeight("bold").setBackground("#123f80").setFontColor("#ffffff").setWrap(true);
    sh.setFrozenRows(1);
    sh.setColumnWidths(1, NPS_HEADERS.length, 120);
    sh.setColumnWidth(1, 90);
    sh.setColumnWidth(11, 280);
    sh.setColumnWidth(12, 280);
  }
  const head = sh.getRange(1, 1, 1, NPS_HEADERS.length).getDisplayValues()[0];
  if (head.join("|") !== NPS_HEADERS.join("|")) throw new Error("Periksa header tab " + NPS_TAB + ".");
  return sh;
}

function npsRekapSheet_(ss) {
  let sh = ss.getSheetByName(NPS_REKAP_TAB);
  if (sh) return sh;
  sh = ss.insertSheet(NPS_REKAP_TAB);
  const q = "'" + NPS_TAB + "'!";
  const head = ["Robot", "Jumlah Respons"].concat(NPS_RATING_HEADERS.map(h => "Rata-rata " + h));
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight("bold").setBackground("#123f80").setFontColor("#ffffff").setWrap(true);
  const cols = ["D", "E", "F", "G", "H"];
  const rows = NPS_MATERI.map((m, i) => {
    const r = i + 2;
    return [`=COUNTIF(${q}$C:$C,$A${r})`].concat(cols.map(c => `=IFERROR(ROUND(AVERAGEIF(${q}$C:$C,$A${r},${q}$${c}:$${c}),2),"-")`));
  });
  const all = [`=COUNTA(${q}$C$2:$C)`].concat(cols.map(c => `=IFERROR(ROUND(AVERAGE(${q}$${c}$2:$${c}),2),"-")`));
  sh.getRange(2, 1, rows.length + 1, 1).setValues(NPS_MATERI.map(m => [m]).concat([["Semua robot"]]));
  sh.getRange(2, 2, rows.length, head.length - 1).setFormulas(rows);
  sh.getRange(rows.length + 2, 2, 1, head.length - 1).setFormulas([all]);
  sh.getRange(rows.length + 2, 1, 1, head.length).setFontWeight("bold");
  sh.setFrozenRows(1);
  sh.setColumnWidths(1, head.length, 150);
  return sh;
}

function npsClean_(v) {
  const s = String(v || "").trim().slice(0, 500);
  return /^[=+@-]/.test(s) ? "'" + s : s;
}

function handleSubmitNps(body) {
  const id = String(body.attempt || "");
  if (!/^[a-f0-9-]{36}$/i.test(id)) return { ok: false, message: "ID tidak valid." };
  if (NPS_MATERI.indexOf(body.materi) < 0) return { ok: false, message: "Pilih robotnya dulu." };
  const stars = body.stars;
  if (!Array.isArray(stars) || stars.length !== NPS_RATING_HEADERS.length ||
      !stars.every(n => n === null || (Number.isInteger(n) && n >= 1 && n <= 5))) {
    return { ok: false, message: "Cek lagi bintangnya." };
  }
  if (NPS_DIFFICULTY.indexOf(body.difficulty) < 0 || NPS_PRACTICE.indexOf(body.practice) < 0) {
    return { ok: false, message: "Cek lagi pilihan jawabanmu." };
  }
  const sh = npsSheet_();
  const last = sh.getLastRow();
  if (last > 1 && sh.getRange(2, 1, last - 1, 1).getDisplayValues().some(r => r[0] === id)) return { ok: true };
  const defaults = [];
  const ratings = stars.map((v, i) => { if (v === null) defaults.push(i + 1); return v === null ? 5 : v; });
  sh.appendRow([id, nowWibStr(), body.materi].concat(ratings, [
    body.difficulty, body.practice, npsClean_(body.message), npsClean_(body.idea), defaults.join(", ") || "-"
  ]));
  npsRekapSheet_(sh.getParent());
  return { ok: true };
}
