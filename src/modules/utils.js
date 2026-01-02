const { randomInt } = require('crypto');

function randomDelay(min, max) {
    return randomInt(min, max);
}

async function randomScroll(page) {
    try {
        const scrollDistance = randomInt(100, 500);
        const scrollDirection = Math.random() > 0.5 ? 1 : -1;
        
        await page.evaluate((distance, direction) => {
            window.scrollBy(0, distance * direction);
        }, scrollDistance, scrollDirection);
        
        console.log(`📜 Scrolled ${scrollDistance * direction}px`);
    } catch (error) {
        console.error(`❌ Error scrolling: ${error.message}`);
    }
}

async function randomMouseMove(page) {
    try {
        const viewport = page.viewportSize();
        const movements = randomInt(3, 7);
        
        for (let i = 0; i < movements; i++) {
            const x = randomInt(100, viewport.width - 100);
            const y = randomInt(100, viewport.height - 100);
            
            await page.mouse.move(x, y, { steps: randomInt(10, 30) });
            
            const delay = randomDelay(100, 500);
            await page.waitForTimeout(delay);
        }
        
        console.log(`🖱️ Mouse moved ${movements} times`);
    } catch (error) {
        console.error(`❌ Error moving mouse: ${error.message}`);
    }
}

async function retryOperation(operation, maxAttempts = 3, delayBetweenRetries = 10000) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            console.log(`🔄 Attempt ${attempt}/${maxAttempts}...`);
            const result = await operation();
            console.log(`✅ Operation succeeded on attempt ${attempt}`);
            return result;
        } catch (error) {
            lastError = error;
            console.error(`❌ Attempt ${attempt} failed: ${error.message}`);
            
            if (attempt < maxAttempts) {
                console.log(`⏱️ Waiting ${delayBetweenRetries}ms before retry...`);
                await new Promise(resolve => setTimeout(resolve, delayBetweenRetries));
            }
        }
    }
    
    console.error(`❌ All ${maxAttempts} attempts failed`);
    throw lastError;
}

function formatDuration(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
        return `${hours}j ${minutes % 60}m ${seconds % 60}d`;
    } else if (minutes > 0) {
        return `${minutes}m ${seconds % 60}d`;
    } else {
        return `${seconds}d`;
    }
}

function formatDate(date) {
    return new Date(date).toLocaleString('id-ID', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function maskString(str, visibleChars = 4) {
    if (!str || str.length <= visibleChars) {
        return str || '***';
    }
    return str.substring(0, visibleChars) + '***' + str.substring(str.length - visibleChars);
}

function escapeMarkdown(text) {
    return text.replace(/[*_~`#\[\]>()|+\-={}.!\\]/g, '\\$&');
}

module.exports = {
    randomDelay,
    randomScroll,
    randomMouseMove,
    retryOperation,
    formatDuration,
    formatDate,
    maskString,
    escapeMarkdown
};