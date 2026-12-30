/* End-to-end gameplay test using playwright + chromium headless shell. */
import { chromium } from 'playwright';

const BASE =
  process.env.BASE_URL ??
  'file://' + process.cwd() + '/dist/index.html';
let failures = 0;
const ok = (cond, msg) => {
  if (cond) console.log('  ✓ ' + msg);
  else {
    failures++;
    console.log('  ✗ FAIL: ' + msg);
  }
};

const browser = await chromium.launch({ channel: 'chrome' });

/* ---------------- desktop playthrough ---------------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.emulateMedia({ reducedMotion: 'reduce' }); // faster, still full gameplay
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });

  await page.goto(BASE, { waitUntil: 'load' });
  console.log('\n[desktop 1280x800]');
  ok(await page.locator('svg.scene').count() === 1, 'scene renders');
  ok(
    (await page.locator('svg.scene').getAttribute('data-layout')) === 'wide',
    'responsive wide layout',
  );
  ok(await page.locator('.stone-hit').count() === 12, '12 interactive stones');
  ok(
    (await page.locator('.water-chip .chip-value').textContent()).trim() === '15%',
    'initial water level 15%',
  );

  const waterY0 = parseFloat(
    await page.evaluate(() => document.querySelector('rect[fill="url(#waterGrad)"]').getAttribute('y')),
  );

  // click first stone + rapid-tap three others immediately (must be ignored)
  const counter = page.locator('.chip').first().locator('.chip-value');
  const rapidTargets = await page.locator('.stone-hit').evaluateAll((stones) =>
    [0, 3, 5, 7].map((index) => {
      const box = stones[index].getBoundingClientRect();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    }),
  );
  for (const target of rapidTargets) await page.mouse.click(target.x, target.y);

  // during the sequence the counter must stay 0 until the rock is IN the water
  await page.waitForTimeout(400);
  ok((await counter.textContent()).includes('0 /'), 'counter still 0 mid-flight (no early increment)');

  // the selected ground stone + carried stone: exactly one representation at a time
  await page.waitForFunction(
    () => document.querySelector('.carried-stone') !== null,
    null,
    { timeout: 10000 },
  );
  const groundCountWhileCarried = await page.locator('.stone-hit').count();
  ok(groundCountWhileCarried === 11, 'ground stone removed exactly when carried');

  await page.waitForFunction(
    (sel) => document.querySelector(sel)?.textContent.trim().startsWith('1 /'),
    '.chip .chip-value',
    { timeout: 15000 },
  );
  ok(true, 'counter incremented to 1 after deposit');
  // the % commits only after the rise animation completes — wait for it
  await page.waitForFunction(
    () =>
      document
        .querySelector('.water-chip .chip-value')
        ?.textContent.trim() === '21%',
    null,
    { timeout: 10000 },
  );
  ok(true, 'water level rose to 21% after (and only after) the deposit');
  const waterY1 = parseFloat(
    await page.evaluate(() => document.querySelector('rect[fill="url(#waterGrad)"]').getAttribute('y')),
  );
  ok(waterY1 < waterY0, `water surface rose (${waterY0} → ${waterY1})`);
  ok((await counter.textContent()).includes('1 /'), 'rapid taps did not duplicate deposits');

  // wait until idle (crow returned, stones unlocked)
  await page.waitForFunction(
    () => document.querySelectorAll('.stone-hit:not(.disabled)').length === 11,
    null,
    { timeout: 15000 },
  );
  ok(true, 'stones unlocked after crow returned');

  // play through to the drinking threshold (needs 10 stones total)
  for (let i = 2; i <= 10; i++) {
    await page.waitForFunction(() => document.querySelector('.scene')?.dataset.phase === 'idle');
    await page.locator('.stone-hit:not(.disabled)').first().click();
    await page.waitForFunction(
      (n) => document.querySelector('.chip .chip-value')?.textContent.trim().startsWith(n + ' /'),
      String(i),
      { timeout: 20000 },
    );
  }
  ok(true, 'deposited 10 stones');

  // completion overlay
  await page.waitForSelector('.overlay .card', { timeout: 20000 });
  const cardText = await page.locator('.overlay .card').textContent();
  ok(cardText.includes('The thirsty crow found a clever way to drink!'), 'completion message shown');
  ok(cardText.includes('Wisdom and patience can solve difficult problems.'), 'moral shown');
  ok(await page.locator('.stone-hit').count() === 2, '2 unused stones remain (10 of 12 used)');

  // no bottom process-step section
  const bodyText = await page.locator('body').textContent();
  ok(!/Step\s*1|Process|Workflow/i.test(bodyText), 'no process-step/workflow section rendered');

  // replay
  await page.locator('.overlay .btn').click();
  await page.waitForTimeout(600);
  ok((await counter.textContent()).includes('0 /'), 'replay reset counter');
  ok(
    (await page.locator('.water-chip .chip-value').textContent()).trim() === '15%',
    'replay reset water to 15%',
  );
  ok(await page.locator('.stone-hit').count() === 12, 'replay restored all 12 stones');
  ok(await page.locator('.overlay').count() === 0, 'overlay dismissed');

  // one more interaction works after replay
  await page.locator('.stone-hit').nth(2).click();
  await page.waitForFunction(
    () => document.querySelector('.chip .chip-value')?.textContent.trim().startsWith('1 /'),
    null,
    { timeout: 20000 },
  );
  ok(true, 'game fully playable again after replay');

  ok(errors.length === 0, `no console/page errors (${errors.length ? errors.join(' | ') : 'clean'})`);
  await ctx.close();
}

/* ---------------- mobile portrait ---------------- */
{
  const ctx = await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(BASE, { waitUntil: 'load' });
  console.log('\n[mobile 375x667]');
  ok(
    (await page.locator('svg.scene').getAttribute('data-layout')) === 'tall',
    'responsive tall layout on portrait phone',
  );
  ok(await page.locator('.stone-hit').count() === 12, '12 stones on mobile');
  // touch target size check (rendered px)
  const box = await page.locator('.stone-hit').first().boundingBox();
  ok(box && box.width >= 44 && box.height >= 44, `touch target ≥44px (got ${box?.width.toFixed(0)}px)`);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  ok(!overflow, 'no horizontal overflow');
  // tap works on mobile too
  await page.locator('.stone-hit').first().tap();
  await page.waitForFunction(
    () => document.querySelector('.chip .chip-value')?.textContent.trim().startsWith('1 /'),
    null,
    { timeout: 25000 },
  );
  ok(true, 'full pickup→deposit cycle works on mobile');
  ok(errors.length === 0, 'no page errors on mobile');
  await ctx.close();
}

await browser.close();
console.log(failures === 0 ? '\nALL TESTS PASSED' : `\n${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
