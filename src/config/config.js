// Konfigurasi Bot dan Aplikasi
module.exports = {
    // Telegram Bot Token
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN || '',
    
    // Telegram Admin ID (untuk notifikasi error)
    ADMIN_ID: process.env.ADMIN_ID || '',
    
    // Pengaturan Browser
    BROWSER: {
        headless: process.env.HEADLESS !== 'false', // default true untuk VPS
        timeout: 60000, // 60 detik timeout
        slowMo: 100, // delay antar action
        viewport: {
            width: 1920,
            height: 1080
        }
    },
    
    // Pengaturan Human Simulation
    HUMAN_SIMULATION: {
        minDelay: 5000,  // 5 detik minimum
        maxDelay: 10000, // 10 detik maksimum
        scrollSteps: 3,  // jumlah scroll acak
        mouseMovements: 5 // jumlah gerakan mouse acak
    },
    
    // Kategori Report Facebook
    REPORT_CATEGORIES: {
        HOAX: 'Hoax',
        PENIPUAN: 'Penipuan',
        SPAM: 'Spam',
        VIOLENCE: 'Kekerasan',
        HARASSMENT: 'Pelecehan',
        FALSE_NEWS: 'Berita Palsu',
        SCAM: 'Scam',
        HATE_SPEECH: 'Ujaran Kebencian'
    },
    
    // Pengaturan Retry
    RETRY: {
        maxAttempts: 3,
        delayBetweenRetries: 10000 // 10 detik
    },
    
    // Pengaturan Schedule
    SCHEDULE: {
        enabled: false,
        cron: '0 */2 * * *' // Setiap 2 jam
    },
    
    // Pengaturan Database
    DATABASE: {
        accountsFile: './data/accounts.json',
        logsFile: './data/logs.json',
        statsFile: './data/stats.json',
        backupInterval: 3600000 // 1 jam
    },
    
    // Pengaturan Log
    LOG: {
        maxFileSize: 10485760, // 10MB
        keepLogs: 7 // simpan log 7 hari
    },
    
    // URL Referensi untuk Report
    FACEBOOK_URLS: {
        REPORT_PAGE: 'https://www.facebook.com/help/contact/260749603972907'
    }
};