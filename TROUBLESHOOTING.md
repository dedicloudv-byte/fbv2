# 🔧 Troubleshooting Guide

Panduan lengkap untuk mengatasi masalah umum saat menggunakan Telegram Facebook Mass Report Bot.

## 📋 Table of Contents

1. [Installation Issues](#installation-issues)
2. [Bot Issues](#bot-issues)
3. [Database Issues](#database-issues)
4. [Browser Automation Issues](#browser-automation-issues)
5. [Proxy Issues](#proxy-issues)
6. [Performance Issues](#performance-issues)
7. [Account Issues](#account-issues)

---

## 🚀 Installation Issues

### Error: "command not found: node"

**Problem:** Node.js tidak terinstall atau tidak ada di PATH.

**Solution:**
```bash
# Cek apakah Node.js terinstall
which node

# Jika tidak, install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verifikasi
node --version
npm --version
```

### Error: "Module not found"

**Problem:** Dependencies tidak terinstall dengan benar.

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules
rm -rf node_modules

# Reinstall dependencies
npm install

# Jika masih error, install manually
npm install telegraf playwright-extra puppeteer-extra-plugin-stealth node-cron dotenv fs-extra moment
```

### Error: Playwright browser not found

**Problem:** Chromium browser tidak terinstall.

**Solution:**
```bash
# Install Playwright browsers
npx playwright install chromium

# Install system dependencies
npx playwright install-deps chromium

# Verify installation
npx playwright --version
```

### Error: "Permission denied"

**Problem:** Permission file tidak benar.

**Solution:**
```bash
# Fix permissions
chmod -R 755 ~/telegram-fb-report-bot
chmod +x src/index.js

# Fix ownership jika perlu
sudo chown -R $USER:$USER ~/telegram-fb-report-bot
```

---

## 🤖 Bot Issues

### Bot tidak merespon di Telegram

**Problem:** Bot tidak membalas pesan.

**Solution:**
```bash
# 1. Cek apakah bot berjalan
pm2 status

# 2. Lihat logs
pm2 logs fb-report-bot

# 3. Restart bot
pm2 restart fb-report-bot

# 4. Cek apakah token benar
cat .env | grep TELEGRAM_BOT_TOKEN

# 5. Test bot dengan curl
curl -X POST "https://api.telegram.org/bot<TOKEN>/getMe"
```

### Error: "Invalid bot token"

**Problem:** Telegram bot token tidak valid atau salah.

**Solution:**
```bash
# 1. Dapatkan token baru dari @BotFather
# 2. Update file .env
nano .env
# 3. Ganti TELEGRAM_BOT_TOKEN dengan token baru
# 4. Restart bot
pm2 restart fb-report-bot
```

### Error: "Bot was blocked by the user"

**Problem:** User telah memblokir bot di Telegram.

**Solution:**
```bash
# Unblokir bot di Telegram
# 1. Buka chat dengan bot
# 2. Klik nama bot di atas
# 3. Klik "Unblock"
```

### Bot restart terus menerus

**Problem:** Bot crash dan restart secara terus-menerus.

**Solution:**
```bash
# 1. Cek error logs
pm2 logs fb-report-bot --err

# 2. Stop bot
pm2 stop fb-report-bot

# 3. Jalankan tanpa PM2 untuk debugging
node src/index.js

# 4. Fix error yang muncul

# 5. Start kembali dengan PM2
pm2 start src/index.js --name fb-report-bot
```

---

## 📊 Database Issues

### Error: "Database file not found"

**Problem:** File database tidak ditemukan.

**Solution:**
```bash
# 1. Cek apakah folder data ada
ls -la data/

# 2. Buat folder jika belum ada
mkdir -p data/screenshots
mkdir -p data/backups

# 3. Restart bot untuk membuat file database otomatis
pm2 restart fb-report-bot
```

### Error: "Cannot read property of undefined"

**Problem:** Data korup atau format salah.

**Solution:**
```bash
# 1. Backup data saat ini
cp data/accounts.json data/accounts.json.backup

# 2. Reset database
rm data/accounts.json
rm data/logs.json
rm data/stats.json

# 3. Restart bot untuk membuat file baru
pm2 restart fb-report-bot
```

### Akun tidak tersimpan

**Problem:** Setelah menambah akun, akun tidak muncul di list.

**Solution:**
```bash
# 1. Cek file database
cat data/accounts.json

# 2. Cek logs untuk error
pm2 logs fb-report-bot

# 3. Cek permissions
ls -la data/

# 4. Fix permissions jika perlu
chmod 644 data/*.json
```

---

## 🌐 Browser Automation Issues

### Error: "Target closed"

**Problem:** Browser crash atau tertutup secara tidak sengaja.

**Solution:**
```bash
# 1. Cek RAM usage
free -h

# 2. Jika RAM penuh, tambahkan swap
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# 3. Kurangi jumlah akun aktif
# 4. Restart bot
pm2 restart fb-report-bot
```

### Error: "Timeout exceeded"

**Problem:** Browser tidak merespon dalam batas waktu yang ditentukan.

**Solution:**
```bash
# 1. Edit konfigurasi timeout di src/config/config.js
nano src/config/config.js

# 2. Tambah timeout value
BROWSER: {
    timeout: 120000, // 120 detik
    // ...
}

# 3. Restart bot
pm2 restart fb-report-bot
```

### Error: "Element not found"

**Problem:** Element tidak ditemukan di halaman Facebook.

**Solution:**
```bash
# 1. Cek screenshot di data/screenshots/
ls -la data/screenshots/

# 2. Lihat screenshot untuk debugging
# 3. Pastikan URL benar
# 4. Pastikan cookie masih valid
# 5. Coba dengan akun lain
```

### Error: "Cookie expired"

**Problem:** Cookie Facebook sudah kadaluarsa.

**Solution:**
```bash
# 1. Hapus akun dengan cookie expired
# Gunakan bot untuk hapus akun

# 2. Ambil cookie baru dari Facebook
# 3. Tambah akun dengan cookie baru

# Atau update cookie langsung di database:
nano data/accounts.json
# Ganti cookie value dengan yang baru
# Save dan restart bot
pm2 restart fb-report-bot
```

---

## 🔌 Proxy Issues

### Error: "Proxy connection failed"

**Problem:** Tidak dapat connect ke proxy.

**Solution:**
```bash
# 1. Test proxy manual
curl -x http://proxy-ip:port -I https://www.google.com

# 2. Cek format proxy
# Format yang benar:
# - IP:PORT
# - user:pass@IP:PORT

# 3. Update proxy di akun
# Hapus akun dan tambah dengan proxy baru
```

### Error: "Proxy authentication failed"

**Problem:** Username/password proxy salah.

**Solution:**
```bash
# 1. Cek kredensial proxy
# 2. Update format proxy:
user:pass@IP:PORT

# 3. Test proxy
curl -x http://user:pass@IP:PORT -I https://www.google.com
```

### Proxy sangat lambat

**Problem:** Koneksi lewat proxy sangat lambat.

**Solution:**
```bash
# 1. Test kecepatan proxy
time curl -x http://proxy-ip:port -I https://www.google.com

# 2. Ganti dengan proxy yang lebih cepat
# 3. Atau gunakan tanpa proxy
# 4. Update akun dengan proxy baru atau hapus proxy
```

---

## ⚡ Performance Issues

### Bot sangat lambat

**Problem:** Proses report berjalan sangat lambat.

**Solution:**
```bash
# 1. Cek resource usage
htop

# 2. Cek RAM
free -h

# 3. Cek disk I/O
iostat -x 1

# 4. Solusi:
# - Kurangi jumlah akun aktif
# - Tambah RAM ke VPS
# - Upgrade VPS package
# - Gunakan proxy yang lebih cepat
```

### VPS crash/reboot

**Problem:** VPS reboot secara tiba-tiba.

**Solution:**
```bash
# 1. Cek logs untuk error
dmesg | tail -100

# 2. Cek OOM killer
grep "Out of memory" /var/log/syslog

# 3. Tambah swap file
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# 4. Agar swap persist
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### Disk space penuh

**Problem:** Disk VPS penuh.

**Solution:**
```bash
# 1. Cek disk space
df -h

# 2. Cari file besar
du -h --max-depth=2 | sort -hr | head -20

# 3. Hapus old backups
find data/backups -name "backup_*.json" -mtime +7 -delete

# 4. Hapus screenshots lama
find data/screenshots -name "*.png" -mtime +3 -delete

# 5. Clear npm cache
npm cache clean --force

# 6. Clear Playwright cache
npx playwright cache clear
```

---

## 👤 Account Issues

### Akun tidak bisa login

**Problem:** Akun gagal login ke Facebook.

**Solution:**
```bash
# 1. Cek cookie validity
# 2. Login ulang ke Facebook
# 3. Ambil cookie baru
# 4. Update cookie di akun

# Atau test cookie manual dengan curl:
curl -v -H "Cookie: datr=...;c_user=..." https://www.facebook.com
```

### Akun di-banned oleh Facebook

**Problem:** Akun Facebook dibanned.

**Solution:**
```bash
# 1. Stop menggunakan akun tersebut
# 2. Hapus akun dari database
# 3. Gunakan akun lain
# 4. Jangan gunakan IP yang sama untuk banyak akun
```

### Report selalu gagal untuk akun tertentu

**Problem:** Akun tertentu selalu gagal saat report.

**Solution:**
```bash
# 1. Cek logs detail
pm2 logs fb-report-bot | grep <account-id>

# 2. Lihat screenshot
ls -la data/screenshots/ | grep <account-id>

# 3. Cek cookie akun
# 4. Update cookie jika kadaluarsa
# 5. Coba ganti proxy
# 6. Atau hapus akun jika terus gagal
```

---

## 🔍 Debugging Tips

### Enable Debug Mode

```bash
# Edit .env file
nano .env

# Tambahkan:
LOG_LEVEL=debug

# Restart bot
pm2 restart fb-report-bot

# Lihat detailed logs
pm2 logs fb-report-bot
```

### Manual Testing

```bash
# Jalankan bot tanpa PM2
node src/index.js

# Output akan langsung terlihat di terminal
# Mudah untuk debugging

# Setelah fix, start dengan PM2 lagi
pm2 start src/index.js --name fb-report-bot
```

### Check Screenshots

```bash
# Lihat semua screenshots
ls -la data/screenshots/

# Download screenshot untuk review
# Menggunakan SCP:
scp username@vps-ip:~/telegram-fb-report-bot/data/screenshots/screenshot.png .
```

### Database Inspection

```bash
# Lihat semua akun
cat data/accounts.json | jq

# Lihat logs terbaru
cat data/logs.json | jq '.logs[-10:]'

# Lihat statistik
cat data/stats.json | jq
```

---

## 🆘 Emergency Procedures

### Full Reset

```bash
# WARNING: Ini akan menghapus semua data!

# Stop bot
pm2 stop fb-report-bot

# Backup data (opsional)
cp -r data data.backup

# Hapus semua data
rm -rf data/*
rm -rf logs/*

# Restart bot untuk membuat fresh database
pm2 restart fb-report-bot
```

### Reinstall dari Awal

```bash
# Stop dan delete dari PM2
pm2 stop fb-report-bot
pm2 delete fb-report-bot

# Backup data jika perlu
cp -r ~/telegram-fb-report-bot ~/telegram-fb-report-bot.backup

# Hapus project
rm -rf ~/telegram-fb-report-bot

# Ulangi proses instalasi dari awal
# Lihat INSTALLATION_GUIDE.md
```

---

## 📞 Getting Help

Jika masalah tetap tidak teratasi:

1. **Cek Logs**
   ```bash
   pm2 logs fb-report-bot --lines 100
   ```

2. **Cek Screenshot**
   ```bash
   ls -la data/screenshots/
   ```

3. **Review Configuration**
   ```bash
   cat .env
   ```

4. **Test Manual**
   ```bash
   node src/index.js
   ```

5. **Cek System Resources**
   ```bash
   free -h
   df -h
   htop
   ```

---

## ✅ Prevention Tips

1. **Regular Updates**
   ```bash
   sudo apt update && sudo apt upgrade -y
   npm update
   ```

2. **Regular Backups**
   ```bash
   tar -czf backup_$(date +%Y%m%d).tar.gz ~/telegram-fb-report-bot
   ```

3. **Monitor Resources**
   ```bash
   # Setup monitoring script
   crontab -e
   # Tambahkan: */5 * * * * pm2 logs fb-report-bot --lines 10 > /tmp/bot-monitor.log
   ```

4. **Use Quality Proxies**
   - Hindari proxy gratis
   - Gunakan proxy dengan uptime tinggi
   - Test proxy sebelum digunakan

5. **Fresh Cookies**
   - Update cookie secara berkala
   - Gunakan cookie dari akun yang aktif
   - Jangan share cookie dengan orang lain

---

**📌 Catatan:** Selalu backup data sebelum melakukan troubleshooting yang drastis.