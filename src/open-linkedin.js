import { connectBrowser } from './browser.js';

// Attach to the running browser so the new tab uses its existing session.
let browser;
try {
  browser = await connectBrowser();
  const context = browser.contexts()[0];
  const page = await context.newPage();
  await page.goto('https://www.linkedin.com/feed/', { waitUntil: 'domcontentloaded' });
  console.log('Opened LinkedIn in the connected browser.');
} catch (error) {
  console.error(browser ? 'Could not open LinkedIn.' : 'Could not attach. Check that your browser exposes the configured DevTools endpoint.');
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await browser?.close();
}
