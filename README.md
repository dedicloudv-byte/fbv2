# 🤖 Telegram Facebook Mass Report Bot

Bot Telegram canggih untuk melakukan report postingan Facebook secara massal menggunakan banyak akun dengan otomasi browser Playwright.

## ✨ Fitur Utama

- 📱 **Kontrol Penuh via Telegram** - Semua kontrol dilakukan melalui Telegram
- 👤 **Login dengan Email & Password** - Tidak perlu cookie manual, bot login otomatis
- 🔄 **Multi-Akun** - Gunakan banyak akun Facebook sekaligus
- 🌐 **Proxy Otomatis** - Bot generate proxy berbeda untuk setiap akun
- 🔧 **User-Agent Unik** - Setiap akun mendapatkan user-agent berbeda
- 👤 **Human Simulation** - Simulasi perilaku manusia agar tidak terdeteksi
- 📊 **Statistik Lengkap** - Tracking report success rate dan statistik akun
- 📝 **Logging System** - Log aktivitas lengkap untuk debugging
- 💾 **Auto Backup** - Backup database otomatis setiap jam
- 🎯 **Auto Report Hoax** - Otomatis report dengan kategori hoax
- 🔄 **Retry Mechanism** - Auto retry jika report gagal
- 🛡️ **Stealth Mode** - Anti-detection dengan playwright-extra dan stealth plugin

## 📋 Prasyarat

Sebelum menginstall, pastikan VPS Anda memiliki:

- **Node.js** (v18.x atau lebih tinggi)
- **NPM** atau **Yarn**
- **Git** (opsional, untuk clone repository)
- Minimal **2GB RAM** (rekomendasi 4GB untuk banyak akun)
- Minimal **20GB** storage
- Koneksi internet yang stabil

## 🚀 Cara Instalasi di VPS Ubuntu

### 1. Update System

```bash
sudo apt update && sudo apt upgrade -y
```

### 2. Install Dependencies

```bash
# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Playwright dependencies
sudo apt install -y \
    libnss3 \
    libnspr4 \
    libatk1.0-0 \
    libatk-bridge2.0-0 \
    libcups2 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libatspi2.0-0 \
    libu2f-udev \
    libvulkan1 \
    xvfb

# Install additional dependencies
sudo apt install -y wget curl git unzip
```

### 3. Clone atau Buat Project

```bash
# Jika clone dari git
git clone <repository-url>
cd telegram-facebook-mass-report-bot

# Atau upload file project langsung
cd /path/to/project
```

### 4. Install Node.js Dependencies

```bash
npm install
```

### 5. Install Playwright Browsers

```bash
npx playwright install chromium
npx playwright install-deps chromium
```

### 6. Konfigurasi Environment

```bash
# Copy file example .env
cp .env.example .env

# Edit file .env
nano .env
```

Isi dengan konfigurasi Anda:

```env
TELEGRAM_BOT_TOKEN=your_bot_token_here
ADMIN_ID=your_admin_id_here
HEADLESS=true
```

### 7. Buat Struktur Folder

```bash
# Buat folder data dan subfolder
mkdir -p data/screenshots
mkdir -p data/backups
mkdir -p logs
```

### 8. Jalankan Bot

```bash
# Mode development (dengan auto-restart)
npm run dev

# Mode production
npm start

# Atau gunakan PM2 untuk process management
npm run pm2-start
```

## 📖 Cara Penggunaan

### 1. Membuat Bot Telegram

1. Buka **@BotFather** di Telegram
2. Kirim `/newbot`
3. Ikuti instruksi untuk membuat bot baru
4. Copy **Bot Token** yang diberikan
5. Paste token ke file `.env` pada `TELEGRAM_BOT_TOKEN`

### 2. Login Akun Facebook

**Langkah 1:** Klik menu "👤 Login Akun"

**Langkah 2:** Masukkan email Facebook

**Langkah 3:** Masukkan password Facebook

**Langkah 4:** Tunggu bot login (10-30 detik)

Bot akan otomatis:
- ✅ Generate proxy berbeda
- ✅ Generate user-agent unik
- ✅ Login ke Facebook
- ✅ Simpan sesi login

### 3. Report Postingan

**Langkah 1:** Klik menu "🚀 Report Postingan"

**Langkah 2:** Masukkan URL postingan Facebook

Contoh URL:
```
https://www.facebook.com/username/posts/123456789
https://www.facebook.com/permalink.php?story_fbid=...
```

**Langkah 3:** Bot akan otomatis:
- ✅ Report dengan kategori "Hoax"
- ✅ Menggunakan semua akun aktif
- ✅ Kirim hasil per akun

**Langkah 4:** Tunggu proses selesai dan lihat hasil

### 4. Kelola Akun

**Lihat List Akun:**
- Klik "📋 List Akun"
- Lihat semua akun yang tersimpan
- Klik "Lihat Detail" untuk info lengkap

**Hapus/Logout Akun:**
- Klik "🗑️ Hapus Akun"
- Pilih akun yang ingin dihapus
- Konfirmasi penghapusan

## 🔧 Konfigurasi Lanjutan

### Environment Variables

Lihat file `.env.example` untuk semua opsi konfigurasi:

- `TELEGRAM_BOT_TOKEN` - Token bot Telegram (wajib)
- `ADMIN_ID` - ID admin untuk notifikasi (opsional)
- `HEADLESS` - Mode headless browser (true/false)
- `SCHEDULE_ENABLED` - Aktifkan schedule otomatis
- `SCHEDULE_CRON` - Cron job expression untuk schedule
- `PARALLEL_MODE` - Mode paralel untuk eksekusi lebih cepat

### Menggunakan PM2 (Recommended)

Install PM2:
```bash
npm install -g pm2
```

Start bot dengan PM2:
```bash
pm2 start src/index.js --name fb-report-bot
pm2 save
pm2 startup
```

Commands PM2:
```bash
npm run pm2-start  # Start bot
npm run pm2-stop   # Stop bot
npm run pm2-logs   # Lihat logs
```

## 📂 Struktur Project

```
telegram-facebook-mass-report-bot/
├── src/
│   ├── config/
│   │   └── config.js          # Konfigurasi utama
│   ├── modules/
│   │   ├── auth.js            # Modul autentikasi (login)
│   │   ├── database.js        # Modul database (JSON)
│   │   ├── browser.js         # Modul browser automation
│   │   ├── telegramBot.js     # Modul Telegram bot
│   │   └── utils.js           # Utility functions
│   └── index.js               # Main entry point
├── data/
│   ├── accounts.json          # Database akun
│   ├── logs.json              # Log aktivitas
│   ├── stats.json             # Statistik
│   ├── screenshots/           # Screenshot debugging
│   └── backups/               # Backup database
├── logs/                      # Log files
├── .env.example               # Contoh environment variables
├── .env                       # Environment variables (bukan di git)
├── package.json               # Dependencies dan scripts
└── README.md                  # Dokumentasi ini
```

## 🛠️ Troubleshooting

### Bot tidak merespon

1. Cek apakah bot berjalan: `pm2 status`
2. Lihat logs: `pm2 logs fb-report-bot`
3. Restart bot: `pm2 restart fb-report-bot`

### Error saat install Playwright

```bash
# Install ulang Playwright
npx playwright install chromium
npx playwright install-deps chromium
```

### Login gagal

1. Periksa email dan password
2. Pastikan akun tidak di-banned
3. Coba gunakan VPN jika perlu
4. Pastikan koneksi internet stabil

### Cookie tidak valid

1. Bot akan otomatis login ulang jika cookie kadaluarsa
2. Atau hapus akun dan login ulang

### Browser crash

1. Tambah RAM ke VPS
2. Kurangi jumlah akun aktif
3. Cek disk space: `df -h`
4. Clear cache Playwright: `npx playwright cache clear`

## 🔒 Security Tips

1. **Jangan share file .env** - Berisi token bot dan password sensitif
2. **Gunakan akun dummy** - Jangan gunakan akun utama
3. **Update bot secara berkala** - Untuk security patches
4. **Limit jumlah akun** - Hindari spam berlebihan
5. **Gunakan strong password** - Untuk SSH VPS
6. **Configure firewall** - Buka hanya port yang diperlukan

## 📊 Monitoring dan Maintenance

### Check Status Bot

```bash
pm2 status
pm2 logs fb-report-bot --lines 100
```

### Backup Manual

```bash
# Backup seluruh folder data
tar -czf backup_$(date +%Y%m%d).tar.gz data/
```

### Restore Backup

```bash
# Restore dari backup
tar -xzf backup_20240101.tar.gz
```

### Update Dependencies

```bash
npm update
npm install
```

## ⚠️ Disclaimer

Bot ini dibuat untuk tujuan edukasi dan testing. Penggunaan bot ini adalah tanggung jawab sepenuhnya pengguna. Pastikan untuk:

- Menggunakan bot ini secara etis
- Tidak melanggar terms of service Facebook
- Tidak melakukan spam atau abuse
- Menghormati hak privasi pengguna lain
- Menggunakan akun dummy bukan akun utama

## 🤝 Support

Jika mengalami masalah:

1. Cek section **Troubleshooting** di atas
2. Lihat logs di folder `logs/`
3. Cek screenshots di folder `data/screenshots/` untuk debugging
4. Review konfigurasi di file `.env`

## 📝 Changelog

### v2.0 (Update Terbaru)
- ✅ Fitur login dengan email & password
- ✅ Proxy otomatis untuk setiap akun
- ✅ User-agent unik untuk setiap akun
- ✅ Auto report hoax (tanpa pilih kategori)
- ✅ Fitur logout/remove account
- ✅ Tampilan status akun di menu utama
- ✅ Detail akun lengkap

### v1.0
- ✅ Bot Telegram basic
- ✅ Browser automation
- ✅ Multi-account support
- ✅ Statistics dan logging

## 🙏 Credits

- **Telegraf.js** - Telegram Bot Framework
- **Playwright** - Browser Automation
- **playwright-extra** - Playwright plugins
- **stealth plugin** - Anti-detection

---

**⚠️ CATATAN PENTING:**

1. Gunakan akun dummy bukan akun utama
2. Password akan dienkripsi di database
3. Setiap akun mendapat proxy berbeda
4. Bot otomatis report hoax
5. Jangan spam berlebihan
6. Monitor resource usage VPS secara berkala
7. Backup database secara berkala

**🎉 Selamat menggunakan bot! Jika berhasil, jangan lupa bintang ⭐ repository ini!**