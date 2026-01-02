const { Telegraf } = require('telegraf');
const config = require('../config/config');
const AuthManager = require('./auth');

class TelegramBot {
    constructor(database, browserAutomation) {
        this.bot = new Telegraf(config.TELEGRAM_BOT_TOKEN);
        this.database = database;
        this.browserAutomation = browserAutomation;
        this.authManager = new AuthManager(database);
        this.userSessions = new Map();
        this.activeReports = new Map();
        
        this.setupCommands();
        this.setupHandlers();
    }

    setupCommands() {
        this.bot.start((ctx) => this.handleStart(ctx));
        this.bot.help((ctx) => this.handleHelp(ctx));
        this.bot.command('stats', (ctx) => this.handleStats(ctx));
        this.bot.command('logs', (ctx) => this.handleLogs(ctx));
        this.bot.command('cancel', (ctx) => this.handleCancel(ctx));
        this.bot.command('reset', (ctx) => this.handleReset(ctx));
    }

    setupHandlers() {
        this.bot.on('callback_query', (ctx) => this.handleCallbackQuery(ctx));
        this.bot.on('text', (ctx) => this.handleText(ctx));
    }

    async handleStart(ctx) {
        const accountsData = await this.database.getAccounts();
        const activeAccounts = accountsData.accounts.filter(acc => acc.status === 'active');

        const welcomeMessage = `
🤖 *Selamat Datang di Facebook Mass Report Bot!*

📊 *Status Akun:*
✅ Login: ${activeAccounts.length} akun
⏳ Total: ${accountsData.accounts.length} akun

📱 Gunakan tombol menu di bawah untuk memulai!

*Fitur Utama:*
👤 Login akun FB dengan email & password
🚀 Report postingan secara otomatis
📊 Statistik dan logging lengkap
🔄 Multi-akun dengan proxy berbeda
        `.trim();

        await this.sendMainMenu(ctx, welcomeMessage, activeAccounts.length);
    }

    async handleHelp(ctx) {
        const helpMessage = `
📚 *Panduan Penggunaan*

*🔐 Cara Login Akun:*
1. Klik "👤 Login Akun"
2. Masukkan email Facebook
3. Masukkan password Facebook
4. Bot akan otomatis:
   - Generate proxy berbeda
   - Generate user-agent unik
   - Simpan sesi login

*🚀 Cara Report Postingan:*
1. Klik "🚀 Report Postingan"
2. Masukkan URL postingan Facebook
3. Bot akan otomatis:
   - Report dengan kategori "Hoax"
   - Menggunakan semua akun aktif
   - Kirim hasil per akun

*👥 Cara Hapus Akun:*
1. Klik "🗑️ Hapus Akun"
2. Pilih akun yang ingin dihapus
3. Konfirmasi penghapusan

*⚠️ Tips:*
- Gunakan email yang valid
- Password akan dienkripsi
- Setiap akun mendapat proxy berbeda
- Bot otomatis report hoax
        `.trim();

        await ctx.replyWithMarkdown(helpMessage);
    }

    async handleStats(ctx) {
        try {
            const stats = await this.database.formatStats();
            await ctx.replyWithMarkdown(stats);
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async handleLogs(ctx) {
        try {
            const logs = await this.database.getLogs(50);
            
            if (logs.length === 0) {
                await ctx.reply('📋 *Belum ada log aktivitas*');
                return;
            }

            let message = `📋 *LOG AKTIVITAS (50 terakhir)*\n\n`;
            
            logs.forEach((log, index) => {
                const emoji = log.type === 'success' ? '✅' : log.type === 'error' ? '❌' : 'ℹ️';
                const time = new Date(log.timestamp).toLocaleTimeString('id-ID');
                const accountDisplay = log.account ? (log.account.email || log.account.substring(0, 8) + '...') : 'N/A';
                
                message += `${index + 1}. ${emoji} *${time}*\n`;
                message += `   👤 ${accountDisplay}\n`;
                message += `   📝 ${log.message}\n\n`;
            });

            await ctx.replyWithMarkdown(message);
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async handleCancel(ctx) {
        const userId = ctx.from.id;
        
        if (this.activeReports.has(userId)) {
            this.activeReports.delete(userId);
            this.userSessions.delete(userId);
            await ctx.reply('✅ Operasi dibatalkan!');
        } else {
            await ctx.reply('ℹ️ Tidak ada operasi aktif untuk dibatalkan.');
        }
    }

    async handleReset(ctx) {
        const userId = ctx.from.id;
        this.userSessions.delete(userId);
        await this.sendMainMenu(ctx, '✅ Sesi direset. Silakan pilih menu:');
    }

    async sendMainMenu(ctx, message = 'Pilih menu di bawah:', activeAccounts = 0) {
        const keyboard = {
            inline_keyboard: [
                [
                    { text: `👤 Login Akun (${activeAccounts} aktif)`, callback_data: 'login_account' },
                    { text: '📋 List Akun', callback_data: 'list_accounts' }
                ],
                [
                    { text: '🚀 Report Postingan', callback_data: 'report_post' },
                    { text: '🗑️ Hapus Akun', callback_data: 'delete_account' }
                ],
                [
                    { text: '📊 Statistik', callback_data: 'stats' },
                    { text: 'ℹ️ Bantuan', callback_data: 'help' }
                ]
            ]
        };

        await ctx.replyWithMarkdown(message, keyboard);
    }

    async handleCallbackQuery(ctx) {
        const callbackData = ctx.callbackQuery.data;
        const userId = ctx.from.id;

        try {
            await ctx.answerCbQuery();

            switch (callbackData) {
                case 'login_account':
                    await this.handleLoginAccount(ctx);
                    break;
                case 'list_accounts':
                    await this.handleListAccounts(ctx);
                    break;
                case 'report_post':
                    await this.handleReportPost(ctx);
                    break;
                case 'delete_account':
                    await this.handleDeleteAccount(ctx);
                    break;
                case 'stats':
                    await this.handleStats(ctx);
                    break;
                case 'help':
                    await this.handleHelp(ctx);
                    break;
                case 'cancel':
                    await this.handleCancel(ctx);
                    break;
                default:
                    if (callbackData.startsWith('delete_account_')) {
                        await this.confirmDeleteAccount(ctx, callbackData.split('_')[2]);
                    } else if (callbackData.startsWith('view_account_')) {
                        await this.viewAccountDetails(ctx, callbackData.split('_')[2]);
                    }
            }
        } catch (error) {
            console.error(`❌ Error handling callback query: ${error.message}`);
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async handleLoginAccount(ctx) {
        const instructions = `
🔐 *Login Akun Facebook*

📧 *Langkah 1/2:*
Masukkan **email Facebook** Anda.

Contoh:
\`nama@email.com\`

⚠️ Email dan password akan dienkripsi dan disimpan dengan aman.

Ketik \`/cancel\` untuk membatalkan.
        `.trim();

        await ctx.replyWithMarkdown(instructions);
        this.setUserSession(ctx.from.id, { 
            action: 'awaiting_email',
            step: 1 
        });
    }

    async handleListAccounts(ctx) {
        try {
            const accountsData = await this.database.getAccounts();
            
            if (accountsData.accounts.length === 0) {
                await ctx.replyWithMarkdown('📋 *Tidak ada akun tersimpan*\n\nKlik "👤 Login Akun" untuk menambahkan akun baru.');
                return;
            }

            let message = `📋 *DAFTAR AKUN (${accountsData.accounts.length} akun)*\n\n`;
            
            accountsData.accounts.forEach((acc, index) => {
                const statusEmoji = acc.status === 'active' ? '✅' : '❌';
                const emailDisplay = acc.email || 'Cookie Account';
                const lastUsed = acc.lastUsed ? new Date(acc.lastUsed).toLocaleDateString('id-ID') : 'Belum digunakan';
                
                message += `${index + 1}. ${statusEmoji} *${emailDisplay}*\n`;
                message += `   📊 Report: ${acc.successCount}/${acc.reportsCount}\n`;
                message += `   🕐 Terakhir: ${lastUsed}\n`;
                message += `   📡 Proxy: ${acc.proxy ? '✅' : '❌'}\n`;
                message += `   🔍 [Lihat Detail](callback:view_account_${acc.id})\n\n`;
            });

            const keyboard = {
                inline_keyboard: [
                    [{ text: '⬅️ Kembali ke Menu', callback_data: 'cancel' }]
                ]
            };

            await ctx.replyWithMarkdown(message, keyboard);
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async viewAccountDetails(ctx, accountId) {
        try {
            const account = await this.database.getAccountById(accountId);
            if (!account) {
                await ctx.reply('❌ Akun tidak ditemukan!');
                return;
            }

            const details = `
👤 *Detail Akun*

📧 Email: ${account.email || 'Cookie Account'}
🆔 ID: ${account.id}
📊 Status: ${account.status === 'active' ? '✅ Aktif' : '❌ Tidak Aktif'}
📈 Total Report: ${account.reportsCount}
✅ Berhasil: ${account.successCount}
❌ Gagal: ${account.failedCount}
🕐 Dibuat: ${new Date(account.createdAt).toLocaleString('id-ID')}
🔄 Terakhir Digunakan: ${account.lastUsed ? new Date(account.lastUsed).toLocaleString('id-ID') : 'Belum'}
🌐 Proxy: ${account.proxy || 'Tidak ada'}
🔧 UserAgent: ${account.userAgent ? account.userAgent.substring(0, 30) + '...' : 'Tidak ada'}
            `.trim();

            const keyboard = {
                inline_keyboard: [
                    [{ text: '⬅️ Kembali', callback_data: 'list_accounts' }]
                ]
            };

            await ctx.replyWithMarkdown(details, keyboard);
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async handleReportPost(ctx) {
        try {
            const accountsData = await this.database.getAccounts();
            const activeAccounts = accountsData.accounts.filter(acc => acc.status === 'active');

            if (activeAccounts.length === 0) {
                await ctx.reply('❌ *Tidak ada akun aktif!* Silakan login akun terlebih dahulu.');
                return;
            }

            const instructions = `
🚀 *Report Postingan Hoax*

📊 *Status:*
✅ Akun Aktif: ${activeAccounts.length}
⏳ Total Akun: ${accountsData.accounts.length}

📍 *Masukkan URL:*
Masukkan URL postingan Facebook yang ingin direport.

Contoh:
\`https://www.facebook.com/username/posts/123456789\`

⚠️ Bot akan otomatis report dengan kategori "Hoax" menggunakan semua akun aktif.

Ketik \`/cancel\` untuk membatalkan.
            `.trim();

            await ctx.replyWithMarkdown(instructions);
            this.setUserSession(ctx.from.id, { 
                action: 'awaiting_url',
                step: 1,
                totalAccounts: activeAccounts.length
            });
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async handleDeleteAccount(ctx) {
        try {
            const accountsData = await this.database.getAccounts();
            const accounts = accountsData.accounts.filter(acc => acc.status === 'active');
            
            if (accounts.length === 0) {
                await ctx.reply('❌ *Tidak ada akun aktif untuk dihapus!*');
                return;
            }

            let keyboard = {
                inline_keyboard: accounts.map(acc => [
                    { 
                        text: `🗑️ ${acc.email || acc.id.substring(0, 8)}...`, 
                        callback_data: `delete_account_${acc.id}` 
                    }
                ])
            };

            keyboard.inline_keyboard.push([
                { text: '⬅️ Kembali', callback_data: 'cancel' }
            ]);

            await ctx.replyWithMarkdown('🗑️ *Pilih akun yang ingin dihapus/logout:*', keyboard);
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async confirmDeleteAccount(ctx, accountId) {
        try {
            await this.authManager.logoutAccount(accountId);
            await ctx.replyWithMarkdown('✅ *Akun berhasil logout/dihapus!*');
            
            setTimeout(async () => {
                await this.handleStart(ctx);
            }, 1000);
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async handleText(ctx) {
        const userId = ctx.from.id;
        const text = ctx.message.text;
        const session = this.getUserSession(userId);

        if (!session) {
            await this.sendMainMenu(ctx, '⚠️ Sesi tidak valid. Silakan pilih menu:');
            return;
        }

        try {
            switch (session.action) {
                case 'awaiting_email':
                    await this.processEmail(ctx, text);
                    break;
                case 'awaiting_password':
                    await this.processPassword(ctx, text);
                    break;
                case 'awaiting_url':
                    await this.processPostUrl(ctx, text);
                    break;
                default:
                    await this.sendMainMenu(ctx);
            }
        } catch (error) {
            console.error(`❌ Error handling text: ${error.message}`);
            await ctx.reply(`❌ Error: ${error.message}`);
            this.clearUserSession(userId);
        }
    }

    async processEmail(ctx, email) {
        try {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                await ctx.reply('❌ Format email tidak valid! Masukkan email yang benar.');
                return;
            }

            this.setUserSession(ctx.from.id, {
                ...this.getUserSession(ctx.from.id),
                action: 'awaiting_password',
                step: 2,
                email: email
            });

            await ctx.replyWithMarkdown(`
📧 *Langkah 2/2:*
✅ Email: ${email}

🔑 *Masukkan Password Facebook:*

⚠️ Password akan dienkripsi dan disimpan dengan aman.

Ketik \`/cancel\` untuk membatalkan.
            `.trim());
        } catch (error) {
            await ctx.reply(`❌ ${error.message}`);
        }
    }

    async processPassword(ctx, password) {
        try {
            const session = this.getUserSession(ctx.from.id);
            
            if (password.length < 6) {
                await ctx.reply('❌ Password terlalu pendek! Minimal 6 karakter.');
                return;
            }

            await ctx.replyWithMarkdown(`
⏳ *Sedang Login...*

📧 Email: ${session.email}

Mohon tunggu, bot sedang mencoba login ke Facebook...
Ini mungkin memakan waktu 10-30 detik.
            `.trim());

            try {
                const accountData = await this.authManager.loginAccount(session.email, password);
                
                const account = await this.database.addAccountWithCredentials(
                    accountData.proxy,
                    accountData.userAgent,
                    accountData.cookie,
                    session.email,
                    password
                );

                await ctx.replyWithMarkdown(`
✅ *Login Berhasil!*

📧 Email: ${session.email}
🆔 ID Akun: ${account.id.substring(0, 8)}...
📡 Proxy: ${account.proxy ? '✅' : '❌'}
🔧 UserAgent: ✅
🍪 Cookie: ✅
📊 Status: ${account.status}

Akun siap digunakan untuk report!
                `.trim());

                this.clearUserSession(ctx.from.id);

                setTimeout(async () => {
                    await this.handleStart(ctx);
                }, 2000);

            } catch (loginError) {
                await ctx.replyWithMarkdown(`
❌ *Login Gagal!*

${loginError.message}

Silakan coba lagi:
1. Periksa email dan password
2. Pastikan akun tidak di-banned
3. Coba gunakan VPN jika perlu

Ketik \`/cancel\` untuk membatalkan.
                `.trim());
            }

        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async processPostUrl(ctx, url) {
        try {
            if (!url.includes('facebook.com')) {
                await ctx.reply('❌ URL tidak valid! Harap masukkan URL Facebook yang benar.');
                return;
            }

            this.clearUserSession(ctx.from.id);
            
            await this.executeMassReport(ctx, url, 'Hoax');
        } catch (error) {
            await ctx.reply(`❌ Error: ${error.message}`);
        }
    }

    async executeMassReport(ctx, postUrl, category) {
        const userId = ctx.from.id;
        const accountsData = await this.database.getAccounts();
        const activeAccounts = accountsData.accounts.filter(acc => acc.status === 'active');

        this.activeReports.set(userId, {
            postUrl,
            category,
            accounts: activeAccounts,
            results: [],
            startTime: Date.now()
        });

        const startMessage = await ctx.replyWithMarkdown(`
🚀 *PROSES REPORT DIMULAI*

📊 Total Akun: ${activeAccounts.length}
📍 Target: ${postUrl}
📂 Kategori: ${category}
⏰ Mulai: ${new Date().toLocaleTimeString('id-ID')}

━━━━━━━━━━━━━━━━━━━━━━
        `.trim());

        let completed = 0;
        let success = 0;
        let failed = 0;

        for (const account of activeAccounts) {
            if (!this.activeReports.has(userId)) {
                await ctx.reply('⚠️ Operasi dibatalkan oleh pengguna.');
                return;
            }

            try {
                const updateMessage = `
🔄 *PROSES BERJALAN...*

✅ Selesai: ${completed}/${activeAccounts.length}
✅ Berhasil: ${success}
❌ Gagal: ${failed}

👤 Akun saat ini: ${account.email || account.id.substring(0, 8)}...
                `.trim();

                await this.bot.telegram.editMessageText(
                    ctx.chat.id,
                    startMessage.message_id,
                    undefined,
                    updateMessage,
                    { parse_mode: 'Markdown' }
                ).catch(() => {});

                const result = await this.browserAutomation.reportFacebookPost(account, postUrl, category);
                
                this.activeReports.get(userId).results.push(result);
                
                const accountDisplay = account.email || account.id.substring(0, 8);
                
                await ctx.replyWithMarkdown(`
${result.success ? '✅' : '❌'} *Report Selesai*

👤 Akun: ${accountDisplay}
📍 URL: ${postUrl}
📂 Kategori: ${category}
⏱️ Durasi: ${result.duration}s
📊 Status: ${result.message}
                `.trim());

                if (result.success) {
                    success++;
                } else {
                    failed++;
                }
                completed++;

            } catch (error) {
                failed++;
                completed++;
                
                const accountDisplay = account.email || account.id.substring(0, 8);
                
                await ctx.replyWithMarkdown(`
❌ *Report Gagal*

👤 Akun: ${accountDisplay}
❌ Error: ${error.message}
                `.trim());
            }
        }

        const duration = ((Date.now() - this.activeReports.get(userId).startTime) / 1000).toFixed(2);
        const successRate = ((success / activeAccounts.length) * 100).toFixed(2);

        const finalMessage = `
🏁 *PROSES REPORT SELESAI*

━━━━━━━━━━━━━━━━━━━━━━
📊 *Ringkasan:*
✅ Berhasil: ${success}/${activeAccounts.length}
❌ Gagal: ${failed}/${activeAccounts.length}
📊 Success Rate: ${successRate}%
⏱️ Total Durasi: ${duration}s

📍 Target: ${postUrl}
📂 Kategori: ${category}
⏰ Selesai: ${new Date().toLocaleTimeString('id-ID')}
━━━━━━━━━━━━━━━━━━━━━━

✨ Gunakan /stats untuk melihat statistik lengkap!
        `.trim();

        await ctx.replyWithMarkdown(finalMessage);
        this.activeReports.delete(userId);
    }

    setUserSession(userId, sessionData) {
        this.userSessions.set(userId, sessionData);
    }

    getUserSession(userId) {
        return this.userSessions.get(userId);
    }

    clearUserSession(userId) {
        this.userSessions.delete(userId);
    }

    async sendLogToTelegram(message) {
        if (config.ADMIN_ID) {
            try {
                await this.bot.telegram.sendMessage(config.ADMIN_ID, message, { parse_mode: 'Markdown' });
            } catch (error) {
                console.error(`❌ Error sending log to admin: ${error.message}`);
            }
        }
    }

    start() {
        console.log('🤖 Starting Telegram Bot...');
        this.bot.launch();
        console.log('✅ Telegram Bot started successfully!');
    }

    stop() {
        console.log('🛑 Stopping Telegram Bot...');
        this.bot.stop();
        console.log('✅ Telegram Bot stopped!');
    }
}

module.exports = TelegramBot;