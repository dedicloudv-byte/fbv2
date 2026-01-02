const { chromium } = require('playwright-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const { randomDelay, randomScroll, randomMouseMove } = require('./utils');
const config = require('../config/config');

chromium.use(StealthPlugin());

class BrowserAutomation {
    constructor(database, bot) {
        this.database = database;
        this.bot = bot;
        this.browsers = new Map();
    }

    async createBrowserContext(account) {
        try {
            console.log(`🌐 Creating browser context for account: ${account.id.substring(0, 8)}...`);
            
            const contextOptions = {
                viewport: config.BROWSER.viewport,
                userAgent: account.userAgent || this.getRandomUserAgent(),
                locale: 'id-ID',
                timezoneId: 'Asia/Jakarta'
            };

            if (account.proxy) {
                try {
                    const [host, port] = account.proxy.split(':');
                    contextOptions.proxy = {
                        server: `http://${host}:${port}`,
                        ...(account.proxy.includes('@') && {
                            username: account.proxy.split('@')[0].split(':')[0],
                            password: account.proxy.split('@')[0].split(':')[1],
                            server: `http://${account.proxy.split('@')[1]}`
                        })
                    };
                    console.log(`🔗 Using proxy: ${account.proxy.split('@')[1] || account.proxy}`);
                } catch (error) {
                    console.warn(`⚠️ Proxy configuration error: ${error.message}`);
                }
            }

            const browser = await chromium.launch({
                headless: config.BROWSER.headless,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--disable-gpu',
                    '--window-size=1920,1080',
                    '--disable-blink-features=AutomationControlled',
                    '--disable-features=IsolateOrigins,site-per-process'
                ]
            });

            const context = await browser.newContext(contextOptions);

            try {
                const cookies = this.parseCookies(account.cookie);
                await context.addCookies(cookies);
                console.log(`🍪 Cookies injected successfully`);
            } catch (error) {
                console.warn(`⚠️ Cookie injection error: ${error.message}`);
            }

            this.browsers.set(account.id, { browser, context });
            
            return { browser, context };
        } catch (error) {
            console.error(`❌ Error creating browser context: ${error.message}`);
            throw error;
        }
    }

    async closeBrowserContext(accountId) {
        try {
            const instance = this.browsers.get(accountId);
            if (instance) {
                await instance.context.close();
                await instance.browser.close();
                this.browsers.delete(accountId);
                console.log(`🔒 Browser context closed for account: ${accountId.substring(0, 8)}...`);
            }
        } catch (error) {
            console.error(`❌ Error closing browser context: ${error.message}`);
        }
    }

    async simulateHumanBehavior(page) {
        try {
            console.log(`👤 Simulating human behavior...`);
            
            const delay = randomDelay(
                config.HUMAN_SIMULATION.minDelay,
                config.HUMAN_SIMULATION.maxDelay
            );
            console.log(`⏱️ Waiting ${delay}ms...`);
            await page.waitForTimeout(delay);

            for (let i = 0; i < config.HUMAN_SIMULATION.scrollSteps; i++) {
                await randomScroll(page);
                await page.waitForTimeout(randomDelay(1000, 3000));
            }

            await randomMouseMove(page);
            
            console.log(`✅ Human simulation completed`);
        } catch (error) {
            console.error(`❌ Error simulating human behavior: ${error.message}`);
        }
    }

    async reportFacebookPost(account, postUrl, category) {
        const startTime = Date.now();
        let page = null;
        let screenshots = [];
        
        try {
            console.log(`🎯 Starting report for account: ${account.email || account.id.substring(0, 8)}...`);
            console.log(`📍 URL: ${postUrl}`);
            console.log(`📂 Category: ${category}`);

            const { browser, context } = await this.createBrowserContext(account);
            page = await context.newPage();

            await this.database.addLog({
                type: 'info',
                account: account.id,
                accountEmail: account.email,
                message: `Memulai report untuk ${postUrl}`,
                details: { category }
            });

            await this.simulateHumanBehavior(page);

            console.log(`🌍 Navigating to URL...`);
            await page.goto(postUrl, { waitUntil: 'networkidle', timeout: config.BROWSER.timeout });
            
            const screenshot1 = `screenshot_${Date.now()}_1.png`;
            await page.screenshot({ path: `data/screenshots/${screenshot1}`, fullPage: true });
            screenshots.push(screenshot1);
            
            await this.simulateHumanBehavior(page);

            console.log(`🔘 Clicking menu button...`);
            try {
                await page.waitForSelector('[aria-label*="Lihat lainnya" i], [aria-label*="See more" i], [role="button"][aria-label*="Menu" i], [data-testid="feed-overflow-menu"]', { timeout: 10000 });
                
                const menuButton = await page.locator('[aria-label*="Lihat lainnya" i], [aria-label*="See more" i], [role="button"][aria-label*="Menu" i], [data-testid="feed-overflow-menu"]').first();
                await menuButton.click();
                
                console.log(`✅ Menu button clicked`);
            } catch (error) {
                console.warn(`⚠️ Menu button not found, trying alternative selectors...`);
                await page.click('div[role="button"][aria-label*="More" i], div[role="button"][aria-label*="Lainnya" i]').catch(e => {
                    throw new Error('Tidak dapat menemukan tombol menu');
                });
            }

            await page.waitForTimeout(randomDelay(2000, 4000));

            console.log(`🔍 Looking for report option...`);
            const reportFound = await this.findAndClickReportOption(page);
            
            if (!reportFound) {
                throw new Error('Tidak dapat menemukan opsi report');
            }

            await page.waitForTimeout(randomDelay(2000, 4000));

            console.log(`📝 Selecting report category: ${category}`);
            const categorySelected = await this.selectReportCategory(page, category);
            
            if (!categorySelected) {
                throw new Error('Tidak dapat memilih kategori report');
            }

            await page.waitForTimeout(randomDelay(2000, 4000));

            console.log(`📤 Submitting report...`);
            const submitted = await this.submitReport(page);
            
            if (!submitted) {
                throw new Error('Gagal submit report');
            }

            const duration = ((Date.now() - startTime) / 1000).toFixed(2);
            
            const screenshot2 = `screenshot_${Date.now()}_2.png`;
            await page.screenshot({ path: `data/screenshots/${screenshot2}`, fullPage: true });
            screenshots.push(screenshot2);

            await this.database.addLog({
                type: 'success',
                account: account.id,
                accountEmail: account.email,
                message: `Report berhasil dikirim`,
                details: {
                    postUrl,
                    category,
                    duration: `${duration}s`,
                    screenshots
                }
            });

            await this.database.incrementAccountStats(account.id, true);
            await this.database.updateStats(true);

            console.log(`✅ Report completed successfully in ${duration}s`);
            
            await this.closeBrowserContext(account.id);

            return {
                success: true,
                account: account.id,
                message: `✅ Report berhasil dikirim! (${category})`,
                duration,
                screenshots
            };

        } catch (error) {
            const duration = ((Date.now() - startTime) / 1000).toFixed(2);
            
            console.error(`❌ Report failed for account ${account.email || account.id.substring(0, 8)}...: ${error.message}`);
            
            await this.database.addLog({
                type: 'error',
                account: account.id,
                accountEmail: account.email,
                message: `Report gagal: ${error.message}`,
                details: {
                    postUrl,
                    category,
                    duration: `${duration}s`,
                    error: error.message,
                    stack: error.stack
                }
            });

            await this.database.incrementAccountStats(account.id, false);
            await this.database.updateStats(false);

            if (page) {
                try {
                    const screenshotError = `screenshot_error_${Date.now()}.png`;
                    await page.screenshot({ path: `data/screenshots/${screenshotError}`, fullPage: true });
                    screenshots.push(screenshotError);
                } catch (screenshotError) {
                    console.error(`❌ Error taking screenshot: ${screenshotError.message}`);
                }
            }

            await this.closeBrowserContext(account.id);

            return {
                success: false,
                account: account.id,
                message: `❌ Gagal: ${error.message}`,
                duration,
                error: error.message,
                screenshots
            };
        }
    }

    async findAndClickReportOption(page) {
        const reportKeywords = [
            'Cari dukungan atau laporkan',
            'Find support or report',
            'laporkan',
            'report',
            'Laporkan',
            'Report'
        ];

        console.log(`🔍 Searching for report option...`);
        
        for (const keyword of reportKeywords) {
            try {
                await page.waitForTimeout(1000);
                
                const elements = await page.locator(`text="${keyword}"`).all();
                
                for (const element of elements) {
                    try {
                        await element.scrollIntoViewIfNeeded();
                        await element.click({ timeout: 3000 });
                        console.log(`✅ Clicked: "${keyword}"`);
                        return true;
                    } catch (clickError) {
                        console.log(`⚠️ Cannot click "${keyword}": ${clickError.message}`);
                        continue;
                    }
                }
            } catch (error) {
                console.log(`⚠️ Keyword "${keyword}" not found: ${error.message}`);
                continue;
            }
        }

        try {
            console.log(`🔄 Trying XPath approach...`);
            await page.locator('xpath=//span[contains(text(), "laporkan") or contains(text(), "report") or contains(text(), "Laporkan") or contains(text(), "Report")]').first().click();
            console.log(`✅ Clicked via XPath`);
            return true;
        } catch (error) {
            console.log(`❌ XPath approach failed: ${error.message}`);
        }

        return false;
    }

    async selectReportCategory(page, category) {
        console.log(`📂 Looking for category: ${category}`);
        
        const categoryKeywords = {
            'Hoax': ['hoax', 'fake news', 'berita palsu', 'misinformasi'],
            'Penipuan': ['penipuan', 'scam', 'fraud', 'deceptive'],
            'Spam': ['spam', 'unsolicited', 'spamming'],
            'Kekerasan': ['violence', 'kekerasan', 'violent'],
            'Pelecehan': ['harassment', 'pelecehan', 'bullying'],
            'Berita Palsu': ['false news', 'fake news', 'berita palsu'],
            'Scam': ['scam', 'penipuan', 'fraud'],
            'Ujaran Kebencian': ['hate speech', 'ujaran kebencian', 'racist']
        };

        const keywords = categoryKeywords[category] || [category.toLowerCase()];

        try {
            await page.waitForTimeout(2000);
            
            for (const keyword of keywords) {
                try {
                    const elements = await page.locator(`text="${keyword}"`, { exact: false }).all();
                    
                    for (const element of elements) {
                        try {
                            await element.scrollIntoViewIfNeeded();
                            await element.click({ timeout: 3000 });
                            console.log(`✅ Clicked category: "${keyword}"`);
                            return true;
                        } catch (clickError) {
                            console.log(`⚠️ Cannot click category "${keyword}": ${clickError.message}`);
                            continue;
                        }
                    }
                } catch (error) {
                    console.log(`⚠️ Category "${keyword}" not found: ${error.message}`);
                    continue;
                }
            }

            await page.locator('xpath=//span[contains(text(), "' + category + '") or contains(text(), "' + category.toLowerCase() + '")]').first().click();
            console.log(`✅ Clicked category via XPath`);
            return true;

        } catch (error) {
            console.error(`❌ Error selecting category: ${error.message}`);
            return false;
        }
    }

    async submitReport(page) {
        console.log(`📤 Submitting report...`);
        
        const submitKeywords = [
            'Kirim',
            'Send',
            'Submit',
            'Lanjut',
            'Next',
            'Selesai',
            'Done'
        ];

        try {
            await page.waitForTimeout(2000);
            
            for (const keyword of submitKeywords) {
                try {
                    const elements = await page.locator(`text="${keyword}"`).all();
                    
                    for (const element of elements) {
                        try {
                            const isVisible = await element.isVisible();
                            if (isVisible) {
                                await element.click({ timeout: 3000 });
                                console.log(`✅ Clicked submit button: "${keyword}"`);
                                await page.waitForTimeout(3000);
                                return true;
                            }
                        } catch (clickError) {
                            console.log(`⚠️ Cannot click submit "${keyword}": ${clickError.message}`);
                            continue;
                        }
                    }
                } catch (error) {
                    console.log(`⚠️ Submit button "${keyword}" not found: ${error.message}`);
                    continue;
                }
            }

            await page.locator('button[type="submit"]').first().click();
            console.log(`✅ Clicked submit via button selector`);
            return true;

        } catch (error) {
            console.error(`❌ Error submitting report: ${error.message}`);
            return false;
        }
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
                        expires: Math.floor(Date.now() / 1000) + (86400 * 365),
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

    getRandomUserAgent() {
        const userAgents = [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:121.0) Gecko/20100101 Firefox/121.0'
        ];
        
        return userAgents[Math.floor(Math.random() * userAgents.length)];
    }
}

module.exports = BrowserAutomation;