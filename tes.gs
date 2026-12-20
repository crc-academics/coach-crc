/* ============================================================================
 * HALAMAN TES ANAK (pre-test & post-test Holiday Program)
 * Soal + kunci jawaban ada di bank.gs (TEST_BANK). Kunci tidak pernah dikirim ke browser.
 * Tidak membaca jadwal sesi. Anak memilih cabang, nama, coach, dan materi sendiri.
 *   Sumber cabang & nama anak : tab "[Mon-YY] - Student Data" (kolom B package_name, kolom N name)
 *   Sumber coach              : tab "[Mon-YY] - Coach Data"   (kolom B nama, kolom E cabang utama)
 * Endpoint (dipanggil dari doGet / doPost di code.gs):
 *   GET  ?action=testSetup                       -> cabang, coach, daftar materi
 *   GET  ?action=testNames&branch=..             -> nama anak di satu cabang (hanya nama)
 *   GET  ?action=testQuestions&materi=..&tes=pre|post
 *   POST {action:"submitTest", ...}              -> nilai + simpan ke tab hasil
 * ============================================================================ */

// Prefix bulan diambil dari nama tab Coach Data, mis. "[Dec-26] - Coach Data" -> "[Dec-26] - ".
// Ganti CONFIG.COACH_DATA_SHEET_NAME ke bulan berikutnya dan tab Student Data & hasil ikut berganti.
function testMonthPrefix() {
  const m = String(CONFIG.COACH_DATA_SHEET_NAME).match(/^(\[[^\]]+\])/);
  return m ? m[1] + " - " : "";
}
function testStudentSheetName() { return testMonthPrefix() + "Student Data"; }
function testResultSheetName() { return testMonthPrefix() + "data-pre-post"; }

const TEST_RESULT_HEADERS = [
  "Timestamp", "Tanggal", "Jam (WIB)", "Cabang", "Materi", "Tes",
  "Nama Anak", "Sumber Nama", "Nama Coach",
  "Benar", "Total Soal", "Skor (0-100)", "Durasi (detik)", "Jawaban"
];
const TEST_MATERI = [
  { code: "BD1", label: "Builder Day 1" },
  { code: "BD2", label: "Builder Day 2" },
  { code: "ED1", label: "Engineer Day 1" },
  { code: "ED2", label: "Engineer Day 2" }
];

function testMateriLabel(code) {
  const m = TEST_MATERI.filter(function (x) { return x.code === code; })[0];
  return m ? m.label : "";
}

// "Bogor - Air Mancur Plus Code & Robo Champs Holiday" -> "Bogor - Air Mancur Plus"
function testCleanBranch(pkg) {
  return String(pkg || "").replace(/\s*code\s*(&|and|dan)\s*robo\s*champs.*$/i, "").replace(/\s+/g, " ").trim();
}

function testReadStudents(ss) {
  const sh = ss.getSheetByName(testStudentSheetName());
  if (!sh || sh.getLastRow() < 2) return [];
  // Hanya kolom B (2) dan N (14). Email dan nomor HP anak tidak pernah dibaca ke respons.
  const n = sh.getLastRow() - 1;
  const b = sh.getRange(2, 2, n, 1).getDisplayValues();
  const nm = sh.getRange(2, 14, n, 1).getDisplayValues();
  const out = [];
  for (var i = 0; i < n; i++) {
    const branch = testCleanBranch(b[i][0]);
    const name = String(nm[i][0] || "").replace(/\s+/g, " ").trim();
    if (branch && name) out.push({ branch: branch, name: name });
  }
  return out;
}

function testReadCoaches(ss) {
  const sh = ss.getSheetByName(CONFIG.COACH_DATA_SHEET_NAME);
  const startR = CONFIG.DATA_START_ROW;
  if (!sh || sh.getLastRow() < startR) return [];
  const vals = sh.getRange(startR, 2, sh.getLastRow() - startR + 1, 4).getDisplayValues(); // kolom B..E
  const seen = {};
  const out = [];
  vals.forEach(function (r) {
    const name = String(r[0] || "").replace(/\s+/g, " ").trim();
    const branch = String(r[3] || "").trim();
    if (!name || name === "-" || seen[name.toLowerCase()]) return;
    seen[name.toLowerCase()] = true;
    out.push({ name: name, branch: branch === "-" ? "" : branch });
  });
  return out;
}

// Enam cabang CRC selalu muncul, walaupun belum ada murid atau coach yang tercatat. Cabang baru di sheet ikut ditambahkan.
const TEST_BASE_BRANCHES = [
  "Bekasi - Summarecon Plus",
  "Bogor - Air Mancur Plus",
  "Jakarta Barat - Taman Anggrek Mall",
  "Jakarta Utara - Kelapa Gading Plus",
  "Karawang - Resinda Park Mall",
  "Tangerang Selatan - Bintaro Plus"
];

function testAllBranches(ss) {
  const set = {};
  TEST_BASE_BRANCHES.forEach(function (b) { set[b] = true; });
  testReadStudents(ss).forEach(function (s) { set[s.branch] = true; });
  testReadCoaches(ss).forEach(function (c) { if (c.branch) set[c.branch] = true; });
  return Object.keys(set).sort();
}

function handleTestSetup(ss) {
  return { ok: true, branches: testAllBranches(ss), coaches: testReadCoaches(ss), materi: TEST_MATERI };
}

function handleTestNames(ss, branch) {
  const b = String(branch || "").trim();
  if (!b) return { ok: false, message: "Cabang belum dipilih." };
  const seen = {};
  const names = [];
  testReadStudents(ss).forEach(function (s) {
    if (s.branch !== b || seen[s.name.toLowerCase()]) return;
    seen[s.name.toLowerCase()] = true;
    names.push(s.name);
  });
  names.sort(function (x, y) { return x.localeCompare(y, "id"); });
  return { ok: true, branch: b, names: names };
}

function testQuestionsFor(materi, tes) {
  return TEST_BANK
    .filter(function (q) { return q.materi === materi && q.tes === tes; })
    .sort(function (a, b) { return a.n - b.n; });
}

function handleTestQuestions(materi, tes) {
  if (tes !== "pre" && tes !== "post") return { ok: false, message: "Jenis tes harus pre atau post." };
  if (!testMateriLabel(materi)) return { ok: false, message: "Materi tidak dikenali." };
  const qs = testQuestionsFor(materi, tes).map(function (q) {
    return { id: q.id, n: q.n, stem: q.stem, images: q.images, options: q.options };
  });
  if (!qs.length) return { ok: false, message: "Soal belum tersedia." };
  return { ok: true, materi: materi, materiLabel: testMateriLabel(materi), tes: tes, questions: qs };
}

function testEnsureResultSheet(ss) {
  const sh = getOrCreateSupportSheet(ss, testResultSheetName(), TEST_RESULT_HEADERS);
  ensureGridDimensions(sh, 2, 15);
  const width = Math.max(sh.getLastColumn(), TEST_RESULT_HEADERS.length);
  const cur = sh.getRange(1, 1, 1, width).getValues()[0];
  const same = TEST_RESULT_HEADERS.every(function (h, i) { return cur[i] === h; });
  // Tab masih kosong (hanya header lama): pasang header baru. Kalau sudah ada data, jangan disentuh.
  if (!same && sh.getLastRow() <= 1) {
    sh.getRange(1, 1, 1, width).clearContent();
    sh.getRange(1, 1, 1, TEST_RESULT_HEADERS.length).setValues([TEST_RESULT_HEADERS])
      .setBackground("#334155").setFontColor("#FFFFFF").setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

function handleSubmitTest(ss, body) {
  const tes = String(body.tes || "").trim();
  const materi = String(body.materi || "").trim();
  const branch = String(body.branch || "").trim();
  const nama = String(body.childName || "").replace(/\s+/g, " ").trim();
  const manual = body.nameManual === true;
  const coach = String(body.coach || "").replace(/\s+/g, " ").trim();
  const answers = body.answers || {};

  if (tes !== "pre" && tes !== "post") return { ok: false, message: "Jenis tes harus pre atau post." };
  if (!testMateriLabel(materi)) return { ok: false, message: "Materi belum dipilih." };
  if (testAllBranches(ss).indexOf(branch) < 0) return { ok: false, message: "Cabang tidak dikenali." };
  if (nama.length < 2 || nama.length > 80) return { ok: false, message: "Nama anak wajib diisi." };
  if (coach.length < 2 || coach.length > 80) return { ok: false, message: "Nama coach wajib diisi." };

  const sh = testEnsureResultSheet(ss);
  const attempt = tes === "post" && /^[a-f0-9-]{36}$/i.test(body.attempt || "") ? body.attempt : "";
  if (attempt) {
    const col = sh.getRange(1,15);
    if (col.isBlank()) col.setValue("ID Post-test");
    if (col.getValue() !== "ID Post-test") throw new Error("Periksa kolom O hasil tes.");
  }
  const now = new Date();
  const today = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyyy-MM-dd");
  const jam = Utilities.formatDate(now, CONFIG.TIMEZONE, "HH:mm:ss");
  if (sh.getLastRow() >= 2) {
    const prev = sh.getRange(2, 1, sh.getLastRow() - 1, attempt ? 15 : 7).getDisplayValues();
    for (var i = 0; i < prev.length; i++) {
      if (prev[i][1] === today && prev[i][3] === branch && prev[i][4] === materi && prev[i][5] === tes &&
          prev[i][6].toLowerCase() === nama.toLowerCase()) {
        if (attempt && prev[i][14] === attempt) return {ok:true, benar:prev[i][9],total:prev[i][10],skor:prev[i][11]};
        return { ok: false, duplicate: true, message: "Nama ini sudah mengerjakan " + (tes === "pre" ? "pre-test" : "post-test") + " " + testMateriLabel(materi) + " hari ini." };
      }
    }
  }

  const qs = testQuestionsFor(materi, tes);
  if (!qs.length) return { ok: false, message: "Soal belum tersedia." };
  var benar = 0;
  const ans = [];
  qs.forEach(function (q) {
    const picked = String(answers[q.id] || "").toUpperCase();
    if (picked === q.answer) benar++;
    ans.push(q.n + picked);
  });
  const total = qs.length;
  const skor = total ? Math.round((benar / total) * 100) : 0;

  const row = [
    today + " " + jam, today, jam, branch, materi, tes,
    nama, manual ? "Ketik manual" : "Daftar", coach,
    benar, total, skor, Number(body.durationSec) || "", ans.join(" ")
  ];
  if (attempt) row.push(attempt);
  const r = sh.getLastRow() + 1;
  sh.getRange(r, 1, 1, 3).setNumberFormat("@"); // tanggal & jam tetap teks, tidak diubah jadi serial date
  sh.getRange(r, 1, 1, row.length).setValues([row]);

  return { ok: true, benar: benar, total: total, skor: skor };
}

const FEEDBACK_HEADERS = [
  "ID Post-test", "Waktu Feedback (WIB)", "Tanggal Tes", "Cabang", "Materi", "Nama Siswa", "Coach Pilihan Siswa",
  "Nyaman", "Mudah Dipahami", "Seru Bersama Coach", "Nyaman Bertanya", "Kesabaran", "Kegiatan",
  "Kesulitan", "Kesempatan Praktik", "Pesan untuk Coach", "Ide dan Saran",
  "Ingin Ikut Lagi", "Ajak Teman", "Nomor Rating Default", "Slot ID", "Coach Mengajar"
];

function feedbackSheet_(ss) {
  const sh = getOrCreateSupportSheet(ss, "Feedback Siswa", FEEDBACK_HEADERS);
  const headers = sh.getRange(1, 1, 1, FEEDBACK_HEADERS.length).getDisplayValues()[0];
  if (headers.join("|") !== FEEDBACK_HEADERS.join("|")) throw new Error("Periksa header Feedback Siswa.");
  return sh;
}

function testRows_(sh, width) {
  return sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow()-1, Math.min(width, sh.getMaxColumns())).getDisplayValues() : [];
}

function testKey_(date, branch, label, name) {
  return JSON.stringify([date, branch, label, name].map(v => String(v).trim().replace(/\s+/g, " ").toLowerCase()));
}

function feedbackValues_(body, day2) {
  const stars = body.stars;
  const limit = day2 ? 8 : 6;
  if (!Array.isArray(stars) || stars.length !== limit ||
      !stars.every(n => n === null || (Number.isInteger(n) && n >= 1 && n <= 5))) return null;
  const difficulty = ["Terlalu mudah", "Pas", "Agak sulit", "Sulit banget"];
  const practice = ["Belum", "Sebentar", "Cukup"];
  if (!difficulty.includes(body.difficulty) || !practice.includes(body.practice)) return null;
  const notes = [body.message, body.idea].map(v => String(v || "").trim().slice(0,500));
  const defaults = [];
  const ratings = stars.map((v,i) => {
    if (v === null) defaults.push(i < 6 ? i+1 : i+5);
    return v === null ? 5 : v;
  });
  return ratings.slice(0,6).concat(body.difficulty, body.practice, notes, ratings[6] || "", ratings[7] || "", defaults.join(", ") || "-");
}

function submitFeedback_(ss, body) {
  const id = String(body.attempt || "");
  if (!/^[a-f0-9-]{36}$/i.test(id)) return {ok:false, message:"ID post-test tidak valid."};
  const dest = feedbackSheet_(ss);
  if (testRows_(dest,1).some(r => r[0] === id)) return {ok:true};
  const row = testRows_(ss.getSheetByName(testResultSheetName()),15).find(r => r[14] === id && r[5] === "post");
  if (!row) return {ok:false, message:"Post-test belum ditemukan. Coba lagi."};
  const answers = feedbackValues_(body, row[4].endsWith("2"));
  if (!answers) return {ok:false, message:"Cek lagi pilihan jawabanmu."};
  const label = testMateriLabel(row[4]);
  const key = testKey_(row[1],row[3],label,row[6]);
  const makeup = susulanBySlot();
  const sessions = readSessionRows().rows.filter(x => x.students.concat(makeup[x.v[0]] || []).some(name =>
    testKey_(x.iso,x.v[1],x.v[5],name) === key));
  const hit = sessions.length === 1 ? sessions[0].v : [];
  const result = [id, nowWibStr(), row[1], row[3], label, row[6], row[8]].concat(answers, hit[0] || "", hit[13] || "");
  dest.appendRow(result.map(v => typeof v === "string" && /^[=+@-]/.test(v) ? "'" + v : v));
  return {ok:true};
}

function attachTestStatus_(items, rows, feedbackIds) {
  const records = new Map();
  rows.forEach(r => {
    const key = testKey_(r[1],r[3],testMateriLabel(r[4]),r[6]);
    const entry = records.get(key) || {};
    if (r[5] === "pre") entry.pre = true;
    if (r[5] === "post") {
      entry.post = true;
      entry.feedback = entry.feedback || !r[14] || feedbackIds.has(r[14]);
    }
    records.set(key,entry);
  });
  items.forEach(item => {
    const names = Array.from(new Set(item.students.concat(item.susulan)));
    item.pendingTests = [];
    names.forEach(name => {
      const entry = records.get(testKey_(item.iso,item.branch,item.materi,name)) || {};
      const missing = [];
      if (!entry.pre) missing.push("Pre-test");
      if (!entry.post) missing.push("Post-test");
      else if (!entry.feedback) missing.push("Feedback");
      if (missing.length) item.pendingTests.push({name,missing});
    });
  });
}

function recordFeedbackCoach_(ss, slotId, coach) {
  const sheet = ss.getSheetByName("Feedback Siswa");
  if (!sheet || sheet.getLastRow() < 2) return;
  const slots = sheet.getRange(2,21,sheet.getLastRow()-1,1).getDisplayValues();
  const cells = [];
  slots.forEach((r,i) => { if (r[0] === slotId) cells.push("V" + (i+2)); });
  if (cells.length) sheet.getRangeList(cells).setValue(coach);
}
