import { chromium } from 'playwright';

const BASE = 'file://' + process.cwd() + '/dist/index.html';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
await page.goto(BASE, { waitUntil: 'load' });
await page.waitForTimeout(800);
await page.screenshot({ path: 'e2e/shot-1-idle.png' });

// start an interaction and catch the carry moment
await page.locator('.stone-hit').nth(8).dispatchEvent('click');
await page.waitForFunction(() => document.querySelector('.carried-stone') !== null, null, { timeout: 15000 });
await page.waitForTimeout(700); // mid carry-flight
await page.screenshot({ path: 'e2e/shot-2-carrying.png' });

// catch the rock inside the pot (falling)
await page.waitForFunction(
  () => document.body.textContent.includes('Plop!') || document.body.textContent.includes('Splash!'),
  null,
  { timeout: 15000 },
);
await page.screenshot({ path: 'e2e/shot-3-drop.png' });

// water risen state
await page.waitForFunction(
  () => document.querySelector('.water-chip .chip-value')?.textContent.trim() === '21%',
  null,
  { timeout: 15000 },
);
await page.screenshot({ path: 'e2e/shot-4-risen.png' });

// fast-forward to completion with reduced motion
await page.emulateMedia({ reducedMotion: 'reduce' });
for (let i = 2; i <= 10; i++) {
  await page.waitForFunction(() => document.querySelectorAll('.stone-hit:not(.disabled)').length > 0, null, { timeout: 20000 });
  await page.locator('.stone-hit:not(.disabled)').first().dispatchEvent('click');
  await page.waitForFunction(
    (n) => document.querySelector('.chip .chip-value')?.textContent.trim().startsWith(n + ' /'),
    String(i),
    { timeout: 25000 },
  );
}
await page.waitForFunction(() => document.body.textContent.includes('Gulp'), null, { timeout: 20000 });
await page.screenshot({ path: 'e2e/shot-5-drinking.png' });
await page.waitForSelector('.overlay .card', { timeout: 20000 });
await page.waitForTimeout(400);
await page.screenshot({ path: 'e2e/shot-6-complete.png' });
await ctx.close();

const m = await browser.newContext({ viewport: { width: 375, height: 667 } });
const mp = await m.newPage();
await mp.goto(BASE, { waitUntil: 'load' });
await mp.waitForTimeout(800);
await mp.screenshot({ path: 'e2e/shot-7-mobile.png' });
await m.close();
await browser.close();
console.log('screenshots done');
