# Portal Holiday Program Coach CRC

Sistem operasional khusus **Holiday Program (Robo Sports Fest, Des 2026)** untuk Code & Robo Champs By Ruangguru, terdiri dari **3 form dalam 1 web app HTML** + **1 Google Apps Script (`code.gs`)** yang terhubung langsung ke 3 Google Sheets dan 2 folder Drive.

## Arsitektur 3 Form & 2 Tab Utama SSOT
1. **Form 1 (Ketersediaan Sesi)**: Coach memilih cabang & sesi yang bersedia dipegang (opsi cabang & jadwal auto-sync dari SSOT 4 → `[DEC26]Class-Session`, identitas dari `SSOT 2`). Masuk sebagai **Draft** ke `[Dec-26] - Coach Data` dan `_Log_Availability`.
2. **Form 2 (Bukti Training Robot)**: Coach memilih materi (`Builder Day 1`, `Builder Day 2`, `Engineer Day 1`, `Engineer Day 2`) dan mengunggah foto robot ber-geotag ke Drive Training (`13ov5X2ZX27CZIgNgRz1_fqSxRySTihLu`). Link foto otomatis masuk ke `[Dec-26] - Coach Data` untuk divalidasi tim Academic (`Menunggu` / `Oke` / `Revisi`).
3. **Form 3 (Absen Kelas)**: Coach mengisi 9 field absensi + foto kelas ber-geotag ke Drive Absensi (`1USPWMdJh_TldVsLJvHn7u3AgtAzZiQEy`). Masuk ke kolom U–AD tab `[DEC26]Class-Session` (SSOT 4) dengan 2 gerbang otomatis:
   - **Hard Gate**: Jika validasi training materi tersebut di `[Dec-26] - Coach Data` belum `Oke`, submit otomatis ditolak.
   - **Soft Gate**: Jika training sudah `Oke` tetapi cabang/sesi berbeda dari jadwal Draft atau Coach Final, form mewajibkan kolom `Alasan Beda Jadwal`.

## Setup Cepat `code.gs` (1 Kali Saja)
1. Buka Spreadsheet SSOT Target (`1sN1tUtBXasz0h8tfncN_t6he_mcsrywl5eCsTdjoJpk`) dengan akun `ahmadyazid.ruangguru@gmail.com`.
2. Klik **Extensions -> Apps Script**, tempel seluruh isi `code.gs`, lalu **Save**.
3. Jalankan fungsi **`setupAllSheets`** sekali (untuk membuat semua header tab, dropdown validasi, formula skor, dan menarik data awal dari SSOT 2 + `[DEC26]Class-Session` (SSOT 4)).
4. Jalankan fungsi **`installSyncTrigger`** sekali agar jadwal & master coach tersinkron tiap 15 menit, dan langsung saat SA mengedit tab `[DEC26]Class-Session` di SSOT 4.
5. Klik **Deploy -> New deployment -> Web app**:
   - **Execute as:** `Me (ahmadyazid.ruangguru@gmail.com)`
   - **Who has access:** `Anyone`
6. Copy URL Web App (`/exec`) lalu tempel ke `DEFAULT_GAS_WEB_APP_URL` di `index.html`, lalu commit & push ke repo ini.
