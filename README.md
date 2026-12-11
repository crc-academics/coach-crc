# Absen Coach CRC

Form Absen Coach Code & Robo Champs By Ruangguru (HTML + Google Apps Script).

## Fitur Utama
- Desain mengikuti gaya brosur **Code & Robo Champs** (`Poppins` + `Plus Jakarta Sans`, navy `#144A8C`, kuning `#FFC531`, latar kertas bertekstur).
- **Cache identitas di browser (`localStorage`)** dengan layar konfirmasi akun di awal untuk kunjungan berikutnya.
- Seluruh field sesuai Google Form **Absen Coach CRC** + upload **Bukti Foto Kelas ber-GEO TAG** (maks 10 MB, auto-optimasi jika > 2,5 MB).
- `code.gs` otomatis membuat header kolom di tab `[Dec-26] - Class Data` (fallback `gid=1044030502`), mengunggah foto ke folder Drive, dan menyimpan link fotonya di baris Sheet.

## Setup Cepat (3 Langkah)
1. Buka [script.google.com](https://script.google.com) memakai akun `ahmadyazid.ruangguru@gmail.com`, buat project baru, lalu tempel isi `code.gs`.
2. Klik **Deploy -> New deployment -> Web app**:
   - **Execute as:** `Me (ahmadyazid.ruangguru@gmail.com)`
   - **Who has access:** `Anyone`
3. Copy URL Web App (`/exec`) lalu tempel ke konstanta `DEFAULT_GAS_WEB_APP_URL` di `index.html`, lalu commit & push ke repo ini.
