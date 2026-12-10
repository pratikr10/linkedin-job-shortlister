import { resolve } from 'node:path';
import { connectBrowser } from './browser.js';
import { captureJobs, postingWindows } from './capture-jobs.js';

const [query, date, ...extra] = process.argv.slice(2);
const dates = Object.keys(postingWindows);
const postingWindow = dates.find(value => value.toLowerCase() === date?.trim().toLowerCase());

if (!query?.trim() || !postingWindow || extra.length) {
  console.error('Usage: npm run capture -- "search text" "Past 24 hours"');
  console.error('Date posted options:', dates.join(', '));
  process.exitCode = 2;
} else {
  let browser;
  let page;
  try {
    browser = await connectBrowser();
    page = await browser.contexts()[0].newPage();
    page.setDefaultTimeout(20000);
    const folder = resolve('captures');
    const { saved, failed } = await captureJobs(page, query.trim(), postingWindow, folder);
    console.log(`Saved ${saved} job(s) to ${folder}.`);
    if (failed.length) {
      console.error('Failed job IDs:', failed.join(', '));
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(browser ? 'Capture stopped.' : 'Could not connect to your running browser. Enable remote debugging in the signed-in Chrome profile.');
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await page?.close();
    await browser?.close();
  }
}
