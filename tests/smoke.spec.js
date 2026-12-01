// Playwright browser smoke test for Auto Wala 3D
// Run with: npx playwright test tests/smoke.spec.js
const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:4173';

test.describe('Auto Wala 3D — Production Smoke Suite', () => {
  test('desktop: loads, initializes Three.js, starts game, controls & pause/resume work', async ({ page }) => {
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));

    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });

    // Canvas & main menu visible
    await expect(page.locator('#c')).toBeVisible();
    await expect(page.locator('#start-modal')).toBeVisible();

    // Three.js & core modules loaded
    const modulesOk = await page.evaluate(() => Boolean(
      window.THREE &&
      window.CartoonMaterials &&
      window.CartoonCharacter &&
      window.AssetManager &&
      window.CharacterManager &&
      window.VehicleManager &&
      window.buildCartoonAuto &&
      window.HyderabadCartoonEnv
    ));
    expect(modulesOk).toBe(true);

    // Start game
    await page.click('#btn-start');
    await expect(page.locator('#start-modal')).toHaveClass(/hidden/);

    // HUD & minimap initialized
    await expect(page.locator('#earn-val')).toBeVisible();
    await expect(page.locator('#minimap')).toBeVisible();
    await expect(page.locator('#mission-txt')).not.toBeEmpty();

    // Drive forward briefly with keyboard
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(350);
    await page.keyboard.up('KeyW');

    // Pause & resume
    await page.keyboard.press('KeyP');
    await expect(page.locator('#pause-modal')).not.toHaveClass(/hidden/);
    await page.click('#btn-resume');
    await expect(page.locator('#pause-modal')).toHaveClass(/hidden/);

    expect(errors).toEqual([]);
  });

  test('mobile viewport: touch controls appear without uncaught errors', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 400, height: 800 }, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));

    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await page.click('#btn-start');
    await expect(page.locator('#touch-ui')).toBeVisible();
    await expect(page.locator('#t-gas')).toBeVisible();
    await expect(page.locator('#t-left')).toBeVisible();

    expect(errors).toEqual([]);
    await context.close();
  });

  test('on-foot mode: exit auto, walk, switch weapons, attack, re-enter', async ({ page }) => {
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));

    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await page.click('#btn-start');
    await expect(page.locator('#mode-val')).toContainText('DRIVING');

    // Get out of the auto and walk
    await page.keyboard.press('KeyF');
    await expect(page.locator('#mode-val')).toContainText('ON FOOT');
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(250);
    await page.keyboard.up('KeyW');

    // Select Lathi (slot 3) and attack on foot
    await page.keyboard.press('Digit3');
    await expect(page.locator('#weapon-val')).toContainText('Lathi');
    await page.keyboard.press('Space');

    // Cycle weapon with Q (Lathi -> Pataka)
    await page.keyboard.press('KeyQ');
    await expect(page.locator('#weapon-val')).toContainText('Pataka');

    // Get back into the auto (still within entry range)
    await page.keyboard.press('KeyF');
    await expect(page.locator('#mode-val')).toContainText('DRIVING');

    expect(errors).toEqual([]);
  });
});
