/* Sambungkan dashboard ke SSOT 2 (coach) dan SSOT 4 (kelas) secara langsung.
   Saat login, dashboard memanggil Apps Script (coach-crc, action=dashboardData) yang membaca sheet
   saat itu juga dan hanya mengirim data coach yang login. Tidak ada salinan data di kode:
   ruangan, SA, alamat, jadwal, murid, availability, dan ID slide SOP semuanya dari sheet.
   ?data=demo memakai akun contoh bawaan. ?gas=<url web app> mengganti alamat backend. */

const LIVE_API_DEFAULT = "https://script.google.com/macros/s/AKfycbwd0ttwGzvtvzX42ZHaCsIpN8QUVP9_h3AI6P5RqvW_XQ6xMBTZejVdb5GojewkyE-j/exec";

/* Katalog kurikulum dari SSOT 1 (Apps Script action=dashboardMateri), diisi saat login. */
const MATERI = {};

function applyLive(L) {

  const DAY_KEY = { Senin: "Sen", Selasa: "Sel", Rabu: "Rab", Kamis: "Kam", Jumat: "Jum", Sabtu: "Sab", Minggu: "Min" };
  const DAY_IDX = { Minggu: 0, Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6 };
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const num = v => (v === "" || v == null || isNaN(Number(v)) ? "" : Number(v));
  const hhmm = v => {
    const m = String(v || "").match(/(\d{1,2})[:.](\d{2})/);
    return m ? `${m[1].padStart(2, "0")}:${m[2]}` : "";
  };
  const keyOf = email => String(email || "").split("@")[0].toLowerCase().replace(/[^a-z0-9]+/g, "");
  const initials = name => String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("") || "?";

  /* Cabang (SSOT 4 > CRC_Branches) */
  const shortOf = {};
  BRANCHES.forEach(b => { shortOf[b.name] = b.short; });
  const saKeyOf = {};
  Object.entries(BRANCH_SA).forEach(([k, v]) => { saKeyOf[v.full] = k; });
  const liveBranches = L.branches.filter(b => b["Branch Name"]).map(b => ({
    name: b["Branch Name"],
    short: shortOf[b["Branch Name"]] || b["Branch Name"],
    status: b.Status || "Active",
    regular: String(b["Hari Kelas Reguler"] || "").split(/,\s*/).filter(d => DAY_IDX[d] != null),
    extra: String(b["Hari Tambahan (Activation / Kelas Khusus)"] || "").split(/,\s*/).filter(d => DAY_IDX[d] != null),
    room: b.Ruangan || ""
  }));
  BRANCHES.splice(0, BRANCHES.length, ...liveBranches);
  L.branches.forEach(b => {
    const name = b["Branch Name"];
    if (!name || !b["Nama SA"]) return;
    const key = saKeyOf[name] || name;
    BRANCH_SA[key] = { sa: b["Nama SA"], phone: String(b["No. SA"] || BRANCH_SA[key]?.phone || ""), full: name };
    saKeyOf[name] = key;
  });
  const roomOf = name => (liveBranches.find(b => b.name === name) || {}).room;

  /* Murid & absensi SCMS (SSOT 4 > Student_Active, SCMS_Attendance) */
  function scmsOf(classCode, fullName, session) {
    const rows = L.attendance.filter(a => a["Class Code"] === classCode && a["Student Full Name"] === fullName);
    const hit = rows.find(a => a.Session === session) || null;
    if (!hit) return { scms: "Belum Absen", scmsTime: "Belum tercatat di SCMS" };
    const st = hit["Attendance Status (SCMS)"] || "Belum Absen";
    const t = hhmm(hit["SCMS Sync Timestamp"]);
    return { scms: st, scmsTime: st === "Hadir" && t ? `${t} WIB` : `${st} tercatat di SCMS` };
  }
  function nextDate(dayName) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = DAY_IDX[dayName];
    if (target == null) return { text: "-", days: 7 };
    const diff = (target - today.getDay() + 7) % 7;
    const d = new Date(today.getTime() + diff * 864e5);
    return { text: `${dayName}, ${d.getDate()} ${MONTHS[d.getMonth()]}`, days: diff };
  }

  /* Kelas (SSOT 4 > Class_Database) */
  const liveClasses = {};
  L.classes.filter(c => c["Class Code"] && c.Status === "Active").forEach(c => {
    const code = c["Class Code"];
    const track = c.Track === "Engineer" ? "Engineer" : "Builder";
    const m = String(c["Current Session (Auto)"] || "").match(/S\d\d/);
    const session = m ? m[0] : "S01";
    const kids = L.students.filter(s => s["Class Code"] === code && s.Status === "Active");
    const students = kids.map((s, i) => ({
      id: `${code}-${i + 1}`,
      name: s["Student Full Name"], nick: s.Nickname || s["Student Full Name"].split(" ")[0],
      group: s.Group || "",
      ...scmsOf(code, s["Student Full Name"], session),
      role: "", ind: "", col: "", str: "", note: "", und: "", share: "",
      ready: "", readyRec: "", readyWhy: "", pitstopApproved: false,
      s12Draft: "", s12Approved: false, handoverGeneral: "", handoverWatch: "", handoverParent: ""
    }));
    const slots = g => {
      const ids = students.filter(s => s.group === g).map(s => s.id).slice(0, 3);
      while (ids.length < 3) ids.push("");
      return ids;
    };
    const start = hhmm(c["Start Time (WIB)"]), end = hhmm(c["End Time (WIB)"]);
    const nd = nextDate(c.Day);
    liveClasses[code] = {
      code, track,
      age: track === "Engineer" ? "11-14 Tahun" : "7-10 Tahun",
      term: c.Term || "Term 1",
      branch: saKeyOf[c.Branch] || shortOf[c.Branch] || c.Branch,
      room: roomOf(c.Branch) ? `Ruang ${roomOf(c.Branch)}` : "Ruang kelas cabang",
      dayKey: DAY_KEY[c.Day] || "",
      scheduleText: `${c.Day}, ${start} - ${end} WIB`,
      nextDateText: nd.text,
      attendanceUpdated: L.syncedAt,
      currentWeekSession: session,
      nextSessionDaysLeft: nd.days,
      robotImg: track === "Engineer" ? ASSETS.robotNezhaRover : ASSETS.robotCutebot,
      alphaSlots: slots("Group 1"),
      betaSlots: slots("Group 2"),
      waSentBySession: {},
      students,
      groups: { Alpha: { grades: ["", "", "", ""], note: "" }, Beta: { grades: ["", "", "", ""], note: "" } },
      feedbacks: [],
      coachEmail: (c["Coach Email (Auto)"] || "").toLowerCase(),
      coachName: c["Coach Name"]
    };
  });
  Object.keys(CLASSES).forEach(k => delete CLASSES[k]);
  Object.assign(CLASSES, liveClasses);

  /* Coach (SSOT 2 > Data_Coach, Coach_Availability, Coach_Badge_Log) */
  const liveCoaches = {};
  L.coaches.filter(c => c["Coach Name"] && c.Status !== "Inactive").forEach(c => {
    const email = (c["Email (Google Account)"] || "").toLowerCase();
    const key = keyOf(email) || keyOf(c["Coach Name"]);
    const avail = L.availability
      .filter(a => (a["Coach Email"] || "").toLowerCase() === email && a.Hari)
      .map(a => ({ day: a.Hari, start: hhmm(a["Jam Mulai (WIB)"]), end: hhmm(a["Jam Selesai (WIB)"]), branch: a.Cabang }));
    const micro = num(c["Microteaching Terakhir (Auto)"]), live = num(c["Nilai Tes Terakhir (Auto)"]);
    const classes = Object.values(liveClasses)
      .filter(k => (k.coachEmail && k.coachEmail === email) || k.coachName === c["Coach Name"])
      .map(k => k.code);
    liveCoaches[key] = {
      name: `Coach ${c["Coach Name"]}`,
      initials: initials(c["Coach Name"]),
      email,
      branch: saKeyOf[c["Primary Branch"]] || shortOf[c["Primary Branch"]] || c["Primary Branch"],
      branchFull: c["Primary Branch"],
      classes,
      availUpdated: String(c["Availability Terakhir Diupdate (Auto)"] || "").slice(0, 10),
      avail,
      badge: micro === "" || live === "" ? null : {
        micro, live,
        source: c["Sumber Nilai Terakhir (Auto)"] || "",
        date: c["Tanggal Asesmen Terakhir (Auto)"] || ""
      },
      prioHistory: c["Riwayat PRIO (Auto)"] || ""
    };
  });
  Object.keys(COACHES).forEach(k => delete COACHES[k]);
  Object.assign(COACHES, liveCoaches);
  const keys = Object.keys(COACHES);
  state.coachKey = keys.find(k => COACHES[k].classes.length) || keys[0];

  /* Alamat cabang dan slide SOP (SSOT 4 > CRC_Branches kolom Alamat, Dashboard_Config) */
  Object.keys(BRANCH_ADDRESS).forEach(k => delete BRANCH_ADDRESS[k]);
  L.branches.forEach(b => {
    if (b["Branch Name"] && b.Alamat) BRANCH_ADDRESS[saKeyOf[b["Branch Name"]] || b["Branch Name"]] = b.Alamat;
  });
  (L.config || []).forEach(r => {
    const key = String(r.Key || "").replace(/^sop_/, "");
    if (SOP_DECKS[key]) {
      SOP_DECKS[key].pub = r["ID Publish to web"] || "";
      if (r.Judul) SOP_DECKS[key].title = r.Judul;
    }
  });

  return state.coachKey;
}

/* Login dengan email coach */
const liveState = { busy: false };

async function fetchLive(email, action) {
  const base = new URLSearchParams(location.search).get("gas") || LIVE_API_DEFAULT;
  const res = await fetch(`${base}?action=${action}&email=${encodeURIComponent(email)}`);
  if (!res.ok) throw new Error(`Server membalas ${res.status}`);
  return res.json();
}

async function liveLogin(ev) {
  ev.preventDefault();
  if (liveState.busy) return;
  const input = document.getElementById("liveEmail");
  const err = document.getElementById("liveError");
  const btn = document.getElementById("liveBtn");
  const email = input.value.trim();
  err.textContent = "";
  if (!email) { err.textContent = "Isi email Akademia kamu."; input.focus(); return; }
  liveState.busy = true;
  btn.disabled = true;
  btn.textContent = "Memuat data...";
  try {
    const [data, kur] = await Promise.all([
      fetchLive(email, "dashboardData"),
      fetchLive(email, "dashboardMateri").catch(() => null)
    ]);
    if (!data.ok) throw new Error(data.message || "Email belum terdaftar.");
    const key = applyLive(data);
    Object.keys(MATERI).forEach(k => delete MATERI[k]);
    if (kur && kur.ok) Object.assign(MATERI, kur.materi);
    try { localStorage.setItem("crcCoachEmail", email); } catch (e) { /* mode privat */ }
    loginAs(key);
    if (!(kur && kur.ok)) toast("Katalog kurikulum belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.");
  } catch (e) {
    err.textContent = e.message === "Failed to fetch" ? "Tidak bisa terhubung ke server. Cek internet lalu coba lagi." : e.message;
  } finally {
    liveState.busy = false;
    btn.disabled = false;
    btn.textContent = "Masuk";
  }
}

window.addEventListener("DOMContentLoaded", () => {
  if (new URLSearchParams(location.search).get("data") === "demo") return;
  const box = document.querySelector("#view-login .accounts");
  if (!box) return;
  let saved = "";
  try { saved = localStorage.getItem("crcCoachEmail") || ""; } catch (e) { /* mode privat */ }
  box.innerHTML = `
    <h2>Masuk sebagai coach</h2>
    <p class="box-sub">Pakai email Akademia yang terdaftar. Data kelasmu dibaca langsung dari sheet.</p>
    <form id="liveForm" novalidate>
      <div class="field">
        <label for="liveEmail">Email Akademia</label>
        <input id="liveEmail" class="control" type="email" autocomplete="email" inputmode="email" placeholder="nama@gmail.com" value="${esc(saved)}">
      </div>
      <p id="liveError" class="hint" role="alert" style="color:#B42318;min-height:1.3em;margin:-6px 0 10px;"></p>
      <button id="liveBtn" type="submit" class="btn btn-orange">Masuk</button>
    </form>`;
  document.getElementById("liveForm").addEventListener("submit", liveLogin);
}, { once: true });
