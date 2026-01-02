const { chromium } = require('playwright-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const { randomDelay } = require('./utils');
const config = require('../config/config');

chromium.use(StealthPlugin());

class AuthManager {
    constructor(database) {
        this.database = database;
    }

    async loginAccount(email, password) {
        let browser = null;
        let context = null;
        let page = null;

        try {
            console.log(`🔐 Attempting login for: ${email}`);

            // Generate random proxy
            const proxy = this.generateRandomProxy();

            // Generate random user agent
            const userAgent = this.generateRandomUserAgent();

            console.log(`🌐 Using proxy: ${proxy}`);
            console.log(`🔧 UserAgent: ${userAgent.substring(0, 50)}...`);

            // Launch browser
            browser = await chromium.launch({
                headless: config.BROWSER.headless,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-blink-features=AutomationControlled',
                    '--window-size=1920,1080'
                ]
            });

            // Create context with proxy
            const contextOptions = {
                viewport: config.BROWSER.viewport,
                userAgent: userAgent,
                locale: 'id-ID',
                timezoneId: 'Asia/Jakarta'
            };

            if (proxy) {
                contextOptions.proxy = {
                    server: `http://${proxy}`
                };
            }

            context = await browser.newContext(contextOptions);
            page = await context.newPage();

            // Navigate to Facebook login page
            console.log(`🌍 Navigating to Facebook login page...`);
            await page.goto('https://www.facebook.com', { waitUntil: 'networkidle', timeout: config.BROWSER.timeout });
            await randomDelay(2000, 4000);

            // Accept cookies if popup appears
            try {
                await page.click('button[aria-label*="Allow all cookies" i]', { timeout: 5000 });
                await randomDelay(1000, 2000);
            } catch (e) {
                console.log(`ℹ️ No cookie popup or already accepted`);
            }

            // Fill email
            console.log(`📧 Entering email...`);
            await page.fill('input[name="email"], input[type="email"]', email);
            await randomDelay(1000, 2000);

            // Fill password
            console.log(`🔑 Entering password...`);
            await page.fill('input[name="pass"], input[type="password"]', password);
            await randomDelay(1000, 2000);

            // Click login button
            console.log(`🔘 Clicking login button...`);
            await page.click('button[name="login"], button[type="submit"]');
            await randomDelay(3000, 5000);

            // Check if login successful
            const currentUrl = page.url();
            console.log(`📍 Current URL: ${currentUrl}`);

            if (currentUrl.includes('login') || currentUrl.includes('checkpoint')) {
                throw new Error('Login gagal! Pastikan email dan password benar.');
            }

            // Wait for home page to load
            await page.waitForTimeout(3000);

            // Extract cookies
            const cookies = await context.cookies();
            const cookieString = cookies.map(c => `${c.name}=${c.value}`).join('; ');

            console.log(`✅ Login successful!`);

            // Close browser
            await context.close();
            await browser.close();

            // Return account data
            return {
                email: email,
                password: password, // Encrypted in production
                cookie: cookieString,
                proxy: proxy,
                userAgent: userAgent,
                status: 'active'
            };

        } catch (error) {
            console.error(`❌ Login failed: ${error.message}`);

            if (context) await context.close().catch(() => {});
            if (browser) await browser.close().catch(() => {});

            throw error;
        }
    }

    async logoutAccount(accountId) {
        try {
            const account = await this.database.getAccountById(accountId);
            if (!account) {
                throw new Error('Akun tidak ditemukan!');
            }

            // Update account status to inactive
            await this.database.updateAccountStatus(accountId, 'inactive');
            
            console.log(`✅ Account ${accountId.substring(0, 8)}... logged out successfully`);
            return true;
        } catch (error) {
            console.error(`❌ Logout failed: ${error.message}`);
            throw error;
        }
    }

    async validateAccount(account) {
        let browser = null;
        let context = null;
        let page = null;

        try {
            console.log(`🔍 Validating account: ${account.email}`);

            const contextOptions = {
                viewport: config.BROWSER.viewport,
                userAgent: account.userAgent,
                locale: 'id-ID',
                timezoneId: 'Asia/Jakarta'
            };

            if (account.proxy) {
                contextOptions.proxy = {
                    server: `http://${account.proxy}`
                };
            }

            browser = await chromium.launch({
                headless: config.BROWSER.headless,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });

            context = await browser.newContext(contextOptions);
            page = await context.newPage();

            const cookies = this.parseCookies(account.cookie);
            await context.addCookies(cookies);

            await page.goto('https://www.facebook.com', { waitUntil: 'networkidle' });
            await randomDelay(2000, 3000);

            const currentUrl = page.url();
            const isValid = !currentUrl.includes('login') && !currentUrl.includes('checkpoint');

            await context.close();
            await browser.close();

            return isValid;

        } catch (error) {
            console.error(`❌ Validation failed: ${error.message}`);
            if (context) await context.close().catch(() => {});
            if (browser) await browser.close().catch(() => {});
            return false;
        }
    }

    generateRandomProxy() {
        // List of free proxy servers (for demo)
        // In production, use paid proxy service
        const proxies = [
            '103.160.93.134:8080',
            '185.162.228.236:80',
            '51.159.115.232:3128',
            '185.217.136.67:1337',
            '51.158.72.126:8811'
        ];

        return proxies[Math.floor(Math.random() * proxies.length)];
    }

    generateRandomUserAgent() {
        const userAgents = [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:121.0) Gecko/20100101 Firefox/121.0'
        ];

        return userAgents[Math.floor(Math.random() * userAgents.length)];
    }

    parseCookies(cookieString) {
        try {
            const cookies = [];
            const cookieArray = cookieString.split(';');
            
            cookieArray.forEach(cookie => {
                const [name, value] = cookie.trim().split('=');
                if (name && value) {
                    cookies.push({
                        name: name.trim(),
                        value: value.trim(),
                        domain: '.facebook.com',
                        path: '/',
                        expires: Math.floor(Date.now() / 1000) + (86400 * 30),
                        httpOnly: true,
                        secure: true,
                        sameSite: 'None'
                    });
                }
            });
            
            return cookies;
        } catch (error) {
            console.error(`❌ Error parsing cookies: ${error.message}`);
            return [];
        }
    }
}

module.exports = AuthManager;