const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: "new" });
  const page = await browser.newPage();
  
  page.on('console', msg => {
      console.log(`[CONSOLE] ${msg.type().toUpperCase()}: ${msg.text()}`);
  });
  
  page.on('pageerror', error => {
      console.log(`[PAGE ERROR]: ${error.message}`);
  });
  
  page.on('requestfailed', request => {
      console.log(`[REQUEST FAILED]: ${request.url()} - ${request.failure().errorText}`);
  });

  try {
      console.log('Navigating to http://127.0.0.1:8001/public/games/boulderworld/index.html ...');
      await page.goto('http://127.0.0.1:8001/public/games/boulderworld/index.html', { waitUntil: 'networkidle2', timeout: 30000 });
      console.log('Page loaded, waiting 5 seconds...');
      await new Promise(resolve => setTimeout(resolve, 5000));
  } catch (e) {
      console.error("Error during navigation:", e);
  } finally {
      await browser.close();
  }
})();
