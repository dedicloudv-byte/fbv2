import puppeteer from 'puppeteer-core';
import inquirer from 'inquirer';
import fs from 'fs/promises';

// --- Konfigurasi Awal ---
const BROWSER_PATH = '/data/data/com.termux/files/usr/bin/chromium';
const ACCOUNTS_FILE = 'accounts.json';

// --- Fungsi Helper ---

/**
 * Fungsi untuk memberikan jeda waktu acak.
 * @param {number} min - Waktu minimum dalam milidetik.
 * @param {number} max - Waktu maksimum dalam milidetik.
 * @returns {Promise<void>}
 */
const delay = (min, max) => new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * (max - min + 1) + min)));

/**
 * Memuat akun dari file JSON.
 * @returns {Promise<Array>}
 */
async function loadAccounts() {
    try {
        await fs.access(ACCOUNTS_FILE);
        const data = await fs.readFile(ACCOUNTS_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        // Jika file tidak ada, kembalikan array kosong.
        return [];
    }
}

/**
 * Menyimpan akun ke file JSON.
 * @param {Array} accounts - Array data akun.
 * @returns {Promise<void>}
 */
async function saveAccounts(accounts) {
    await fs.writeFile(ACCOUNTS_FILE, JSON.stringify(accounts, null, 2));
}


// --- Fitur Utama ---

/**
 * Menambahkan akun baru dengan login manual.
 */
async function tambahAkun() {
    console.log('--- Tambah Akun Baru ---');
    const answers = await inquirer.prompt([
        { type: 'input', name: 'email', message: 'Masukkan Email:' },
        { type: 'password', name: 'password', message: 'Masukkan Password:', mask: '*' },
        { type: 'input', name: 'proxy', message: 'Masukkan Proxy (opsional, format: host:port):' }
    ]);

    let browser;
    try {
        console.log('Membuka browser...');
        browser = await puppeteer.launch({
            executablePath: BROWSER_PATH,
            headless: false, // Tampilkan browser untuk login manual
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();
        const userAgent = await page.evaluate(() => navigator.userAgent);
        console.log('User-Agent yang akan digunakan:', userAgent);

        console.log('Navigasi ke halaman login...');
        // GANTI URL INI dengan halaman login yang sebenarnya
        await page.goto('https://www.example.com/login', { waitUntil: 'networkidle2' });

        // --- Interaksi Login ---
        // GANTI selector ini sesuai dengan field di website target
        console.log('Silakan login secara manual di jendela browser yang muncul.');
        console.log('Setelah berhasil login dan halaman dialihkan, skrip akan melanjutkan...');

        // Tunggu hingga pengguna berhasil login dan dialihkan ke halaman dashboard/beranda
        // GANTI URL ini dengan URL yang muncul setelah login berhasil
        await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 120000 });

        if (!page.url().includes('dashboard')) { // Ganti 'dashboard' dengan path yang sesuai
             console.log('Login sepertinya belum berhasil. URL saat ini:', page.url());
             throw new Error('Gagal mendeteksi login berhasil. Pastikan Anda dialihkan ke halaman yang benar.');
        }

        console.log('Login berhasil terdeteksi!');

        // Ambil cookies
        const cookies = await page.cookies();
        console.log('Cookies berhasil diambil.');

        // Simpan data
        const accounts = await loadAccounts();
        accounts.push({
            email: answers.email,
            cookies,
            userAgent,
            proxy: answers.proxy || null
        });
        await saveAccounts(accounts);

        console.log(`[BERHASIL] Akun ${answers.email} berhasil ditambahkan!`);

    } catch (error) {
        console.error('[GAGAL] Terjadi kesalahan saat menambahkan akun:', error.message);
    } finally {
        if (browser) {
            await browser.close();
            console.log('Browser ditutup.');
        }
    }
}

/**
 * Menampilkan semua akun yang tersimpan.
 */
async function lihatAkun() {
    console.log('--- Daftar Akun Tersimpan ---');
    const accounts = await loadAccounts();
    if (accounts.length === 0) {
        console.log('Tidak ada akun yang tersimpan.');
    } else {
        accounts.forEach((acc, index) => {
            console.log(`${index + 1}. ${acc.email}`);
        });
    }
    console.log('---------------------------');
}

/**
 * Menjalankan proses report menggunakan semua akun.
 */
async function eksekusiReport() {
    console.log('--- Eksekusi Report ---');
    const accounts = await loadAccounts();
    if (accounts.length === 0) {
        console.log('Tidak ada akun untuk dieksekusi. Silakan tambah akun terlebih dahulu.');
        return;
    }

    const { targetUrl } = await inquirer.prompt([
        { type: 'input', name: 'targetUrl', message: 'Masukkan URL target untuk direport:' }
    ]);

    if (!targetUrl) {
        console.log('URL target tidak boleh kosong.');
        return;
    }

    for (const [index, account] of accounts.entries()) {
        console.log(`\n--- Menjalankan Akun ${index + 1}/${accounts.length}: ${account.email} ---`);
        let browser;
        try {
            const browserArgs = ['--no-sandbox', '--disable-setuid-sandbox'];
            if (account.proxy) {
                browserArgs.push(`--proxy-server=${account.proxy}`);
            }

            browser = await puppeteer.launch({
                executablePath: BROWSER_PATH,
                headless: true, // Jalankan di background
                args: browserArgs
            });

            const page = await browser.newPage();

            // Set User-Agent & Cookies
            await page.setUserAgent(account.userAgent);
            await page.setCookie(...account.cookies);
            console.log('User-Agent dan Cookies di-set.');

            // Navigasi ke URL target
            console.log(`Navigasi ke ${targetUrl}...`);
            await page.goto(targetUrl, { waitUntil: 'networkidle2' });
            await delay(2000, 4000); // Jeda seolah-olah melihat halaman

            // --- Logika Report ---
            // GANTI SEMUA SELECTOR DI BAWAH INI SESUAI DENGAN WEBSITE TARGET
            console.log('Mencari tombol report...');
            // Contoh: Klik tombol titik tiga (...) untuk membuka menu
            const menuButtonSelector = 'button[aria-label="More options"]'; // Ganti selector
            await page.waitForSelector(menuButtonSelector);
            await page.click(menuButtonSelector);
            await delay(1000, 2000);

            // Contoh: Klik tombol "Report"
            const reportButtonSelector = 'div.menu-item:contains("Report")'; // Ganti selector
            await page.waitForSelector(reportButtonSelector);
            await page.click(reportButtonSelector);
            await delay(1500, 3000);

            // Contoh: Pilih alasan report
            const reasonSelector = 'input[type="radio"][value="spam"]'; // Ganti selector
            await page.waitForSelector(reasonSelector);
            await page.click(reasonSelector);
            await delay(800, 1500);

            // Contoh: Klik tombol "Submit"
            const submitButtonSelector = 'button[type="submit"]'; // Ganti selector
            await page.waitForSelector(submitButtonSelector);
            await page.click(submitButtonSelector);
            console.log('Menunggu konfirmasi...');
            await delay(3000, 5000);

            // Verifikasi (opsional, tapi bagus)
            // Misalnya, cek apakah ada pesan "Laporan terkirim"
            // const successMessage = await page.$x("//*[contains(text(), 'Terima kasih, laporan Anda telah diterima.')]");
            // if (successMessage.length > 0) {
            //    console.log(`[BERHASIL] Akun ${account.email} telah melapor.`);
            // } else {
            //    console.warn(`[PERINGATAN] Tidak dapat memverifikasi pengiriman laporan untuk akun ${account.email}.`);
            // }
            console.log(`[BERHASIL] Akun ${account.email} telah melapor.`);

        } catch (error) {
            console.error(`[GAGAL] Terjadi kesalahan pada akun ${account.email}:`, error.message);
        } finally {
            if (browser) {
                await browser.close();
            }
        }
    }
}

// --- Menu Utama ---
async function mainMenu() {
    while (true) {
        const { action } = await inquirer.prompt([
            {
                type: 'list',
                name: 'action',
                message: 'Pilih tindakan yang ingin Anda lakukan:',
                choices: [
                    'Tambah Akun',
                    'Lihat Akun',
                    'Eksekusi Report',
                    'Keluar'
                ],
            },
        ]);

        switch (action) {
            case 'Tambah Akun':
                await tambahAkun();
                break;
            case 'Lihat Akun':
                await lihatAkun();
                break;
            case 'Eksekusi Report':
                await eksekusiReport();
                break;
            case 'Keluar':
                console.log('Terima kasih telah menggunakan skrip ini. Sampai jumpa!');
                return;
        }
        console.log('\n'); // Beri jarak untuk menu selanjutnya
    }
}

// Jalankan aplikasi
mainMenu();
