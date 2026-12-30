const { chromium } = require('playwright');
const path = require('path');

const distFile = path.resolve(__dirname, 'dist/index.html');
const url = 'file:///' + distFile.replace(/\\/g, '/');
const out = process.env.SHOT_DIR || __dirname;
const DIALOG = 'article[role="dialog"]';

const SIZES = [
  { name: 'desktop', w: 1280, h: 800 },
  { name: 'laptop', w: 1366, h: 768 },
  { name: 'short-laptop', w: 1280, h: 600 },
  { name: 'very-short', w: 1024, h: 500 },
  { name: 'tablet', w: 834, h: 1112 },
  { name: 'phone', w: 390, h: 844 },
  { name: 'small-phone', w: 360, h: 640 },
  { name: 'tiny', w: 320, h: 568 },
  { name: 'landscape', w: 844, h: 390 },
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  page.on('pageerror', (e) => console.log('PAGE ERROR:', e.message));
  await page.goto(url);
  await page.waitForSelector('.stone-hit:not(.disabled)', { timeout: 15000 });

  await page.locator('.stone-hit:not(.disabled)').first().click({ force: true });
  await page.waitForSelector(DIALOG, { timeout: 60000 });

  let allFit = true;
  for (const sz of SIZES) {
    await page.setViewportSize({ width: sz.w, height: sz.h });
    await page.waitForTimeout(350);
    const box = await page.locator(DIALOG).boundingBox();
    const innerScroll = await page.locator(DIALOG).evaluate((el) => {
      const all = [el, ...el.querySelectorAll('*')];
      return all.some((n) => {
        const oy = getComputedStyle(n).overflowY;
        return (oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 2;
      });
    });
    const fits = box.width <= sz.w + 1 && box.height <= sz.h + 1;
    if (!fits || innerScroll) allFit = false;
    console.log(
      `${sz.name.padEnd(13)} ${String(sz.w).padStart(4)}x${String(sz.h).padEnd(4)} -> card ${Math.round(box.width)}x${Math.round(box.height)} fits=${fits} scrollbar=${innerScroll}`,
    );
    await page.screenshot({ path: path.join(out, `crow-fit-${sz.name}.png`) });
  }

  await browser.close();
  console.log(allFit ? 'RESULT: PASS' : 'RESULT: FAIL');
  process.exit(allFit ? 0 : 1);
})().catch((err) => {
  console.error('RUNNER ERROR:', err);
  process.exit(2);
});
