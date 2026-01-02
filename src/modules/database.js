const fs = require('fs-extra');
const path = require('path');
const moment = require('moment');

class Database {
    constructor() {
        this.accountsFile = path.join(__dirname, '../../data/accounts.json');
        this.logsFile = path.join(__dirname, '../../data/logs.json');
        this.statsFile = path.join(__dirname, '../../data/stats.json');
        this.backupDir = path.join(__dirname, '../../data/backups');
        
        this.initializeDatabase();
    }

    async initializeDatabase() {
        try {
            // Buat direktori data jika belum ada
            await fs.ensureDir(path.join(__dirname, '../../data'));
            await fs.ensureDir(this.backupDir);
            
            // Inisialisasi file jika belum ada
            if (!await fs.pathExists(this.accountsFile)) {
                await fs.writeJson(this.accountsFile, {
                    accounts: [],
                    lastUpdated: moment().toISOString()
                });
            }
            
            if (!await fs.pathExists(this.logsFile)) {
                await fs.writeJson(this.logsFile, {
                    logs: [],
                    lastUpdated: moment().toISOString()
                });
            }
            
            if (!await fs.pathExists(this.statsFile)) {
                await fs.writeJson(this.statsFile, {
                    totalReports: 0,
                    successReports: 0,
                    failedReports: 0,
                    lastUpdated: moment().toISOString()
                });
            }
            
            console.log('✅ Database initialized successfully');
        } catch (error) {
            console.error('❌ Error initializing database:', error.message);
            throw error;
        }
    }

    // ==================== AKUN OPERATIONS ====================

    async addAccountWithCredentials(proxy, userAgent, cookie, email, password) {
        try {
            // Baca data saat ini
            const data = await this.getAccounts();
            
            // Cek duplikasi berdasarkan email
            const isDuplicate = data.accounts.some(acc => acc.email === email);
            if (isDuplicate) {
                throw new Error('Akun dengan email ini sudah ada!');
            }

            // Tambahkan akun baru
            const newAccount = {
                id: Date.now().toString(),
                proxy: proxy || null,
                userAgent: userAgent || null,
                cookie: cookie,
                email: email || null,
                password: password || null, // In production, encrypt this!
                status: 'active',
                createdAt: moment().toISOString(),
                lastUsed: null,
                reportsCount: 0,
                successCount: 0,
                failedCount: 0
            };

            data.accounts.push(newAccount);
            data.lastUpdated = moment().toISOString();
            
            await fs.writeJson(this.accountsFile, data, { spaces: 2 });
            
            console.log(`✅ Akun berhasil ditambahkan: ${newAccount.id}`);
            return newAccount;
        } catch (error) {
            console.error('❌ Error adding account:', error.message);
            throw error;
        }
    }

    async addAccount(accountData) {
        try {
            // Validasi format input
            const parts = accountData.split('|').map(p => p.trim());
            if (parts.length < 3) {
                throw new Error('Format salah! Gunakan: Proxy|UserAgent|Cookie');
            }

            const [proxy, userAgent, cookie] = parts;

            // Baca data saat ini
            const data = await this.getAccounts();
            
            // Cek duplikasi
            const isDuplicate = data.accounts.some(acc => acc.cookie === cookie);
            if (isDuplicate) {
                throw new Error('Akun dengan cookie ini sudah ada!');
            }

            // Tambahkan akun baru
            const newAccount = {
                id: Date.now().toString(),
                proxy: proxy || null,
                userAgent: userAgent || null,
                cookie: cookie,
                status: 'active',
                createdAt: moment().toISOString(),
                lastUsed: null,
                reportsCount: 0,
                successCount: 0,
                failedCount: 0
            };

            data.accounts.push(newAccount);
            data.lastUpdated = moment().toISOString();
            
            await fs.writeJson(this.accountsFile, data, { spaces: 2 });
            
            console.log(`✅ Akun berhasil ditambahkan: ${newAccount.id}`);
            return newAccount;
        } catch (error) {
            console.error('❌ Error adding account:', error.message);
            throw error;
        }
    }

    async getAccounts() {
        try {
            const data = await fs.readJson(this.accountsFile);
            return data;
        } catch (error) {
            console.error('❌ Error reading accounts:', error.message);
            return { accounts: [], lastUpdated: moment().toISOString() };
        }
    }

    async getAccountById(accountId) {
        try {
            const data = await this.getAccounts();
            return data.accounts.find(acc => acc.id === accountId);
        } catch (error) {
            console.error('❌ Error getting account by ID:', error.message);
            return null;
        }
    }

    async deleteAccount(accountId) {
        try {
            const data = await this.getAccounts();
            const initialLength = data.accounts.length;
            
            data.accounts = data.accounts.filter(acc => acc.id !== accountId);
            data.lastUpdated = moment().toISOString();
            
            if (data.accounts.length === initialLength) {
                throw new Error('Akun tidak ditemukan!');
            }
            
            await fs.writeJson(this.accountsFile, data, { spaces: 2 });
            console.log(`✅ Akun berhasil dihapus: ${accountId}`);
            return true;
        } catch (error) {
            console.error('❌ Error deleting account:', error.message);
            throw error;
        }
    }

    async updateAccountStatus(accountId, status) {
        try {
            const data = await this.getAccounts();
            const accountIndex = data.accounts.findIndex(acc => acc.id === accountId);
            
            if (accountIndex === -1) {
                throw new Error('Akun tidak ditemukan!');
            }
            
            data.accounts[accountIndex].status = status;
            data.accounts[accountIndex].lastUsed = moment().toISOString();
            data.lastUpdated = moment().toISOString();
            
            await fs.writeJson(this.accountsFile, data, { spaces: 2 });
            return true;
        } catch (error) {
            console.error('❌ Error updating account status:', error.message);
            throw error;
        }
    }

    async incrementAccountStats(accountId, success = true) {
        try {
            const data = await this.getAccounts();
            const accountIndex = data.accounts.findIndex(acc => acc.id === accountId);
            
            if (accountIndex !== -1) {
                data.accounts[accountIndex].reportsCount++;
                if (success) {
                    data.accounts[accountIndex].successCount++;
                } else {
                    data.accounts[accountIndex].failedCount++;
                }
                data.accounts[accountIndex].lastUsed = moment().toISOString();
                data.lastUpdated = moment().toISOString();
                
                await fs.writeJson(this.accountsFile, data, { spaces: 2 });
            }
        } catch (error) {
            console.error('❌ Error incrementing account stats:', error.message);
        }
    }

    // ==================== LOGS OPERATIONS ====================

    async addLog(logData) {
        try {
            const data = await this.getLogs();
            
            const newLog = {
                id: Date.now().toString(),
                ...logData,
                timestamp: moment().toISOString()
            };
            
            data.logs.push(newLog);
            data.lastUpdated = moment().toISOString();
            
            // Simpan hanya 1000 log terakhir
            if (data.logs.length > 1000) {
                data.logs = data.logs.slice(-1000);
            }
            
            await fs.writeJson(this.logsFile, data, { spaces: 2 });
            console.log(`📝 Log ditambahkan: ${newLog.id}`);
            return newLog;
        } catch (error) {
            console.error('❌ Error adding log:', error.message);
            throw error;
        }
    }

    async getLogs(limit = 100) {
        try {
            const data = await fs.readJson(this.logsFile);
            return data.logs.slice(-limit).reverse();
        } catch (error) {
            console.error('❌ Error reading logs:', error.message);
            return [];
        }
    }

    // ==================== STATS OPERATIONS ====================

    async getStats() {
        try {
            const data = await fs.readJson(this.statsFile);
            return data;
        } catch (error) {
            console.error('❌ Error reading stats:', error.message);
            return {
                totalReports: 0,
                successReports: 0,
                failedReports: 0,
                lastUpdated: moment().toISOString()
            };
        }
    }

    async updateStats(success = true) {
        try {
            const data = await this.getStats();
            
            data.totalReports++;
            if (success) {
                data.successReports++;
            } else {
                data.failedReports++;
            }
            data.lastUpdated = moment().toISOString();
            
            await fs.writeJson(this.statsFile, data, { spaces: 2 });
            return data;
        } catch (error) {
            console.error('❌ Error updating stats:', error.message);
            throw error;
        }
    }

    // ==================== BACKUP OPERATIONS ====================

    async createBackup() {
        try {
            const timestamp = moment().format('YYYY-MM-DD_HH-mm-ss');
            const backupFile = path.join(this.backupDir, `backup_${timestamp}.json`);
            
            const accountsData = await this.getAccounts();
            const logsData = await this.getLogs();
            const statsData = await this.getStats();
            
            const backupData = {
                timestamp: moment().toISOString(),
                accounts: accountsData,
                logs: logsData,
                stats: statsData
            };
            
            await fs.writeJson(backupFile, backupData, { spaces: 2 });
            console.log(`💾 Backup created: ${backupFile}`);
            
            // Hapus backup lama (simpan 7 hari terakhir)
            await this.cleanOldBackups();
            
            return backupFile;
        } catch (error) {
            console.error('❌ Error creating backup:', error.message);
            throw error;
        }
    }

    async cleanOldBackups() {
        try {
            const files = await fs.readdir(this.backupDir);
            const now = moment();
            
            for (const file of files) {
                const filePath = path.join(this.backupDir, file);
                const stats = await fs.stat(filePath);
                const fileAge = moment(stats.mtime);
                const daysOld = now.diff(fileAge, 'days');
                
                if (daysOld > 7) {
                    await fs.unlink(filePath);
                    console.log(`🗑️ Old backup deleted: ${file}`);
                }
            }
        } catch (error) {
            console.error('❌ Error cleaning old backups:', error.message);
        }
    }

    // ==================== UTILITY FUNCTIONS ====================

    async formatAccountsList() {
        try {
            const data = await this.getAccounts();
            
            if (data.accounts.length === 0) {
                return '📋 *Tidak ada akun tersimpan*\n\nKlik "➕ Tambah Akun" untuk menambahkan akun baru.';
            }
            
            let message = `📋 *DAFTAR AKUN (${data.accounts.length} akun)*\n\n`;
            
            data.accounts.forEach((acc, index) => {
                const emoji = acc.status === 'active' ? '✅' : '⚠️';
                const lastUsed = acc.lastUsed ? moment(acc.lastUsed).format('DD/MM HH:mm') : 'Belum digunakan';
                
                message += `${index + 1}. ${emoji} *${acc.id.substring(0, 8)}...*\n`;
                message += `   📊 Report: ${acc.successCount}/${acc.reportsCount}\n`;
                message += `   🕐 Terakhir: ${lastUsed}\n`;
                message += `   📡 Proxy: ${acc.proxy ? '✅' : '❌'}\n\n`;
            });
            
            return message;
        } catch (error) {
            console.error('❌ Error formatting accounts list:', error.message);
            return '❌ Terjadi kesalahan saat memformat daftar akun.';
        }
    }

    async formatStats() {
        try {
            const stats = await this.getStats();
            const accounts = await this.getAccounts();
            
            const successRate = stats.totalReports > 0 
                ? ((stats.successReports / stats.totalReports) * 100).toFixed(2)
                : 0;
            
            let message = `📊 *STATISTIK REPORT*\n\n`;
            message += `📈 Total Report: ${stats.totalReports}\n`;
            message += `✅ Berhasil: ${stats.successReports}\n`;
            message += `❌ Gagal: ${stats.failedReports}\n`;
            message += `📊 Success Rate: ${successRate}%\n\n`;
            message += `👥 Total Akun: ${accounts.accounts.length}\n`;
            message += `✅ Akun Aktif: ${accounts.accounts.filter(a => a.status === 'active').length}\n`;
            message += `🕐 Update: ${moment(stats.lastUpdated).format('DD/MM/YYYY HH:mm')}`;
            
            return message;
        } catch (error) {
            console.error('❌ Error formatting stats:', error.message);
            return '❌ Terjadi kesalahan saat memformat statistik.';
        }
    }
}

module.exports = Database;