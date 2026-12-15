/* ============================================================================
 * HALAMAN TES ANAK (pre-test & post-test Holiday Program)
 * Soal + kunci jawaban ada di bank.gs (TEST_BANK). Kunci tidak pernah dikirim ke browser.
 * Endpoint (dipanggil dari doGet / doPost di code.gs):
 *   GET  ?action=testSessions            -> semua sesi di Class Data (isToday menandai hari ini)
 *   GET  ?action=testQuestions&slotId=..&tes=pre|post
 *   POST {action:"submitTest", ...}      -> nilai + simpan ke tab hasil
 * ============================================================================ */

// Nama tab hasil mengikuti prefix bulan tab Class Data, mis. "[Dec-26] - Class Data" -> "[Dec-26] - data-pre-post".
// Ganti CONFIG.CLASS_DATA_SHEET_NAME ke bulan berikutnya dan tab hasilnya ikut berganti.
function testResultSheetName() {
  const m = String(CONFIG.CLASS_DATA_SHEET_NAME).match(/^(\[[^\]]+\])/);
  return (m ? m[1] + " - " : "") + "data-pre-post";
}
const TEST_RESULT_HEADERS = [
  "Timestamp", "Kode Sesi", "Nama Cabang", "Hari & Tanggal", "Jam Jadwal", "Komponen Kelas",
  "Materi", "Tes", "Coach Final", "Nama Anak", "Email Anak",
  "Benar", "Total Soal", "Skor (0-100)", "Durasi (detik)", "Jawaban"
];
const ID_MONTHS = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
const KOMPONEN_TO_MATERI = {
  "builder day 1": "BD1",
  "builder day 2": "BD2",
  "engineer day 1": "ED1",
  "engineer day 2": "ED2"
};

function testTodayParts() {
  const now = new Date();
  return {
    day: Number(Utilities.formatDate(now, CONFIG.TIMEZONE, "d")),
    month: Number(Utilities.formatDate(now, CONFIG.TIMEZONE, "M")),
    iso: Utilities.formatDate(now, CONFIG.TIMEZONE, "yyyy-MM-dd")
  };
}

// "Senin, 14 Desember" -> true kalau sama dengan hari ini (WIB)
function testIsToday(dayDateText, today) {
  const m = String(dayDateText || "").toLowerCase().match(/(\d{1,2})\s+([a-z]+)/);
  if (!m) return false;
  return Number(m[1]) === today.day && ID_MONTHS.indexOf(m[2]) === today.month - 1;
}

function testReadClassRows(ss) {
  const sh = ss.getSheetByName(CONFIG.CLASS_DATA_SHEET_NAME);
  const startR = CONFIG.DATA_START_ROW;
  if (!sh || sh.getLastRow() < startR) return [];
  const vals = sh.getRange(startR, 1, sh.getLastRow() - startR + 1, 9).getDisplayValues();
  return vals.filter(function (r) { return r[0]; }).map(function (r) {
    const komponen = String(r[5] || "").trim();
    return {
      slotId: r[0],
      branch: r[1],
      dayDate: r[3],
      time: r[4],
      komponen: komponen,
      materi: KOMPONEN_TO_MATERI[komponen.toLowerCase()] || "",
      finalCoach: String(r[8] || "").trim()
    };
  });
}

// Semua sesi di tab Class Data (tidak dikunci ke tanggal). Sesi hari ini ditandai isToday.
function testSessionsToday(ss) {
  const today = testTodayParts();
  const rows = testReadClassRows(ss).filter(function (s) { return s.materi; });
  rows.forEach(function (s) { s.isToday = testIsToday(s.dayDate, today); });
  const branchSet = {};
  rows.forEach(function (s) { branchSet[s.branch] = true; });
  return {
    ok: true,
    today: today.iso,
    nowWib: nowWibStr(),
    branches: Object.keys(branchSet).sort(),
    sessions: rows
  };
}

function testFindSession(ss, slotId) {
  const found = testReadClassRows(ss).filter(function (s) { return s.slotId === slotId; })[0];
  if (!found) return { error: "Sesi tidak ditemukan." };
  if (!found.materi) return { error: "Komponen kelas sesi ini belum punya soal tes." };
  if (!found.finalCoach) return { error: "Coach Final untuk sesi ini belum ditetapkan." };
  return { session: found };
}

function testQuestionsFor(materi, tes) {
  return TEST_BANK
    .filter(function (q) { return q.materi === materi && q.tes === tes; })
    .sort(function (a, b) { return a.n - b.n; });
}

function handleTestQuestions(ss, slotId, tes) {
  if (tes !== "pre" && tes !== "post") return { ok: false, message: "Jenis tes harus pre atau post." };
  const r = testFindSession(ss, slotId);
  if (r.error) return { ok: false, message: r.error };
  const qs = testQuestionsFor(r.session.materi, tes).map(function (q) {
    return { id: q.id, n: q.n, stem: q.stem, images: q.images, options: q.options };
  });
  if (!qs.length) return { ok: false, message: "Soal belum tersedia." };
  return { ok: true, session: r.session, tes: tes, questions: qs };
}

function handleSubmitTest(ss, body) {
  const slotId = String(body.slotId || "").trim();
  const tes = String(body.tes || "").trim();
  const nama = String(body.childName || "").trim();
  const email = String(body.childEmail || "").trim().toLowerCase();
  const answers = body.answers || {};

  if (tes !== "pre" && tes !== "post") return { ok: false, message: "Jenis tes harus pre atau post." };
  if (nama.length < 2) return { ok: false, message: "Nama anak wajib diisi." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: "Email anak belum valid." };

  const r = testFindSession(ss, slotId);
  if (r.error) return { ok: false, message: r.error };
  const s = r.session;

  const sh = getOrCreateSupportSheet(ss, testResultSheetName(), TEST_RESULT_HEADERS);
  if (sh.getLastRow() >= 2) {
    const prev = sh.getRange(2, 1, sh.getLastRow() - 1, 11).getValues();
    for (var i = 0; i < prev.length; i++) {
      if (prev[i][1] === slotId && prev[i][7] === tes && String(prev[i][10]).toLowerCase() === email) {
        return { ok: false, duplicate: true, message: "Email ini sudah mengerjakan " + (tes === "pre" ? "pre-test" : "post-test") + " di sesi ini." };
      }
    }
  }

  const qs = testQuestionsFor(s.materi, tes);
  var benar = 0;
  const ans = [];
  qs.forEach(function (q) {
    const picked = String(answers[q.id] || "").toUpperCase();
    if (picked === q.answer) benar++;
    ans.push(q.n + picked);
  });
  const total = qs.length;
  const skor = total ? Math.round((benar / total) * 100) : 0;

  sh.appendRow([
    nowWibStr(), s.slotId, s.branch, s.dayDate, s.time, s.komponen,
    s.materi, tes, s.finalCoach, nama, email,
    benar, total, skor, Number(body.durationSec) || "", ans.join(" ")
  ]);

  return { ok: true, benar: benar, total: total, skor: skor, coach: s.finalCoach };
}
