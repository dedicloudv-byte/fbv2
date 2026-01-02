# 📋 Panduan Instalasi Lengkap - VPS Ubuntu

Panduan langkah demi langkah untuk menginstall Telegram Facebook Mass Report Bot di VPS Ubuntu.

## 🔍 Prasyarat Sistem

Sebelum memulai, pastikan VPS Anda memenuhi:

- **OS:** Ubuntu 20.04, 22.04, atau 24.04
- **RAM:** Minimum 2GB (rekomendasi 4GB+)
- **Storage:** Minimum 20GB
- **CPU:** Minimum 1 core (rekomendasi 2+ cores)

## 🚀 Instalasi Langkah Demi Langkah

### STEP 1: Connect ke VPS

```bash
ssh username@your-vps-ip
```

### STEP 2: Update System

```bash
# Update package list
sudo apt update

# Upgrade semua packages
sudo apt upgrade -y

# Reboot jika perlu
sudo reboot
```

### STEP 3: Install Node.js dan NPM

#### Opsi A: Menggunakan NodeSource (Rekomendasi)

```bash
# Download dan install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# Install Node.js
sudo apt install -y nodejs

# Verifikasi instalasi
node --version
npm --version
```

#### Opsi B: Menggunakan NVM

```bash
# Install NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Reload shell
source ~/.bashrc

# Install Node.js 18.x
nvm install 18
nvm use 18
nvm alias default 18
```

### STEP 4: Install System Dependencies

```bash
# Install dependencies untuk Playwright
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
    xvfb \
    libgtk-3-0 \
    libgdk-pixbuf2.0-0 \
    libcairo2 \
    libatspi2.0-0 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxrandr2 \
    libgbm1

# Install utilities tambahan
sudo apt install -y \
    wget \
    curl \
    git \
    unzip \
    htop \
    tmux \
    nano \
    vim
```

### STEP 5: Install PM2 (Process Manager)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Setup PM2 startup
pm2 startup
```

Ikuti instruksi yang muncul untuk setup PM2.

### STEP 6: Setup Project Directory

```bash
# Buat directory untuk project
mkdir -p ~/telegram-fb-report-bot
cd ~/telegram-fb-report-bot

# Buat struktur folder yang diperlukan
mkdir -p data/screenshots
mkdir -p data/backups
mkdir -p logs
mkdir -p src/config
mkdir -p src/modules
```

### STEP 7: Upload Project Files

#### Metode Upload yang Tersedia:

**A. Menggunakan SCP (Secure Copy)**
```bash
# Dari komputer lokal
scp -r ./project/* username@vps-ip:~/telegram-fb-report-bot/
```

**B. Menggunakan SFTP (FileZilla, WinSCP)**
- Connect ke VPS menggunakan SFTP
- Upload semua file ke folder `~/telegram-fb-report-bot/`

**C. Menggunakan Git (jika ada repository)**
```bash
cd ~/telegram-fb-report-bot
git clone <repository-url> .
```

### STEP 8: Install Node.js Dependencies

```bash
cd ~/telegram-fb-report-bot

# Install semua dependencies
npm install

# Ini akan menginstall:
# - telegraf (Telegram bot framework)
# - playwright-extra (Browser automation)
# - puppeteer-extra-plugin-stealth (Anti-detection)
# - node-cron (Job scheduling)
# - dotenv (Environment variables)
# - fs-extra (File system operations)
# - moment (Date/time manipulation)
```

### STEP 9: Install Playwright Browsers

```bash
# Install Chromium browser
npx playwright install chromium

# Install system dependencies untuk Playwright
npx playwright install-deps chromium

# Verifikasi instalasi
npx playwright --version
```

### STEP 10: Konfigurasi Environment Variables

```bash
# Copy file example
cp .env.example .env

# Edit file .env
nano .env
```

Isi dengan konfigurasi Anda:

```env
# Token Bot Telegram (DARI @BotFather)
TELEGRAM_BOT_TOKEN=your_bot_token_here

# ID Admin (DARI @userinfobot - opsional)
ADMIN_ID=your_telegram_id_here

# Mode Headless (true untuk VPS, false untuk testing)
HEADLESS=true

# Aktifkan schedule (opsional)
SCHEDULE_ENABLED=false

# Mode paralel (opsional)
PARALLEL_MODE=false
```

Save dan exit dengan: `Ctrl + X`, lalu `Y`, lalu `Enter`

### STEP 11: Verify File Structure

```bash
# Cek apakah semua file ada
ls -la

# Cek struktur folder
tree -L 2
```

Harusnya terlihat seperti:
```
telegram-fb-report-bot/
├── src/
│   ├── config/
│   │   └── config.js
│   ├── modules/
│   │   ├── database.js
│   │   ├── browser.js
│   │   ├── telegramBot.js
│   │   └── utils.js
│   └── index.js
├── data/
│   ├── screenshots/
│   └── backups/
├── logs/
├── package.json
├── .env
└── README.md
```

### STEP 12: Test Run (Optional tapi Recommended)

```bash
# Jalankan bot untuk testing
npm start

# Jika berjalan dengan benar, tekan Ctrl+C untuk stop
```

### STEP 13: Start Bot dengan PM2

```bash
# Start bot dengan PM2
pm2 start src/index.js --name fb-report-bot

# Save PM2 configuration
pm2 save

# Cek status
pm2 status

# Lihat logs
pm2 logs fb-report-bot
```

### STEP 14: Setup Firewall (Opsional tapi Recommended)

```bash
# Allow SSH
sudo ufw allow ssh

# Allow HTTP/HTTPS jika perlu
sudo ufw allow http
sudo ufw allow https

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

## 🎯 Cara Mendapatkan Telegram Bot Token

1. Buka **@BotFather** di Telegram
2. Kirim `/newbot`
3. Beri nama untuk bot Anda
4. Buat username untuk bot (harus diakhiri dengan `bot`)
5. Copy **Bot Token** yang diberikan
6. Paste ke file `.env` pada `TELEGRAM_BOT_TOKEN`

## 🎯 Cara Mendapatkan Admin ID

1. Buka **@userinfobot** di Telegram
2. Kirim pesan apa saja
3. Bot akan menampilkan ID Anda
4. Copy ID tersebut ke file `.env` pada `ADMIN_ID`

## 🎯 Cara Mendapatkan Facebook Cookie

### Metode 1: Browser Developer Tools

1. Login ke Facebook
2. Tekan **F12** untuk buka Developer Tools
3. Pilih tab **Application** (Chrome) atau **Storage** (Firefox)
4. Expand **Cookies** → **https://www.facebook.com**
5. Copy semua cookies dengan format:
   ```
   datr=value1; c_user=value2; xs=value3; ...
   ```

### Metode 2: Browser Extension

1. Install extension seperti "EditThisCookie" atau "Cookie-Editor"
2. Login ke Facebook
3. Buka extension tersebut
4. Export semua cookies
5. Copy dan paste ke bot

## 📝 Format Input Akun

### Format Dasar
```
Proxy|UserAgent|Cookie
```

### Contoh dengan Proxy
```
192.168.1.1:8080|Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36...|datr=...;c_user=...;xs=...
```

### Contoh tanpa Proxy
```
||datr=...;c_user=...;xs=...
```

### Contoh dengan Proxy + Auth
```
user:pass@192.168.1.1:8080|Mozilla/5.0...|datr=...;c_user=...;xs=...
```

## 🔄 Commands PM2 yang Berguna

```bash
# Start bot
pm2 start src/index.js --name fb-report-bot

# Stop bot
pm2 stop fb-report-bot

# Restart bot
pm2 restart fb-report-bot

# Delete bot dari PM2
pm2 delete fb-report-bot

# Lihat status
pm2 status

# Lihat logs real-time
pm2 logs fb-report-bot

# Lihat 100 baris logs terakhir
pm2 logs fb-report-bot --lines 100

# Monitor resource usage
pm2 monit

# Auto-restart saat server reboot
pm2 startup
pm2 save
```

## 🐛 Troubleshooting

### Masalah: Bot tidak mau start

**Solusi:**
```bash
# Cek logs
pm2 logs fb-report-bot

# Cek error details
pm2 logs fb-report-bot --err
```

### Masalah: Error "Module not found"

**Solusi:**
```bash
# Reinstall dependencies
npm install

# Clear npm cache
npm cache clean --force
npm install
```

### Masalah: Playwright browser tidak terinstall

**Solusi:**
```bash
# Reinstall Playwright
npx playwright install chromium
npx playwright install-deps chromium
```

### Masalah: Permission denied

**Solusi:**
```bash
# Fix permissions
chmod -R 755 ~/telegram-fb-report-bot
chmod +x src/index.js
```

### Masalah: RAM tidak cukup

**Solusi:**
```bash
# Cek RAM usage
free -h

# Buat swap file untuk tambahan RAM
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# Agar swap persist setelah reboot
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### Masalah: Disk space penuh

**Solusi:**
```bash
# Cek disk space
df -h

# Hapus cache npm
npm cache clean --force

# Hapus cache Playwright
npx playwright cache clear

# Hapus old backups
find data/backups -name "backup_*.json" -mtime +7 -delete
```

## 📊 Monitoring dan Maintenance

### Cek Bot Status

```bash
# Status PM2
pm2 status

# Resource usage
pm2 monit

# Logs
pm2 logs fb-report-bot --lines 50
```

### Backup Otomatis

Bot sudah memiliki fitur auto backup setiap jam. Untuk backup manual:

```bash
# Backup seluruh project
tar -czf backup_$(date +%Y%m%d_%H%M%S).tar.gz ~/telegram-fb-report-bot

# Restore backup
tar -xzf backup_20240101_120000.tar.gz
```

### Update Bot

```bash
# Stop bot
pm2 stop fb-report-bot

# Update dependencies
npm update

# Start bot kembali
pm2 start src/index.js --name fb-report-bot
```

## 🔒 Security Recommendations

1. **Update System Regularly**
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```

2. **Setup Fail2Ban untuk SSH Protection**
   ```bash
   sudo apt install fail2ban
   sudo systemctl enable fail2ban
   ```

3. **Use SSH Keys Instead of Password**
   ```bash
   ssh-keygen -t rsa -b 4096
   ssh-copy-id username@vps-ip
   ```

4. **Disable Password Authentication**
   ```bash
   sudo nano /etc/ssh/sshd_config
   # Ubah: PasswordAuthentication no
   sudo systemctl restart sshd
   ```

5. **Regular Backup**
   ```bash
   # Setup cron job untuk backup harian
   crontab -e
   # Tambahkan: 0 2 * * * tar -czf ~/backup_$(date +\%Y\%m\%d).tar.gz ~/telegram-fb-report-bot
   ```

## 📞 Support

Jika mengalami masalah:

1. Cek logs: `pm2 logs fb-report-bot`
2. Cek file README.md
3. Review troubleshooting section di atas
4. Pastikan semua dependencies terinstall dengan benar

## ✅ Checklist Instalasi

Sebelum menganggap selesai, pastikan:

- [ ] Node.js dan NPM terinstall
- [ ] System dependencies terinstall
- [ ] Playwright terinstall
- [ ] Project files diupload
- [ ] npm install selesai
- [ ] .env file dikonfigurasi
- [ ] Bot token tersedia
- [ ] Bot berjalan dengan PM2
- [ ] Bot merespon di Telegram
- [ ] Folder structure benar
- [ ] Permissions benar

## 🎉 Selamat!

Bot Anda sudah siap digunakan. Buka Telegram dan mulai gunakan bot untuk report postingan Facebook secara massal.

---

**📌 Catatan Penting:**

1. Selalu backup data secara berkala
2. Monitor resource usage VPS
3. Update dependencies secara berkala
4. Gunakan proxy yang berkualitas
5. Jangan share file .env dengan orang lain
6. Test dulu dengan sedikit akun sebelum scaling up

**🚀 Happy Reporting!**