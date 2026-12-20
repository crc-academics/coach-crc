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
  // ID siswa hanya dipakai di server.
  const n = sh.getLastRow() - 1;
  const b = sh.getRange(2, 2, n, 1).getDisplayValues();
  const ids = sh.getRange(2, 8, n, 1).getDisplayValues();
  const nm = sh.getRange(2, 14, n, 1).getDisplayValues();
  const out = [];
  for (var i = 0; i < n; i++) {
    const branch = testCleanBranch(b[i][0]);
    const name = String(nm[i][0] || "").replace(/\s+/g, " ").trim();
    if (branch && name) out.push({ branch: branch, name: name, id: ids[i][0].trim() });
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
  const ext = SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID);
  const attendance = testRows_(ext.getSheetByName(ANAK_SHEET_NAME),21);
  activeStudents_(testReadStudents(ss),attendance).forEach(function (s) {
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
  ensureGridDimensions(sh, 2, 17);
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
  const extra = ["ID Post-test","ID Siswa","Slot ID"];
  const header = sh.getRange(1,15,1,3);
  const current = header.getDisplayValues()[0];
  if (current.some((h,i)=>h && h!==extra[i])) throw new Error("Periksa kolom O–Q hasil tes.");
  if (current.some(h=>!h)) header.setValues([extra]);
  const identify = studentIndex_(testReadStudents(ss));
  const id = identify(branch,nama);
  const now = new Date();
  const today = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyyy-MM-dd");
  const jam = Utilities.formatDate(now, CONFIG.TIMEZONE, "HH:mm:ss");
  if (sh.getLastRow() >= 2) {
    const prev = sh.getRange(2, 1, sh.getLastRow() - 1, 17).getDisplayValues();
    for (var i = 0; i < prev.length; i++) {
      if (prev[i][1] === today && prev[i][3] === branch && prev[i][4] === materi && prev[i][5] === tes &&
          (id && prev[i][15] ? prev[i][15] === id : prev[i][6].toLowerCase() === nama.toLowerCase())) {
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
  let slot = "";
  try {
    slot = resolveTestSlot_(readSessionRows().rows, susulanBySlot(), branch, testMateriLabel(materi), today, nama, id, identify);
  } catch (err) { console.error("Slot tes: " + err.message); }
  row.push(attempt,id,slot);
  const r = sh.getLastRow() + 1;
  sh.getRange(r, 1, 1, 3).setNumberFormat("@"); // tanggal & jam tetap teks, tidak diubah jadi serial date
  sh.getRange(r,15,1,3).setNumberFormat("@");
  sh.getRange(r, 1, 1, row.length).setValues([row.map(v=>typeof v==="string" && /^[=+@-]/.test(v) ? "'"+v : v)]);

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
  const row = testRows_(ss.getSheetByName(testResultSheetName()),17).find(r => r[14] === id && r[5] === "post");
  if (!row) return {ok:false, message:"Post-test belum ditemukan. Coba lagi."};
  const answers = feedbackValues_(body, row[4].endsWith("2"));
  if (!answers) return {ok:false, message:"Cek lagi pilihan jawabanmu."};
  const label = testMateriLabel(row[4]);
  const key = testKey_(row[1],row[3],label,row[6]);
  const makeup = susulanBySlot();
  const sessions = readSessionRows().rows.filter(x => row[16] ? x.v[0] === row[16] : x.students.concat(makeup[x.v[0]] || []).some(name =>
    testKey_(x.iso,x.v[1],x.v[5],name) === key));
  const hit = sessions.length === 1 ? sessions[0].v : [];
  const result = [id, nowWibStr(), row[1], row[3], label, row[6], row[8]].concat(answers, hit[0] || "", hit[13] || "");
  dest.appendRow(result.map(v => typeof v === "string" && /^[=+@-]/.test(v) ? "'" + v : v));
  return {ok:true};
}

function studentIndex_(students) {
  const ids = new Map();
  for (const s of students) {
    if (!s.id) continue;
    const key = testKey_("",s.branch,"",s.name);
    ids.set(key,ids.has(key) && ids.get(key)!==s.id ? "" : s.id);
  }
  return (branch,name) => ids.get(testKey_("",branch,"",name)) || "";
}

function resolveTestSlot_(sessions, makeup, branch, label, date, name, studentId, identify) {
  const matches = sessions.filter(x => x.iso===date && x.v[1]===branch && x.v[5]===label &&
    x.students.concat(makeup[x.v[0]] || []).some(n =>
      studentId ? studentId===identify(branch,n) : testKey_("",branch,"",name)===testKey_("",branch,"",n)));
  return matches.length===1 ? matches[0].v[0] : "";
}

function attachTestStatus_(items, rows, feedbackIds, identify = () => "", attendance = []) {
  const records = new Map();
  const attendanceBySlot = new Map();
  attendance.forEach(r => {
    attendanceBySlot.set(testKey_(r[1],"","",r[5]), {
      absent:r[6]==="Tidak Hadir", target:r[19]||""
    });
  });
  rows.forEach(r => {
    const key = r[15] && r[16] ? JSON.stringify([r[15],r[16]]) :
      testKey_(r[1],r[3],testMateriLabel(r[4]),r[15] || r[6]);
    const entry = records.get(key) || {};
    if (r[5] === "pre") entry.pre = true;
    if (r[5] === "post") {
      entry.post = true;
      entry.feedback = entry.feedback || !r[14] || feedbackIds.has(r[14]);
    }
    records.set(key,entry);
  });
  items.forEach(item => {
    item.pendingTests = [];
    item.attendance = [];
    item.absentTests = [];
    const names = Array.from(new Set(item.students.concat(item.susulan)));
    names.forEach(name => {
      const id = identify(item.branch,name);
      const keys = [testKey_(item.iso,item.branch,item.materi,name)];
      if (id) keys.push(testKey_(item.iso,item.branch,item.materi,id),JSON.stringify([id,item.slotId]));
      const entries = keys.map(k => records.get(k)).filter(Boolean);
      const status = attendanceBySlot.get(testKey_(item.slotId,"","",name));
      if (status && status.absent) item.attendance.push({name,target:status.target});
      const missing = [];
      if (!entries.some(e=>e.pre)) missing.push("Pre-test");
      if (!entries.some(e=>e.post)) missing.push("Post-test");
      else if (!entries.some(e=>e.feedback)) missing.push("Feedback");
      if (missing.length) (status && status.absent ? item.absentTests : item.pendingTests).push({name,missing});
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

function finishedStudents_(attendance, students) {
  const latest = new Map(), days = new Map(), done = new Set();
  const identity = (branch,name) => testKey_("",branch,"",name);
  const ids = new Map();
  for (const s of students) {
    const key = identity(s.branch,s.name);
    if (!ids.has(key)) ids.set(key,new Set());
    if (s.id) ids.get(key).add(s.id);
  }
  for (const row of attendance) {
    if (!row[1] || !row[2] || !row[5]) continue;
    latest.set(testKey_(row[1],row[2],"",row[5]),row);
  }
  for (const row of latest.values()) {
    const m = String(row[4]).trim().match(/^(builder|engineer)\s+day\s+([12])$/i);
    if (!m || String(row[6]).trim().toLowerCase() !== "hadir") continue;
    const key = identity(row[2],row[5]);
    if (ids.has(key) && ids.get(key).size > 1) continue;
    const track = key + m[1].toLowerCase();
    const mask = (days.get(track)||0) | Number(m[2]);
    days.set(track,mask);
    if (mask===3) done.add(key);
  }
  return done;
}

function activeStudents_(students, attendance) {
  const done = finishedStudents_(attendance, students);
  return students.filter(s => !done.has(testKey_("",s.branch,"",s.name)));
}

function hqMetrics_(sessions, students, attendance, tests, feedback) {
  const identify = studentIndex_(students);
  const match = new Map(), entries = [], attendanceMap = new Map();
  function addKey(key,entry) {
    match.set(key,match.has(key) ? null : entry);
  }
  for (const r of attendance) attendanceMap.set(testKey_(r[1],"","",r[5]),r);
  for (const s of sessions) {
    const names = new Set(s.students);
    for (const r of attendanceMap.values()) {
      if ((r[19]===s.slot && r[20]==="Dijadwalkan") || r[1]===s.slot) names.add(r[5]);
    }
    for (const name of names) {
      const a = attendanceMap.get(testKey_(s.slot,"","",name));
      if (a && a[6]==="Tidak Hadir") continue;
      const e = {slot:s.slot,branch:s.branch,label:s.label,date:s.iso,name,attended:!!a && a[6]==="Hadir"};
      const id = identify(s.branch,name);
      entries.push(e);
      addKey(testKey_(s.iso,s.branch,s.label,name),e);
      if (id) {
        addKey(JSON.stringify([id,s.slot]),e);
        addKey(testKey_(s.iso,s.branch,s.label,id),e);
      }
    }
  }
  const unmatched = [];
  for (const r of tests) {
    if (!r[5] && !r[6]) continue;
    const label = testMateriLabel(r[4]);
    const e = match.get(r[15] && r[16] ? JSON.stringify([r[15],r[16]]) : testKey_(r[1],r[3],label,r[15]||r[6]));
    if (!e || !["pre","post"].includes(r[5])) unmatched.push(r);
    else e[r[5]] = r;
  }
  const actual = new Set(feedback.map(r=>r[0]));
  const percent = (n,total) => total ? n/total : "—";
  const mean = values => values.length ? values.reduce((a,b)=>a+b,0)/values.length : "—";
  function progress(label, group) {
    const paired = group.filter(e=>e.pre && e.post && e.pre[11]!=="" && e.post[11]!=="" &&
      Number.isFinite(+e.pre[11]) && Number.isFinite(+e.post[11]));
    return [label,group.length,group.filter(e=>e.attended).length,
      ...["pre","post"].map(k=>percent(group.filter(e=>e[k]).length,group.length)),
      paired.length,mean(paired.map(e=>Number(e.post[11])-Number(e.pre[11])))];
  }
  function ratingGroup(label, data, columns) {
    const chosen = [];
    let auto = 0;
    for (const r of data) {
      const defaults = String(r[19]||"").split(",").map(Number);
      for (const i of columns) {
        const v = Number(r[i]);
        if (!(v>=1 && v<=5)) continue;
        if (defaults.includes(i-6)) auto++;
        else chosen.push(v);
      }
    }
    return [label,data.length,chosen.length,auto,mean(chosen),percent(chosen.filter(v=>v>=4).length,chosen.length),percent(auto,auto+chosen.length)];
  }
  const byCoach = new Map();
  for (const r of feedback) {
    const coach = r[21] || (r[6] ? r[6]+" (pilihan siswa)" : "Belum terkonfirmasi");
    if (!byCoach.has(coach)) byCoach.set(coach,[]);
    byCoach.get(coach).push(r);
  }
  return {
    progress:[progress("Semua cabang",entries),...HP_BRANCH_LIST.map(b=>progress(b,entries.filter(e=>e.branch===b)))],
    completed:finishedStudents_(attendance,students).size,
    unmatched, entries, feedback,
    missing:entries.filter(e=>!e.pre || !e.post || (e.post[14] && !actual.has(e.post[14]))).map(e=>
      [e.name,e.date,e.label,e.slot,e.pre?"✓":"Belum",e.post?"✓":"Belum",!e.post?"Menunggu":!e.post[14]?"Tes lama":actual.has(e.post[14])?"✓":"Belum"]),
    materials:TEST_MATERI.map(m=>ratingGroup(m.label,feedback.filter(r=>r[4]===m.label),[12])),
    coaches:Array.from(byCoach,([name,data])=>ratingGroup(name,data,[7,8,9,10,11])),
    interest:["Ingin ikut lagi","Ingin mengajak teman"].map((label,i)=>ratingGroup(label,feedback.filter(r=>/Day 2$/i.test(r[4])),[17+i]))
  };
}

function renderHq_(ss, data) {
  const name = "Dashboard HQ";
  const title = "Holiday Program  ·  Dashboard HQ";
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() && sh.getRange("A1").getValue() !== title) throw new Error("Dashboard HQ sudah digunakan.");
  const rows=[], bands=[], headings=[], notes=[], empty=[], formats=[];
  function line(values) {
    rows.push(values.concat(Array(7-values.length).fill("")).map(v=>typeof v==="string" && /^[=+@-]/.test(v) ? "'"+v : v));
    return rows.length;
  }
  function note(text) { notes.push(line([text])); }
  function block(label,headers,values,placeholder,pattern) {
    bands.push(line([label]));
    headings.push(line(headers));
    if (!values.length) empty.push(line([placeholder]));
    else {
      if (pattern) formats.push([rows.length+1,values.length,pattern]);
      values.forEach(line);
    }
  }
  line([title]);
  note("Desember 2026     •     Diperbarui "+nowWibStr()+" WIB     •     "+data.completed+" siswa selesai dua hari     •     "+data.feedback.length+" feedback     •     "+data.unmatched.length+" hasil tes perlu dicek");
  const num='0.0', pct='0%', txt='@', int='0';
  block("01     Progres tes per cabang",["Cabang","Siswa × sesi","Hadir","Pre-test","Post-test","Pasangan tes","Δ skor (poin)"],
    data.progress,"",[txt,int,int,pct,pct,int,num]);
  note("Dasar persentase: siswa di sesi yang sudah dimulai, kecuali yang tercatat tidak hadir. Δ skor = rata-rata post-test dikurangi pre-test pada sesi yang sama.");
  const ratingHeaders=["","Respons","Pilihan aktif","Nilai otomatis","Rata-rata / 5","Nilai 4–5","% otomatis"];
  const ratingFormats=[txt,int,int,int,num,pct,pct];
  function ratings(title,first,values) {
    block(title,[first].concat(ratingHeaders.slice(1)),values,"Belum ada feedback untuk bagian ini.",ratingFormats);
  }
  ratings("02     Pengalaman belajar bersama coach","Coach",data.coaches);
  ratings("03     Penilaian kegiatan","Materi",data.materials);
  ratings("04     Minat setelah Day 2","Pertanyaan",data.interest);
  note("Rata-rata dan persentase nilai 4–5 hanya memakai pilihan aktif. Kolom % otomatis menghitung porsi bintang bawaan yang tidak disentuh.");
  block("05     Siswa yang perlu ditindaklanjuti",["Nama siswa","Tanggal","Materi","Slot ID","Pre-test","Post-test","Feedback"],data.missing,"Tidak ada tes atau feedback tertunda untuk sesi yang sudah dimulai.");
  block("06     Hasil yang belum cocok dengan daftar sesi",["Nama siswa","Tanggal tes","Materi","Jenis tes","Skor","Cabang","Coach di tes"],
    data.unmatched.map(r=>[r[6],r[1],testMateriLabel(r[4]),r[5],r[11],r[3],r[8]]),"Semua hasil tes cocok dengan sesi.");
  note("Cek nama, cabang, dan tanggal sebelum mengaitkan hasil ke sesi. Hasil yang belum cocok tidak masuk ke persentase di atas.");
  const comments=data.feedback.filter(r=>r[15]||r[16]).map(r=>[r[21]||r[6],r[2],r[4],r[3],r[5],r[15],r[16]]);
  block("07     Pesan dan saran siswa",["Coach","Tanggal","Materi","Cabang","Nama","Pesan","Ide dan saran"],comments,"Belum ada pesan atau saran.");
  const length=rows.length;
  ensureGridDimensions(sh,length,7);
  const area=sh.getRange(1,1,Math.max(length,sh.getLastRow()),7);
  area.breakApart().clearContent().clearFormat();
  const body=sh.getRange(1,1,length,7);
  body.setValues(rows).setFontFamily("Arial").setFontSize(10).setFontColor("#193651")
    .setVerticalAlignment("middle").setWrap(true).setHorizontalAlignment("center");
  sh.getRange(1,1,length,1).setHorizontalAlignment("left");
  sh.setRowHeights(1,length,34);
  [216,111,124,142,106,165,165].forEach((width,i)=>sh.setColumnWidth(i+1,width));
  sh.setFrozenRows(2);
  sh.setHiddenGridlines(true);
  sh.setTabColor("#0A796C");
  const ranges = indices => sh.getRangeList(indices.map(i=>"A"+i+":G"+i));
  for(const i of [1,...bands,...notes,...empty]) sh.getRange(i,1,1,7).merge().setHorizontalAlignment("left");
  ranges(bands).setBackground("#143F6C").setFontColor("#FFFFFF").setFontWeight("bold").setFontSize(11);
  ranges(headings).setBackground("#DAEFEA").setFontColor("#134E46").setFontWeight("bold");
  ranges(notes).setBackground("#EFF5FC").setFontColor("#2C5076");
  if(empty.length) ranges(empty).setFontColor("#536B82").setFontStyle("italic");
  sh.getRange("A1:G1").setBackground("#092C51").setFontSize(16).setFontWeight("bold").setFontColor("#FFFFFF");
  sh.setRowHeight(1,48);
  sh.getRange(5,1,1,7).setFontWeight("bold").setBackground("#FFF1C6");
  for (const [start,size,pattern] of formats)
    sh.getRange(start,1,size,7).setNumberFormats(Array(size).fill(pattern));
  if(comments.length) sh.autoResizeRows(length-comments.length+1,comments.length);
  return {rows:length,unmatched:data.unmatched.length,completed:data.completed,gid:sh.getSheetId()};
}

function updateHq_(ss) {
  const ext = SpreadsheetApp.openById(CONFIG.SCHEDULE_SPREADSHEET_ID);
  const attendance = testRows_(ext.getSheetByName(ANAK_SHEET_NAME),21);
  const sessions = readSessionRows().rows.filter(x=>isSessionStarted(x.v[3],x.v[4])).map(x=>({
    iso:x.iso,slot:x.v[0],branch:x.v[1],label:x.v[5],students:x.students
  }));
  const data=hqMetrics_(sessions,testReadStudents(ss),attendance,
    testRows_(ss.getSheetByName(testResultSheetName()),17),testRows_(feedbackSheet_(ss),22).filter(r=>r[0]));
  return renderHq_(ss,data);
}

function ensureHqChangeTrigger_(ss) {
  const exists = ScriptApp.getProjectTriggers().some(t =>
    t.getHandlerFunction() === "onHqDataChange" && t.getTriggerSourceId() === ss.getId());
  if (!exists) ScriptApp.newTrigger("onHqDataChange").forSpreadsheet(ss).onChange().create();
  return true;
}

function refreshHqLocked_(ss) {
  const lock = LockService.getUserLock();
  lock.waitLock(30000);
  try {
    const result = updateHq_(ss);
    SpreadsheetApp.flush();
    return result;
  } finally {
    lock.releaseLock();
  }
}

function onHqDataChange(event) {
  if (!event || !event.source || event.source.getId() !== CONFIG.SPREADSHEET_ID) return;
  if (!["EDIT","REMOVE_ROW","INSERT_ROW"].includes(event.changeType)) return;
  if (event.changeType === "EDIT") {
    const tab = event.source.getActiveSheet().getName();
    if (![testResultSheetName(), testStudentSheetName(), "Feedback Siswa"].includes(tab)) return;
  }
  refreshHqLocked_(event.source);
}

// Gabungkan kiriman satu kelas agar pembaruan dashboard tidak menahan antrean tes.
function queueHqRefresh_() {
  try {
    SpreadsheetApp.flush();
    if (ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==="refreshHqAfterSubmit")) return;
    ScriptApp.newTrigger("refreshHqAfterSubmit").timeBased().after(10000).create();
  } catch (err) {
    console.error("Dashboard HQ menunggu sinkronisasi berkala: " + err.message);
  }
}

function refreshHqAfterSubmit(event) {
  ScriptApp.getProjectTriggers().forEach(t=>{
    if (t.getHandlerFunction()==="refreshHqAfterSubmit" && event && t.getUniqueId()===event.triggerUid)
      ScriptApp.deleteTrigger(t);
  });
  return refreshHqLocked_(SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID));
}
