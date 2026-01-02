# Todo: Bot Telegram Mass Report Facebook dengan Node.js (Updated)

## 1. Setup Proyek dan Struktur File
- [x] Buat package.json dengan semua dependensi yang dibutuhkan
- [x] Buat struktur direktori lengkap
- [x] Buat file README dengan instruksi instalasi VPS Ubuntu

## 2. Modul Database (JSON)
- [x] Buat modul database.js untuk mengelola file JSON
- [x] Implementasi fungsi tambah akun dengan email & password
- [x] Implementasi fungsi hapus akun
- [x] Implementasi fungsi get semua akun
- [x] Implementasi update status akun

## 3. Modul Authentication (Baru)
- [x] Buat modul auth.js untuk login Facebook
- [x] Implementasi login dengan email & password
- [x] Implementasi generate proxy otomatis
- [x] Implementasi generate user-agent otomatis
- [x] Implementasi cookie extraction
- [x] Implementasi logout account
- [x] Implementasi validasi account

## 4. Modul Browser Automation (Playwright)
- [x] Buat modul browser.js dengan playwright-extra dan stealth
- [x] Implementasi fungsi inisialisasi browser context dengan proxy dan cookie
- [x] Implementasi human simulation (delay acak, scrolling, mouse movement)
- [x] Implementasi fungsi navigasi report Facebook
- [x] Implementasi fungsi memilih kategori report (Hoax)
- [x] Implementasi fungsi submit report
- [x] Tambahkan screenshot otomatis untuk debugging

## 5. Modul Bot Telegram (Telegraf) - Updated
- [x] Update modul telegramBot.js dengan flow baru
- [x] Implementasi menu inline button dengan status akun
- [x] Implementasi handler login akun (email + password)
- [x] Implementasi handler list akun dengan detail
- [x] Implementasi handler eksekusi report (auto hoax)
- [x] Implementasi handler hapus/logout akun
- [x] Implementasi fungsi kirim log progress ke Telegram
- [x] Update display dengan email akun

## 6. Fitur Tambahan
- [x] Export log ke file
- [x] Statistik report (total berhasil/gagal)
- [x] Schedule otomatis (cron job)
- [x] Multi-threading untuk paralel execution
- [x] Retry mechanism untuk akun gagal
- [x] Backup database otomatis
- [x] Health check system
- [x] Auto proxy assignment
- [x] Auto user-agent assignment

## 7. Testing dan Validasi
- [x] Validasi struktur kode
- [x] Cek semua import dan require
- [x] Pastikan semua fungsi terkoneksi dengan benar
- [x] Verifikasi error handling
- [x] Test flow login
- [x] Test flow report

## 8. Dokumentasi Akhir
- [x] Update README dengan fitur baru
- [x] Update panduan instalasi
- [x] Update panduan penggunaan
- [x] Update troubleshooting guide