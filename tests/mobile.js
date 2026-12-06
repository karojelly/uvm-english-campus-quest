// Responsive check: phone and tablet viewports with touch
const { chromium, devices } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8765/';
const OUT = process.env.OUT || '/home/claude/shots';
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [name, vp] of [['phone', { width: 390, height: 844 }], ['tablet', { width: 820, height: 1180 }], ['landscape', { width: 844, height: 390 }]]) {
    const ctx = await browser.newContext({ viewport: vp, hasTouch: true, isMobile: name !== 'landscape', deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(BASE); await page.waitForTimeout(500);
    await page.tap('#screen-boot'); await page.waitForTimeout(1400);
    await page.screenshot({ path: `${OUT}/m-${name}-menu.png` });
    await page.tap('#btn-new'); await page.waitForTimeout(1000);
    await page.fill('#char-name', 'Mobile'); await page.screenshot({ path: `${OUT}/m-${name}-creator.png` });
    await page.tap('#creator-confirm'); await page.waitForTimeout(2000);
    await page.tap('.skip-btn').catch(() => {}); await page.waitForTimeout(3400);
    await page.screenshot({ path: `${OUT}/m-${name}-campus.png` });
    // joystick
    const j = await page.$('.joystick');
    const box = j && await j.boundingBox();
    let moved = false;
    if (box) {
      const x0 = await page.evaluate(() => UVM.world.player.x);
      await page.evaluate(([cx, cy]) => {
        const el = document.querySelector('.joystick');
        const ev = (t, x, y) => el.dispatchEvent(new PointerEvent(t, { pointerId: 7, clientX: x, clientY: y, bubbles: true }));
        ev('pointerdown', cx, cy); ev('pointermove', cx + 60, cy);
      }, [box.x + box.width / 2, box.y + box.height / 2]);
      await page.waitForTimeout(600);
      await page.evaluate(() => document.querySelector('.joystick').dispatchEvent(new PointerEvent('pointerup', { pointerId: 7, bubbles: true })));
      moved = (await page.evaluate(() => UVM.world.player.x)) > x0 + 0.5;
    }
    console.log(name, 'joystick visible:', !!box, 'moved:', moved);
    await page.evaluate(() => UVM.activities.open('vocab')); await page.waitForTimeout(500);
    await page.tap('.unit-card >> nth=0'); await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/m-${name}-tutor.png` });
    await page.evaluate(() => { UVM.activities.close(true); UVM.activities.open('battle', { skipIntro: true }); }); await page.waitForTimeout(700);
    await page.screenshot({ path: `${OUT}/m-${name}-battle.png` });
    await page.evaluate(() => { UVM.activities.close(true); UVM.panels.profile(); }); await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/m-${name}-profile.png` });
    await page.evaluate(() => { UVM.ui.closeAllPanels(); const n = UVM.world.npcs.find((x) => x.kind === 'teacher'); UVM.world.player.x = n.x; UVM.world.player.y = n.y + 1; n.talk(); }); await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/m-${name}-dialogue.png` });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    console.log(name, 'horizontal overflow:', overflow, 'errors:', errors);
    await ctx.close();
  }
  await browser.close();
})();
