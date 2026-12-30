import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { chromium } from 'playwright';

const html = await readFile(new URL('../dist/index.html', import.meta.url));
const server = createServer((_, response) => {
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  response.end(html);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
await mkdir('e2e/artifacts', { recursive: true });

const errors = [];
const watchErrors = (page) => {
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
};
const waitPhase = (page, phase) => page.waitForFunction(
  (expected) => document.querySelector('.scene')?.dataset.phase === expected,
  phase,
  { timeout: 20000 },
);

try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  watchErrors(page);
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);

  const sizes = [
    [280, 653], [320, 480], [320, 568], [375, 667], [375, 812],
    [390, 844], [430, 932], [568, 320], [667, 375], [844, 390],
    [915, 412], [768, 1024], [820, 1180], [1024, 768], [1024, 1024],
    [1280, 320], [1280, 800], [1440, 900], [1920, 1080],
    [2560, 1080], [3440, 1440],
  ];

  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() => {
      const scene = document.querySelector('.scene');
      const box = scene.getBoundingClientRect();
      const view = scene.viewBox.baseVal;
      return Math.abs(box.width / box.height - view.width / view.height) < 0.00001;
    });
    await page.waitForTimeout(80);
    const metrics = await page.evaluate(() => {
      const scene = document.querySelector('.scene');
      const rect = (element) => {
        const r = element.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
      };
      const stones = [...document.querySelectorAll('.stone-hit')];
      return {
        scene: rect(scene),
        hud: rect(document.querySelector('.hud')),
        sky: rect(document.querySelector('.scene-sky')),
        grass: rect(document.querySelector('.scene-grass')),
        crow: rect(document.querySelector('.crow-position')),
        pot: rect(document.querySelector('path[fill="url(#potBody)"]')),
        stones: stones.map(rect),
        buttons: [...document.querySelectorAll('.hud button')].map(rect),
        controls: [...document.querySelectorAll('.hud-right > *')].map(rect),
        targetsReachable: stones.every((stone) => {
          const r = stone.getBoundingClientRect();
          return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === stone;
        }),
        overflow: document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight,
        missingPaint: [...document.querySelectorAll('[fill]')].filter((element) => {
          const match = element.getAttribute('fill').match(/url\(#([^)]*)\)/);
          return match && !document.getElementById(match[1]);
        }).length,
        beakGradient: document.getElementById('beakGrad')?.children.length,
      };
    });
    const label = `${width}x${height}`;
    const onScreen = (r) => r.x >= -0.5 && r.y >= -0.5 && r.right <= width + 0.5 && r.bottom <= height + 0.5;
    assert.equal(metrics.scene.x, 0, `${label}: scene starts at left edge`);
    assert.equal(metrics.scene.y, 0, `${label}: scene starts at top edge`);
    assert.equal(metrics.scene.width, width, `${label}: full viewport width`);
    assert.equal(metrics.scene.height, height, `${label}: full viewport height`);
    assert.ok(metrics.sky.x <= 0.5 && metrics.sky.right >= width - 0.5 && metrics.sky.y <= 0.5, `${label}: sky fills all top edges`);
    assert.ok(metrics.grass.x <= 0.5 && metrics.grass.right >= width - 0.5 && metrics.grass.bottom >= height - 0.5, `${label}: grass fills all bottom edges`);
    assert.ok(!metrics.overflow, `${label}: no page overflow`);
    assert.equal(metrics.stones.length, 12);
    assert.ok(metrics.stones.every((r) => onScreen(r) && r.width >= 47.9 && r.height >= 47.9), `${label}: all touch targets visible and at least 48px`);
    assert.ok(metrics.targetsReachable, `${label}: every stone center can be clicked`);
    assert.ok(metrics.buttons.every((r) => onScreen(r) && r.width >= 43.9 && r.height >= 43.9), `${label}: controls are usable`);
    assert.ok(metrics.controls.every(onScreen), `${label}: progress fits viewport`);
    assert.ok(onScreen(metrics.crow) && onScreen(metrics.pot), `${label}: crow and pot not cropped`);
    assert.ok(metrics.crow.y >= metrics.hud.bottom && metrics.pot.y >= metrics.hud.bottom, `${label}: no HUD collisions`);
    assert.equal(metrics.missingPaint, 0, `${label}: all SVG paint references resolve`);
    assert.equal(metrics.beakGradient, 3, `${label}: solid orange beak gradient exists`);
    if ([375, 667, 768, 1440, 3440].includes(width)) {
      await page.screenshot({ path: `e2e/artifacts/responsive-${label}.png` });
    }
    console.log(`PASS ${label}: edge-to-edge scene, visible artwork, 48px targets, usable HUD`);
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole('button', { name: 'Enter full screen' }).click();
  await page.waitForFunction(() => document.fullscreenElement?.classList.contains('app'));
  assert.equal(await page.getByRole('button', { name: 'Exit full screen' }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'Exit full screen' }).click();
  await page.waitForFunction(() => document.fullscreenElement === null);
  console.log('PASS native fullscreen enters and exits using the real control');

  // Use the far-right stone to exercise the left-facing carry and beak alignment.
  await page.locator('.stone-hit[data-stone-id="stone-11"]').click();
  await waitPhase(page, 'pickingUp');
  await page.waitForFunction(() =>
    Number(document.querySelector('.head-rot').getAttribute('transform').match(/-?[\d.]+/)[0]) > 47.9,
  );
  const pickupContact = await page.evaluate(() => {
    const beak = new DOMPoint(38, -1).matrixTransform(document.querySelector('.head-rot').getCTM());
    const rock = new DOMPoint(0, 0).matrixTransform(document.querySelector('[data-ground-stone="stone-11"]').getCTM());
    return { x: Math.hypot(beak.x - rock.x, beak.y - rock.y), angle: document.querySelector('.head-rot').getAttribute('transform') };
  });
  assert.ok(pickupContact.x < 3, `beak actually reaches the selected ground rock (gap ${pickupContact.x.toFixed(2)} scene units)`);
  assert.ok(Math.abs(Number(pickupContact.angle.slice(7, -1)) - 48) < 0.1);
  await waitPhase(page, 'flyingToPot');
  await page.waitForFunction(() =>
    Math.abs(Number(document.querySelector('.crow-artwork').getAttribute('transform').match(/-?[\d.]+/)[0])) > 2,
  );
  assert.ok(['reducedFlap', 'flapDownstroke'].includes(await page.locator('.wing-rot').evaluate((wing) => getComputedStyle(wing).animationName)));
  console.log('PASS beak reaches the selected rock; head tilts around the shared pivot; wings flap and crow banks in flight');
  const carried = await page.locator('.carried-stone').getAttribute('transform');
  assert.ok(carried.startsWith('translate(52 -81)'));
  assert.equal(await page.locator('[data-ground-stone="stone-11"]').count(), 0);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator('.carried-stone').getAttribute('data-stone-id'), 'stone-11');
  assert.equal(await page.locator('.carried-stone').getAttribute('transform'), carried);
  await waitPhase(page, 'releasingRock');
  await page.waitForFunction(() =>
    Number(document.querySelector('.head-rot').getAttribute('transform').match(/-?[\d.]+/)[0]) > 25.9,
  );
  assert.equal(await page.locator('.wing-rot').evaluate((wing) => getComputedStyle(wing).animationName), 'braceWings');
  await waitPhase(page, 'rockEnteringPot');
  const falling = await page.locator('.falling-stone').evaluate((element) => {
    const position = element.transform.baseVal.consolidate().matrix;
    const water = document.querySelector('rect[fill="url(#waterGrad)"]');
    return {
      id: element.dataset.stoneId,
      x: position.e,
      center: Number(water.getAttribute('x')) + Number(water.getAttribute('width')) / 2,
      clip: element.parentElement.getAttribute('clip-path'),
    };
  });
  assert.equal(falling.id, 'stone-11');
  assert.ok(Math.abs(falling.x - falling.center) < 25, 'rock falls within pot opening');
  assert.equal(falling.clip, 'url(#potClip)');
  await page.setViewportSize({ width: 844, height: 390 });
  await waitPhase(page, 'idle');
  assert.equal((await page.locator('.chip-value').first().textContent()).trim(), '1 / 12');
  assert.equal((await page.locator('.water-chip .chip-value').textContent()).trim(), '21%');
  assert.equal(await page.locator('.stone-hit').count(), 11);
  console.log('PASS rotate during carry and drop: same rock stays attached, enters pot, deposits once');

  await page.getByRole('button', { name: 'Restart the story' }).click();
  await page.locator('.stone-hit').first().focus();
  await page.keyboard.press('Enter');
  await waitPhase(page, 'pickingUp');
  await page.getByRole('button', { name: 'Restart the story' }).click();
  await page.waitForTimeout(3000);
  assert.equal(await page.locator('.scene').getAttribute('data-phase'), 'idle');
  assert.equal(await page.locator('.stone-hit').count(), 12);
  assert.equal((await page.locator('.chip-value').first().textContent()).trim(), '0 / 12');
  console.log('PASS keyboard interaction and restart during an active pickup');

  const phone = await browser.newPage({
    viewport: { width: 568, height: 320 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  watchErrors(phone);
  await phone.goto(base);
  await phone.evaluate(() => {
    window.croppedFlightFrames = [];
    const sample = () => {
      const phase = document.querySelector('.scene')?.dataset.phase;
      const rect = document.querySelector('.crow-position')?.getBoundingClientRect();
      if (rect && phase !== 'completed' && (rect.x < -1 || rect.y < -1 || rect.right > innerWidth + 1 || rect.bottom > innerHeight + 1)) {
        window.croppedFlightFrames.push({ phase, x: rect.x, y: rect.y });
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  for (let count = 1; count <= 10; count++) {
    await waitPhase(phone, 'idle');
    await phone.locator('.stone-hit:not(.disabled)').first().tap();
    await phone.waitForFunction((expected) =>
      document.querySelector('.chip-value')?.textContent.trim() === `${expected} / 12`, count,
    );
  }
  await waitPhase(phone, 'drinking');
  await phone.waitForFunction(() =>
    Number(document.querySelector('.head-rot').getAttribute('transform').match(/-?[\d.]+/)[0]) > 59.9,
  );
  const sipContact = await phone.evaluate(() => {
    const beak = new DOMPoint(38, -1).matrixTransform(document.querySelector('.head-rot').getCTM());
    const surface = document.querySelector('.water-surface').getBoundingClientRect();
    return {
      gap: Math.abs(beak.y - (surface.top + surface.height / 2)),
      angle: document.querySelector('.head-rot').getAttribute('transform'),
    };
  });
  assert.ok(sipContact.gap < 7, `tilted beak reaches the rising water (gap ${sipContact.gap.toFixed(2)} scene units)`);
  console.log('PASS crow returns to the raised water and reaches it with a coordinated sip');
  await waitPhase(phone, 'completed');
  assert.deepEqual(await phone.evaluate(() => window.croppedFlightFrames), [], 'crow stays inside the short landscape viewport throughout every animation');
  const replayButton = phone.getByRole('button', { name: 'Play Again' });
  assert.ok(await replayButton.isVisible());
  const modalOnTop = await phone.locator('.card h2').evaluate((heading) => {
    const rect = heading.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
    return hit === heading || heading.contains(hit);
  });
  assert.ok(modalOnTop, 'completion is above HUD even on short landscape screens');
  await phone.screenshot({ path: 'e2e/artifacts/completed-landscape.png' });
  await replayButton.tap();
  assert.equal(await phone.locator('.stone-hit').count(), 12);
  assert.equal((await phone.locator('.water-chip .chip-value').textContent()).trim(), '15%');
  console.log('PASS full 10-stone touch playthrough, completion and replay on a short landscape phone');

  const noFullscreen = await browser.newPage();
  watchErrors(noFullscreen);
  await noFullscreen.addInitScript(() => {
    Object.defineProperty(document, 'fullscreenEnabled', { get: () => false });
  });
  await noFullscreen.goto(base);
  assert.equal(await noFullscreen.locator('.fullscreen-button').count(), 0);
  assert.equal(await noFullscreen.locator('.scene').evaluate((el) => el.getBoundingClientRect().height), 720);
  console.log('PASS unsupported fullscreen keeps the edge-to-edge game without a dead button');

  const denied = await browser.newPage();
  watchErrors(denied);
  await denied.addInitScript(() => {
    Element.prototype.requestFullscreen = () => Promise.reject(new TypeError('Denied by embedding policy'));
  });
  await denied.goto(base);
  await denied.getByRole('button', { name: 'Enter full screen' }).click();
  assert.ok((await denied.locator('.status').textContent()).includes('Fullscreen is unavailable here'));
  console.log('PASS fullscreen permission denial is handled without an uncaught error');

  assert.deepEqual(errors, [], 'no browser console or page errors');
  console.log('ALL RESPONSIVE AND FULLSCREEN TESTS PASSED');
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}