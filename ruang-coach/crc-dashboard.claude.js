/* Ruang Coach: varian Claude (Layout Referensi Card + Katalog RGC + Gaya Brosur CRC). */
const ASSETS = {
  logoRuangguru: "assets/kv/ruangguru-logo-color.png",
  logoCRC: "assets/kv/Code_and_Robo_Champs_-_Logo_HD.png",
  hudRing: "assets/kv/KV_Robo_Champs-05.png",
  hologramCode: "assets/kv/Elemen.png",
  sparkleAmber: "assets/kv/KV_Robo_Champs-09.png",
  robotCutebot: "assets/kv/KV_Robo_Champs-08.png",
  robotNezhaRover: "assets/kv/KV_Robo_Champs-06.png",
  robotHumanoid: "assets/kv/KV_Robo_Champs-07.png"
};

const RUBRIC_5 = {
  "1": { label: "1 - Perlu Bimbingan", wa: "masih memerlukan pendampingan bertahap dari Coach hari ini; akan kita perkuat kembali di sesi berikutnya." },
  "2": { label: "2 - Mulai Berkembang", wa: "mulai memahami konsep dasar dan menyelesaikan sebagian misi dengan petunjuk bertahap." },
  "3": { label: "3 - Sesuai Target", wa: "berhasil menyelesaikan target misi hari ini dengan baik dan kerja sama tim yang kompak." },
  "4": { label: "4 - Mandiri & Teliti", wa: "menyelesaikan misi secara mandiri, teliti saat debugging, dan mampu menjelaskan cara kerja robotnya." },
  "5": { label: "5 - Melampaui Target", wa: "menuntaskan misi utama lebih cepat dengan akurasi tinggi dan berhasil menyelesaikan tantangan tambahan." }
};

/* Topik & checkpoint disalin dari SSOT 2 tab Template_Kurikulum (Term 1). */
const CURRICULUM = {
  Builder: {
    S01: { title: "Kenalan Robot & Program Pertama (Cutebot Pro)", los: ["Mengenal micro:bit & bagian Cutebot Pro", "Membuat & membaca kode maju-berhenti di MakeCode", "Menjalankan tes aman di meja & lintasan", "Membandingkan prediksi & hasil gerak robot"] },
    S02: { title: "Kecepatan & Belok Presisi (Parkir Garasi 90°)", los: ["Memahami cara kerja belok roda kiri-kanan", "Coding belok Curve, Pivot, Spin & lampu sein", "Mengatur durasi belok agar pas 90°", "Misi parkir otomatis ke garasi 30×30 cm"] },
    S03: { title: "Patroli Sirkuit & Perulangan (Loop)", los: ["Menggunakan blok repeat untuk gerakan berulang", "Coding lintasan slalom berliku tanpa menabrak", "Menggabungkan sprint, putar balik 180°, & parkir", "Mengatur koreksi arah agar robot tiba presisi"] },
    S04: { title: "Memasang Mata Robot (Sensor Ultrasonic)", los: ["Memahami cara kerja sensor jarak ultrasonic", "Memasang sensor aman & pakai variabel jarak", "Kalibrasi tampilan jarak di LED & lampu RGB", "Menguji pantulan sensor pada berbagai permukaan"] },
    S05: { title: "Rem Darurat Otomatis (Automatic Braking)", los: ["Memahami logika kondisi batas jarak aman", "Coding rem otomatis & lampu peringatan merah", "Kalibrasi jarak berhenti aman 2–5 cm di lintasan"] },
    S06: { title: "Menghindari Rintangan Otomatis", los: ["Memahami alur deteksi → berhenti → mundur → belok", "Coding manuver menghindar di MakeCode", "Menavigasi lintasan banyak rintangan tanpa menabrak"] },
    S07: { title: "Kalibrasi Sensor Garis 4-Channel", los: ["Mengenal 4 titik sensor garis di bawah robot", "Membaca perbedaan nilai permukaan putih vs garis hitam", "Menjalankan kalibrasi otomatis di matras lintasan"] },
    S08: { title: "Mengikuti Garis Otomatis (Line Following)", los: ["Memahami perbedaan belok patah vs halus 4 sensor", "Coding logika setir otomatis mengikuti garis", "Menyelesaikan 1 putaran penuh sirkuit & berhenti di garis finis"] },
    S09: { title: "Tikungan Tajam, Persimpangan & Atur Kecepatan", los: ["Membaca pola sensor saat bertemu persimpangan", "Coding ngebut di jalur lurus & pelan di tikungan", "Menavigasi jalur bercabang dengan waktu tercepat"] },
    S10: { title: "Inspeksi Robot & Tes Mandiri (Scrutineering)", los: ["Pemeriksaan fisik & mekanik robot secara teliti", "Coding program diagnostik otomatis untuk motor", "Coding program diagnostik otomatis untuk sensor", "Mencatat hasil inspeksi & perbaikan kerusakan"] },
    S11: { title: "Integrasi Multi-Sensor & Gladi Resik Lomba", los: ["Memahami prioritas keamanan (rem dulu sebelum jalan)", "Menggabungkan sensor garis & ultrasonic dalam satu kode", "Coding manuver menyalip rintangan lalu kembali ke garis"] },
    S12: { title: "Autonomous Sprint Championship (Sesi Final)", isS12: true, los: [] }
  },
  Engineer: {
    S01: { title: "Rangka 2WD Kokoh & Gerak Otonom Pertama (NeZha Pro)", los: ["Merakit rangka 2WD kokoh & lulus uji tekan (Palm Press)", "Menghubungkan micro:bit, NeZha Hub & motor via WebUSB", "Coding gerak maju-mundur dengan ekstensi nezhaV2", "Mengukur kestabilan gerak lurus di lintasan 3 meter"] },
    S02: { title: "Kalibrasi Motor & Belok Presisi (Rute U-Turn)", los: ["Merakit rangka balap ringkas dengan roda penyeimbang", "Memahami perbedaan Spin Turn & Curve Turn", "Kalibrasi durasi motor untuk tikungan siku 90°", "Menyelesaikan tantangan Inverted U-Turn secara otonom"] },
    S03: { title: "Sirkuit Grand Prix & Rem Aktif Presisi", los: ["Memahami inersia & alasan robot meluncur saat motor mati", "Coding rem aktif (counter-torque) di nezhaV2", "Kalibrasi durasi rem agar berhenti tepat di garis target", "Menerapkan teknik pengereman sebelum tikungan di sirkuit"] },
    S04: { title: "Sensor Ultrasonic & Geometri Pantulan", los: ["Memahami prinsip Time-of-Flight sensor ultrasonic", "Merakit dudukan sensor depan yang kokoh & minim getaran", "Mencatat data jarak secara real-time di MakeCode", "Membandingkan pantulan benda keras, lunak & sudut miring"] },
    S05: { title: "Pengereman Halus Otomatis (P-Controller)", los: ["Membedakan rem mendadak vs perlambatan bertahap", "Coding rumus perlambatan proporsional di MakeCode", "Mengatur batas daya minimum agar motor tidak macet", "Tuning parameter agar berhenti mulus tepat di 8 cm"] },
    S06: { title: "Refleks Menghindar Cepat (Non-Blocking)", los: ["Memahami dampak delay panjang terhadap respons sensor", "Coding algoritma menghindar cepat tanpa jeda panjang", "Kalibrasi waktu putar & manuver melewati halangan", "Menyelesaikan 3-Obstacle Corridor Challenge tanpa tabrakan"] },
    S07: { title: "Sensor Optik Garis & Kalibrasi Ketinggian", los: ["Memasang sensor garis di ketinggian presisi 8–10 mm", "Menghitung titik tengah batas bacaan putih vs hitam", "Coding deteksi 4 status sensor garis di layar micro:bit"] },
    S08: { title: "Line Tracking Halus (P-Controller Steering)", los: ["Memahami keunggulan setir proporsional vs zig-zag", "Coding rumus setir diferensial dengan batas kecepatan", "Tuning nilai Kp agar robot melaju halus tanpa bergoyang"] },
    S09: { title: "Atur Kecepatan Tikungan & Pemulihan Belok 90°", los: ["Memahami alasan robot perlu melambat di tikungan tajam", "Coding profil kecepatan adaptif (cepat di lurus, pelan di belok)", "Membangun logika pencarian garis kembali setelah belok 90°"] },
    S10: { title: "Penguatan Rangka Segitiga & Inspeksi Lomba", los: ["Memahami kekuatan struktur segitiga anti-lentur", "Menjalankan 10 poin audit scrutineering robot", "Coding program diagnostik otomatis saat robot menyala", "Uji sprint lurus 5 meter dengan deviasi di bawah 5 cm"] },
    S11: { title: "Integrasi State Machine Multi-Sensor & Code Freeze", los: ["Memahami cara state machine mengatur prioritas sensor", "Coding interupsi prioritas agar robot berhenti sebelum menabrak", "Tuning manuver menyalip halangan lalu kembali ke garis", "Menerapkan disiplin Code Freeze jelang hari lomba"] },
    S12: { title: "Grand Championship Finals & Graduation (Sesi Final)", isS12: true, los: [] }
  }
};

const COACHES = {
  andi: {
    name: "Coach Andi Pratama",
    initials: "AP",
    email: "andi.pratama@ruangguru.com",
    branch: "Mall Taman Anggrek",
    classes: ["CRC-MTA-BLD-01", "CRC-MTA-ENG-01"],
    // Mirror SSOT 2 > Coach_Availability (satu baris = satu slot) dan Data_Coach kolom O–S.
    availUpdated: "2026-08-20",
    avail: [
      { day: "Sabtu", start: "09:00", end: "15:00", branch: "Jakarta Utara - Kelapa Gading Plus" },
      { day: "Minggu", start: "09:00", end: "12:00", branch: "Tangerang Selatan - Bintaro Plus" },
      { day: "Rabu", start: "16:00", end: "18:00", branch: "Jakarta Utara - Kelapa Gading Plus" }
    ],
    badge: { micro: 4, live: 72, source: "Hiring (Tes Awal + Microteaching)", date: "2026-08-12" }
  },
  siti: {
    name: "Coach Siti Rahma",
    initials: "SR",
    email: "siti.rahma@ruangguru.com",
    branch: "Kelapa Gading",
    classes: ["CRC-KGD-BLD-02"],
    availUpdated: "2026-11-28",
    avail: [
      { day: "Sabtu", start: "13:00", end: "17:00", branch: "Jakarta Utara - Kelapa Gading Plus" },
      { day: "Minggu", start: "08:00", end: "12:00", branch: "Bekasi - Summarecon Plus" }
    ],
    badge: { micro: 2.5, live: 60, source: "Hiring (Tes Awal + Microteaching)", date: "2026-10-03" }
  },
  dimas: {
    name: "Coach Dimas",
    initials: "DM",
    email: "dimas.baru@ruangguru.com",
    branch: "Bintaro",
    classes: [],
    availUpdated: "",
    avail: [],
    badge: null
  }
};

// Mirror SSOT 2 > CRC_Branches (kolom Status, Hari Kelas Reguler, Hari Tambahan).
// Hanya cabang Active yang bisa dipilih coach.
const BRANCHES = [
  { name: "Bekasi - Summarecon Plus", short: "Summarecon Bekasi", status: "Active", regular: ["Sabtu", "Minggu"], extra: [] },
  { name: "Tangerang Selatan - Bintaro Plus", short: "Bintaro", status: "Active", regular: ["Sabtu", "Minggu"], extra: [] },
  { name: "Jakarta Utara - Kelapa Gading Plus", short: "Kelapa Gading", status: "Active", regular: ["Sabtu", "Minggu"], extra: [] },
  { name: "Jakarta Barat - Taman Anggrek Mall", short: "Taman Anggrek", status: "Inactive", regular: ["Sabtu", "Minggu"], extra: [] },
  { name: "Karawang - Resinda Park Mall", short: "Resinda Karawang", status: "Active", regular: ["Sabtu", "Minggu"], extra: [] },
  { name: "Bogor - Air Mancur Plus", short: "Air Mancur Bogor", status: "Active", regular: ["Sabtu", "Minggu"], extra: [] }
];
const DAYS_FULL = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const TIME_OPTS = Array.from({ length: 29 }, (_, i) => `${String(7 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
const AVAIL_STALE_DAYS = 90;
// Aturan PRIO sama dengan dashboard Master Teacher: microteaching menentukan kelompok 1–4 atau 5–8, live test menentukan urutan.
const PRIO_ROWS = [
  { range: "70–100", min: 70, hi: 1, lo: 5 },
  { range: "50–69", min: 50, hi: 2, lo: 6 },
  { range: "1–49", min: 1, hi: 3, lo: 7 },
  { range: "0", min: 0, hi: 4, lo: 8 }
];

const CLASSES = {
  "CRC-MTA-BLD-01": {
    code: "CRC-MTA-BLD-01",
    track: "Builder",
    age: "7-10 Tahun",
    term: "Term 1",
    branch: "Mall Taman Anggrek",
    room: "Lab Robotika 2, Lt. 3",
    dayKey: "Sab",
    scheduleText: "Sabtu, 10:00 - 11:30 WIB",
    nextDateText: "Sabtu, 29 Nov",
    attendanceUpdated: "27 Nov, 15:45 WIB",
    currentWeekSession: "S06",
    nextSessionDaysLeft: 1,
    robotImg: ASSETS.robotCutebot,
    alphaSlots: ["S1", "S2", "S3"],
    betaSlots: ["S4", "S5", "S6"],
    waSentBySession: { S01: true, S02: true, S03: true, S04: true, S05: true, S06: false },
    students: [
      { id: "S1", name: "Raka Putra Wijaya", nick: "Raka", scms: "Hadir", scmsTime: "09:56 WIB", role: "Coder", ind: "3 - Mandiri & Tuntas", col: "3 - Komunikatif & Taat SOP", str: "Logika & Coding", note: "Cepat memahami batas jarak < 15 cm pada sensor ultrasonik dan bantu Bima cek port kabel.", und: "3 - Paham dan bisa menjalankan sendiri", share: "3 - Bergiliran dengan baik", ready: "Siap lomba internal / pemula", readyRec: "Lomba line follower internal CRC", readyWhy: "Stabil di semua challenge, masih perlu latihan mengatur kecepatan di tikungan.", pitstopApproved: false, s12Draft: "Selama Term 1 Robotics Builder, Raka menunjukkan kemajuan pesat dalam menyusun logika blok MakeCode dan menguji sensor jarak Cutebot Pro. Saat Showcase, Raka mampu menyesuaikan kecepatan pengereman dan menguji ulang 3 kali sampai berhenti tepat di garis finis.", s12Approved: false, handoverGeneral: "Raka cepat menangkap logika coding dan suka bereksperimen dengan angka sensor.", handoverWatch: "Sesekali terlalu cepat mengubah 2 parameter sekaligus saat debugging; ingatkan uji satu per satu.", handoverParent: "Orang tua senang Raka makin percaya diri menjelaskan cara kerja robotnya di rumah." },
      { id: "S2", name: "Bima Arya Santoso", nick: "Bima", scms: "Hadir", scmsTime: "09:58 WIB", role: "Robot Handler", ind: "3 - Mandiri & Tuntas", col: "4 - Inisiatif Memimpin", str: "Perakitan & Mekanik", note: "Sigap menjaga posisi awal robot di garis start dan tertib mengecek kondisi baterai.", und: "3 - Paham dan bisa menjalankan sendiri", share: "4 - Membantu mengatur giliran tim", ready: "", readyRec: "", readyWhy: "", pitstopApproved: false, s12Draft: "Bima menjadi penggerak utama kerapian uji lintasan di timnya. Pada Showcase, Bima menjelaskan fungsi roda dan sensor depan Cutebot Pro dengan jelas serta memimpin pembagian giliran uji.", s12Approved: false, handoverGeneral: "Sangat cekatan di bagian perangkat keras dan disiplin mengikuti SOP kelas.", handoverWatch: "Berikan giliran lebih sering memegang peran Coder di Term 2 agar seimbang.", handoverParent: "Orang tua berharap Bima lebih berani mencoba bagian coding secara mandiri." },
      { id: "S3", name: "Chloe Nathania", nick: "Chloe", scms: "Hadir", scmsTime: "10:02 WIB", role: "Evidence Checker", ind: "2 - Aktif dengan Arahan", col: "3 - Komunikatif & Taat SOP", str: "Debugging & Ketelitian", note: "Teliti mencatat jarak berhenti 3 percobaan, masih perlu diingatkan cara ubah operator kurang dari.", und: "2 - Paham dengan bantuan coach", share: "3 - Bergiliran dengan baik", ready: "", readyRec: "", readyWhy: "", pitstopApproved: false, s12Draft: "Chloe teliti mencatat data percobaan kelompok selama Term 1. Pada S12, Chloe membaca selisih jarak berhenti 4 cm lalu mengusulkan pengurangan daya motor ke timnya.", s12Approved: false, handoverGeneral: "Sangat teliti mencatat hasil uji dan rapi saat bekerja dalam kelompok.", handoverWatch: "Masih butuh contoh awal saat menyusun blok percabangan if-else.", handoverParent: "Orang tua berpesan agar Chloe didorong lebih berani berbicara saat sesi presentasi." },
      { id: "S4", name: "Dara Kirana", nick: "Dara", scms: "Hadir", scmsTime: "09:54 WIB", role: "Coder", ind: "4 - Eksploratif / Bantu Teman", col: "3 - Komunikatif & Taat SOP", str: "Logika & Coding", note: "Berhasil menambahkan lampu RGB merah saat mengerem dan hijau saat jalan.", und: "4 - Bisa menjelaskan ke teman", share: "3 - Bergiliran dengan baik", ready: "Siap lomba antarsekolah / regional", readyRec: "Kompetisi robot pelajar tingkat kota", readyWhy: "Selalu tuntas lebih cepat dan bisa menjelaskan alasan perubahan kodenya.", pitstopApproved: true, s12Draft: "Dara sangat eksploratif sepanjang Term 1 dan konsisten menyelesaikan misi utama lebih cepat. Di Showcase, Dara membandingkan 3 variasi kecepatan untuk menemukan titik pengereman paling stabil.", s12Approved: true, handoverGeneral: "Cepat menguasai blok MakeCode dan sering membantu teman satu grup.", handoverWatch: "Siapkan tantangan bonus (eksplorasi variabel/lampu) agar tidak cepat bosan.", handoverParent: "Orang tua tertarik mengikutsertakan Dara ke simulasi lomba internal." },
      { id: "S5", name: "Evan Pratama", nick: "Evan", scms: "Hadir", scmsTime: "10:05 WIB", role: "Robot Handler", ind: "3 - Mandiri & Tuntas", col: "3 - Komunikatif & Taat SOP", str: "Pantang Menyerah", note: "", und: "", share: "2 - Kadang perlu diingatkan", ready: "", readyRec: "", readyWhy: "", pitstopApproved: false, s12Draft: "Evan gigih saat menguji lintasan meski roda sempat selip di sambungan matras. Di akhir Term 1, Evan konsisten menjalankan prosedur uji dan pengembalian kit dengan tertib.", s12Approved: false, handoverGeneral: "Pantang menyerah saat hasil uji pertama belum berhasil.", handoverWatch: "Pastikan Evan mendapat waktu yang cukup untuk mencoba menulis kode sendiri.", handoverParent: "Orang tua menyampaikan Evan paling antusias di hari praktik lintasan." },
      { id: "S6", name: "Fajar Nugroho", nick: "Fajar", scms: "Belum Absen", scmsTime: "Belum tercatat di SCMS", role: "Evidence Checker", ind: "2 - Aktif dengan Arahan", col: "2 - Kooperatif", str: "Komunikasi & Presentasi", note: "", und: "", share: "", ready: "", readyRec: "", readyWhy: "", pitstopApproved: false, s12Draft: "Fajar aktif membantu membacakan hasil pengukuran jarak kelompok saat sesi review kelas dan mulai terbiasa memeriksa kelurusan posisi roda dengan arahan Coach.", s12Approved: false, handoverGeneral: "Komunikatif saat membacakan hasil tim di depan kelas.", handoverWatch: "Perlu pendampingan lebih dekat saat merangkai blok kondisi di MakeCode.", handoverParent: "Orang tua meminta update singkat jika Fajar tertinggal di materi coding." }
    ],
    groups: {
      Alpha: { grades: ["4", "3", "4", "3"], note: "Kerja sama Kelompok Alpha sangat kompak saat uji jarak pengereman Cutebot Pro." },
      Beta: { grades: ["4", "4", "3", "4"], note: "Kelompok Beta berhasil menambahkan lampu tanda pengereman otomatis di lintasan." }
    },
    feedbacks: [
      { id: "FB1", dateIso: "2026-11-27", dateLabel: "27 Nov 2026", type: "NPS Orang Tua", score: 10, maxScore: 10, tag: "Skor 10/10", session: "Pertemuan 3", author: "Orang Tua Raka", text: "Laporan WA grup tiap minggu jelas banget, dan di laporan Pit-Stop #1 kelihatan jelas peran Raka di kelas." },
      { id: "FB2", dateIso: "2026-11-27", dateLabel: "27 Nov 2026", type: "Feedback Kelas", score: 5, maxScore: 5, tag: "Rating 5/5", session: "Pertemuan 5", author: "Raka (Murid)", text: "Seru banget pas robot Cutebot Pro bisa berhenti sendiri tepat di depan rintangan tanpa nabrak." },
      { id: "FB3", dateIso: "2026-11-22", dateLabel: "22 Nov 2026", type: "Feedback Kelas", score: 4, maxScore: 5, tag: "Rating 4/5", session: "Pertemuan 3", author: "Chloe (Murid)", text: "Seru pas robotnya bisa slalom, tapi tadi waktunya sedikit cepat pas bagian putar balik." },
      { id: "FB4", dateIso: "2026-11-15", dateLabel: "15 Nov 2026", type: "NPS Orang Tua", score: 8, maxScore: 10, tag: "Skor 8/10", session: "Pertemuan 2", author: "Orang Tua Bima", text: "Bima suka banget praktiknya, semoga ke depan bisa lebih banyak porsi coding juga." }
    ]
  },
  "CRC-MTA-ENG-01": {
    code: "CRC-MTA-ENG-01",
    track: "Engineer",
    age: "11-14 Tahun",
    term: "Term 1",
    branch: "Mall Taman Anggrek",
    room: "Lab Engineering 1, Lt. 3",
    dayKey: "Sab",
    scheduleText: "Sabtu, 13:00 - 14:30 WIB",
    nextDateText: "Sabtu, 29 Nov",
    attendanceUpdated: "27 Nov, 15:45 WIB",
    currentWeekSession: "S06",
    nextSessionDaysLeft: 2,
    robotImg: ASSETS.robotNezhaRover,
    alphaSlots: ["E1", "E2", "E3"],
    betaSlots: ["", "", ""],
    waSentBySession: { S01: true, S02: true, S03: true, S04: true, S05: true, S06: true },
    students: [
      { id: "E1", name: "Ayden Putra", nick: "Ayden", scms: "Hadir", scmsTime: "12:55 WIB", role: "Coder", ind: "4 - Eksploratif / Bantu Teman", col: "4 - Inisiatif Memimpin", str: "Logika & Coding", note: "Menyusun pembacaan sensor PlanetX di RJ11 dan pengereman motor nezhaV2 di M1-M2 dengan rapi.", und: "4 - Bisa menjelaskan ke teman", share: "4 - Membantu mengatur giliran tim", ready: "Siap kompetisi tingkat lanjut", readyRec: "WRO kategori RoboMission", readyWhy: "Kuat di logika dan analisis data kalibrasi, terbiasa memimpin tim saat uji.", pitstopApproved: false, s12Draft: "Pada sidang teknis, Ayden memaparkan argumen pemilihan rasio roda dan koreksi daya motor nezhaV2 dengan merujuk langsung pada tabel kalibrasi sensor PlanetX.", s12Approved: true, handoverGeneral: "Sangat kuat di logika pemrograman dan analisis data kalibrasi.", handoverWatch: "Dorong agar tetap memberi ruang ke rekan tim saat pengambilan keputusan desain.", handoverParent: "Orang tua mendukung penuh persiapan Ayden menuju jalur kompetisi WRO." },
      { id: "E2", name: "Azka Mahendra", nick: "Azka", scms: "Hadir", scmsTime: "12:57 WIB", role: "Hardware", ind: "4 - Eksploratif / Bantu Teman", col: "3 - Komunikatif & Taat SOP", str: "Perakitan & Mekanik", note: "Merakit dudukan sensor PlanetX dengan tumpuan ganda sehingga tidak goyang saat mengerem.", und: "3 - Paham dan bisa menjalankan sendiri", share: "3 - Bergiliran dengan baik", ready: "", readyRec: "", readyWhy: "", pitstopApproved: false, s12Draft: "Azka unggul dalam perakitan mekanik yang kokoh dan menjelaskan alasan pemasangan tumpuan ganda pada poros depan.", s12Approved: false, handoverGeneral: "Cepat memahami struktur mekanik dan rapi saat menyortir part Nezha Pro.", handoverWatch: "Libatkan lebih sering dalam penulisan fungsi kalibrasi di MakeCode.", handoverParent: "Orang tua senang Azka makin teliti mengembalikan part kecil ke kotaknya." },
      { id: "E3", name: "Kezia Aurelia", nick: "Kezia", scms: "Izin", scmsTime: "Izin tercatat di SCMS", role: "Data", ind: "3 - Mandiri & Tuntas", col: "3 - Komunikatif & Taat SOP", str: "Debugging & Ketelitian", note: "Izin acara keluarga; catatan pertemuan sebelumnya sangat rapi di logbook.", und: "", share: "", ready: "", readyRec: "", readyWhy: "", pitstopApproved: false, s12Draft: "Kezia menjaga kualitas data percobaan tim dengan sangat baik dan menemukan sudut pasang sensor yang terlalu menunduk.", s12Approved: false, handoverGeneral: "Disiplin mencatat logbook dan peka terhadap anomali pembacaan sensor.", handoverWatch: "Latih kepercayaan diri saat memegang eksekusi kode utama.", handoverParent: "Orang tua mengapresiasi kebiasaan baru Kezia mencatat data uji secara terstruktur." }
    ],
    groups: {
      Alpha: { grades: ["5", "4", "4", "4"], note: "Kelompok Alpha berhasil menguji pengereman Nezha Pro dengan data logbook sangat rapi." },
      Beta: { grades: ["3", "3", "3", "3"], note: "" }
    },
    feedbacks: [
      { id: "FB11", dateIso: "2026-11-27", dateLabel: "27 Nov 2026", type: "NPS Orang Tua", score: 9, maxScore: 10, tag: "Skor 9/10", session: "Pertemuan 3", author: "Orang Tua Kezia", text: "Kezia jadi jauh lebih terstruktur mencatat data percobaan di logbook. Terima kasih Coach Andi." },
      { id: "FB12", dateIso: "2026-11-27", dateLabel: "27 Nov 2026", type: "Feedback Kelas", score: 5, maxScore: 5, tag: "Rating 5/5", session: "Pertemuan 5", author: "Ayden (Murid)", text: "Penjelasan pemisahan port M1-M4 (nezhaV2) dan RJ11 (PlanetX) bikin langsung paham." }
    ]
  },
  "CRC-KGD-BLD-02": {
    code: "CRC-KGD-BLD-02",
    track: "Builder",
    age: "7-10 Tahun",
    term: "Term 2",
    branch: "Kelapa Gading",
    room: "Ruang Maker B, Lt. 2",
    dayKey: "Min",
    scheduleText: "Minggu, 10:00 - 11:30 WIB",
    nextDateText: "Minggu, 30 Nov",
    attendanceUpdated: "27 Nov, 15:40 WIB",
    currentWeekSession: "S09",
    nextSessionDaysLeft: 3,
    robotImg: ASSETS.robotHumanoid,
    alphaSlots: ["K1", "", ""],
    betaSlots: ["", "", ""],
    waSentBySession: { S01: true, S02: true, S03: true, S04: true, S05: true, S06: true, S07: true, S08: true, S09: false },
    students: [
      { id: "K1", name: "Arka Pratama", nick: "Arka", scms: "Hadir", scmsTime: "09:50 WIB", role: "Coder", ind: "4 - Eksploratif / Bantu Teman", col: "4 - Inisiatif Memimpin", str: "Logika & Coding", note: "Menyelesaikan logika pelacak garis dua sensor dengan koreksi belok halus.", und: "4 - Bisa menjelaskan ke teman", share: "3 - Bergiliran dengan baik", ready: "", readyRec: "", readyWhy: "", pitstopApproved: false, s12Draft: "Arka menguasai kombinasi 4 state sensor garis kiri-kanan dan berhasil menurunkan kecepatan tikungan tajam.", s12Approved: false, handoverGeneral: "Mandiri dalam coding dan suportif terhadap rekan tim.", handoverWatch: "Cocok diberi tantangan multi-sensor di Term 3.", handoverParent: "Orang tua puas dengan perkembangan logika Arka." }
    ],
    groups: {
      Alpha: { grades: ["4", "4", "4", "3"], note: "Kelompok Alpha menjaga robot menyelesaikan 3 putaran penuh tanpa keluar garis." },
      Beta: { grades: ["3", "3", "3", "3"], note: "" }
    },
    feedbacks: [
      { id: "FB21", dateIso: "2026-11-27", dateLabel: "27 Nov 2026", type: "NPS Orang Tua", score: 10, maxScore: 10, tag: "Skor 10/10", session: "Pertemuan 6", author: "Orang Tua Arka", text: "Terima kasih Coach Siti, Arka selalu semangat setiap Minggu pagi." }
    ]
  }
};

/* ==========================================================================
   Konstanta & state
   ========================================================================== */

const BR = {
  holoBlue: "assets/brosur/holo-blue.png",
  holoGreen: "assets/brosur/holo-green.png",
  holoPurple: "assets/brosur/holo-purple.png",
  holoGold: "assets/brosur/holo-gold.png",
  holoOrange: "assets/brosur/holo-orange.png",
  hud: "assets/brosur/hud-ring.png",
  gearBlue: "assets/brosur/gear-blue.png",
  gearOrange: "assets/brosur/gear-orange.png",
  gears: "assets/brosur/gears-pair.png",
  sparkO: "assets/brosur/spark-orange.png",
  sparkY: "assets/brosur/spark-yellow.png",
  icPeople: "assets/brosur/ic-people.png",
  icPerson: "assets/brosur/ic-person.png",
  icClip: "assets/brosur/ic-clipboard.png",
  cutebot: "assets/brosur/robot-cutebot.png",
  nezhaCar: "assets/brosur/robot-nezha-car.png",
  nezhaSpider: "assets/brosur/robot-nezha-spider.png",
  humanoid: "assets/brosur/robot-humanoid.png",
  tablet: "assets/brosur/tablet-report.png",
  trophy: "assets/kv-web/Thumbnail_Reels_-_Campuran.png"
};

/* Ilustrasi robot per track & term, sama dengan slide 2 "Peta Kurikulum 1 Tahun" di deck Curriculum Breakdown. */
const TERM_ART = {
  Builder: {
    "Term 1": { img: "assets/kurikulum/builder-t1.png", robot: "Cutebot Pro" },
    "Term 2": { img: "assets/kurikulum/builder-t2.png", robot: "Robot penghindar rintangan" },
    "Term 3": { img: "assets/kurikulum/builder-t3.png", robot: "Forklift dan bulldozer" },
    "Term 4": { img: "assets/kurikulum/builder-t4.png", robot: "Robot misi WRO Elementary" }
  },
  Engineer: {
    "Term 1": { img: "assets/kurikulum/engineer-t1.png", robot: "Line follower di tanjakan" },
    "Term 2": { img: "assets/kurikulum/engineer-t2.png", robot: "Bulldozer dengan gripper" },
    "Term 3": { img: "assets/kurikulum/engineer-t3.png", robot: "Robot misi WRO Elementary" },
    "Term 4": { img: "assets/kurikulum/engineer-t4.png", robot: "Rescue Line dengan dumper bola" }
  }
};
/* Ilustrasi per pertemuan untuk galeri katalog: assets/sesi/<band>-t<term>-s<nn>.png.
   Gambar yang belum ada diganti panel nomor (lihat onerror di kartu). */
function sessArt(band, term, code) {
  const t = String(term).replace(/\D/g, "");
  return `assets/sesi/${band.toLowerCase()}-t${t}-${code.toLowerCase()}.png`;
}
function termArt(band, term) {
  return (TERM_ART[band] || TERM_ART.Builder)[term] || (TERM_ART[band] || TERM_ART.Builder)["Term 1"];
}

const ALL_SESSIONS = ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09", "S10", "S11", "S12"];
const TERMS = ["Term 1", "Term 2", "Term 3", "Term 4"];
const DETAIL_TABS = [
  { key: "info", label: "Info Sesi" },
  { key: "lp", label: "Lesson Plan" },
  { key: "deck", label: "Deck & Kartu Tantangan" }
];
const WEEK_DAYS = (() => {
  const t = new Date();
  const mon = new Date(t.getFullYear(), t.getMonth(), t.getDate() - ((t.getDay() + 6) % 7));
  return ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((key, i) => ({ key, num: new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i).getDate() }));
})();

const PITSTOP = {
  S03: { name: "Laporan Pit-Stop #1", short: "Pit 1", mission: 1, from: 1, to: 3, range: "Pertemuan 1–3" },
  S06: { name: "Laporan Pit-Stop #2", short: "Pit 2", mission: 2, from: 4, to: 6, range: "Pertemuan 4–6" },
  S09: { name: "Laporan Pit-Stop #3", short: "Pit 3", mission: 3, from: 7, to: 9, range: "Pertemuan 7–9" }
};
// Nama SA dan nomor WA diisi saat login dari SSOT 4 > CRC_Branches (applyLive). Kunci di sini hanya pemetaan nama cabang.
const BRANCH_SA = {
  "Mall Taman Anggrek": { sa: "", phone: "", full: "Jakarta Barat - Taman Anggrek Mall" },
  "Kelapa Gading": { sa: "", phone: "", full: "Jakarta Utara - Kelapa Gading Plus" },
  "Bekasi": { sa: "", phone: "", full: "Bekasi - Summarecon Plus" },
  "Bintaro": { sa: "", phone: "", full: "Tangerang Selatan - Bintaro Plus" },
  "Karawang": { sa: "", phone: "", full: "Karawang - Resinda Park Mall" }
};
const REFLECTION_PROMPTS = {
  Builder: {
    S01: "Apakah murid langsung paham langkah aman menghubungkan micro:bit ke Cutebot Pro sebelum tes di lantai?",
    S02: "Bagian durasi atau jenis belokan (Curve, Pivot, Spin) mana yang paling sering meleset di garasi 30×30 cm?",
    S03: "Pada Challenge Pit-Stop #1, apakah semua kelompok sudah memakai blok repeat dengan koreksi arah yang stabil?",
    S04: "Apakah pembacaan sensor ultrasonik stabil di seluruh meja uji dan murid paham variabel jaraknya?",
    S05: "Apakah batas rem otomatis 2-5 cm berjalan mulus, atau ada perbedaan daya baterai antar robot?",
    S06: "Apakah semua kelompok berhasil menyusun urutan deteksi -> berhenti -> mundur -> belok tanpa menabrak corong?",
    S07: "Apakah nilai batas hitam vs putih pada 4-channel sensor garis mudah dibaca murid saat kalibrasi di matras?",
    S08: "Apakah murid bisa membedakan logika koreksi belok halus vs belok tajam saat mengikuti sirkuit penuh?",
    S09: "Pada Challenge Pit-Stop #3, apakah transisi ngebut di lurus dan pelan di tikungan tajam berhasil stabil?",
    S10: "Temuan kerusakan mekanik atau sensor apa yang paling sering muncul saat sesi scrutineering robot?",
    S11: "Apakah prioritas keamanan (rem dulu sebelum jalan) berjalan konsisten saat sensor garis dan ultrasonik digabung?",
    S12: "Bagaimana antusiasme murid dan orang tua saat Showcase Championship serta kesiapan robot tiap tim?"
  },
  Engineer: {
    S01: "Apakah seluruh rangka 2WD lulus uji tekan (Palm Press) dan koneksi WebUSB ke NeZha Pro berjalan lancar?",
    S02: "Apakah murid bisa membedakan Spin Turn dan Curve Turn saat kalibrasi motor port M1-M4 (nezhaV2)?",
    S03: "Pada Challenge Pit-Stop #1, apakah teknik rem aktif (counter-torque) nezhaV2 berhenti akurat di garis target?",
    S04: "Apakah sudut pantulan dan kestabilan dudukan sensor PlanetX di port RJ11 sudah aman tanpa getaran?",
    S05: "Apakah murid memahami konsep perlambatan proporsional (P-Controller) dan batas daya minimum motor?",
    S06: "Apakah murid paham kenapa jeda delay panjang merusak respons sensor saat melewati 3-Obstacle Corridor?",
    S07: "Apakah ketinggian sensor garis PlanetX (8-10 mm) sudah presisi sehingga batas hitam-putih tidak rancu?",
    S08: "Bagaimana pemahaman murid saat tuning nilai Kp agar setir diferensial halus tanpa bergoyang?",
    S09: "Pada Challenge Pit-Stop #3, apakah logika pemulihan jalur setelah belok 90° bekerja mulus?",
    S10: "Apakah penguatan struktur segitiga dan 10 poin audit scrutineering menjaga deviasi sprint di bawah 5 cm?",
    S11: "Apakah state machine prioritas sensor bekerja tanpa konflik saat Code Freeze diterapkan?",
    S12: "Bagaimana hasil sidang teknis (technical briefing) murid dan kesiapan tiap anggota menuju kategori lomba?"
  }
};
const PACE_OPTIONS = ["Pas 90 menit", "Kurang waktu (+10-15m)", "Selesai lebih cepat"];
const KIT_STATUS_OPTIONS = ["Semua kit normal & lengkap", "Ada kendala baterai / kabel", "Ada kendala sensor / motor", "Perlu ganti unit sebelum sesi berikutnya"];
const KIT_CHECKLISTS = {
  Builder: {
    m1: ["6 set Cutebot Pro + micro:bit V2.2", "Baterai terisi > 70% & kabel USB MakeCode aman", "Matras garasi 30×30 cm & lintasan lurus", "File .hex starter diuji di robot contoh"],
    m2: ["6 set Cutebot Pro + sensor ultrasonik depan", "Corong / balok rintangan untuk uji deteksi jarak", "Baterai cadangan tersedia (wajib tes pengereman)", "Checklist pembagian peran tim Alpha/Beta siap"],
    m3: ["Kalibrasi 4-channel sensor garis di bawah Cutebot", "Matras sirkuit garis hitam & persimpangan rata", "Lakban/marker titik start & garis finis siap", "File .hex contoh line following diuji"],
    m4: ["Lembar audit scrutineering robot tersedia", "Kombinasi sensor ultrasonik + garis terpasang rapat", "Matras Championship & stopwatch lomba siap", "Kartu kesiapan Showcase & Pit-Stop Final dicetak"]
  },
  Engineer: {
    m1: ["6 set NeZha Pro Hub + motor di port M1-M4 (nezhaV2)", "micro:bit V2.2 + pin pengunci rangka kokoh", "Lintasan uji lurus 3 meter & target garis berhenti", "Cek ekstensi nezhaV2 siap di MakeCode"],
    m2: ["Sensor ultrasonik PlanetX tersambung ke port RJ11", "Dudukan sensor kencang agar tidak goyang saat rem", "3 blok halangan corridor challenge siap di matras", "Catatan tabel kalibrasi jarak murid dibagikan"],
    m3: ["Sensor garis PlanetX (RJ11) terpasang 8-10 mm di atas lantai", "Matras lintasan tikungan 90° bersih & rata", "Panduan rumus tuning Kp tersedia di layar/deck", "Baterai NeZha Pro minimal 2 bar per hub"],
    m4: ["Palang penguat segitiga (truss) terpasang di rangka", "Daftar 10 poin audit scrutineering & meteran deviasi 5 cm", "Mode Code Freeze disiapkan sebelum lomba", "Format lembar sidang teknis Showcase siap"]
  }
};
const PACE_SEGMENTS = [
  { key: "warm", label: "Warm-up", mins: 10 },
  { key: "build", label: "Build & Code", mins: 40 },
  { key: "test", label: "Uji Lintasan", mins: 25 },
  { key: "show", label: "Showcase & WA", mins: 15 }
];
const OFFSET_OPTIONS = [
  { v: "0", t: "Sesuai jadwal (+0 hari)" },
  { v: "7", t: "Mundur 1 minggu (+7 hari / Libur)" },
  { v: "14", t: "Mundur 2 minggu (+14 hari)" }
];
const RESCHED_REASONS = ["Jadwal normal", "Libur nasional / tanggal merah", "Ruangan cabang dipakai event", "Coach berhalangan / tukar jadwal", "Permintaan orang tua mayoritas"];
const ROLE_OPTIONS = ["Coder", "Robot Handler", "Evidence Checker", "Hardware", "Driver", "Data"];
const IND_OPTIONS = ["1 - Butuh Panduan Penuh", "2 - Aktif dengan Arahan", "3 - Mandiri & Tuntas", "4 - Eksploratif / Bantu Teman"];
const COL_OPTIONS = ["1 - Perlu Dorongan", "2 - Kooperatif", "3 - Komunikatif & Taat SOP", "4 - Inisiatif Memimpin"];
const STR_OPTIONS = ["Logika & Coding", "Perakitan & Mekanik", "Debugging & Ketelitian", "Komunikasi & Presentasi", "Pantang Menyerah"];
const UND_OPTIONS = ["1 - Belum paham, perlu diulang", "2 - Paham dengan bantuan coach", "3 - Paham dan bisa menjalankan sendiri", "4 - Bisa menjelaskan ke teman"];
const SHARE_OPTIONS = ["1 - Sering berebut, perlu diingatkan", "2 - Kadang perlu diingatkan", "3 - Bergiliran dengan baik", "4 - Membantu mengatur giliran tim"];
const READY_OPTIONS = ["Belum disarankan dulu", "Siap lomba internal / pemula", "Siap lomba antarsekolah / regional", "Siap kompetisi tingkat lanjut"];
const ABSENT = ["Izin", "Sakit", "Alpha"];

const CHECK = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10.5l4 4 8-9" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_HOME = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 9.5L10 3.5l7 6V16.5a1 1 0 0 1-1 1h-4v-4.5H8v4.5H4a1 1 0 0 1-1-1V9.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const ICON_BOOK = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H16v13H5.5A1.5 1.5 0 0 0 4 17.5v-13Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 15.5A1.5 1.5 0 0 1 5.5 14H16" stroke="currentColor" stroke-width="1.8"/></svg>';
const ICON_CAL = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="3" y="4.5" width="14" height="12.5" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M3 8.5h14M7 2.8v3.4M13 2.8v3.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M7.5 12.5l1.8 1.8 3.4-3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_GUIDE = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.8"/><path d="M10 9v5M10 6.5h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

const state = {
  view: "home",
  coachKey: "andi",
  classCode: "CRC-MTA-BLD-01",
  tab: "isi",
  sessionCode: "S06",
  step: 1,
  group: "Alpha",
  studentIdx: 0,
  copied: {},
  fbSort: "newest",
  fbFilter: "ALL",
  selectedDay: "ALL",
  searchQuery: "",
  sidebarExpanded: false,
  availDirty: false,
  availError: "",
  reschedOpen: false,
  kitChecked: {},
  timer: { segIdx: 0, secLeft: 600, running: false }
};

const mat = {
  band: "Builder",
  term: "Term 1",
  code: "S06",
  mode: "catalog", // "catalog" (grid kartu) | "detail" (tab info, lp, deck & kartu)
  tab: "info",
  lang: "id"
};

/* ==========================================================================
   Helper & GSAP Motion
   ========================================================================== */

function esc(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function sessionNum(code) { return parseInt(code.slice(1), 10); }
function sessCode(n) { return "S" + String(n).padStart(2, "0"); }
function cur() { return CLASSES[state.classCode]; }
function noteRequired(s) { return !ABSENT.includes(s.scms); }
function hasNote(s) { return !!(s.note && s.note.trim()); }
function isChallenge(code) { return !!PITSTOP[code]; }
function kidComplete(s, code) { return hasNote(s) && (!isChallenge(code) || !!s.und); }
function groupSlots(cls, g) { return g === "Alpha" ? cls.alphaSlots : cls.betaSlots; }
function groupMembers(cls, g) { return groupSlots(cls, g).map(id => cls.students.find(s => s.id === id)).filter(Boolean); }
function groupOf(cls, id) {
  if (cls.alphaSlots.includes(id)) return "Alpha";
  if (cls.betaSlots.includes(id)) return "Beta";
  return "";
}
function activeGroups(cls) { return ["Alpha", "Beta"].filter(g => groupMembers(cls, g).length > 0); }
function sessionInfo(cls, code) { return (CURRICULUM[cls.track] || CURRICULUM.Builder)[code] || null; }
function phaseOf(cls, code) {
  const n = sessionNum(code), now = sessionNum(cls.currentWeekSession);
  return n < now ? "past" : n === now ? "now" : "next";
}
function firstName(c) { return c.name.replace(/^Coach\s+/, "").split(" ")[0]; }
function scmsLabel(s) { return s.scms === "Belum Absen" ? "Belum absen di SCMS" : s.scms; }
function shortCode(code) { return code.split("-").slice(-2).join("-"); }
function isMobileView() { return window.matchMedia("(max-width: 900px)").matches; }
function prefersReducedMotion() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
function canGsap() { return typeof window.gsap !== "undefined" && !prefersReducedMotion(); }

function themeOf(cls) {
  if (cls.track === "Engineer") return { c: "c-blue", holo: BR.holoBlue, robot: termArt("Engineer", cls.term).img, name: "Robotics Engineer", short: "ENG" };
  if (cls.term === "Term 2") return { c: "c-orange", holo: BR.holoGold, robot: termArt("Builder", "Term 2").img, name: "Robotics Builder", short: "BLD" };
  return { c: "c-green", holo: BR.holoGreen, robot: termArt("Builder", cls.term).img, name: "Robotics Builder", short: "BLD" };
}
function bandColor(band) { return band === "Engineer" ? "c-blue" : "c-green"; }
function matSession(band, term, code) {
  if (typeof MATERI === "undefined") return null;
  return ((MATERI[band] || {})[term] || {})[code] || null;
}
function hasTermData(band, term) {
  if (typeof MATERI === "undefined") return false;
  return !!Object.keys((MATERI[band] || {})[term] || {}).length;
}
function nextCodeOf(cls) {
  const n = sessionNum(cls.currentWeekSession);
  return n < 12 ? sessCode(n + 1) : null;
}
function materials(s) {
  return {
    lp: !!(s && s.lp && (s.lp.id || s.lp.en)),
    deck: !!(s && s.deck),
    kartu: !!(s && (s.card || s.printables))
  };
}
function classMarks(band, term, code) {
  return COACHES[state.coachKey].classes.map(k => CLASSES[k])
    .filter(c => c.track === band && c.term === term)
    .map(c => c.currentWeekSession === code ? { cls: c, kind: "now" } : nextCodeOf(c) === code ? { cls: c, kind: "next" } : null)
    .filter(Boolean);
}

function reflectionPromptOf(cls, code) {
  const bank = REFLECTION_PROMPTS[cls.track] || REFLECTION_PROMPTS.Builder;
  return bank[code] || `Bagaimana kelancaran materi dan performa kit robot di Pertemuan ${sessionNum(code)}?`;
}
function reflectionOf(cls, code) {
  cls.reflections = cls.reflections || {};
  if (!cls.reflections[code]) {
    cls.reflections[code] = { saved: false, lessonAnswer: "", pace: "Pas 90 menit", kitStatus: "Semua kit normal & lengkap", kitIssue: "" };
  }
  return cls.reflections[code];
}
function saInfo(branch) {
  return BRANCH_SA[branch] || { sa: "Tim Ops Cabang", phone: "", full: branch };
}
function waSaHref(branch, text) {
  const sa = saInfo(branch);
  return `https://wa.me/${sa.phone}?text=${encodeURIComponent(text)}`;
}
function rescheduleOf(cls) {
  cls.reschedule = cls.reschedule || { offsetDays: 0, reason: "Jadwal normal", note: "" };
  return cls.reschedule;
}
function reminderOf(cls, st) {
  if (st.done) return { label: "Semua beres", tone: "tag-green" };
  if (cls.nextSessionDaysLeft <= 0) return { label: "Reminder +5 jam", tone: "tag-orange" };
  if (cls.nextSessionDaysLeft <= 1) return { label: "Batas +5j / +1h", tone: "tag-orange" };
  return { label: "Menunggu laporan", tone: "tag-blue" };
}
function kitItemsFor(band, code) {
  const n = sessionNum(code);
  const mKey = n <= 3 ? "m1" : n <= 6 ? "m2" : n <= 9 ? "m3" : "m4";
  return (KIT_CHECKLISTS[band] || KIT_CHECKLISTS.Builder)[mKey];
}
function fmtClock(sec) {
  const s = Math.max(0, sec);
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}
function stopTimerLoop() {
  if (window._crcTimer) { clearInterval(window._crcTimer); window._crcTimer = null; }
  state.timer.running = false;
}
function pastRecordOf(cls, code) {
  const sess = sessionInfo(cls, code) || { title: `Pertemuan ${sessionNum(code)}`, los: [] };
  const refl = (cls.reflections && cls.reflections[code] && cls.reflections[code].saved)
    ? cls.reflections[code]
    : {
        lessonAnswer: `Murid menguasai fokus utama ${sess.title}; sebagian butuh pengulangan singkat saat uji pertama.`,
        pace: "Pas 90 menit",
        kitStatus: "Semua kit normal & lengkap",
        kitIssue: ""
      };
  const alphaNames = groupMembers(cls, "Alpha").map(s => s.nick);
  const betaNames = groupMembers(cls, "Beta").map(s => s.nick);
  const summaryWa = `Halo Ayah dan Bunda, berikut laporan belajar Kelompok Alpha (${alphaNames.join(", ") || "Tim Alpha"}) pada Pertemuan ${sessionNum(code)} (${sess.title}): kelompok menyelesaikan misi sesuai target dan menjaga kerja sama tim.`;
  return {
    title: sess.title,
    pit: PITSTOP[code] || null,
    waAlpha: summaryWa,
    waBeta: betaNames.length ? `Kelompok Beta (${betaNames.join(", ")}) tuntas pada misi Pertemuan ${sessionNum(code)} dengan pembagian peran rapi.` : "",
    alphaScore: "4 - Mandiri & Teliti",
    betaScore: betaNames.length ? "3 - Sesuai Target" : "",
    refl,
    studentHighlights: cls.students.slice(0, 3).map(s => `${s.nick} (${s.role}): aktif pada uji coba & berdiskusi dengan kelompok.`)
  };
}

function weekStatus(cls) {
  const code = cls.currentWeekSession;
  const required = cls.students.filter(noteRequired);
  const missing = required.filter(s => !kidComplete(s, code));
  const pit = PITSTOP[code] || null;
  const approved = cls.students.filter(s => s.pitstopApproved).length;
  const waSent = !!cls.waSentBySession[code];
  const refl = reflectionOf(cls, code);
  const nextNum = sessionNum(code) + 1;
  const days = cls.nextSessionDaysLeft;
  const tasks = [
    {
      key: "wa", step: 1, title: "Kirim pesan WA ke grup orang tua", done: waSent,
      sub: waSent ? "Sudah ditandai terkirim"
        : `Belum terkirim · Pertemuan ${nextNum} ${days <= 0 ? "hari ini" : `tinggal ${days} hari lagi`}`
    },
    {
      key: "notes", step: 2, title: "Catatan per anak", done: missing.length === 0,
      sub: missing.length === 0 ? `${required.length} dari ${required.length} anak terisi`
        : `${required.length - missing.length} dari ${required.length} terisi · belum: ${missing.map(s => s.nick).join(", ")}`
    },
    {
      key: "refl", step: 3, title: "Refleksi sesi & kendala alat", done: !!refl.saved,
      sub: refl.saved ? `${refl.pace} · ${refl.kitStatus}` : "Belum diisi untuk tim Curriculum"
    }
  ];
  if (pit) {
    tasks.push({
      key: "pit", step: 4, title: pit.name, done: approved === cls.students.length,
      sub: `${approved} dari ${cls.students.length} laporan disetujui`
    });
  }
  return { code, tasks, pit, refl, required, missing, approved, waSent, done: tasks.every(t => t.done), pending: tasks.filter(t => !t.done) };
}

function ctaLabel(task) {
  return { wa: "Lanjut: kirim pesan WA", notes: "Lanjut: isi catatan anak", refl: "Lanjut: isi refleksi sesi", pit: "Lanjut: cek laporan Pit-Stop" }[task.key];
}

function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window._toastT);
  window._toastT = setTimeout(() => el.classList.remove("show"), 2600);
}

/* GSAP: Sidebar membesar-mengecil & animasi perpindahan tampilan */
let sidebarTl = null;
function syncSidebar(animate = true) {
  const sb = document.getElementById("appSidebar");
  const btn = document.getElementById("sidebarToggle");
  if (!sb || state.view === "login" || isMobileView()) return;

  const expanded = !!state.sidebarExpanded;
  if (btn) {
    btn.setAttribute("aria-expanded", String(expanded));
    btn.setAttribute("aria-label", expanded ? "Ciutkan sidebar" : "Lebarkan sidebar");
  }
  const targetW = expanded ? 264 : 78;

  if (!animate || !canGsap()) {
    if (sidebarTl) { sidebarTl.kill(); sidebarTl = null; }
    sb.classList.toggle("is-collapsed", !expanded);
    sb.style.width = `${targetW}px`;
    sb.querySelectorAll(".sb-fade").forEach(el => { el.style.opacity = ""; });
    return;
  }

  if (sidebarTl) sidebarTl.kill();
  const fades = sb.querySelectorAll(".sb-fade");
  sidebarTl = window.gsap.timeline();

  if (!expanded) {
    sidebarTl
      .to(fades, { opacity: 0, duration: 0.12, ease: "power1.out" })
      .to(sb, { width: targetW, duration: 0.26, ease: "power2.inOut" }, "-=0.04")
      .add(() => {
        sb.classList.add("is-collapsed");
        window.gsap.set(fades, { clearProps: "opacity" });
      });
  } else {
    sb.style.width = `${sb.getBoundingClientRect().width || 78}px`;
    sb.classList.remove("is-collapsed");
    window.gsap.set(fades, { opacity: 0 });
    sidebarTl
      .to(sb, { width: targetW, duration: 0.28, ease: "power2.out" })
      .to(fades, { opacity: 1, duration: 0.18, ease: "power1.out", clearProps: "opacity" }, "-=0.14");
  }
}

function toggleSidebar() {
  state.sidebarExpanded = !state.sidebarExpanded;
  syncSidebar(true);
}

function animateEnter(el) {
  if (!el || !canGsap()) return;
  window.gsap.killTweensOf(el);
  window.gsap.fromTo(el, { opacity: 0, y: 10, scale: 0.99 }, { opacity: 1, y: 0, scale: 1, duration: 0.24, ease: "power2.out", clearProps: "transform,opacity" });
}

/* ==========================================================================
   Form Commit & Navigasi
   ========================================================================== */

function commitForms() {
  const kid = document.getElementById("kidForm");
  if (kid) {
    const s = (CLASSES[kid.dataset.class] || { students: [] }).students.find(x => x.id === kid.dataset.sid);
    if (s) {
      s.role = kid.querySelector("#indRole").value;
      s.ind = kid.querySelector("#indLevel").value;
      s.col = kid.querySelector("#indCollab").value;
      s.str = kid.querySelector("#indStr").value;
      s.note = kid.querySelector("#indNote").value.trim();
      const und = kid.querySelector("#indUnd");
      if (und) s.und = und.value;
    }
  }
  const s12 = document.getElementById("s12Form");
  if (s12) {
    const s = (CLASSES[s12.dataset.class] || { students: [] }).students.find(x => x.id === s12.dataset.sid);
    if (s) {
      const draft = s12.querySelector("#s12Draft");
      if (draft && !draft.disabled) s.s12Draft = draft.value.trim();
      s.handoverGeneral = s12.querySelector("#hoGeneral").value.trim();
      s.handoverWatch = s12.querySelector("#hoWatch").value.trim();
      s.handoverParent = s12.querySelector("#hoParent").value.trim();
      const val = id => s12.querySelector(id);
      if (val("#s12Und")) {
        s.und = val("#s12Und").value;
        s.share = val("#s12Share").value;
        s.ready = val("#s12Ready").value;
        s.readyRec = val("#s12Rec").value.trim();
        s.readyWhy = val("#s12Why").value.trim();
      }
    }
  }
  const refl = document.getElementById("reflForm");
  if (refl) {
    const cls = CLASSES[refl.dataset.class];
    const code = refl.dataset.session;
    if (cls && code) {
      const r = reflectionOf(cls, code);
      r.lessonAnswer = refl.querySelector("#reflAnswer").value.trim();
      r.pace = refl.querySelector("#reflPace").value;
      r.kitStatus = refl.querySelector("#reflKitStatus").value;
      r.kitIssue = refl.querySelector("#reflKitIssue").value.trim();
    }
  }
}

function goView(v) {
  commitForms();
  if (v !== "materi") stopTimerLoop();
  const prev = state.view;
  state.view = v;
  document.body.className = `is-${v}`;
  document.querySelectorAll(".view").forEach(el => el.classList.toggle("active", el.id === `view-${v}`));
  render();
  syncSidebar(false);
  if (prev !== v) animateEnter(document.getElementById(`view-${v}`));
  window.scrollTo(0, 0);
}

function setClass(code) {
  const cls = CLASSES[code];
  state.classCode = code;
  state.sessionCode = cls.currentWeekSession;
  state.step = 1;
  state.studentIdx = 0;
  state.copied = {};
  state.group = activeGroups(cls)[0] || "Alpha";
}

function loginAs(key) {
  commitForms();
  state.coachKey = key;
  const c = COACHES[key];
  if (c.classes.length) {
    setClass(c.classes[0]);
    const first = CLASSES[c.classes[0]];
    mat.band = first.track;
    mat.term = hasTermData(first.track, first.term) ? first.term : "Term 1";
    mat.code = nextCodeOf(first) || first.currentWeekSession;
  }
  state.selectedDay = "ALL";
  state.searchQuery = "";
  state.availDirty = false;
  state.availError = "";
  const gs = document.getElementById("globalSearch");
  if (gs) gs.value = "";
  goView("home");
  toast(`Masuk sebagai ${c.name}`);
}

function focusStepTarget(cls, step) {
  if (step === 2) {
    const i = cls.students.findIndex(s => noteRequired(s) && !kidComplete(s, state.sessionCode));
    state.studentIdx = i >= 0 ? i : 0;
  }
  if (step === 4) {
    const i = cls.students.findIndex(s => !s.pitstopApproved);
    state.studentIdx = i >= 0 ? i : 0;
  }
}

function openClass(code, tab = "isi", step = 1) {
  commitForms();
  setClass(code);
  state.tab = tab;
  state.step = step;
  state.reschedOpen = false;
  focusStepTarget(CLASSES[code], step);
  goView("class");
}

function switchTab(tab) {
  commitForms();
  state.tab = tab;
  renderClass();
  window.scrollTo(0, 0);
}

function selectSession(code) {
  commitForms();
  state.sessionCode = code;
  state.step = 1;
  state.studentIdx = 0;
  state.reschedOpen = false;
  renderClass();
}

function openRescheduleFor(code) {
  openClass(code, "isi", 1);
  state.reschedOpen = true;
  renderClass();
}

function toggleReschedule() {
  state.reschedOpen = !state.reschedOpen;
  renderClass();
}

function saveReschedule() {
  const cls = cur();
  const off = document.getElementById("resOffset");
  const rsn = document.getElementById("resReason");
  const note = document.getElementById("resNote");
  if (!cls || !off || !rsn) return;
  const days = parseInt(off.value, 10) || 0;
  cls.reschedule = { offsetDays: days, reason: rsn.value, note: (note ? note.value.trim() : "") };
  state.reschedOpen = false;
  render();
  toast(days > 0 ? `Jadwal ${shortCode(cls.code)} dimundurkan +${days} hari (${rsn.value}).` : `Jadwal ${shortCode(cls.code)} dikembalikan ke normal.`);
}

function saveReflection() {
  commitForms();
  const cls = cur();
  const r = reflectionOf(cls, state.sessionCode);
  if (!r.lessonAnswer || r.lessonAnswer.length < 4) {
    toast("Tulis jawaban refleksi singkat untuk tim Curriculum dulu.");
    document.getElementById("reflAnswer")?.focus();
    return;
  }
  r.saved = true;
  render();
  const st = weekStatus(cls);
  toast(st.pit ? `Refleksi Pertemuan ${sessionNum(state.sessionCode)} tersimpan. Lanjut ke ${st.pit.name}.` : `Refleksi Pertemuan ${sessionNum(state.sessionCode)} tersimpan.`);
}

function toggleKit(key) {
  state.kitChecked[key] = !state.kitChecked[key];
  renderMateri();
}

function updateTimerUi() {
  const clk = document.getElementById("timerClock");
  const btn = document.getElementById("timerToggleBtn");
  const seg = PACE_SEGMENTS[state.timer.segIdx] || PACE_SEGMENTS[0];
  const lbl = document.getElementById("timerPhaseLbl");
  if (clk) clk.textContent = fmtClock(state.timer.secLeft);
  if (lbl) lbl.textContent = `Sesi aktif: ${seg.label} (${seg.mins} menit)`;
  if (btn) btn.textContent = state.timer.running ? "Jeda" : (state.timer.secLeft === 0 ? "Ulangi" : "Mulai");
}

function selectTimerSeg(idx) {
  stopTimerLoop();
  state.timer.segIdx = idx;
  state.timer.secLeft = (PACE_SEGMENTS[idx] || PACE_SEGMENTS[0]).mins * 60;
  renderMateri();
}

function toggleTimer() {
  if (state.timer.running) {
    stopTimerLoop();
    updateTimerUi();
    return;
  }
  if (state.timer.secLeft <= 0) {
    state.timer.secLeft = (PACE_SEGMENTS[state.timer.segIdx] || PACE_SEGMENTS[0]).mins * 60;
  }
  state.timer.running = true;
  updateTimerUi();
  window._crcTimer = setInterval(() => {
    if (state.timer.secLeft > 0) {
      state.timer.secLeft -= 1;
      updateTimerUi();
    } else {
      stopTimerLoop();
      updateTimerUi();
      toast(`Waktu segmen ${(PACE_SEGMENTS[state.timer.segIdx] || PACE_SEGMENTS[0]).label} selesai.`);
    }
  }, 1000);
}

function resetTimer() {
  stopTimerLoop();
  state.timer.secLeft = (PACE_SEGMENTS[state.timer.segIdx] || PACE_SEGMENTS[0]).mins * 60;
  updateTimerUi();
}

function copySaCheckWa(code) {
  const cls = CLASSES[code] || cur();
  const sa = saInfo(cls.branch);
  const missingNames = cls.students.filter(s => s.scms === "Belum Absen").map(s => s.name);
  const txt = `Halo kak ${sa.sa} (SA ${cls.branch}), mohon bantu cek status SCMS kelas ${cls.code} hari ${cls.nextDateText} untuk: ${missingNames.join(", ") || "daftar absensi"}. Terima kasih!`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  toast(`Pesan cek absensi untuk SA ${sa.sa} disalin.`);
}

function setStep(n) {
  commitForms();
  state.step = n;
  focusStepTarget(cur(), n);
  renderClass();
  document.getElementById("stepTop")?.scrollIntoView({ block: "nearest" });
}

function pickStudent(i) { commitForms(); state.studentIdx = i; renderClass(); }
function pickGroup(g) { state.group = g; renderClass(); }
function toggleDayFilter(dayKey) {
  state.selectedDay = state.selectedDay === dayKey ? "ALL" : dayKey;
  renderHome();
}

function onGlobalSearch(val) {
  state.searchQuery = val.trim().toLowerCase();
  if (state.view === "home") renderHome();
  else if (state.view === "materi") renderMateri();
}

function openMateri(band, code, mode = "catalog", tab = "info", term = "Term 1") {
  commitForms();
  if (band) mat.band = band;
  mat.term = hasTermData(mat.band, term) ? term : "Term 1";
  if (code) mat.code = code;
  mat.mode = mode || "catalog";
  mat.tab = tab || "info";
  if (state.view === "materi") {
    renderMateri();
    animateEnter(document.getElementById("materiContent"));
    window.scrollTo(0, 0);
  } else {
    goView("materi");
  }
}

function openSessionDetail(code) {
  mat.code = code;
  mat.mode = "detail";
  mat.tab = "info";
  renderMateri();
  animateEnter(document.getElementById("materiContent"));
  window.scrollTo(0, 0);
}

function backToCatalog() {
  mat.mode = "catalog";
  renderMateri();
  animateEnter(document.getElementById("materiContent"));
  window.scrollTo(0, 0);
}

function setBand(b) {
  mat.band = b;
  if (!hasTermData(b, mat.term)) mat.term = "Term 1";
  renderMateri();
}

function setTerm(t) {
  if (hasTermData(mat.band, t)) {
    mat.term = t;
    renderMateri();
  }
}

function setMatTab(t) { mat.tab = t; renderMateri(); }
function setMatLang(l) { mat.lang = l; renderMateri(); }
function stepMateri(d) {
  const n = sessionNum(mat.code) + d;
  if (n >= 1 && n <= 12) {
    mat.code = sessCode(n);
    renderMateri();
    animateEnter(document.getElementById("materiContent"));
    window.scrollTo(0, 0);
  }
}

/* ==========================================================================
   Kelompok, Pesan WA & Catatan Anak
   ========================================================================== */

function setGroup(id, g) {
  const cls = cur();
  const s = cls.students.find(x => x.id === id);
  const was = groupOf(cls, id);
  const clear = arr => { const i = arr.indexOf(id); if (i >= 0) arr[i] = ""; };
  if (was === g) {
    clear(groupSlots(cls, g));
    state.copied[g] = false;
    renderClass();
    toast(`${s.nick} dikeluarkan dari Kelompok ${g}.`);
    return;
  }
  const target = groupSlots(cls, g);
  const free = target.indexOf("");
  if (free < 0) {
    toast(`Kelompok ${g} sudah 3 anak. Keluarkan satu anak dulu.`);
    return;
  }
  clear(cls.alphaSlots);
  clear(cls.betaSlots);
  target[free] = id;
  state.copied = {};
  renderClass();
  toast(`${s.nick} masuk Kelompok ${g}.`);
}

function buildWaText(cls, code, g) {
  const sess = sessionInfo(cls, code) || { title: "", los: [] };
  const members = groupMembers(cls, g).map(s => s.nick);
  const grp = cls.groups[g] || { grades: ["3", "3", "3", "3"], note: "" };
  const lines = [
    "Halo Ayah dan Bunda,",
    `Berikut laporan belajar *Kelompok ${g}* (${members.join(", ") || "belum diatur"}) hari ini:`,
    "",
    `*Kelas:* ${cls.code} (${cls.track} · ${cls.term})`,
    `*Pertemuan ${sessionNum(code)}:* ${sess.title}`,
    "",
    "*Capaian Misi Kelompok:*"
  ];
  sess.los.forEach((lo, i) => {
    const k = grp.grades[i] || "3";
    lines.push(`- *${lo}:* Kelompok ${(RUBRIC_5[k] || RUBRIC_5["3"]).wa}`);
  });
  if (grp.note && grp.note.trim()) lines.push("", "*Catatan Coach:*", grp.note.trim());
  lines.push("", "Terima kasih, sampai jumpa di pertemuan berikutnya.");
  return lines.join("\n");
}

function updateGroupGrade(g, i, v) { cur().groups[g].grades[i] = v; state.copied[g] = false; renderClass(); }
function updateGroupNote(g, v) {
  cur().groups[g].note = v;
  state.copied[g] = false;
  const pre = document.getElementById("waPre");
  if (pre) pre.textContent = buildWaText(cur(), state.sessionCode, g);
}

function copyWa() {
  const g = state.group;
  const txt = buildWaText(cur(), state.sessionCode, g);
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  state.copied[g] = true;
  const rest = activeGroups(cur()).filter(x => !state.copied[x]);
  if (rest.length) state.group = rest[0];
  renderClass();
  toast(rest.length
    ? `Pesan Kelompok ${g} disalin. Lanjut ke Kelompok ${rest[0]}.`
    : `Pesan Kelompok ${g} disalin. Tempel ke grup WA, lalu tandai terkirim.`);
}

function setWaSent(v) {
  cur().waSentBySession[state.sessionCode] = v;
  render();
  toast(v ? `Pesan WA Pertemuan ${sessionNum(state.sessionCode)} ditandai terkirim.` : "Tanda terkirim dibatalkan.");
}

function saveKid() {
  commitForms();
  const cls = cur();
  const s = cls.students[state.studentIdx];
  if (noteRequired(s) && s.note.length < 4) {
    toast(`Tulis catatan singkat untuk ${s.nick} dulu.`);
    document.getElementById("indNote")?.focus();
    return;
  }
  if (noteRequired(s) && isChallenge(state.sessionCode) && !s.und) {
    toast(`Pilih pemahaman challenge untuk ${s.nick} dulu.`);
    document.getElementById("indUnd")?.focus();
    return;
  }
  const next = cls.students.findIndex((x, i) => i !== state.studentIdx && noteRequired(x) && !kidComplete(x, state.sessionCode));
  if (next >= 0) {
    state.studentIdx = next;
    render();
    toast(`Catatan ${s.nick} tersimpan. Sekarang ${cls.students[next].nick}.`);
    return;
  }
  render();
  toast(`Catatan ${s.nick} tersimpan. Semua catatan wajib sudah terisi.`);
}

function approvePitstop() {
  const cls = cur();
  const s = cls.students[state.studentIdx];
  s.pitstopApproved = true;
  const next = cls.students.findIndex(x => !x.pitstopApproved);
  if (next >= 0) state.studentIdx = next;
  render();
  toast(next >= 0 ? `Laporan ${s.nick} disetujui. Sekarang ${cls.students[next].nick}.` : `Laporan ${s.nick} disetujui. Semua laporan sudah dikunci.`);
}

function approveS12() { commitForms(); cur().students[state.studentIdx].s12Approved = true; render(); toast(`Laporan akhir ${cur().students[state.studentIdx].nick} disetujui.`); }
function saveHandover() { commitForms(); toast(`Catatan untuk coach berikutnya (${cur().students[state.studentIdx].nick}) tersimpan.`); }

/* ==========================================================================
   Render: Sidebar, Topbar, Beranda (Desktop 2-Kolom & Mobile Kelas-Only)
   ========================================================================== */

function art(holo, robot) {
  return `<div class="art" aria-hidden="true">
    <img class="holo" src="${holo}" width="520" height="425" alt="">
    <img class="robot" src="${robot}" width="420" height="380" alt="">
    <img class="spark s-a" src="${BR.sparkO}" width="112" height="112" alt="">
    <img class="spark s-b" src="${BR.sparkY}" width="146" height="146" alt="">
  </div>`;
}

function selectOpts(list, val) {
  return list.map(o => `<option value="${esc(o)}" ${o === val ? "selected" : ""}>${esc(o)}</option>`).join("");
}

function renderSidebarAndTopbar() {
  const c = COACHES[state.coachKey];
  const rows = c.classes.map(code => ({ cls: CLASSES[code], st: weekStatus(CLASSES[code]) }));
  const pending = rows.reduce((n, r) => n + r.st.pending.length, 0);

  document.getElementById("mAvatar").textContent = c.initials;
  document.getElementById("sbAvatar").textContent = c.initials;
  document.getElementById("sbName").textContent = c.name;
  document.getElementById("sbBranch").textContent = c.branch;
  document.getElementById("topAvatar").textContent = c.initials;
  document.getElementById("topName").textContent = c.name;
  const topBranch = document.getElementById("topBranch");
  if (topBranch) topBranch.textContent = `${c.branch} · ${rows.length} kelas`;

  const statusPill = document.getElementById("topStatusPill");
  if (statusPill) {
    statusPill.textContent = pending ? `${pending} tugas belum selesai` : `${rows.length} kelas · Semua beres`;
    statusPill.className = `pill ${pending ? "pill-dark c-orange" : "pill-soft c-green"}`;
  }

  const nav = document.getElementById("sidebarNav");
  if (!nav) return;

  const classItems = rows.map(({ cls, st }) => {
    const t = themeOf(cls);
    const isCur = state.view === "class" && state.classCode === cls.code;
    const badge = st.pending.length
      ? `<span class="sb-badge" aria-label="${st.pending.length} tugas belum selesai">${st.pending.length}</span>`
      : `<span class="sb-badge ok" aria-label="Semua beres">✓</span>`;
    return `
      <button type="button" class="sb-item ${t.c}" ${isCur ? 'aria-current="page"' : ""} onclick="openClass('${esc(cls.code)}')" title="${esc(cls.code)} · Pertemuan ${sessionNum(cls.currentWeekSession)}">
        <span class="sb-ic track-ic" aria-hidden="true">${esc(t.short)}</span>
        <span class="sb-item-txt sb-fade">
          <strong>${esc(shortCode(cls.code))}</strong>
          <small>P${sessionNum(cls.currentWeekSession)} · ${esc(cls.track)}</small>
        </span>
        ${badge}
      </button>`;
  }).join("");

  const firstCls = c.classes[0] ? CLASSES[c.classes[0]] : null;
  const matTargetBand = firstCls ? firstCls.track : mat.band;
  const matTargetTerm = firstCls ? (hasTermData(firstCls.track, firstCls.term) ? firstCls.term : "Term 1") : mat.term;

  nav.innerHTML = `
    <p class="sb-sec-title sb-fade">Kelasku</p>
    <button type="button" class="sb-item c-navy" ${state.view === "home" ? 'aria-current="page"' : ""} onclick="goView('home')" title="Beranda Kelasku">
      <span class="sb-ic" aria-hidden="true">${ICON_HOME}</span>
      <span class="sb-item-txt sb-fade">
        <strong>Beranda</strong>
        <small>${c.classes.length} kelas aktif</small>
      </span>
    </button>
    ${classItems}
    <div class="sb-divider desktop-only" aria-hidden="true"></div>
    <p class="sb-sec-title sb-fade desktop-only">Materi &amp; Pendukung</p>
    <button type="button" class="sb-item c-navy desktop-only" ${state.view === "materi" ? 'aria-current="page"' : ""} onclick="openMateri('${esc(matTargetBand)}', null, 'catalog', 'info', '${esc(matTargetTerm)}')" title="Katalog Kurikulum & Materi Mengajar">
      <span class="sb-ic" aria-hidden="true">${ICON_BOOK}</span>
      <span class="sb-item-txt sb-fade">
        <strong>Kurikulum &amp; Materi</strong>
        <small>Katalog per pertemuan</small>
      </span>
    </button>
    <button type="button" class="sb-item c-navy desktop-only" ${state.view === "pendukung" ? 'aria-current="page"' : ""} onclick="goView('pendukung')" title="Pendukung Mengajar (Rubrik, Pit-Stop, SOP)">
      <span class="sb-ic" aria-hidden="true">${ICON_GUIDE}</span>
      <span class="sb-item-txt sb-fade">
        <strong>Pendukung Kelas</strong>
        <small>Rubrik, Pit-Stop &amp; SOP</small>
      </span>
    </button>
    <div class="sb-divider" aria-hidden="true"></div>
    <p class="sb-sec-title sb-fade">Profil Coach</p>
    <button type="button" class="sb-item c-blue" ${state.view === "ketersediaan" ? 'aria-current="page"' : ""} onclick="goView('ketersediaan')" title="Ketersediaan mengajar dan badge coach">
      <span class="sb-ic" aria-hidden="true">${ICON_CAL}</span>
      <span class="sb-item-txt sb-fade">
        <strong>Ketersediaan &amp; Badge</strong>
        <small>${esc(availStatus(c).label)}</small>
      </span>
      ${availStatus(c).key === "fresh" ? "" : `<span class="sb-badge" aria-label="${esc(availStatus(c).label)}">!</span>`}
    </button>`;
}

function render() {
  renderSidebarAndTopbar();
  if (state.view === "home") renderHome();
  if (state.view === "class") renderClass();
  if (state.view === "materi") renderMateri();
  if (state.view === "pendukung") renderPendukung();
  if (state.view === "ketersediaan") renderKetersediaan();
}

function renderHome() {
  const box = document.getElementById("homeContent");
  const c = COACHES[state.coachKey];

  if (!c.classes.length) {
    box.innerHTML = `
      <div class="box c-navy empty">
        ${art(BR.holoPurple, BR.humanoid)}
        <h1 class="box-title">Belum ada kelas aktif</h1>
        <p>Akun <strong>${esc(c.email)}</strong> belum punya jadwal kelas di term ini. Kalau seharusnya sudah ada, hubungi tim Ops cabang.</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="btn btn-orange" onclick="goView('ketersediaan')">Isi ketersediaan mengajar</button>
          <button type="button" class="btn btn-navy" onclick="goView('login')">Ganti akun</button>
          <button type="button" class="btn btn-ghost desktop-only" onclick="openMateri('Builder', null, 'catalog')">Lihat Katalog Materi</button>
        </div>
      </div>`;
    return;
  }

  const allRows = c.classes.map(code => ({ cls: CLASSES[code], st: weekStatus(CLASSES[code]) }));
  const pending = allRows.reduce((n, r) => n + r.st.pending.length, 0);
  const q = state.searchQuery;

  const filteredRows = allRows.filter(({ cls }) => {
    const matchDay = state.selectedDay === "ALL" || cls.dayKey === state.selectedDay;
    if (!matchDay) return false;
    if (!q) return true;
    const sess = sessionInfo(cls, cls.currentWeekSession);
    return cls.code.toLowerCase().includes(q)
      || cls.track.toLowerCase().includes(q)
      || (sess && sess.title.toLowerCase().includes(q));
  });

  // Baris 1: kartu kelas ukuran tetap, digeser ke kanan bila kelas bertambah
  const progCards = allRows.map(({ cls, st }) => {
    const t = themeOf(cls);
    const num = sessionNum(cls.currentWeekSession);
    const sess = sessionInfo(cls, cls.currentWeekSession);
    const doneCount = st.tasks.filter(x => x.done).length;
    const pct = Math.round((doneCount / st.tasks.length) * 100);
    const hadirCls = cls.students.filter(s => s.scms === "Hadir").length;
    const rem = reminderOf(cls, st);
    const res = rescheduleOf(cls);
    return `
      <button type="button" class="prog-card ${t.c}" onclick="openClass('${esc(cls.code)}', 'isi', ${st.pending[0] ? st.pending[0].step : 1})">
        <div class="prog-top">
          <span class="prog-ic">${esc(t.short)}</span>
          <span class="pill pill-dark">P${num}${st.pit ? ` · ${st.pit.short}` : ""}</span>
        </div>
        <div>
          <h3>${esc(cls.code)}</h3>
          <p class="prog-topic">${sess ? esc(sess.title) : `Pertemuan ${num}`}</p>
          <p class="prog-sched">${esc(cls.scheduleText)}</p>
        </div>
        <div class="prog-bar-wrap">
          <div class="prog-meta-row" style="margin-bottom:6px;">
            <span>SCMS ${hadirCls}/${cls.students.length} hadir</span>
            <span>${res.offsetDays > 0 ? `Libur +${res.offsetDays}h` : esc(rem.label)}</span>
          </div>
          <div class="prog-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
          <div class="prog-foot">
            <span>Progres laporan</span>
            <span>${doneCount}/${st.tasks.length} beres</span>
          </div>
        </div>
      </button>`;
  }).join("");

  // Baris 2 dan 3 (desktop): Kurikulum dan Pendukung, ukuran kartu sama dengan baris kelas
  const firstCls = allRows[0].cls;
  const nextCode = nextCodeOf(firstCls) || firstCls.currentWeekSession;
  const saCount = saBranchKeys().length;
  const kurikulumRow = `
    <section class="desktop-only" aria-label="Kurikulum">
      <div class="sec-head">
        <h2>Kurikulum</h2>
        <div class="sec-tools">
          <button type="button" class="btn-link" onclick="openMateri('${esc(firstCls.track)}', null, 'catalog', 'info', '${esc(firstCls.term)}')">Buka katalog lengkap &#8594;</button>
          <span class="rail-nav">
            <button type="button" class="rail-btn" onclick="railScroll('kurRail', -1)" aria-label="Geser ke kiri">&#8592;</button>
            <button type="button" class="rail-btn" onclick="railScroll('kurRail', 1)" aria-label="Geser ke kanan">&#8594;</button>
          </span>
        </div>
      </div>
      <div class="rail" id="kurRail" tabindex="0" aria-label="Kurikulum">
        <button type="button" class="res-card c-green" onclick="openMateri('Builder', null, 'catalog', 'info', 'Term 1')">
          <div class="res-vis">${art(BR.holoGreen, termArt("Builder", "Term 1").img)}</div>
          <div class="res-body">
            <span class="tag tag-green" style="align-self:flex-start;">Builder · 12 Pertemuan</span>
            <h3>Kurikulum Robotics Builder</h3>
            <p>Tujuan, alur mengajar, Lesson Plan ID/EN, Deck, dan Kartu Tantangan per sesi.</p>
            <span class="res-meta">Buka 12 pertemuan &#8594;</span>
          </div>
        </button>
        <button type="button" class="res-card c-blue" onclick="openMateri('Engineer', null, 'catalog', 'info', 'Term 1')">
          <div class="res-vis">${art(BR.holoBlue, termArt("Engineer", "Term 1").img)}</div>
          <div class="res-body">
            <span class="tag tag-blue" style="align-self:flex-start;">Engineer · 12 Pertemuan</span>
            <h3>Kurikulum Robotics Engineer</h3>
            <p>Materi NeZha Pro &amp; PlanetX per Misi 1 sampai 4 dengan target uji lintasan.</p>
            <span class="res-meta">Buka 12 pertemuan &#8594;</span>
          </div>
        </button>
      </div>
    </section>`;

  const pendukungRow = `
    <section class="desktop-only" aria-label="Pendukung pengajar">
      <div class="sec-head">
        <h2>Pendukung Pengajar</h2>
        <div class="sec-tools">
          <button type="button" class="btn-link" onclick="goView('pendukung')">Rubrik, Pit-Stop &amp; pengingat &#8594;</button>
          <span class="rail-nav">
            <button type="button" class="rail-btn" onclick="railScroll('pendRail', -1)" aria-label="Geser ke kiri">&#8592;</button>
            <button type="button" class="rail-btn" onclick="railScroll('pendRail', 1)" aria-label="Geser ke kanan">&#8594;</button>
          </span>
        </div>
      </div>
      <div class="rail" id="pendRail" tabindex="0" aria-label="Pendukung pengajar">
        <button type="button" class="res-card c-orange" onclick="openSop('trial')">
          <div class="res-vis"><img class="res-tablet" src="${BR.tablet}" width="160" height="134" alt=""></div>
          <div class="res-body">
            <span class="tag tag-orange" style="align-self:flex-start;">Slide · baca saja</span>
            <h3>SOP Trial Class</h3>
            <p>Alur kelas percobaan dari persiapan sampai tindak lanjut ke orang tua.</p>
            <span class="res-meta">Baca slide &#8594;</span>
          </div>
        </button>
        <button type="button" class="res-card c-blue" onclick="openSop('regular')">
          <div class="res-vis"><img class="res-tablet" src="${BR.tablet}" width="160" height="134" alt=""></div>
          <div class="res-body">
            <span class="tag tag-blue" style="align-self:flex-start;">Slide · baca saja</span>
            <h3>SOP Regular Class</h3>
            <p>Standar mengajar kelas reguler: persiapan, selama kelas, dan laporan.</p>
            <span class="res-meta">Baca slide &#8594;</span>
          </div>
        </button>
        <button type="button" class="res-card c-purple" onclick="openContacts()">
          <div class="res-vis">${art(BR.holoPurple, BR.humanoid)}</div>
          <div class="res-body">
            <span class="tag tag-purple" style="align-self:flex-start;">${saCount} cabang</span>
            <h3>Kontak SA &amp; Alamat Cabang</h3>
            <p>WhatsApp Student Advisor, ruangan, dan lokasi tiap cabang.</p>
            <span class="res-meta">Lihat kontak &#8594;</span>
          </div>
        </button>
      </div>
    </section>`;

  // Kalender Jadwal Minggu Ini (kolom kanan atas)
  const teachDays = new Set(allRows.map(r => r.cls.dayKey));
  const calDaysHtml = WEEK_DAYS.map(d => {
    const has = teachDays.has(d.key);
    const active = state.selectedDay === d.key;
    return `
      <button type="button" class="cal-day ${has ? "has-cls" : ""}" aria-pressed="${active}" onclick="toggleDayFilter('${d.key}')" title="${has ? `Filter kelas hari ${d.key}` : `Tidak ada jadwal hari ${d.key}`}">
        <span>${d.key}</span>
        <strong>${d.num}</strong>
      </button>`;
  }).join("");

  // Agenda & Kelas Mendatang (kolom kanan bawah)
  const upcomingCards = filteredRows.length ? filteredRows.map(({ cls, st }) => {
    const t = themeOf(cls);
    const num = sessionNum(cls.currentWeekSession);
    const first = st.pending[0];
    const nextMat = nextCodeOf(cls) || cls.currentWeekSession;
    const rem = reminderOf(cls, st);
    const res = rescheduleOf(cls);
    return `
      <article class="up-card ${t.c}">
        <div class="up-card-top">
          <span class="pill pill-dark">PERTEMUAN ${num}</span>
          <span class="pill pill-soft">${st.pit ? st.pit.name.replace("Laporan ", "") : cls.currentWeekSession}</span>
          <span class="tag ${rem.tone}">${esc(rem.label)}</span>
          ${res.offsetDays > 0 ? `<span class="tag tag-orange">Mundur +${res.offsetDays}h</span>` : ""}
        </div>
        <div>
          <h3>${esc(cls.code)}</h3>
          <p class="meta">${esc(cls.scheduleText)} · ${cls.students.length} murid · ${esc(cls.branch)}</p>
        </div>
        <ul class="up-tasks">
          ${st.tasks.map(k => `<li class="${k.done ? "done" : ""}">${k.done ? "✓" : "•"} <span>${esc(k.title)}</span></li>`).join("")}
        </ul>
        <div class="up-foot">
          ${st.done
            ? `<button type="button" class="btn btn-ghost btn-sm" onclick="openClass('${cls.code}', 'isi', 1)">Buka kelas</button>`
            : `<button type="button" class="btn btn-orange btn-sm" onclick="openClass('${cls.code}', 'isi', ${first.step})">Isi kelas</button>`}
          <button type="button" class="btn btn-ghost btn-sm" onclick="openRescheduleFor('${cls.code}')">Atur jadwal</button>
          <button type="button" class="btn btn-navy btn-sm desktop-only" onclick="openMateri('${esc(cls.track)}', '${esc(nextMat)}', 'detail', 'info', '${esc(cls.term)}')">Siapkan P${sessionNum(nextMat)}</button>
        </div>
      </article>`;
  }).join("") : `
    <div class="up-card c-navy">
      <p class="hint">Tidak ada jadwal kelas yang cocok dengan filter${state.selectedDay !== "ALL" ? ` hari ${state.selectedDay}` : ""}${q ? ` "${esc(q)}"` : ""}.</p>
      <button type="button" class="btn btn-ghost btn-sm" onclick="state.selectedDay='ALL'; state.searchQuery=''; document.getElementById('globalSearch').value=''; renderHome();">Tampilkan semua kelas</button>
    </div>`;

  // Kartu Kelas Mobile (khusus layar <= 900px, bersih hanya Kelasku saja)
  const mobileCards = allRows.map(({ cls, st }) => {
    const t = themeOf(cls);
    const num = sessionNum(cls.currentWeekSession);
    const sess = sessionInfo(cls, cls.currentWeekSession);
    const first = st.pending[0];
    return `
      <article class="box term-card ${t.c}">
        <div class="tc-top">
          <div class="box-pills">
            <span class="pill pill-dark">PERTEMUAN ${num}</span>
            <span class="pill pill-soft">${st.pit ? st.pit.name.replace("Laporan ", "") : cls.currentWeekSession}</span>
            <span class="pill pill-line">${esc(cls.track)} · ${esc(cls.age)}</span>
          </div>
          <h2>${esc(cls.code)}</h2>
          <p class="meta">${esc(cls.branch)} · ${esc(cls.room)}<br>${esc(cls.scheduleText)} · ${cls.students.length} murid · ${esc(cls.term)}</p>
        </div>
        <div class="tc-body">
          <div class="tc-art">${art(t.holo, t.robot)}</div>
          <div>
            <p class="tc-list-h"><img src="${BR.gearBlue}" width="22" height="25" alt="">Yang perlu dikerjakan</p>
            <ul class="todo">
              ${st.tasks.map((k, i) => `
                <li>
                  <button type="button" class="todo-btn ${k.done ? "is-done" : ""}" onclick="openClass('${cls.code}', 'isi', ${k.step})">
                    <span class="num sm ${k.done ? "done" : ""}">${k.done ? CHECK : i + 1}</span>
                    <span><strong>${esc(k.title)}</strong><span class="sub">${esc(k.sub)}</span></span>
                  </button>
                </li>`).join("")}
            </ul>
          </div>
        </div>
        <div class="tc-foot">
          <img src="${BR.trophy}" width="40" height="40" alt="">
          <div class="t">
            <strong>${sess ? esc(sess.title) : `Pertemuan ${num}`}</strong>
            <span>${st.done ? `Pertemuan ${num} sudah beres` : `${st.pending.length} dari ${st.tasks.length} belum selesai`}</span>
          </div>
          ${st.done
            ? `<button type="button" class="btn btn-ghost" onclick="openClass('${cls.code}', 'isi', 1)">Buka kelas</button>`
            : `<button type="button" class="btn btn-orange" onclick="openClass('${cls.code}', 'isi', ${first.step})">${ctaLabel(first)}</button>`}
        </div>
      </article>`;
  }).join("");

  const firstPendingRow = allRows.find(r => !r.st.done) || allRows[0];
  const heroPrimaryStep = firstPendingRow.st.pending[0] ? firstPendingRow.st.pending[0].step : 1;

  box.innerHTML = `
    <div class="home-dash">
      <div class="home-main">
        <section class="box c-navy hero-card" aria-label="Ringkasan coach">
          <div>
            <h1>Halo, <span class="accent">Coach ${esc(firstName(c))}!</span></h1>
            <p>${pending
              ? `Ada ${pending} tugas laporan minggu ini di ${allRows.length} kelas aktif. Kamu bisa langsung isi laporan kelas atau siapkan materi pertemuan berikutnya.`
              : `Semua laporan minggu ini sudah beres. Kamu bisa bersiap untuk Pertemuan ${sessionNum(nextCode)} atau cek panduan kelas.`}</p>
            <div class="hero-acts">
              <button type="button" class="btn btn-orange" onclick="openClass('${esc(firstPendingRow.cls.code)}', 'isi', ${heroPrimaryStep})">
                ${firstPendingRow.st.done ? `Buka ${esc(shortCode(firstPendingRow.cls.code))}` : `Isi ${esc(shortCode(firstPendingRow.cls.code))}`}
              </button>
              <button type="button" class="btn btn-navy desktop-only" onclick="openMateri('${esc(firstCls.track)}', '${esc(nextCode)}', 'detail', 'info', '${esc(firstCls.term)}')">
                Siapkan Materi P${sessionNum(nextCode)}
              </button>
            </div>
          </div>
          <div class="hero-art">${art(BR.holoBlue, BR.cutebot)}</div>
        </section>

        <section aria-label="Kelasku">
          <div class="sec-head">
            <h2>Kelasku</h2>
            <div class="sec-tools">
              <span class="hint">${allRows.length} kelas dipegang</span>
              <button type="button" class="btn-link" onclick="openAllClasses()">Buka semua kelas &#8594;</button>
              <span class="rail-nav desktop-only">
                <button type="button" class="rail-btn" onclick="railScroll('kelasRail', -1)" aria-label="Geser kelas ke kiri">&#8592;</button>
                <button type="button" class="rail-btn" onclick="railScroll('kelasRail', 1)" aria-label="Geser kelas ke kanan">&#8594;</button>
              </span>
            </div>
          </div>
          <div class="rail" id="kelasRail" tabindex="0" aria-label="Daftar kelasku, geser ke kanan untuk kelas lainnya">${progCards}</div>
        </section>

        ${kurikulumRow}

        ${pendukungRow}
      </div>

      <aside class="home-side" aria-label="Jadwal dan daftar kelas">
        <section class="cal-card" aria-label="Jadwal minggu ini">
          <div class="cal-head">
            <h2>Jadwal Minggu Ini</h2>
            <span class="tag tag-blue">${new Date().toLocaleDateString("id-ID", { month: "short", year: "numeric" })}</span>
          </div>
          <div class="cal-days">${calDaysHtml}</div>
          ${state.selectedDay !== "ALL" ? `<button type="button" class="btn-link" style="margin-top:8px;font-size:.8rem;" onclick="toggleDayFilter('${state.selectedDay}')">Reset filter hari (${state.selectedDay})</button>` : ""}
        </section>

        <section aria-label="Agenda dan kelas mendatang">
          <div class="sec-head">
            <h2>Agenda &amp; Tugas Kelas</h2>
          </div>
          <div class="up-stack">${upcomingCards}</div>
        </section>
      </aside>
    </div>

    <div class="mobile-home-only">
      <div class="m-home-head">
        <h1>Halo, Coach ${esc(firstName(c))}!</h1>
        <p>${pending ? "Ini pekerjaan kelas minggu ini. Mulai dari tombol oranye di tiap kartu." : "Semua laporan minggu ini sudah beres. Terima kasih!"}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;" class="c-navy">
          <span class="pill pill-dark">${pending ? `${pending} pekerjaan belum selesai` : "Semua beres"}</span>
          <span class="pill pill-soft">${allRows.length} kelas aktif</span>
        </div>
      </div>
      <div class="m-home-cards">${mobileCards}</div>
      ${mobileMenu(c)}
    </div>`;
}

/* ==========================================================================
   Beranda: rail kelas, popup semua kelas, viewer SOP, kontak SA
   ========================================================================== */

// pub (ID Publish to web) diisi saat login dari SSOT 4 > Dashboard_Config. Edit di sheet, bukan di sini.
const SOP_DECKS = {
  trial: { title: "SOP Trial Class", id: "1qseHfpPs1flAK2T6pditLXZyY42FYiTIwBqdBphZVRo", pub: "" },
  regular: { title: "SOP Regular Class", id: "1LCcBtAvb9Hrc7Fqpo7MQo120t3oLvR8iTLprOhZX5Lk", pub: "" }
};

// Diisi saat login dari SSOT 4 > CRC_Branches kolom Alamat (lihat applyLive di crc-live.claude.js).
const BRANCH_ADDRESS = {};

let modalReturnFocus = null;

// Cabang untuk kontak: tanpa HQ, cabang aktif di atas.
function saBranchKeys() {
  const isActive = k => { const b = BRANCHES.find(x => x.name === BRANCH_SA[k].full); return !b || b.status === "Active"; };
  return Object.keys(BRANCH_SA).filter(k => BRANCH_SA[k].full !== "HQ").sort((a, b) => isActive(b) - isActive(a));
}

function openModal(html, cls) {
  closeModal(true);
  modalReturnFocus = document.activeElement;
  const root = document.createElement("div");
  root.id = "modalRoot";
  root.className = `modal-root ${cls || ""}`;
  root.innerHTML = `<div class="modal-backdrop" onclick="closeModal()"></div>${html}`;
  document.body.appendChild(root);
  document.body.classList.add("modal-open");
  const first = root.querySelector("[data-autofocus]");
  if (first) first.focus();
  document.addEventListener("keydown", modalKeys);
}

function closeModal(silent) {
  const root = document.getElementById("modalRoot");
  if (!root) return;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  root.remove();
  document.body.classList.remove("modal-open");
  document.removeEventListener("keydown", modalKeys);
  if (!silent && modalReturnFocus && document.contains(modalReturnFocus)) modalReturnFocus.focus();
}

function modalKeys(e) {
  if (e.key === "Escape") closeModal();
}

function railScroll(id, dir) {
  const el = document.getElementById(id);
  if (!el) return;
  const card = el.querySelector(":scope > *");
  const step = card ? card.getBoundingClientRect().width + 16 : 300;
  el.scrollBy({ left: dir * step, behavior: "smooth" });
}

function openAllClasses() {
  const c = COACHES[state.coachKey];
  const rows = c.classes.map(code => ({ cls: CLASSES[code], st: weekStatus(CLASSES[code]) }));
  const items = rows.map(({ cls, st }) => {
    const t = themeOf(cls);
    const num = sessionNum(cls.currentWeekSession);
    const sess = sessionInfo(cls, cls.currentWeekSession);
    const done = st.tasks.filter(x => x.done).length;
    const first = st.pending[0];
    return `
      <li>
        <button type="button" class="all-cls ${t.c}" onclick="closeModal(true); openClass('${esc(cls.code)}', 'isi', ${first ? first.step : 1})">
          <span class="prog-ic">${esc(t.short)}</span>
          <span class="all-cls-main">
            <strong>${esc(cls.code)}</strong>
            <small>${esc(cls.track)} · ${esc(cls.scheduleText)} · ${cls.students.length} murid</small>
            <small>P${num}${sess ? ` · ${esc(sess.title)}` : ""}</small>
          </span>
          <span class="all-cls-end">
            <span class="tag ${st.done ? "tag-green" : "tag-orange"}">${st.done ? "Beres" : `${done}/${st.tasks.length} laporan`}</span>
            <span class="all-cls-go">Buka &#8594;</span>
          </span>
        </button>
      </li>`;
  }).join("");
  openModal(`
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-head">
        <h2 id="modalTitle">Semua kelasku <span class="hint">${rows.length} kelas</span></h2>
        <button type="button" class="btn btn-ghost btn-sm" data-autofocus onclick="closeModal()">Tutup</button>
      </div>
      <ul class="all-cls-list">${items}</ul>
    </div>`);
}

function openSop(key) {
  const d = SOP_DECKS[key];
  if (!d) return;
  const viewUrl = d.pub
    ? `https://docs.google.com/presentation/d/e/${d.pub}/embed?start=false&loop=false&delayms=3000`
    : `https://docs.google.com/presentation/d/${d.id}/preview`;
  openModal(`
    <div class="modal-card sop-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-head">
        <h2 id="modalTitle">${esc(d.title)} <span class="hint">baca saja</span></h2>
        <div class="modal-head-acts">
          <button type="button" class="btn btn-ghost btn-sm" onclick="sopFullscreen()">Layar penuh</button>
          <button type="button" class="btn btn-navy btn-sm" data-autofocus onclick="closeModal()">Tutup</button>
        </div>
      </div>
      <iframe class="sop-frame" src="${viewUrl}" title="${esc(d.title)}" allowfullscreen referrerpolicy="no-referrer"></iframe>
      <p class="sop-note">Pakai panah di bawah slide atau tombol panah keyboard untuk maju dan mundur. Tautan di dalam slide bisa diklik.</p>
    </div>`, "is-sop");
}

function sopFullscreen() {
  const card = document.querySelector("#modalRoot .sop-card");
  if (card && card.requestFullscreen) card.requestFullscreen().catch(() => toast("Layar penuh tidak bisa dibuka di browser ini."));
}

function openContacts() {
  const items = saBranchKeys().map(name => {
    const sa = BRANCH_SA[name];
    const br = BRANCHES.find(b => b.name === sa.full) || {};
    const addr = BRANCH_ADDRESS[name] || "";
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Code & Robo Champs ${sa.full}`)}`;
    const inactive = br.status && br.status !== "Active";
    return `
      <li class="contact-item">
        <div class="contact-top">
          <h3>${esc(sa.full)}</h3>
          ${inactive ? `<span class="tag tag-grey">Tidak aktif</span>` : ""}
        </div>
        <dl class="contact-meta">
          <div><dt>SA</dt><dd>${esc(sa.sa)}</dd></div>
          <div><dt>WhatsApp</dt><dd>+${esc(sa.phone)}</dd></div>
          ${br.room ? `<div><dt>Ruangan</dt><dd>${esc(br.room)}</dd></div>` : ""}
          ${addr ? `<div class="contact-addr"><dt>Alamat</dt><dd>${esc(addr)}</dd></div>` : ""}
        </dl>
        <div class="contact-acts">
          <a class="btn btn-green btn-sm" href="${waSaHref(name, `Halo kak ${sa.sa}, saya Coach dari CRC ingin koordinasi terkait kelas ${name}.`)}" target="_blank" rel="noopener">Hubungi via WA</a>
          <a class="btn btn-ghost btn-sm" href="${mapsUrl}" target="_blank" rel="noopener">Lihat lokasi di Maps</a>
        </div>
      </li>`;
  }).join("");
  openModal(`
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-head">
        <h2 id="modalTitle">Kontak SA &amp; Alamat Cabang</h2>
        <button type="button" class="btn btn-ghost btn-sm" data-autofocus onclick="closeModal()">Tutup</button>
      </div>
      <p class="modal-sub">Hubungi SA cabang bila ada murid Belum Absen di SCMS atau perlu menyesuaikan jadwal libur.</p>
      <ul class="contact-list">${items}</ul>
    </div>`);
}

/* ==========================================================================
   Katalog Kurikulum & Detail Pertemuan (Ala RGC + Gaya Brosur CRC, Desktop Only)
   ========================================================================== */

function matDots(s) {
  const m = materials(s);
  return `<span class="mat-dots" aria-label="Bahan tersedia">
    <i class="${m.lp ? "on" : ""}">LP</i>
    <i class="${m.deck ? "on" : ""}">Deck</i>
    <i class="${m.kartu ? "on" : ""}">Kartu</i>
  </span>`;
}

function markTags(band, term, code) {
  return classMarks(band, term, code).map(({ cls, kind }) =>
    `<span class="tag ${kind === "next" ? "tag-orange" : "tag-blue"}">${kind === "next" ? "Berikutnya" : "Minggu ini"} · ${esc(shortCode(cls.code))}</span>`).join(" ");
}

function deckEmbed(url) {
  const m = url.match(/\/presentation\/d\/([\w-]+)/);
  return m ? `https://docs.google.com/presentation/d/${m[1]}/embed?start=false&loop=false` : url;
}
function folderEmbed(url) {
  const m = url.match(/\/folders\/([\w-]+)/);
  return m ? `https://drive.google.com/embeddedfolderview?id=${m[1]}#grid` : url;
}
function openNewTab(url, label = "Buka di tab baru") {
  return `<a class="btn btn-ghost btn-sm" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`;
}

function renderMateri() {
  const box = document.getElementById("materiContent");
  if (!box) return;

  if (isMobileView()) {
    box.innerHTML = `
      <div id="materiMobileGuard" class="box c-navy mat-empty">
        <img src="${BR.tablet}" width="160" height="134" alt="" aria-hidden="true">
        <h1>Materi Mengajar hanya tersedia di desktop</h1>
        <p>Di HP, Ruang Coach difokuskan untuk membuka kelas dan mengirim laporan. Buka dashboard ini lewat laptop atau desktop untuk mengakses katalog kurikulum, Lesson Plan, Deck, dan Kartu Tantangan.</p>
        <button type="button" class="btn btn-navy" onclick="goView('home')">Kembali ke Kelasku</button>
      </div>`;
    return;
  }

  const cBand = bandColor(mat.band);
  const sessions = typeof MATERI !== "undefined" ? ((MATERI[mat.band] || {})[mat.term] || {}) : {};
  const q = state.searchQuery;

  if (mat.mode === "catalog") {
    const groups = {};
    Object.keys(sessions).sort().forEach(code => {
      const s = sessions[code];
      if (q && !s.title.toLowerCase().includes(q) && !s.misi.toLowerCase().includes(q) && !code.toLowerCase().includes(q)) return;
      (groups[s.misi] = groups[s.misi] || []).push(code);
    });

    const misiHtml = Object.keys(groups).map(misi => `
      <section class="misi-block">
        <div class="misi-divider">
          <h2>${esc(misi)} · Pertemuan ${groups[misi].map(sessionNum).join(", ")}</h2>
          <div class="line" aria-hidden="true"></div>
        </div>
        <div class="sess-grid ${cBand}">
          ${groups[misi].map(code => {
            const s = sessions[code];
            const marks = markTags(mat.band, mat.term, code);
            const snippet = (s.los && s.los[0]) || (s.target && s.target[0]) || "Klik untuk melihat tujuan, alur mengajar, Lesson Plan, Deck, dan Kartu Tantangan.";
            const pic = sessArt(mat.band, mat.term, code);
            return `
            <button type="button" class="sess-card ${marks ? "is-mark" : ""}" onclick="openSessionDetail('${code}')">
              <div class="sess-vis">
                <img src="${pic}" width="560" height="420" alt="" loading="lazy" onerror="this.parentNode.classList.add('is-empty');this.remove()">
                <span class="sess-vis-num" aria-hidden="true">${sessionNum(code)}</span>
                <span class="num sm">${sessionNum(code)}</span>
                ${marks ? `<div class="sess-vis-tags">${marks}</div>` : ""}
              </div>
              <div class="sess-body">
                <span class="sess-code">${esc(s.code)}</span>
                <h3>${esc(s.title)}</h3>
                <p>${esc(snippet)}</p>
                <div class="sess-card-foot">
                  ${matDots(s)}
                  <span class="sess-go">Detail pertemuan &#8594;</span>
                </div>
              </div>
            </button>`;
          }).join("")}
        </div>
      </section>`).join("");

    box.innerHTML = `
      <div class="box ${cBand} mat-head-box">
        <div class="mat-head-top">
          <div>
            <span class="pill pill-dark" style="margin-bottom:8px;">Katalog Kurikulum · SSOT1</span>
            <h1>Materi Mengajar ${esc(mat.band)}</h1>
            <p class="box-sub">Pilih program dan term di bawah, lalu klik kartu pertemuan untuk membuka detail materi, Lesson Plan, Deck, dan Kartu Tantangan.</p>
            ${Object.values(sessions).some(x => x.draft) ? '<p class="mat-draft-note">Target pertemuan di term ini masih draf dan belum lulus pilot.</p>' : ""}
          </div>
          <figure class="mat-term-art">
            <img src="${termArt(mat.band, mat.term).img}" width="560" height="450" alt="Ilustrasi robot ${esc(mat.band)} ${esc(mat.term)}: ${esc(termArt(mat.band, mat.term).robot)}">
            <figcaption><strong>${esc(mat.term)}</strong> · ${esc(termArt(mat.band, mat.term).robot)}</figcaption>
          </figure>
          <div class="mat-filters">
            <div class="seg" role="group" aria-label="Pilih Program">
              ${["Builder", "Engineer"].map(b => `<button type="button" class="${b === "Builder" ? "g-alpha" : "g-beta"}" aria-pressed="${mat.band === b}" onclick="setBand('${b}')">${b}</button>`).join("")}
            </div>
          </div>
        </div>
        <div class="term-pills" role="group" aria-label="Pilih Term">
          ${TERMS.map(t => {
            const ok = hasTermData(mat.band, t);
            return `<button type="button" class="term-pill" aria-pressed="${mat.term === t}" ${ok ? "" : 'disabled title="Data term ini belum masuk dari SSOT1"'} onclick="setTerm('${t}')"><img src="${termArt(mat.band, t).img}" width="36" height="28" alt="" aria-hidden="true">${t}</button>`;
          }).join("")}
        </div>
      </div>
      ${misiHtml || `<div class="mat-empty"><h2>Tidak ada pertemuan yang cocok</h2><p>Coba hapus kata kunci pencarian "${esc(q)}".</p></div>`}`;
    return;
  }

  // Mode Detail Pertemuan (seperti SessionDetailModal RGC, tampil lega di layar penuh!)
  const s = matSession(mat.band, mat.term, mat.code);
  const n = sessionNum(mat.code);
  const m = materials(s);

  const tabs = DETAIL_TABS.map(t => {
    const ok = t.key === "info" || (t.key === "lp" ? m.lp : (m.deck || m.kartu));
    return `<button type="button" role="tab" class="det-tab ${ok ? "" : "is-missing"}" aria-selected="${mat.tab === t.key}" onclick="setMatTab('${t.key}')">
      ${t.label}${ok ? "" : ' <small>(belum ada)</small>'}</button>`;
  }).join("");

  let bodyHtml = "";
  if (!s) {
    bodyHtml = `<div class="mat-empty"><img src="${BR.tablet}" width="160" height="134" alt="" aria-hidden="true"><h2>Materi belum tersedia</h2><p>Data sesi ini belum masuk dari SSOT1.</p></div>`;
  } else if (mat.tab === "info") {
    const list = (arr, tag) => arr.length ? `<${tag}>${arr.map(x => `<li>${esc(x)}</li>`).join("")}</${tag}>` : '<p class="hint">Belum diisi di SSOT1.</p>';
    const kits = kitItemsFor(mat.band, mat.code);
    const checkedCount = kits.filter((_, i) => state.kitChecked[`${mat.band}:${mat.code}:${i}`]).length;
    const seg = PACE_SEGMENTS[state.timer.segIdx] || PACE_SEGMENTS[0];
    bodyHtml = `
      <div class="box ${cBand}">
        <div class="info-grid">
          <div class="inner"><h2>Tujuan pertemuan</h2>${list(s.los, "ul")}</div>
          <div class="inner target"><h2>Misi hari ini</h2>${list(s.target, "ul")}</div>
          <div class="inner wide"><h2>Alur pertemuan</h2>${list(s.alur, "ol")}</div>
        </div>
        <div class="kit-timer-grid">
          <div class="inner">
            <div class="kit-head">
              <h2>Checklist Kit &amp; Alat</h2>
              <span class="tag ${checkedCount === kits.length ? "tag-green" : "tag-blue"}">${checkedCount}/${kits.length} siap</span>
            </div>
            <div class="kit-list">
              ${kits.map((item, i) => {
                const key = `${mat.band}:${mat.code}:${i}`;
                const on = !!state.kitChecked[key];
                return `<label class="kit-item ${on ? "is-checked" : ""}">
                  <input type="checkbox" ${on ? "checked" : ""} onchange="toggleKit('${key}')">
                  <span>${esc(item)}</span>
                </label>`;
              }).join("")}
            </div>
          </div>
          <div class="inner timer-card">
            <div class="kit-head" style="margin-bottom:0;">
              <h2>Timer Pacing 90 Menit</h2>
              <span class="tag tag-orange">${esc(seg.label)}</span>
            </div>
            <div class="timer-segs" role="group" aria-label="Pilih segmen kelas">
              ${PACE_SEGMENTS.map((p, i) => `<button type="button" class="timer-seg" aria-pressed="${state.timer.segIdx === i}" onclick="selectTimerSeg(${i})">${esc(p.label)} · ${p.mins}m</button>`).join("")}
            </div>
            <div class="timer-display">
              <div>
                <div id="timerClock" class="timer-clock">${fmtClock(state.timer.secLeft)}</div>
                <p id="timerPhaseLbl" class="timer-phase-lbl">Sesi aktif: ${esc(seg.label)} (${seg.mins} menit)</p>
              </div>
              <div class="timer-acts">
                <button type="button" id="timerToggleBtn" class="btn btn-navy btn-sm" onclick="toggleTimer()">${state.timer.running ? "Jeda" : "Mulai"}</button>
                <button type="button" class="btn btn-ghost btn-sm" onclick="resetTimer()">Reset</button>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  } else if (mat.tab === "lp") {
    const url = s.lp[mat.lang] || s.lp.id || s.lp.en;
    bodyHtml = !url
      ? `<div class="mat-empty"><img src="${BR.tablet}" width="160" height="134" alt="" aria-hidden="true"><h2>Lesson plan belum tersedia</h2><p>Di SSOT1, link hanya diisi setelah materinya final dan dicek tim kurikulum.</p></div>`
      : `<div class="box ${cBand}">
          <div class="viewer-bar">
            <div class="seg" role="group" aria-label="Bahasa lesson plan">
              <button type="button" class="g-alpha" aria-pressed="${mat.lang === "id"}" ${s.lp.id ? "" : "disabled"} onclick="setMatLang('id')">Indonesia</button>
              <button type="button" class="g-beta" aria-pressed="${mat.lang === "en"}" ${s.lp.en ? "" : "disabled"} onclick="setMatLang('en')">English</button>
            </div>
            ${s.lpOld ? '<span class="tag tag-orange">Versi lama, belum disesuaikan dengan deck</span>' : '<span class="tag tag-green">Versi terbaru</span>'}
            <span id="iframeStatus" class="tag tag-blue">Memuat dokumen...</span>
            ${openNewTab(url)}
          </div>
          <iframe class="viewer lp-frame" src="${esc(url)}" title="Lesson plan ${esc(s.code)}" onload="document.getElementById('iframeStatus')?.remove()"></iframe>
        </div>`;
  } else {
    bodyHtml = (!s.deck && !s.card && !s.printables)
      ? `<div class="mat-empty"><img src="${BR.tablet}" width="160" height="134" alt="" aria-hidden="true"><h2>Deck &amp; Kartu belum tersedia</h2><p>Di SSOT1, link hanya diisi setelah materinya final dan dicek tim kurikulum.</p></div>`
      : `<div class="box ${cBand}">
          ${s.deck ? `<div class="viewer-bar"><strong>Deck Presentasi</strong><span class="hint">Tampil kalau browser login Google email Akademia.</span>${openNewTab(s.deck)}</div>
            <iframe class="viewer deck-frame" src="${esc(deckEmbed(s.deck))}" title="Deck ${esc(s.code)}" allowfullscreen></iframe>` : ""}
          ${s.card ? `<div class="viewer-bar" style="margin-top:${s.deck ? 20 : 0}px;"><strong>Kartu Tantangan</strong>${openNewTab(s.card, "Buka kartu di tab baru")}</div>
            <iframe class="viewer lp-frame" src="${esc(s.card)}" title="Kartu tantangan ${esc(s.code)}"></iframe>` : ""}
          ${s.printables ? `<div class="viewer-bar" style="margin-top:20px;"><strong>File Cetak (Printables)</strong>${openNewTab(s.printables, "Buka folder")}</div>
            <iframe class="viewer folder-frame" src="${esc(folderEmbed(s.printables))}" title="Printables ${esc(s.code)}"></iframe>` : ""}
        </div>`;
  }

  box.innerHTML = `
    <div class="box ${cBand}">
      <div class="det-head-row">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" onclick="backToCatalog()">&#8592; Semua Pertemuan</button>
          <span class="pill pill-dark">Robotics ${esc(mat.band)} · ${esc(mat.term)}</span>
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-ghost btn-sm" ${n <= 1 ? "disabled" : ""} onclick="stepMateri(-1)">&#8249; P${n - 1 || ""}</button>
          <button type="button" class="btn btn-ghost btn-sm" ${n >= 12 ? "disabled" : ""} onclick="stepMateri(1)">P${n < 12 ? n + 1 : ""} &#8250;</button>
        </div>
      </div>
      <div class="det-title-row">
        <span class="num">${n}</span>
        <div>
          <p class="det-kicker">${s ? esc(s.misi) : ""} · Pertemuan ${n} · <code>${s ? esc(s.code) : ""}</code></p>
          <h1>${s ? esc(s.title) : `Pertemuan ${n}`}</h1>
          <div style="margin-top:6px;">${markTags(mat.band, mat.term, mat.code)}</div>
        </div>
      </div>
      <div class="det-tabs" role="tablist" aria-label="Bahan pertemuan">${tabs}</div>
    </div>
    <div style="margin-top:22px;">${bodyHtml}</div>`;
}

/* ==========================================================================
   Pendukung Mengajar (Desktop Only)
   ========================================================================== */

function renderPendukung() {
  const box = document.getElementById("pendukungContent");
  if (!box) return;


  box.innerHTML = `
    <div class="box c-orange">
      <div class="det-head-row">
        <button type="button" class="btn btn-ghost btn-sm" onclick="goView('home')">&#8592; Beranda</button>
        <span class="pill pill-dark">Standar Operasional Coach</span>
      </div>
      <h1 class="box-title">Pendukung Mengajar &amp; Standar Laporan</h1>
      <p class="box-sub">Acuan cepat skala penilaian grup, jadwal Pit-Stop per mission, dan aturan pengingat pasca-kelas.</p>
    </div>

    <div class="box c-navy" style="margin-top:24px;">
      <div class="panel-head">
        <span class="num">1</span>
        <div><h2>Skala Penilaian Kelompok (1 sampai 5)</h2><p>Baseline sehat berada di level 3 (Sesuai Target). Kalimat pesan WA orang tua tersusun otomatis dari pilihan ini.</p></div>
      </div>
      <div class="supp-grid">
        ${Object.keys(RUBRIC_5).map(k => `
          <article class="supp-item">
            <h3>${esc(RUBRIC_5[k].label)}</h3>
            <p>${esc(RUBRIC_5[k].wa)}</p>
          </article>`).join("")}
      </div>
    </div>

    <div class="box c-purple" style="margin-top:24px;">
      <div class="panel-head">
        <span class="num">2</span>
        <div><h2>Jadwal Pit-Stop &amp; Eskalasi Pengingat</h2><p>Laporan orang tua dikirim 4 kali di akhir tiap mission, bukan di P4/P8.</p></div>
      </div>
      <div class="supp-grid">
        <article class="supp-item">
          <h3>Jadwal Laporan Orang Tua</h3>
          <ul>
            <li><strong>Pit-Stop #1 (Pertemuan 3):</strong> Akhir Misi 1 (HTML + NPS Gate)</li>
            <li><strong>Pit-Stop #2 (Pertemuan 6):</strong> Akhir Misi 2 (HTML + NPS Gate)</li>
            <li><strong>Pit-Stop #3 (Pertemuan 9):</strong> Akhir Misi 3 (HTML + NPS Gate)</li>
            <li><strong>Final (Pertemuan 12):</strong> PDF A4 Showcase + Kesiapan Lomba</li>
          </ul>
        </article>
        <article class="supp-item">
          <h3>Pengingat Kepatuhan Laporan</h3>
          <ul>
            <li><strong>+5 jam</strong> setelah kelas selesai: pengingat pertama ke Coach</li>
            <li><strong>+1 hari</strong> belum terisi: pengingat kedua</li>
            <li><strong>+5 hari</strong> belum beres: eskalasi ke tim Curriculum</li>
          </ul>
        </article>
        <article class="supp-item">
          <h3>Observasi Harian Murid</h3>
          <ul>
            <li>Wajib diisi untuk murid berstatus Hadir / Belum Absen di SCMS.</li>
            <li>Isi Peran, Kemandirian, Kolaborasi, Kekuatan, dan Catatan singkat.</li>
            <li>Di sesi challenge (P3, P6, P9, P12), tambahkan pilihan Pemahaman Challenge.</li>
          </ul>
        </article>
      </div>
    </div>

    <div class="box c-green" style="margin-top:24px;">
      <div class="panel-head">
        <span class="num">3</span>
        <div><h2>Direktori Student Advisor (SA) 5 Cabang</h2><p>Hubungi SA cabang langsung via WhatsApp bila ada murid Belum Absen di SCMS atau penyesuaian jadwal libur.</p></div>
      </div>
      <div class="supp-grid">
        ${Object.keys(BRANCH_SA).map(name => {
          const sa = BRANCH_SA[name];
          return `
          <article class="supp-item">
            <h3>${esc(sa.full)}</h3>
            <p style="margin-bottom:10px;">SA: <strong>${esc(sa.sa)}</strong><br><small style="color:var(--ink-3);">WA: +${esc(sa.phone)}</small></p>
            <a class="btn btn-green btn-sm" href="${waSaHref(name, `Halo kak ${sa.sa}, saya Coach dari CRC ingin koordinasi terkait kelas ${name}.`)}" target="_blank" rel="noopener">Hubungi SA via WA</a>
          </article>`;
        }).join("")}
      </div>
    </div>`;
}

/* ==========================================================================
   Ketersediaan Mengajar & Badge Coach (SSOT 2: Coach_Availability + Data_Coach O–S)
   ========================================================================== */
function toMin(t) { const [h, m] = String(t).split(":").map(Number); return h * 60 + m; }
function branchOf(name) { return BRANCHES.find(b => b.name === name) || { name, short: name, status: "Inactive", regular: [], extra: [] }; }
function activeBranches() { return BRANCHES.filter(b => b.status === "Active"); }
function fmtDate(iso) { return iso ? new Date(iso + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-"; }
function daysSince(iso) { return iso ? Math.floor((Date.now() - new Date(iso + "T00:00:00").getTime()) / 86400000) : null; }

function availStatus(c) {
  if (!c.avail || !c.avail.length || !c.availUpdated) return { key: "none", label: "Belum diisi", pill: "pill-dark c-orange" };
  const d = daysSince(c.availUpdated);
  if (d > AVAIL_STALE_DAYS) return { key: "stale", label: "Perlu dicek ulang", pill: "pill-dark c-orange", days: d };
  return { key: "fresh", label: "Terbaru", pill: "pill-soft c-green", days: d };
}

function prioOf(badge) {
  if (!badge || badge.micro === "" || badge.micro == null || badge.live === "" || badge.live == null) return null;
  const row = PRIO_ROWS.find(r => badge.live >= r.min) || PRIO_ROWS[3];
  return { num: badge.micro >= 3 ? row.hi : row.lo, row, high: badge.micro >= 3 };
}

// Jadwal kelas coach sendiri, dipakai untuk menandai slot yang sudah terisi.
function classSlots(c) {
  return c.classes.map(code => {
    const cls = CLASSES[code];
    const m = cls.scheduleText.match(/^(\S+),\s*(\d\d:\d\d)\s*-\s*(\d\d:\d\d)/);
    return m ? { code, day: m[1], start: m[2], end: m[3] } : null;
  }).filter(Boolean);
}

function slotNotes(c, slot) {
  const notes = [];
  const clash = classSlots(c).filter(k => k.day === slot.day && toMin(k.start) < toMin(slot.end) && toMin(k.end) > toMin(slot.start));
  if (clash.length) notes.push(`<span class="tag tag-orange">Ada kelasmu ${clash.map(k => `<span class="nw">${k.start}–${k.end}</span>`).join(", ")}</span>`);
  const b = branchOf(slot.branch);
  if (b.status !== "Active") notes.push(`<span class="tag tag-grey">Cabang sedang tidak aktif</span>`);
  else if (![...b.regular, ...b.extra].includes(slot.day)) notes.push(`<span class="tag tag-grey">Cabang ini buka ${esc(b.regular.join(" & "))}</span>`);
  return notes.join("");
}

function addAvailSlot() {
  const c = COACHES[state.coachKey];
  const v = id => document.getElementById(id).value;
  const slot = { day: v("avDay"), start: v("avStart"), end: v("avEnd"), branch: v("avBranch") };
  if (toMin(slot.end) <= toMin(slot.start)) {
    state.availError = "Jam selesai harus setelah jam mulai.";
  } else if (c.avail.some(x => x.day === slot.day && x.branch === slot.branch && toMin(x.start) < toMin(slot.end) && toMin(x.end) > toMin(slot.start))) {
    state.availError = `Slot ini bertabrakan dengan slot ${slot.day} lain di cabang yang sama.`;
  } else {
    state.availError = "";
    c.avail.push(slot);
    c.avail.sort((a, b) => DAYS_FULL.indexOf(a.day) - DAYS_FULL.indexOf(b.day) || toMin(a.start) - toMin(b.start));
    state.availDirty = true;
    toast(`Slot ${slot.day} ${slot.start}–${slot.end} ditambahkan. Jangan lupa simpan.`);
  }
  renderKetersediaan();
  if (state.availError) document.getElementById("avError").focus();
}

function removeAvailSlot(i) {
  const c = COACHES[state.coachKey];
  const [gone] = c.avail.splice(i, 1);
  state.availDirty = true;
  state.availError = "";
  render();
  toast(`Slot ${gone.day} ${gone.start}–${gone.end} dihapus. Jangan lupa simpan.`);
}

function saveAvail() {
  const c = COACHES[state.coachKey];
  c.availUpdated = new Date().toISOString().slice(0, 10);
  state.availDirty = false;
  render();
  toast(c.avail.length ? "Ketersediaan tersimpan. Tim Ops cabang bisa melihat jadwal barumu." : "Tersimpan. Kamu belum punya slot mengajar.");
}

function renderKetersediaan() {
  const box = document.getElementById("ketersediaanContent");
  if (!box) return;
  const c = COACHES[state.coachKey];
  const st = availStatus(c);
  const prio = prioOf(c.badge);
  const picked = [...new Set(c.avail.map(x => x.branch))].map(branchOf);
  const opts = (list, sel) => list.map(o => `<option value="${esc(o.v ?? o)}" ${(o.v ?? o) === sel ? "selected" : ""}>${esc(o.t ?? o)}</option>`).join("");

  const notice = st.key === "stale"
    ? `<div class="av-notice" role="note"><strong>Sudah ${st.days} hari sejak terakhir diperbarui.</strong> Ketersediaan dicek ulang tiap 3 bulan. Kalau jadwalmu masih sama, cukup tekan Simpan.</div>`
    : st.key === "none"
      ? `<div class="av-notice" role="note"><strong>Kamu belum mengisi ketersediaan.</strong> Tambahkan minimal satu slot supaya tim Ops bisa menjadwalkanmu.</div>`
      : "";

  const week = DAYS_FULL.map(day => {
    const slots = c.avail.map((x, i) => ({ ...x, i })).filter(x => x.day === day);
    const isWeekend = day === "Sabtu" || day === "Minggu";
    return `
      <li class="av-day ${slots.length ? "has" : ""}">
        <div class="av-day-name"><strong>${day}</strong>${isWeekend ? "" : `<small>Activation / kelas khusus</small>`}</div>
        <div class="av-slots">
          ${slots.length ? slots.map(x => `
            <div class="av-slot">
              <div class="av-slot-txt">
                <strong>${x.start}–${x.end}</strong>
                <span>${esc(branchOf(x.branch).short)}</span>
                ${slotNotes(c, x)}
              </div>
              <button type="button" class="av-del" onclick="removeAvailSlot(${x.i})" aria-label="Hapus slot ${day} ${x.start}–${x.end} di ${esc(branchOf(x.branch).short)}">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5.5 5.5l9 9m0-9-9 9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
              </button>
            </div>`).join("") : `<span class="av-none">Tidak tersedia</span>`}
        </div>
      </li>`;
  }).join("");

  const prioTable = `
    <table class="prio-table">
      <caption class="sr-only">Cara menentukan PRIO dari nilai microteaching dan live test</caption>
      <thead><tr><th scope="col">Live test</th><th scope="col">Microteaching ≥ 3</th><th scope="col">Microteaching &lt; 3</th></tr></thead>
      <tbody>
        ${PRIO_ROWS.map(r => `
          <tr class="${prio && prio.row === r ? "is-me" : ""}">
            <th scope="row">${r.range}</th>
            <td class="${prio && prio.row === r && prio.high ? "is-me-cell" : ""}">PRIO ${r.hi}</td>
            <td class="${prio && prio.row === r && !prio.high ? "is-me-cell" : ""}">PRIO ${r.lo}</td>
          </tr>`).join("")}
      </tbody>
    </table>`;

  box.innerHTML = `
    <div class="avail-layout">
      <section class="box c-blue" aria-labelledby="avTitle">
        <div class="box-pills">
          <span class="pill pill-dark">Ketersediaan Mengajar</span>
          <span class="pill ${st.pill}">${esc(st.label)}</span>
        </div>
        <h1 id="avTitle" class="box-title">Kapan dan di cabang mana kamu bisa mengajar?</h1>
        <p class="box-sub">Tim Ops memakai data ini saat membuka kelas baru atau mencari coach pengganti. Semua jam dalam WIB.</p>
        ${notice}

        <div class="inner av-form">
          <h2 class="av-h">Tambah slot</h2>
          <div class="av-fields">
            <div class="field"><label for="avDay">Hari</label><select id="avDay" class="control">${opts(DAYS_FULL, "Sabtu")}</select></div>
            <div class="field"><label for="avStart">Mulai</label><select id="avStart" class="control">${opts(TIME_OPTS, "09:00")}</select></div>
            <div class="field"><label for="avEnd">Selesai</label><select id="avEnd" class="control">${opts(TIME_OPTS, "12:00")}</select></div>
            <div class="field av-branch"><label for="avBranch">Cabang</label><select id="avBranch" class="control">${opts(activeBranches().map(b => ({ v: b.name, t: b.name })), (activeBranches()[0] || {}).name)}</select></div>
          </div>
          <p id="avError" class="av-error" tabindex="-1" role="alert">${esc(state.availError)}</p>
          <div class="av-form-foot">
            <p class="hint">Kelas reguler hanya Sabtu dan Minggu. Isi hari kerja kalau kamu bisa ikut activation atau kelas khusus.</p>
            <button type="button" class="btn btn-navy" onclick="addAvailSlot()">Tambah slot</button>
          </div>
        </div>

        <h2 class="av-h" style="margin-top:22px;">Jadwal tersedia per minggu</h2>
        <ul class="av-week">${week}</ul>

        <div class="av-foot">
          <div>
            <p class="av-foot-t">${picked.length ? `Cabang pilihanmu: ${picked.map(b => `<span class="tag tag-blue">${esc(b.short)}</span>`).join(" ")}` : "Belum ada cabang yang dipilih."}</p>
            <p class="hint">${c.availUpdated ? `Terakhir disimpan ${fmtDate(c.availUpdated)}` : "Belum pernah disimpan"}${state.availDirty ? " · Ada perubahan yang belum disimpan" : ""}</p>
          </div>
          <button type="button" class="btn btn-orange" onclick="saveAvail()" ${state.availDirty || st.key === "stale" ? "" : "disabled"}>${st.key === "stale" && !state.availDirty ? "Jadwal masih sama, simpan" : "Simpan ketersediaan"}</button>
        </div>
      </section>

      <section class="box c-purple badge-box" aria-labelledby="bdTitle">
        <div class="box-pills"><span class="pill pill-dark">Badge Coach</span></div>
        <h2 id="bdTitle" class="sr-only">Badge coach</h2>
        <p class="prio-big ${prio ? "sticker" : ""}">${prio ? `PRIO ${prio.num}` : "Belum dinilai"}</p>
        ${prio ? `
          <dl class="bd-facts">
            <div><dt>Microteaching</dt><dd>${esc(c.badge.micro)} <small>/ 5</small></dd></div>
            <div><dt>Live test</dt><dd>${esc(c.badge.live)} <small>/ 100</small></dd></div>
            <div class="wide"><dt>Dasar penilaian</dt><dd class="sm">${esc(c.badge.source)} · ${fmtDate(c.badge.date)}</dd></div>
            ${c.prioHistory ? `<div class="wide"><dt>Riwayat PRIO</dt><dd class="sm">${esc(c.prioHistory)}</dd></div>` : ""}
          </dl>` : `<p class="box-sub">Nilai microteaching dan live test kamu belum masuk. Badge muncul setelah tim HQ mengisinya.</p>`}
        <h3 class="bd-h">Cara membaca PRIO</h3>
        <p class="bd-p">Microteaching 3 ke atas masuk PRIO 1–4, di bawah 3 masuk PRIO 5–8. Urutan di dalamnya mengikuti nilai live test. PRIO 1 paling tinggi.</p>
        ${prioTable}
        <p class="hint" style="margin-top:12px;">Badge diperbarui setelah live microtest berkala dari tim HQ.</p>
      </section>
    </div>`;
}

function mobileMenu(c) {
  const st = availStatus(c);
  return `
    <section class="m-menu" aria-label="Menu lain">
      <h2>Menu lain</h2>
      <div class="m-menu-grid">
        <button type="button" class="m-menu-btn c-blue" onclick="goView('ketersediaan')">
          <span class="sb-ic" aria-hidden="true">${ICON_CAL}</span>
          <span><strong>Ketersediaan &amp; Badge</strong><small>${esc(st.label)}${prioOf(c.badge) ? ` · PRIO ${prioOf(c.badge).num}` : ""}</small></span>
        </button>
        <button type="button" class="m-menu-btn c-orange" onclick="openSop('trial')">
          <span class="sb-ic" aria-hidden="true">${ICON_GUIDE}</span>
          <span><strong>SOP Trial Class</strong><small>Slide baca saja</small></span>
        </button>
        <button type="button" class="m-menu-btn c-blue" onclick="openSop('regular')">
          <span class="sb-ic" aria-hidden="true">${ICON_GUIDE}</span>
          <span><strong>SOP Regular Class</strong><small>Slide baca saja</small></span>
        </button>
        <button type="button" class="m-menu-btn c-purple" onclick="openContacts()">
          <span class="sb-ic" aria-hidden="true">${ICON_GUIDE}</span>
          <span><strong>Kontak SA &amp; Cabang</strong><small>WhatsApp dan lokasi</small></span>
        </button>
        <button type="button" class="m-menu-btn c-orange" onclick="goView('pendukung')">
          <span class="sb-ic" aria-hidden="true">${ICON_GUIDE}</span>
          <span><strong>Pendukung Kelas</strong><small>Rubrik, Pit-Stop &amp; pengingat</small></span>
        </button>
      </div>
    </section>`;
}

/* ==========================================================================
   Ruang Kelas (Gaya Brosur CRC 3986705 Dipertahankan Penuh)
   ========================================================================== */

function renderClass() {
  const box = document.getElementById("classContent");
  const cls = cur();
  if (!box || !cls) return;
  const t = themeOf(cls);
  const st = weekStatus(cls);

  let main = "";
  if (state.tab === "isi") main = renderIsi(cls, st);
  if (state.tab === "kelompok") main = renderKelompok(cls);
  if (state.tab === "feedback") main = renderFeedback(cls);

  box.innerHTML = `
    <div class="back"><button type="button" class="btn btn-ghost btn-sm" onclick="goView('home')">&#8592; Daftar kelas</button></div>
    <section class="class-head ${t.c}">
      <div>
        <span class="ribbon">${t.name} · ${esc(cls.age)} · ${esc(cls.term)}</span>
        <h1 class="sticker">${esc(cls.code)}</h1>
        <p>${esc(cls.branch)} · ${esc(cls.room)} · ${esc(cls.scheduleText)}</p>
      </div>
      <div class="class-art" aria-hidden="true">
        <img class="gears" src="${BR.gears}" width="120" height="83" alt="">
        ${art(t.holo, t.robot)}
      </div>
    </section>
    <nav class="tabs-main" aria-label="Bagian kelas">
      <button type="button" class="tab-main" aria-current="${state.tab === "isi" ? "page" : "false"}" onclick="switchTab('isi')">
        Isi pertemuan ${st.done ? '<span class="tag tag-green">Beres</span>' : `<span class="tag tag-orange">${st.pending.length} belum</span>`}
      </button>
      <button type="button" class="tab-main" aria-current="${state.tab === "kelompok" ? "page" : "false"}" onclick="switchTab('kelompok')">
        Murid &amp; kelompok <span class="tag tag-grey">${cls.students.length}</span>
      </button>
      <button type="button" class="tab-main" aria-current="${state.tab === "feedback" ? "page" : "false"}" onclick="switchTab('feedback')">
        Feedback <span class="tag tag-grey">${cls.feedbacks.length}</span>
      </button>
    </nav>
    ${main}`;

  [".kid-btn[aria-current=\"true\"]", ".dot-btn[aria-pressed=\"true\"]"].forEach(sel => {
    const el = box.querySelector(sel);
    if (el && el.parentElement.scrollWidth > el.parentElement.clientWidth) {
      el.parentElement.scrollLeft = el.offsetLeft - el.parentElement.offsetLeft - 16;
    }
  });
}

function renderTrack(cls, st) {
  const code = state.sessionCode;
  const num = sessionNum(code);
  const phase = phaseOf(cls, code);
  const sess = sessionInfo(cls, code);
  const rem = reminderOf(cls, st);
  const res = rescheduleOf(cls);
  const sa = saInfo(cls.branch);
  const dots = ALL_SESSIONS.map(c => {
    const ph = phaseOf(cls, c);
    const done = ph === "past" || (ph === "now" && st.done);
    const cl = [done ? "is-done" : ph === "now" ? "is-now" : "", PITSTOP[c] || c === "S12" ? "is-pit" : ""].join(" ");
    const label = PITSTOP[c] ? PITSTOP[c].short : c === "S12" ? "Akhir" : "";
    const status = done ? "selesai" : ph === "now" ? "minggu ini, belum selesai" : "akan datang";
    return `
      <button type="button" class="dot-btn ${cl}" aria-pressed="${c === code}" aria-label="Pertemuan ${sessionNum(c)}, ${status}" onclick="selectSession('${c}')">
        <span class="dot">${done ? CHECK : sessionNum(c)}</span>
        <span class="dot-label">${label}</span>
      </button>`;
  }).join("");

  const resPanel = state.reschedOpen ? `
    <div id="reschedPanel" class="resched-panel">
      <h3>Atur Offset Libur / Reschedule Jadwal (${esc(shortCode(cls.code))})</h3>
      <p class="hint">Sesuaikan jadwal bila ada tanggal merah, event cabang, atau coach berhalangan (sesuai kolom Offset Libur di Session_Tracker).</p>
      <div class="resched-grid">
        <div class="field">
          <label for="resOffset">Geser tanggal pertemuan</label>
          <select id="resOffset" class="control">${OFFSET_OPTIONS.map(o => `<option value="${o.v}" ${String(res.offsetDays) === o.v ? "selected" : ""}>${esc(o.t)}</option>`).join("")}</select>
        </div>
        <div class="field">
          <label for="resReason">Alasan penyesuaian</label>
          <select id="resReason" class="control">${selectOpts(RESCHED_REASONS, res.reason)}</select>
        </div>
        <div class="field">
          <label for="resNote">Catatan untuk HQ Ops &amp; SA</label>
          <input id="resNote" class="control" value="${esc(res.note)}" placeholder="Contoh: Libur Hari Raya, lanjut Sabtu depan">
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
        <button type="button" class="btn btn-orange btn-sm" onclick="saveReschedule()">Simpan jadwal</button>
        <a class="btn btn-ghost btn-sm" href="${waSaHref(cls.branch, `Halo kak ${sa.sa}, izin koordinasi jadwal kelas ${cls.code} (${cls.scheduleText}).`)}" target="_blank" rel="noopener">Kabari SA (${esc(sa.sa)})</a>
        <button type="button" class="btn btn-ghost btn-sm" onclick="toggleReschedule()">Tutup</button>
      </div>
    </div>` : "";

  return `
    <section class="box track-box c-navy" aria-label="Pilih pertemuan">
      <div class="head">
        <div>
          <h2>Pertemuan ${num}${phase === "now" ? " · minggu ini" : ""}</h2>
          <p>${sess ? esc(sess.title) : "Materi pertemuan ini belum ada di data contoh."}${res.offsetDays > 0 ? ` · <strong>Mundur +${res.offsetDays} hari (${esc(res.reason)})</strong>` : ""}</p>
        </div>
        <div class="track-actions">
          <span class="tag ${rem.tone}">${esc(rem.label)}</span>
          ${res.offsetDays > 0 ? `<span class="tag tag-orange">Reschedule +${res.offsetDays}h</span>` : ""}
          <button type="button" class="btn btn-ghost btn-sm" aria-expanded="${state.reschedOpen}" onclick="toggleReschedule()">Atur Libur / Reschedule</button>
          ${phase !== "now" ? `<button type="button" class="btn btn-navy btn-sm" onclick="selectSession('${cls.currentWeekSession}')">Ke pertemuan minggu ini</button>` : ""}
        </div>
      </div>
      <div class="track">${dots}</div>
      <div class="legend" aria-hidden="true"><span><i class="done"></i>Selesai</span><span><i class="now"></i>Minggu ini</span><span><i class="pit"></i>Ada laporan</span><span><i></i>Akan datang</span></div>
      ${resPanel}
    </section>`;
}

function renderStepRefl(cls, st) {
  const code = state.sessionCode;
  const num = sessionNum(code);
  const r = reflectionOf(cls, code);
  const prompt = reflectionPromptOf(cls, code);
  return `
    <section class="box c-orange" aria-label="Langkah 3">
      ${panelHead(3, "Refleksi sesi &amp; kendala alat", "Pertanyaan berbeda per lesson plan. Masukanmu dipakai tim Curriculum &amp; Ops untuk evaluasi kit dan modul.")}
      <form id="reflForm" class="inner" data-class="${cls.code}" data-session="${code}" onsubmit="event.preventDefault(); saveReflection();">
        <div class="refl-prompt">
          <span>Pertanyaan Khusus Pertemuan ${num} (${esc(cls.track)})</span>
          <p>${esc(prompt)}</p>
        </div>
        <div class="field">
          <label for="reflAnswer">Jawaban refleksi lesson plan</label>
          <textarea id="reflAnswer" class="control" placeholder="Ceritakan bagian mana yang berjalan mulus atau membuat murid paling sering butuh bantuan hari ini">${esc(r.lessonAnswer)}</textarea>
        </div>
        <div class="grid-2">
          <div class="field"><label for="reflPace">Kecukupan waktu kelas</label><select id="reflPace" class="control">${selectOpts(PACE_OPTIONS, r.pace)}</select></div>
          <div class="field"><label for="reflKitStatus">Kondisi kit &amp; robot</label><select id="reflKitStatus" class="control">${selectOpts(KIT_STATUS_OPTIONS, r.kitStatus)}</select></div>
        </div>
        <div class="field">
          <label for="reflKitIssue">Catatan hardware / port / baterai (opsional jika semua normal)</label>
          <input id="reflKitIssue" class="control" value="${esc(r.kitIssue)}" placeholder="Contoh: Cutebot #2 roda kanan agak seret / 1 kabel microUSB longgar">
        </div>
        <button type="submit" class="btn btn-orange">Simpan refleksi sesi</button>
      </form>
      <div class="step-foot">
        <button type="button" class="btn btn-ghost" onclick="setStep(2)">Kembali</button>
        ${st.pit
          ? `<button type="button" class="btn btn-navy" onclick="setStep(4)">Lanjut: ${esc(st.pit.name.replace("Laporan ", ""))}</button>`
          : `<button type="button" class="btn btn-green" onclick="goView('home')">Selesai, ke daftar kelas</button>`}
      </div>
    </section>`;
}

function renderIsi(cls, st) {
  const code = state.sessionCode;
  const num = sessionNum(code);
  const phase = phaseOf(cls, code);
  const sess = sessionInfo(cls, code);
  let body = "";

  if (code === "S12") {
    body = renderS12(cls, phase);
  } else if (phase === "past") {
    const rec = pastRecordOf(cls, code);
    body = `
      <section class="box c-green" style="margin-top:24px;">
        <div class="det-head-row">
          <span class="tag tag-green">Arsip Baca-Saja · WA Terkirim ✓</span>
          ${rec.pit ? `<span class="tag tag-purple">${esc(rec.pit.name)} Terkirim</span>` : ""}
        </div>
        <h2 class="box-title">Arsip Pertemuan ${num}: ${esc(rec.title)}</h2>
        <p class="box-sub">Ringkasan laporan kelompok, WA orang tua, dan refleksi Coach yang sudah dikirim pada sesi ini.</p>
        <div class="past-grid">
          <article class="past-card">
            <h3>Capaian Kelompok</h3>
            <ul>
              <li><strong>Kelompok Alpha:</strong> ${esc(rec.alphaScore)}</li>
              ${rec.betaScore ? `<li><strong>Kelompok Beta:</strong> ${esc(rec.betaScore)}</li>` : ""}
            </ul>
          </article>
          <article class="past-card">
            <h3>Refleksi &amp; Kit Robot</h3>
            <ul>
              <li><strong>Durasi:</strong> ${esc(rec.refl.pace)}</li>
              <li><strong>Status Kit:</strong> ${esc(rec.refl.kitStatus)}</li>
              <li><strong>Catatan:</strong> ${esc(rec.refl.lessonAnswer)}</li>
            </ul>
          </article>
          <article class="past-card">
            <h3>Sorotan Observasi Anak</h3>
            <ul>
              ${rec.studentHighlights.map(h => `<li>${esc(h)}</li>`).join("")}
            </ul>
          </article>
        </div>
        <details class="past-wa-box">
          <summary>Lihat arsip pesan WA orang tua yang terkirim di Pertemuan ${num} &#9662;</summary>
          <div style="display:grid;gap:10px;margin-top:10px;">
            <div class="bubble">${esc(rec.waAlpha)}</div>
            ${rec.waBeta ? `<div class="bubble">${esc(rec.waBeta)}</div>` : ""}
          </div>
        </details>
        <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-navy" onclick="selectSession('${cls.currentWeekSession}')">Kembali ke Pertemuan ${sessionNum(cls.currentWeekSession)}</button>
        </div>
      </section>`;
  } else if (phase === "next") {
    body = `
      <section class="box c-navy" style="margin-top:24px;">
        <h2 class="box-title">Pertemuan ${num} belum berlangsung</h2>
        <p class="box-sub" style="margin-bottom:14px;">${PITSTOP[code] ? `Di pertemuan ini kamu juga akan mengecek ${PITSTOP[code].name}.` : "Form penilaian terbuka setelah kelas berjalan."}</p>
        ${sess && sess.los.length
          ? `<div class="inner" style="margin-bottom:18px;"><p style="font-weight:700;margin-bottom:8px;">Yang akan dinilai:</p>
             <ul style="margin-left:20px;color:var(--ink-2);">${sess.los.map(l => `<li>${esc(l)}</li>`).join("")}</ul></div>`
          : ""}
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-navy" onclick="selectSession('${cls.currentWeekSession}')">Kembali ke Pertemuan ${sessionNum(cls.currentWeekSession)}</button>
          <button type="button" class="btn btn-orange desktop-only" onclick="openMateri('${esc(cls.track)}', '${esc(code)}', 'detail', 'info', '${esc(cls.term)}')">Lihat detail materi P${num}</button>
        </div>
      </section>`;
  } else {
    const maxStep = st.pit ? 4 : 3;
    if (state.step > maxStep) state.step = maxStep;
    const refl = reflectionOf(cls, code);
    const steps = [
      { n: 1, c: "c-blue", ic: BR.icPeople, title: "Nilai kelompok & WA", done: st.waSent, sub: st.waSent ? "Terkirim" : "Belum terkirim" },
      { n: 2, c: "c-green", ic: BR.icPerson, title: "Catatan per anak", done: st.missing.length === 0, sub: `${st.required.length - st.missing.length} dari ${st.required.length} terisi` },
      { n: 3, c: "c-orange", ic: BR.gearOrange, title: "Refleksi sesi & alat", done: !!refl.saved, sub: refl.saved ? "Sudah diisi" : "Belum diisi" }
    ];
    if (st.pit) steps.push({ n: 4, c: "c-purple", ic: BR.icClip, title: st.pit.name, done: st.approved === cls.students.length, sub: `${st.approved} dari ${cls.students.length} disetujui` });

    const doneCard = st.done ? `
      <section class="box c-green done-box" style="margin-top:24px;">
        <div>
          <h2>Pertemuan ${num} beres!</h2>
          <p>Pesan WA terkirim, catatan anak lengkap, dan refleksi Coach sudah masuk${st.pit ? "; laporan Pit-Stop juga sudah disetujui" : ""}. Sampai ketemu di Pertemuan ${num + 1}.</p>
        </div>
        <div class="trophy" aria-hidden="true">
          <img class="t" src="${BR.trophy}" width="120" height="120" alt="">
          <img class="s1" src="${BR.sparkO}" width="28" height="28" alt="">
          <img class="s2" src="${BR.sparkY}" width="20" height="20" alt="">
        </div>
      </section>` : "";

    const stepper = `
      <nav class="steps" id="stepTop" aria-label="Langkah Pertemuan ${num}">
        ${steps.map(s => `
          <button type="button" class="step ${s.c} ${s.done ? "is-done" : ""}" aria-current="${state.step === s.n ? "step" : "false"}" onclick="setStep(${s.n})">
            <span class="num ${s.done ? "done" : ""}">${s.done ? CHECK : s.n}</span>
            <img class="ic" src="${s.ic}" width="44" height="50" alt="">
            <span><strong>${esc(s.title)}</strong><span class="sub">${esc(s.sub)}</span></span>
          </button>`).join("")}
      </nav>`;

    let panel = "";
    if (state.step === 1) panel = renderStep1(cls, st, sess);
    if (state.step === 2) panel = renderStep2(cls, st);
    if (state.step === 3) panel = renderStepRefl(cls, st);
    if (state.step === 4 && st.pit) panel = renderStep3(cls, st);
    body = doneCard + stepper + panel;
  }

  return renderTrack(cls, st) + body;
}

function panelHead(n, title, sub, deco = "") {
  return `<div class="panel-head"><span class="num">${n}</span><div><h2>${title}</h2><p>${sub}</p></div>${deco}</div>`;
}

function renderStep1(cls, st, sess) {
  const g = state.group;
  const members = groupMembers(cls, g);
  const grp = cls.groups[g] || { grades: ["3", "3", "3", "3"], note: "" };
  const need = activeGroups(cls);
  const copiedAll = need.length > 0 && need.every(x => state.copied[x]);
  const wide = window.matchMedia("(min-width: 1081px)").matches;

  const tabs = ["Alpha", "Beta"].map(name => {
    const n = groupMembers(cls, name).length;
    return `<button type="button" role="tab" class="gtab" aria-selected="${name === g}" onclick="pickGroup('${name}')">
      Kelompok ${name} ${n ? `(${n})` : "(kosong)"}${state.copied[name] ? '<span class="tick">✓ disalin</span>' : ""}
    </button>`;
  }).join("");

  const groupBody = !members.length ? `
    <div class="inner">
      <p style="color:var(--ink-2);margin-bottom:14px;">Belum ada anak di Kelompok ${g}.</p>
      <button type="button" class="btn btn-ghost" onclick="switchTab('kelompok')">Atur kelompok</button>
    </div>` : `
    <div class="wa-layout">
      <div class="inner">
        <h3>${members.map(m => esc(m.nick)).join(", ")}</h3>
        ${sess && sess.los.length ? sess.los.map((lo, i) => `
          <div class="field">
            <label for="lo${i}">${i + 1}. ${esc(lo)}</label>
            <select id="lo${i}" class="control" onchange="updateGroupGrade('${g}', ${i}, this.value)">
              ${Object.keys(RUBRIC_5).map(k => `<option value="${k}" ${(grp.grades[i] || "3") === k ? "selected" : ""}>${esc(RUBRIC_5[k].label)}</option>`).join("")}
            </select>
          </div>`).join("") : '<p class="hint">Target misi pertemuan ini belum ada di data contoh.</p>'}
        <div class="field" style="margin-bottom:0;">
          <label for="gNote">Catatan tambahan (opsional)</label>
          <textarea id="gNote" class="control" oninput="updateGroupNote('${g}', this.value)">${esc(grp.note)}</textarea>
        </div>
      </div>
      <div class="phone">
        <div class="phone-top"><span class="wa-ava">WA</span><span>Grup Orang Tua ${esc(cls.code)}<small>Pratinjau pesan Kelompok ${g}</small></span></div>
        <div class="phone-screen">
          <details class="wa-preview" ${wide ? "open" : ""}>
            <summary>Lihat pesan</summary>
            <div id="waPre" class="bubble">${esc(buildWaText(cls, state.sessionCode, g))}</div>
          </details>
        </div>
        <button type="button" class="btn ${state.copied[g] ? "btn-ghost" : "btn-green"} btn-block" onclick="copyWa()">
          ${state.copied[g] ? `Salin ulang pesan Kelompok ${g}` : `Salin pesan Kelompok ${g}`}
        </button>
      </div>
    </div>`;

  let send;
  if (!need.length) {
    send = `<div class="send-box"><p>Atur kelompok dulu sebelum menyusun pesan.</p></div>`;
  } else if (st.waSent) {
    send = `<div class="send-box is-sent"><p><strong>Pesan Pertemuan ${sessionNum(state.sessionCode)} sudah ditandai terkirim.</strong></p>
      <button type="button" class="btn-link" onclick="setWaSent(false)">Batalkan tanda</button></div>`;
  } else {
    send = `<div class="send-box ${copiedAll ? "is-ready" : ""}">
      <p>${copiedAll
        ? "<strong>Langkah terakhir:</strong> pesan semua kelompok sudah disalin. Setelah ditempel ke grup WA orang tua, tandai terkirim."
        : `<strong>Salin pesan ${need.map(x => `Kelompok ${x}`).join(" dan ")}</strong>, tempel ke grup WA orang tua, lalu tandai terkirim di sini.`}</p>
      <button type="button" class="btn ${copiedAll ? "btn-orange" : "btn-ghost"}" onclick="setWaSent(true)">Tandai terkirim</button>
    </div>`;
  }

  return `
    <section class="box c-blue" aria-label="Langkah 1">
      ${panelHead(1, "Nilai kelompok &amp; pesan WA", "Isi nilai per kelompok. Pesan WA di sebelahnya ikut berubah.")}
      <div class="gtabs" role="tablist" aria-label="Kelompok">${tabs}</div>
      ${groupBody}
      ${send}
      <div class="step-foot">
        <span class="hint">Langkah 1 dari ${st.pit ? 3 : 2}</span>
        <button type="button" class="btn btn-navy" onclick="setStep(2)">Lanjut: catatan per anak</button>
      </div>
    </section>`;
}

function kidTag(s) {
  if (kidComplete(s, state.sessionCode)) return '<span class="tag tag-green">Terisi</span>';
  if (!noteRequired(s)) return '<span class="tag tag-grey">Opsional</span>';
  return '<span class="tag tag-orange">Belum</span>';
}

function renderStep2(cls, st) {
  const s = cls.students[state.studentIdx] || cls.students[0];
  const next = cls.students.findIndex((x, i) => i !== state.studentIdx && noteRequired(x) && !kidComplete(x, state.sessionCode));
  const challenge = isChallenge(state.sessionCode);
  const list = cls.students.map((x, i) => `
    <button type="button" class="kid-btn" aria-current="${i === state.studentIdx}" onclick="pickStudent(${i})">
      <span><strong>${esc(x.nick)}</strong><small>${esc(scmsLabel(x))}</small></span>${kidTag(x)}
    </button>`).join("");

  let notice = "";
  if (!noteRequired(s)) notice = `<p class="hint" style="margin-bottom:14px;">${esc(s.nick)} ${esc(s.scms.toLowerCase())} hari ini. Catatan boleh dikosongkan.</p>`;
  else if (s.scms === "Belum Absen") notice = `<p class="hint" style="margin-bottom:14px;">Kehadiran ${esc(s.nick)} belum masuk SCMS. Kalau anaknya hadir, tetap isi catatannya.</p>`;

  return `
    <section class="box c-green" aria-label="Langkah 2">
      ${panelHead(2, "Catatan per anak", "Isian otomatis tersimpan saat kamu pindah ke anak lain.")}
      <div class="md">
        <div class="kid-list">${list}</div>
        <form id="kidForm" class="inner" data-class="${cls.code}" data-sid="${s.id}" onsubmit="event.preventDefault(); saveKid();">
          <div class="kid-head"><h3>${esc(s.name)}</h3><span class="tag ${s.scms === "Hadir" ? "tag-green" : "tag-orange"}">${esc(scmsLabel(s))}</span></div>
          ${notice}
          <div class="grid-2">
            <div class="field"><label for="indRole">Peran hari ini</label><select id="indRole" class="control">${selectOpts(ROLE_OPTIONS, s.role)}</select></div>
            <div class="field"><label for="indLevel">Kemandirian</label><select id="indLevel" class="control">${selectOpts(IND_OPTIONS, s.ind)}</select></div>
            <div class="field"><label for="indCollab">Kolaborasi &amp; sikap</label><select id="indCollab" class="control">${selectOpts(COL_OPTIONS, s.col)}</select></div>
            <div class="field"><label for="indStr">Kekuatan hari ini</label><select id="indStr" class="control">${selectOpts(STR_OPTIONS, s.str)}</select></div>
          </div>
          <div class="field">
            <label for="indNote">Catatan singkat${noteRequired(s) ? "" : " (opsional)"}</label>
            <textarea id="indNote" class="control" placeholder="1–2 kalimat: apa yang ${esc(s.nick)} kerjakan atau temukan hari ini">${esc(s.note)}</textarea>
          </div>
          ${challenge ? `
          <div class="field">
            <label for="indUnd">Pemahaman saat challenge${noteRequired(s) ? "" : " (opsional)"}</label>
            <select id="indUnd" class="control"><option value="">Pilih</option>${selectOpts(UND_OPTIONS, s.und)}</select>
            <p class="hint" style="margin-top:6px;">Hari ini challenge akhir mission ${PITSTOP[state.sessionCode].mission}. Pilihan ini masuk ke ${esc(PITSTOP[state.sessionCode].name)}.</p>
          </div>` : ""}
          <button type="submit" class="btn btn-green">${next >= 0 ? `Simpan, lanjut ke ${esc(cls.students[next].nick)}` : "Simpan catatan"}</button>
        </form>
      </div>
      <div class="step-foot">
        <button type="button" class="btn btn-ghost" onclick="setStep(1)">Kembali</button>
        <button type="button" class="btn btn-navy" onclick="setStep(3)">Lanjut: refleksi sesi</button>
      </div>
    </section>`;
}

function reportSheet(cls, s, tagHtml, inner) {
  const t = themeOf(cls);
  return `
    <article class="sheet print-target ${t.c}" aria-label="Laporan ${esc(s.name)}">
      <div class="sheet-head">
        <span class="q" aria-hidden="true"></span>
        <div class="logos">
          <img src="${ASSETS.logoRuangguru}" width="72" height="26" alt="Ruangguru">
          <img src="${ASSETS.logoCRC}" width="52" height="42" alt="Code and Robo Champs">
        </div>
        <img class="robot" src="${t.robot}" width="120" height="84" alt="">
      </div>
      <div class="sheet-body">
        ${tagHtml}
        <h3>${esc(s.name)}</h3>
        <p class="sub">${esc(cls.code)} · ${t.name} ${esc(cls.term)} · ${esc(cls.branch)}</p>
        ${inner}
      </div>
    </article>`;
}

function renderStep3(cls, st) {
  const s = cls.students[state.studentIdx] || cls.students[0];
  const list = cls.students.map((x, i) => `
    <button type="button" class="kid-btn" aria-current="${i === state.studentIdx}" onclick="pickStudent(${i})">
      <strong>${esc(x.nick)}</strong>
      <span class="tag ${x.pitstopApproved ? "tag-green" : "tag-orange"}">${x.pitstopApproved ? "Disetujui" : "Belum"}</span>
    </button>`).join("");

  const missingNote = noteRequired(s) && !kidComplete(s, st.code);
  const actions = s.pitstopApproved
    ? `<span class="tag tag-green">Disetujui dan terkunci</span>
       <button type="button" class="btn btn-ghost" onclick="window.print()">Cetak laporan ini</button>`
    : missingNote
      ? `<button type="button" class="btn btn-orange" disabled>Setujui</button>
         <button type="button" class="btn btn-ghost" onclick="setStep(2)">Lengkapi catatan ${esc(s.nick)} dulu</button>`
      : `<button type="button" class="btn btn-orange" onclick="approvePitstop()">Setujui laporan ${esc(s.nick)}</button>
         <button type="button" class="btn btn-ghost" onclick="window.print()">Lihat tampilan cetak</button>`;

  const pit = st.pit;
  const topics = [];
  for (let n = pit.from; n <= pit.to; n++) {
    const code = sessCode(n);
    const info = sessionInfo(cls, code);
    topics.push(`<li>Pertemuan ${n}: ${esc(info ? info.title : "belum ada di data contoh")}</li>`);
  }
  const g = groupOf(cls, s.id);
  const grp = g ? cls.groups[g] : null;
  const chal = sessionInfo(cls, st.code);
  const chalList = grp && chal
    ? chal.los.map((lo, i) => `<li>${esc(lo)}: <strong>${esc((RUBRIC_5[grp.grades[i] || "3"] || RUBRIC_5["3"]).label)}</strong></li>`).join("")
    : "";

  const inner = `
    <div class="sheet-sec">
      <h4>Yang dipelajari di mission ${pit.mission}</h4>
      <ul>${topics.join("")}</ul>
    </div>
    <div class="sheet-sec">
      <h4>Challenge Pertemuan ${sessionNum(st.code)}${g ? ` bersama Kelompok ${g}` : ""}</h4>
      ${chalList ? `<ul>${chalList}</ul>` : `<p class="hint">${esc(s.nick)} belum masuk kelompok, jadi nilai kelompok belum ada.</p>`}
      <p><span class="lbl">Pemahaman ${esc(s.nick)}:</span> ${s.und ? esc(s.und.replace(/^\d - /, "")) : "belum dipilih di langkah 2"}</p>
    </div>
    <div class="facts">
      <div class="fact"><span>Peran</span><strong>${esc(s.role)}</strong></div>
      <div class="fact"><span>Kemandirian</span><strong>${esc(s.ind)}</strong></div>
      <div class="fact"><span>Kekuatan</span><strong>${esc(s.str)}</strong></div>
    </div>
    <p class="quote">${hasNote(s) ? `“${esc(s.note)}”` : "Catatan belum diisi di langkah 2."}</p>
    <div class="actions no-print">${actions}</div>`;

  return `
    <section class="box c-purple" aria-label="Langkah 4">
      ${panelHead(4, esc(st.pit.name), `Rangkuman mission ${st.pit.mission} (${st.pit.range}) dan hasil challenge hari ini. Cek isinya, lalu setujui supaya terkunci sebelum dibagikan ke orang tua.`,
        `<img class="deco" src="${BR.tablet}" width="120" height="100" alt="" aria-hidden="true">`)}
      <div class="md">
        <div class="kid-list">${list}</div>
        ${reportSheet(cls, s, `<span class="tag tag-purple">${esc(st.pit.name)} · ${st.pit.range}</span>`, inner)}
      </div>
      <div class="step-foot">
        <button type="button" class="btn btn-ghost" onclick="setStep(3)">Kembali</button>
        <button type="button" class="btn btn-green" onclick="goView('home')">Selesai, ke daftar kelas</button>
      </div>
    </section>`;
}

function renderS12(cls, phase) {
  const s = cls.students[state.studentIdx] || cls.students[0];
  const list = cls.students.map((x, i) => `
    <button type="button" class="kid-btn" aria-current="${i === state.studentIdx}" onclick="pickStudent(${i})">
      <strong>${esc(x.nick)}</strong>
      <span class="tag ${x.s12Approved ? "tag-green" : "tag-purple"}">${x.s12Approved ? "Disetujui" : "Draf"}</span>
    </button>`).join("");

  const dis = s.s12Approved ? "disabled" : "";
  const inner = `
    <div class="grid-2">
      <div class="field"><label for="s12Und">Pemahaman saat championship</label><select id="s12Und" class="control" ${dis}><option value="">Pilih</option>${selectOpts(UND_OPTIONS, s.und)}</select></div>
      <div class="field"><label for="s12Share">Berbagi robot &amp; alat</label><select id="s12Share" class="control" ${dis}><option value="">Pilih</option>${selectOpts(SHARE_OPTIONS, s.share)}</select></div>
      <div class="field"><label for="s12Ready">Kesiapan lomba</label><select id="s12Ready" class="control" ${dis}><option value="">Pilih</option>${selectOpts(READY_OPTIONS, s.ready)}</select></div>
      <div class="field"><label for="s12Rec">Rekomendasi lomba</label><input id="s12Rec" class="control" value="${esc(s.readyRec)}" placeholder="Contoh: lomba line follower internal" ${dis}></div>
    </div>
    <div class="field">
      <label for="s12Why">Alasan kesiapan lomba</label>
      <textarea id="s12Why" class="control" placeholder="1–2 kalimat berdasarkan hasil challenge dan championship" ${dis}>${esc(s.readyWhy)}</textarea>
    </div>
    <div class="field">
      <label for="s12Draft">Ringkasan laporan akhir${s.s12Approved ? "" : " (bisa diedit sebelum disetujui)"}</label>
      <textarea id="s12Draft" class="control" style="min-height:130px;" ${s.s12Approved ? "disabled" : ""}>${esc(s.s12Draft)}</textarea>
    </div>
    <div class="actions no-print">
      ${s.s12Approved
        ? `<span class="tag tag-green">Disetujui</span><button type="button" class="btn btn-ghost" onclick="window.print()">Cetak PDF A4</button>`
        : `<button type="button" class="btn btn-purple" onclick="approveS12()">Setujui laporan ${esc(s.nick)}</button>`}
    </div>`;

  return `
    <section class="box c-purple" style="margin-top:24px;" aria-label="Laporan akhir">
      ${panelHead(12, "Laporan akhir &amp; catatan serah terima", phase === "now" ? "Cek ringkasan tiap anak, lalu tulis catatan untuk coach term berikutnya." : "Pratinjau: langkah ini dipakai di Pertemuan 12.",
        `<img class="deco" src="${BR.trophy}" width="110" height="110" alt="" aria-hidden="true">`)}
      <div class="md">
        <div class="kid-list">${list}</div>
        <div id="s12Form" data-class="${cls.code}" data-sid="${s.id}">
          ${reportSheet(cls, s, `<span class="tag tag-purple">Laporan Akhir ${esc(cls.term)}</span>`, inner)}
          <div class="inner" style="margin-top:16px;">
            <h3 style="font-size:1.1rem;margin-bottom:14px;color:var(--c-ink);">Catatan untuk coach berikutnya (${esc(s.nick)})</h3>
            <div class="field"><label for="hoGeneral">Gambaran umum anak ini</label><textarea id="hoGeneral" class="control">${esc(s.handoverGeneral)}</textarea></div>
            <div class="field"><label for="hoWatch">Yang perlu diperhatikan di term berikutnya</label><textarea id="hoWatch" class="control">${esc(s.handoverWatch)}</textarea></div>
            <div class="field"><label for="hoParent">Pesan dari orang tua</label><textarea id="hoParent" class="control">${esc(s.handoverParent)}</textarea></div>
            <button type="button" class="btn btn-navy" onclick="saveHandover()">Simpan catatan</button>
          </div>
        </div>
      </div>
    </section>`;
}

function renderKelompok(cls) {
  const hadir = cls.students.filter(s => s.scms === "Hadir").length;
  const num = sessionNum(cls.currentWeekSession);
  const rows = cls.students.map(s => {
    const g = groupOf(cls, s.id);
    const btn = name => {
      const full = groupSlots(cls, name).indexOf("") < 0 && g !== name;
      return `<button type="button" class="g-${name.toLowerCase()}" aria-pressed="${g === name}" ${full ? `disabled title="Kelompok ${name} sudah 3 anak"` : ""} onclick="setGroup('${s.id}', '${name}')">${name}</button>`;
    };
    return `
      <tr>
        <td><strong>${esc(s.nick)}</strong><small>${esc(s.name)}</small></td>
        <td><span class="tag ${s.scms === "Hadir" ? "tag-green" : "tag-orange"}">${esc(scmsLabel(s))}</span><small>${esc(s.scmsTime)}</small></td>
        <td class="col-group">
          <div class="seg" role="group" aria-label="Kelompok ${esc(s.nick)}">${btn("Alpha")}${btn("Beta")}</div>
          ${g ? "" : ' <span class="tag tag-orange">Belum masuk kelompok</span>'}
        </td>
      </tr>`;
  }).join("");

  const sum = (name, c) => {
    const m = groupMembers(cls, name);
    return `<div class="g ${c}"><h3>Kelompok ${name} (${m.length}/3)</h3><p>${m.length ? m.map(x => esc(x.nick)).join(", ") : "Belum ada anggota"}</p></div>`;
  };

  const sa = saInfo(cls.branch);
  const belum = cls.students.filter(s => s.scms === "Belum Absen");
  const saMsg = `Halo kak ${sa.sa} (SA ${cls.branch}), mohon bantu cek status absensi SCMS kelas ${cls.code} (${cls.nextDateText}) untuk ${belum.map(x => x.name).join(", ") || "daftar murid"}. Terima kasih!`;
  const saBanner = belum.length ? `
    <div class="sa-banner" role="note">
      <div>
        <strong>${belum.length} murid berstatus Belum Absen di SCMS (${belum.map(x => esc(x.nick)).join(", ")})</strong>
        <p>SA Cabang ${esc(cls.branch)}: <strong>${esc(sa.sa)}</strong>. Minta SA verifikasi atau hubungi orang tua sebelum kelas berikutnya.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-ghost btn-sm" onclick="copySaCheckWa('${esc(cls.code)}')">Salin pesan cek absensi</button>
        <a class="btn btn-orange btn-sm" href="${waSaHref(cls.branch, saMsg)}" target="_blank" rel="noopener">Tanya SA via WA</a>
      </div>
    </div>` : `
    <div class="inner" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 16px;">
      <span><strong>SA Cabang ${esc(cls.branch)}:</strong> ${esc(sa.sa)} (+${esc(sa.phone)})</span>
      <a class="btn btn-ghost btn-sm" href="${waSaHref(cls.branch, saMsg)}" target="_blank" rel="noopener">Hubungi SA via WA</a>
    </div>`;

  return `
    <section class="box c-navy">
      <div class="panel-head">
        <img src="${BR.icPeople}" width="52" height="60" alt="" aria-hidden="true">
        <div><h2>Murid &amp; kelompok</h2>
        <p>${hadir} dari ${cls.students.length} anak hadir di Pertemuan ${num} · absensi SCMS diperbarui ${esc(cls.attendanceUpdated)}</p></div>
      </div>
      ${saBanner}
      <div class="inner">
        <table class="roster">
          <thead><tr><th scope="col">Murid</th><th scope="col">Kehadiran (SCMS)</th><th scope="col">Kelompok</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <p class="hint" style="margin-top:12px;">Pesan WA dikirim per kelompok, jadi tiap anak perlu masuk Alpha atau Beta. Maksimal 3 anak per kelompok. Ketuk kelompok yang aktif untuk mengeluarkan anak.</p>
      <div class="group-sum">${sum("Alpha", "c-green")}${sum("Beta", "c-blue")}</div>
      <div class="step-foot">
        <span></span>
        <button type="button" class="btn btn-orange" onclick="switchTab('isi')">Isi Pertemuan ${num}</button>
      </div>
    </section>`;
}

function renderFeedback(cls) {
  const c = COACHES[state.coachKey];
  let items = cls.feedbacks.filter(f => state.fbFilter === "ALL" || f.type === state.fbFilter);
  items = [...items].sort((a, b) => {
    if (state.fbSort === "newest") return b.dateIso.localeCompare(a.dateIso);
    if (state.fbSort === "oldest") return a.dateIso.localeCompare(b.dateIso);
    const d = b.score / b.maxScore - a.score / a.maxScore;
    return state.fbSort === "highest" ? d : -d;
  });

  return `
    <section class="box c-orange">
      <div class="fb-bar">
        <div class="panel-head" style="margin:0;">
          <img src="${BR.trophy}" width="56" height="56" alt="" aria-hidden="true">
          <div><h2>Feedback kelas</h2><p>Masukan untuk kelas ${esc(cls.code)} yang dipegang ${esc(c.name)}.</p></div>
        </div>
        <div class="fb-filters">
          <label for="fbType" class="sr-only">Jenis feedback</label>
          <select id="fbType" class="control" onchange="state.fbFilter=this.value; renderClass();">
            <option value="ALL" ${state.fbFilter === "ALL" ? "selected" : ""}>Semua (${cls.feedbacks.length})</option>
            <option value="NPS Orang Tua" ${state.fbFilter === "NPS Orang Tua" ? "selected" : ""}>NPS orang tua</option>
            <option value="Feedback Kelas" ${state.fbFilter === "Feedback Kelas" ? "selected" : ""}>Feedback murid</option>
          </select>
          <label for="fbSort" class="sr-only">Urutkan</label>
          <select id="fbSort" class="control" onchange="state.fbSort=this.value; renderClass();">
            <option value="newest" ${state.fbSort === "newest" ? "selected" : ""}>Terbaru</option>
            <option value="oldest" ${state.fbSort === "oldest" ? "selected" : ""}>Terlama</option>
            <option value="highest" ${state.fbSort === "highest" ? "selected" : ""}>Skor tertinggi</option>
            <option value="lowest" ${state.fbSort === "lowest" ? "selected" : ""}>Skor terendah</option>
          </select>
        </div>
      </div>
      ${items.length ? `<div class="fb-grid">${items.map(f => {
        const nps = f.type === "NPS Orang Tua";
        return `
        <article class="fb-card ${nps ? "c-green" : "c-blue"}">
          <div class="top"><strong>${nps ? "NPS orang tua" : "Feedback murid"}</strong>
            <span class="tag ${nps ? "tag-green" : "tag-blue"}">${esc(f.tag)}</span></div>
          <p class="fb-text">“${esc(f.text)}”</p>
          <p class="fb-by">${esc(f.author)} · ${esc(f.session)} · ${esc(f.dateLabel)}</p>
        </article>`;
      }).join("")}</div>`
      : '<div class="inner"><p>Belum ada feedback untuk filter ini.</p></div>'}
    </section>`;
}

/* ==========================================================================
   Start & Listener
   ========================================================================== */

window.addEventListener("DOMContentLoaded", () => {
  const p = new URLSearchParams(location.search);
  // Mode live: data coach baru ada setelah login email (crc-live.claude.js). Akun contoh hanya untuk ?data=demo.
  if (p.get("data") !== "demo") { goView("login"); return; }
  const coach = p.get("coach");
  if (coach && COACHES[coach]) state.coachKey = coach;
  const c = COACHES[state.coachKey];
  const cls = p.get("class");
  if (cls && CLASSES[cls]) setClass(cls);
  else if (c.classes.length) setClass(c.classes[0]);

  const first = c.classes[0] ? CLASSES[c.classes[0]] : null;
  if (first) {
    mat.band = first.track;
    mat.term = hasTermData(first.track, first.term) ? first.term : "Term 1";
    mat.code = nextCodeOf(first) || first.currentWeekSession;
  }
  if (typeof MATERI !== "undefined" && MATERI[p.get("band")]) mat.band = p.get("band");
  const qTerm = (p.get("term") || "").replace(/^(\d)$/, "Term $1");
  if (TERMS.includes(qTerm) && hasTermData(mat.band, qTerm)) mat.term = qTerm;
  if (/^S\d\d$/.test(p.get("session") || "")) {
    mat.code = p.get("session");
    if (p.get("view") === "materi") mat.mode = "detail";
  }
  if (DETAIL_TABS.some(t => t.key === p.get("mtab"))) mat.tab = p.get("mtab");

  const tabMap = { info: "kelompok", penilaian: "isi", kelompok: "kelompok", isi: "isi", feedback: "feedback" };
  if (tabMap[p.get("tab")]) state.tab = tabMap[p.get("tab")];
  const sess = p.get("session");
  if (sess && ALL_SESSIONS.includes(sess)) state.sessionCode = sess;
  const step = parseInt(p.get("step"), 10);
  if (step >= 1 && step <= 4) { state.step = step; focusStepTarget(cur(), step); }

  const v = p.get("view");
  const viewMap = { login: "login", home: "home", class: "class", "class-dashboard": "class", materi: "materi", pendukung: "pendukung", ketersediaan: "ketersediaan" };
  goView(viewMap[v] || "home");
});

window.matchMedia("(min-width: 1081px)").addEventListener("change", () => {
  if (state.view === "class") { commitForms(); renderClass(); }
});

window.matchMedia("(max-width: 900px)").addEventListener("change", () => {
  if (state.view === "materi") renderMateri();
  syncSidebar(false);
});
