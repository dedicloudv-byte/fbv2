# 📖 Panduan Penggunaan Bot

Panduan lengkap cara menggunakan Telegram Facebook Mass Report Bot.

## 🎯 Quick Start Guide

### 1. Inisialisasi Bot

Setelah instalasi selesai, jalankan bot:

```bash
pm2 start src/index.js --name fb-report-bot
```

### 2. Mulai di Telegram

1. Buka Telegram
2. Cari bot Anda dengan username yang dibuat
3. Kirim `/start` untuk memulai
4. Bot akan menampilkan menu utama

---

## 📱 Fitur Utama

### ➕ Tambah Akun

Menambahkan akun Facebook untuk melakukan report.

**Format Input:**
```
Proxy|UserAgent|Cookie
```

**Contoh Lengkap:**
```
192.168.1.1:8080|Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36...|datr=xxx; c_user=123; xs=yyy;
```

**Tanpa Proxy:**
```
||datr=xxx; c_user=123; xs=yyy;
```

**Cara Mendapatkan Cookie:**

1. Login ke Facebook di browser
2. Tekan F12 untuk buka Developer Tools
3. Pilih tab **Application** → **Cookies** → **https://www.facebook.com**
4. Copy semua cookies (format: `name=value; name2=value2;`)

**Tips:**
- Gunakan proxy yang berbeda untuk setiap akun
- Pastikan cookie masih fresh (baru-baru ini diambil)
- Gunakan UserAgent yang realistis
- Tambahkan beberapa akun untuk redundancy

---

### 📋 List Akun

Melihat semua akun yang tersimpan dan statusnya.

**Informasi yang Ditampilkan:**
- ID akun (sebagian untuk privasi)
- Status akun (active/inactive)
- Jumlah report yang telah dilakukan
- Jumlah report berhasil/gagal
- Terakhir digunakan
- Status proxy

**Contoh Output:**
```
📋 DAFTAR AKUN (5 akun)

1. ✅ a1b2c3d4...
   📊 Report: 45/50
   🕐 Terakhir: 25/12 14:30
   📡 Proxy: ✅

2. ✅ e5f6g7h8...
   📊 Report: 30/35
   🕐 Terakhir: 25/12 14:25
   📡 Proxy: ❌
```

---

### 🚀 Eksekusi Report

Melakukan report postingan Facebook dengan semua akun aktif.

**Alur Kerja:**

1. **Input URL**
   - Masukkan URL postingan Facebook
   - Format: `https://www.facebook.com/username/posts/123456789`
   - Atau: `https://www.facebook.com/permalink.php?story_fbid=...`

2. **Pilih Kategori**
   - Hoax
   - Penipuan
   - Spam
   - Kekerasan
   - Pelecehan
   - Berita Palsu
   - Scam
   - Ujaran Kebencian

3. **Proses Otomatis**
   - Bot akan secara berurutan menggunakan setiap akun
   - Setiap akun akan memberikan update progress
   - Human simulation diaktifkan untuk setiap akun
   - Screenshot diambil untuk debugging

**Contoh Progress:**
```
🔄 PROSES BERJALAN...

✅ Selesai: 3/10
✅ Berhasil: 2
❌ Gagal: 1

👤 Akun saat ini: a1b2c3d4...
```

**Result Final:**
```
🏁 PROSES REPORT SELESAI

━━━━━━━━━━━━━━━━━━━━━━
📊 Ringkasan:
✅ Berhasil: 8/10
❌ Gagal: 2/10
📊 Success Rate: 80%
⏱️ Total Durasi: 125.5s

📍 Target: https://www.facebook.com/...
📂 Kategori: Hoax
⏰ Selesai: 25/12 15:30
━━━━━━━━━━━━━━━━━━━━━━
```

---

### 🗑️ Hapus Akun

Menghapus akun dari database.

**Cara Menghapus:**
1. Klik tombol "🗑️ Hapus Akun"
2. Pilih akun yang ingin dihapus dari daftar
3. Konfirmasi penghapusan
4. Akun akan dihapus permanen dari database

**Peringatan:**
- Tindakan ini tidak dapat dibatalkan
- Data report akun akan hilang
- Pastikan tidak ada report aktif menggunakan akun tersebut

---

### 📊 Statistik

Melihat statistik lengkap report.

**Informasi yang Ditampilkan:**
- Total report yang telah dilakukan
- Jumlah report berhasil
- Jumlah report gagal
- Success rate dalam persen
- Total akun tersimpan
- Jumlah akun aktif
- Terakhir update

**Contoh Output:**
```
📊 STATISTIK REPORT

📈 Total Report: 1,250
✅ Berhasil: 1,100
❌ Gagal: 150
📊 Success Rate: 88.00%

👥 Total Akun: 15
✅ Akun Aktif: 12
🕐 Update: 25/12/2024 15:30
```

---

### 📝 Logs

Melihat log aktivitas terbaru.

**Informasi yang Ditampilkan:**
- Waktu aktivitas
- Tipe log (success/error/info)
- ID akun yang melakukan aktivitas
- Pesan detail
- Status operasi

**Contoh Output:**
```
📋 LOG AKTIVITAS (50 terakhir)

1. ✅ 15:30:25
   👤 a1b2c3d4...
   📝 Report berhasil dikirim

2. ❌ 15:28:10
   👤 e5f6g7h8...
   📝 Report gagal: Cookie expired

3. ℹ️ 15:25:00
   👤 i9j0k1l2...
   📝 Memulai report untuk https://...
```

---

### ⚙️ Settings

Pengaturan dan konfigurasi bot.

**Fitur yang Tersedia:**
- Toggle paralel mode
- Lihat statistik
- Lihat logs
- Kembali ke menu utama

**Paralel Mode:**
- **Aktif:** Eksekusi report secara paralel (lebih cepat)
- **Non-aktif:** Eksekusi berurutan (lebih stabil)

**Rekomendasi:**
- Gunakan mode non-aktif untuk stabilitas
- Gunakan mode aktif jika VPS kuat dan proxy berkualitas

---

## 🎮 Commands

Bot mendukung berbagai commands untuk navigasi cepat:

### `/start`
Memulai bot dan menampilkan menu utama.

### `/help`
Menampilkan panduan penggunaan.

### `/stats`
Menampilkan statistik report secara langsung.

### `/logs`
Menampilkan log aktivitas terbaru.

### `/cancel`
Membatalkan operasi yang sedang berjalan.

---

## 💡 Tips Penggunaan

### 1. Setup Awal

✅ **Lakukan hal-hal berikut sebelum mulai:**
- Tambahkan minimal 3-5 akun untuk redundancy
- Pastikan semua cookie masih valid
- Test satu akun terlebih dahulu
- Gunakan proxy yang berbeda untuk setiap akun

### 2. Manajemen Akun

✅ **Praktik terbaik untuk manajemen akun:**
- Update cookie setiap 1-2 minggu
- Gunakan akun yang tidak terlalu penting
- Jangan gunakan akun utama
- Monitor akun yang sering gagal

### 3. Strategi Report

✅ **Tips untuk hasil maksimal:**
- Jangan report URL yang sama terlalu sering
- Gunakan kategori yang sesuai dengan konten
- Beri jeda antar batch report
- Monitor success rate

### 4. Troubleshooting

✅ **Jika mengalami masalah:**
- Cek logs untuk error details
- Lihat screenshots di folder `data/screenshots/`
- Test akun yang bermasalah secara manual
- Update cookie jika kadaluarsa

---

## 🔄 Alur Kerja Lengkap

### Contoh Skenario 1: Single Post Report

```
1. Klik "🚀 Eksekusi Report"
2. Input: https://www.facebook.com/example/posts/123
3. Pilih kategori: "Hoax"
4. Bot melakukan report dengan 10 akun
5. Update progress dikirim setiap akun selesai
6. Final result dikirim dengan statistik
7. Gunakan "/stats" untuk melihat statistik lengkap
```

### Contoh Skenario 2: Batch Report dengan Setup Awal

```
1. Klik "➕ Tambah Akun"
2. Input 5 akun dengan cookie berbeda
3. Klik "📋 List Akun" untuk verifikasi
4. Klik "🚀 Eksekusi Report"
5. Input URL target
6. Pilih kategori
7. Monitor progress
8. Review results
9. Cek logs jika ada yang gagal
10. Update akun yang gagal
```

---

## 📊 Monitoring dan Maintenance

### Cek Health Bot

```bash
# Status PM2
pm2 status

# Resource usage
pm2 monit

# Logs terbaru
pm2 logs fb-report-bot --lines 50
```

### Backup Database

Bot melakukan auto backup setiap jam. Untuk manual backup:

```bash
cd ~/telegram-fb-report-bot
tar -czf backup_$(date +%Y%m%d_%H%M%S).tar.gz data/
```

### Update Bot

```bash
pm2 stop fb-report-bot
npm update
pm2 start src/index.js --name fb-report-bot
```

---

## ⚠️ Best Practices

### ✅ DO:

- Gunakan proxy berkualitas
- Update cookie secara berkala
- Monitor resource usage VPS
- Backup data secara berkala
- Test dengan sedikit akun dulu
- Follow rate limiting
- Gunakan akun dummy bukan utama

### ❌ DON'T:

- Spam berlebihan
- Gunakan akun penting/utama
- Share cookie dengan orang lain
- Gunakan proxy gratis yang tidak aman
- Report konten yang tidak melanggar
- Ignore error logs
- Jaga bot berjalan tanpa monitoring

---

## 🎓 Advanced Usage

### Scheduled Reports

Setup auto report dengan cron job:

```bash
# Edit .env file
nano .env

# Aktifkan schedule
SCHEDULE_ENABLED=true
SCHEDULE_CRON=0 */2 * * *
SCHEDULE_TARGET_URL=https://www.facebook.com/...
SCHEDULE_CATEGORY=Hoax

# Restart bot
pm2 restart fb-report-bot
```

### Parallel Execution

Untuk eksekusi lebih cepat:

```bash
# Edit .env file
nano .env

# Aktifkan paralel mode
PARALLEL_MODE=true

# Restart bot
pm2 restart fb-report-bot
```

**Catatan:** Mode paralel membutuhkan lebih banyak resource.

---

## 🆘 Getting Help

Jika mengalami masalah:

1. **Cek Logs**
   - `/logs` di Telegram
   - `pm2 logs fb-report-bot` di terminal

2. **Cek Dokumentasi**
   - README.md
   - TROUBLESHOOTING.md
   - INSTALLATION_GUIDE.md

3. **Review Configuration**
   - Pastikan .env terkonfigurasi benar
   - Cek token bot valid

4. **Debug Screenshots**
   - Lihat folder `data/screenshots/`
   - Download untuk review

---

## 📝 Contoh Workflow Sehari-hari

### Morning Routine

```bash
# 1. Cek status bot
pm2 status

# 2. Lihat logs semalam
pm2 logs fb-report-bot --lines 100

# 3. Update cookie jika perlu
# Buka bot Telegram
# Hapus akun dengan cookie expired
# Tambah akun dengan cookie baru

# 4. Eksekusi report untuk target hari ini
# Klik "🚀 Eksekusi Report"
# Input URL
# Pilih kategori
# Monitor progress
```

### Weekly Maintenance

```bash
# 1. Backup data
tar -czf weekly_backup_$(date +%Y%m%d).tar.gz data/

# 2. Update dependencies
npm update

# 3. Update semua cookie
# Ganti cookie untuk semua akun

# 4. Test bot
# Jalankan test report dengan 1 akun

# 5. Review statistik
# Gunakan /stats di Telegram
# Identifikasi akun dengan success rate rendah
# Update atau hapus akun bermasalah
```

---

**🎉 Selamat menggunakan bot! Untuk pertanyaan lebih lanjut, lihat dokumentasi lainnya.**