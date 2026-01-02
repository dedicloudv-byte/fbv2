require('dotenv').config();
const Database = require('./modules/database');
const BrowserAutomation = require('./modules/browser');
const TelegramBot = require('./modules/telegramBot');
const config = require('./config/config');
const cron = require('node-cron');

class FacebookMassReportBot {
    constructor() {
        this.validateConfig();
        this.database = null;
        this.browserAutomation = null;
        this.telegramBot = null;
        this.backupInterval = null;
    }

    validateConfig() {
        if (!config.TELEGRAM_BOT_TOKEN) {
            throw new Error('TELEGRAM_BOT_TOKEN is required! Please set it in .env file');
        }
        console.log('✅ Configuration validated');
    }

    async initialize() {
        try {
            console.log('🚀 Initializing Facebook Mass Report Bot...\n');

            await this.initializeDatabase();
            await this.initializeBrowserAutomation();
            await this.initializeAuthManager();
            await this.initializeTelegramBot();
            await this.setupScheduledTasks();
            await this.setupGracefulShutdown();

            console.log('\n✅ Bot initialized successfully!');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        } catch (error) {
            console.error('\n❌ Error during initialization:', error.message);
            process.exit(1);
        }
    }

    async initializeDatabase() {
        console.log('📊 Initializing Database...');
        this.database = new Database();
        await this.database.initializeDatabase();
        console.log('✅ Database initialized');
    }

    async initializeBrowserAutomation() {
        console.log('🌐 Initializing Browser Automation...');
        this.browserAutomation = new BrowserAutomation(this.database, null);
        console.log('✅ Browser Automation initialized');
    }

    async initializeAuthManager() {
        console.log('🔐 Initializing Auth Manager...');
        // AuthManager sudah di-inisialisasi dalam TelegramBot
        console.log('✅ Auth Manager initialized');
    }

    async initializeTelegramBot() {
        console.log('🤖 Initializing Telegram Bot...');
        this.telegramBot = new TelegramBot(this.database, this.browserAutomation);
        
        this.browserAutomation.bot = this.telegramBot;
        
        this.telegramBot.start();
        console.log('✅ Telegram Bot initialized');
    }

    async setupScheduledTasks() {
        console.log('⏰ Setting up scheduled tasks...');

        // Auto backup setiap jam
        this.backupInterval = setInterval(async () => {
            try {
                console.log('💾 Creating automatic backup...');
                await this.database.createBackup();
                console.log('✅ Automatic backup completed');
            } catch (error) {
                console.error('❌ Error during automatic backup:', error.message);
            }
        }, config.DATABASE.backupInterval);

        // Scheduled report jika diaktifkan
        if (config.SCHEDULE.enabled) {
            cron.schedule(config.SCHEDULE.cron, async () => {
                console.log('🚀 Executing scheduled report...');
                await this.executeScheduledReport();
            });
            console.log(`✅ Scheduled report enabled: ${config.SCHEDULE.cron}`);
        } else {
            console.log('ℹ️ Scheduled report disabled');
        }

        console.log('✅ Scheduled tasks setup completed');
    }

    async executeScheduledReport() {
        try {
            const accountsData = await this.database.getAccounts();
            const activeAccounts = accountsData.accounts.filter(acc => acc.status === 'active');

            if (activeAccounts.length === 0) {
                console.log('⚠️ No active accounts for scheduled report');
                return;
            }

            console.log(`🎯 Scheduled report for ${activeAccounts.length} accounts`);
            
            for (const account of activeAccounts) {
                try {
                    await this.browserAutomation.reportFacebookPost(
                        account,
                        config.SCHEDULE.targetUrl,
                        config.SCHEDULE.category
                    );
                } catch (error) {
                    console.error(`❌ Error in scheduled report for ${account.id}: ${error.message}`);
                }
            }

            console.log('✅ Scheduled report completed');
        } catch (error) {
            console.error('❌ Error executing scheduled report:', error.message);
        }
    }

    async setupGracefulShutdown() {
        console.log('🛡️ Setting up graceful shutdown...');

        const cleanup = async (signal) => {
            console.log(`\n⚠️ Received ${signal}. Starting graceful shutdown...`);

            try {
                if (this.backupInterval) {
                    clearInterval(this.backupInterval);
                }

                if (this.telegramBot) {
                    this.telegramBot.stop();
                }

                await this.database.createBackup();
                console.log('💾 Final backup created');

                console.log('✅ Graceful shutdown completed');
                process.exit(0);
            } catch (error) {
                console.error('❌ Error during shutdown:', error.message);
                process.exit(1);
            }
        };

        process.on('SIGTERM', () => cleanup('SIGTERM'));
        process.on('SIGINT', () => cleanup('SIGINT'));

        process.on('unhandledRejection', (reason, promise) => {
            console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
        });

        process.on('uncaughtException', (error) => {
            console.error('❌ Uncaught Exception:', error);
            process.exit(1);
        });

        console.log('✅ Graceful shutdown setup completed');
    }

    async run() {
        await this.initialize();
        
        console.log('🎉 Bot is running! Press Ctrl+C to stop.\n');
    }
}

// Mulai bot jika file ini dijalankan langsung
if (require.main === module) {
    const bot = new FacebookMassReportBot();
    bot.run().catch(error => {
        console.error('❌ Fatal error:', error);
        process.exit(1);
    });
}

module.exports = FacebookMassReportBot;