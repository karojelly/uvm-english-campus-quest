// End-to-end test of UVM English: The Campus Quest (Playwright + Chrome).
// Usage: node tests/e2e.js   (server must be running at BASE)
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:8765/';
const OUT = process.env.OUT || '/home/claude/shots';
const results = [];
const ok = (name, cond, info) => { results.push({ name, pass: !!cond, info: info || '' }); console.log((cond ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); };

async function drive(page, maxSteps = 200, opts = {}) {
  // Answers whatever the current activity shows until the results screen appears
  for (let i = 0; i < maxSteps; i++) {
    const state = await page.evaluate((o) => {
      const A = UVM.activities.active;
      if (!A) return 'closed';
      if (document.querySelector('.activity-layer .results')) return 'results';
      const inner = A.inner;
      const startBtn = [...inner.querySelectorAll('.btn.primary.lg')].find((b) => /Comenzar|cuestionario/.test(b.textContent));
      if (startBtn) { startBtn.click(); return 'start'; }
      const cards = [...inner.querySelectorAll('.q-card')];
      const card = cards[cards.length - 1];
      if (card) {
        const opts2 = [...card.querySelectorAll('.opt:not(:disabled)')];
        if (opts2.length && A._lastAnswer != null) {
          const wantWrong = o.wrongRate && Math.random() < o.wrongRate;
          const target = opts2.find((b) => (+b.dataset.i === A._lastAnswer) !== wantWrong) || opts2[0];
          target.click(); return 'answered';
        }
        const input = card.querySelector('input.input:not(:disabled), textarea.input:not(:disabled)');
        if (input && A._lastTyped) {
          const t = A._lastTyped;
          input.value = (t.accept && t.accept[0]) || t.model || 'I usually study in the library because I like it. Also I practice. However it is hard. For example flashcards. In conclusion I think it helps.';
          input.dispatchEvent(new Event('input'));
          const chk = [...card.querySelectorAll('.btn.primary')].find((b) => /Comprobar|Entregar/.test(b.textContent));
          if (chk) { chk.click(); return 'typed'; }
        }
        const ta = card.querySelector('textarea.input:not(:disabled)');
        if (ta) { ta.value = 'Outside class I review vocabulary with flashcards every day and I also listen to podcasts. In addition I practice with a classmate. However grammar is difficult for me, but I write notes. In my opinion this helps a lot. For example I learned many words. Therefore I think it is useful and some people agree. In conclusion practice is important before class at home and it is an advantage although it can be a problem.'; ta.dispatchEvent(new Event('input')); const b = [...card.querySelectorAll('.btn.primary')].find((x) => /Entregar/.test(x.textContent)); if (b) { b.click(); return 'paragraph'; } }
        const cont = [...card.querySelectorAll('.act-actions .btn.primary')].find((b) => /Continuar|Cerrar|Ver/.test(b.textContent));
        if (cont) { cont.click(); return 'continue'; }
        // sentence builder: use hint until complete then check
        const slot = card.querySelector('.sb-slot');
        if (slot) {
          const pool = card.querySelectorAll('.sb-pool .token');
          const hint = [...card.querySelectorAll('.btn')].find((b) => /Pista/.test(b.textContent));
          const check = [...card.querySelectorAll('.btn.primary')].find((b) => /Comprobar/.test(b.textContent));
          if (pool.length && hint && !(card.querySelectorAll('.sb-pool .token').length <= (A.difficulty === 3 ? 2 : 0))) { hint.click(); return 'hint'; }
          if (check) { check.click(); return 'check'; }
        }
      }
      // dialogue simulator choices
      const dc = inner.querySelector('.dlg-choice');
      if (dc) { const best = [...inner.querySelectorAll('.dlg-choice')]; best[0].click(); return 'dlg'; }
      const vr = [...inner.querySelectorAll('.btn.primary')].find((b) => /Ver resultados|Responder preguntas/.test(b.textContent) && !b.disabled);
      if (vr) { vr.click(); return 'next'; }
      const unit = inner.querySelector('.unit-card');
      if (unit && o.pickFirst !== false) { unit.click(); return 'pick'; }
      // memory cards
      const mem = [...inner.querySelectorAll('.mem-card:not(.matched):not(.up)')];
      if (mem.length) {
        const text = (b) => b.querySelector('.b').textContent;
        const words = UVM.content.words;
        const a = mem[0], ta2 = text(a);
        const w = words.find((x) => x.en === ta2 || x.es === ta2);
        const partner = mem.slice(1).find((b) => { const t = text(b); return w && (t === w.es || t === w.en) && t !== ta2; });
        a.click(); if (partner) partner.click(); else mem[1].click();
        return 'mem';
      }
      // word hunt
      const clue = inner.querySelector('.hunt-clue.cur');
      if (clue) {
        const idx = [...inner.querySelectorAll('.hunt-clue')].indexOf(clue);
        const btns = [...inner.querySelectorAll('.hunt-word:not(.found)')];
        const ws = btns.map((b) => UVM.content.words.find((w) => w.en === b.textContent));
        const ct = clue.textContent.trim();
        const hit = btns.find((b, k) => ws[k] && (ct.includes(ws[k].es) || ct.includes(ws[k].defEn)));
        (hit || btns[0]).click(); return 'hunt';
      }
      // flashcards
      const fl = inner.querySelector('.flash');
      if (fl) { const g = inner.querySelector('.grade-row'); if (g.style.visibility !== 'visible') fl.click(); else g.children[2].click(); return 'flash'; }
      const rev = [...inner.querySelectorAll('.btn.lg')].find((b) => /Repasar|Repaso libre/.test(b.textContent));
      if (rev) { rev.click(); return 'review'; }
      return 'wait';
    }, opts);
    if (state === 'results' || state === 'closed') return state;
    await page.waitForTimeout(state === 'wait' ? 400 : 180);
  }
  return 'timeout';
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message + '\n' + e.stack));
  const shot = (n) => page.screenshot({ path: OUT + '/' + n + '.png' });

  await page.goto(BASE);
  await page.waitForTimeout(600);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  ok('Menú principal visible', await page.isVisible('#screen-menu.active'));
  ok('CONTINUAR deshabilitado sin partida', await page.$eval('#btn-continue', (b) => b.disabled));
  // Settings from menu
  await page.click('#btn-settings'); await page.waitForTimeout(400);
  ok('Configuración abre desde el menú', await page.isVisible('.panel'));
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  await page.evaluate(() => UVM.ui.closeAllPanels());
  await page.click('#btn-credits'); await page.waitForTimeout(300);
  const credits = await page.textContent('.panel');
  ok('Créditos declaran personajes ficticios y anónimos', /ficticios y anónimos/.test(credits));
  await page.evaluate(() => UVM.ui.closeAllPanels());

  // New game → creator
  await page.click('#btn-new'); await page.waitForTimeout(1200);
  ok('Creador de personajes visible', await page.isVisible('#screen-creator.active'));
  await page.click('#creator-confirm'); await page.waitForTimeout(300);
  ok('Nombre vacío rechazado', await page.isVisible('#screen-creator.active'));
  await page.fill('#char-name', 'Valeria');
  const before = await page.evaluate(() => [...document.querySelectorAll('.opt-tile.on')].map((t) => t.textContent).join());
  await page.click('.creator-side .tab:has-text("Cabello")'); await page.waitForTimeout(150);
  await page.click('.opt-tile:not(.on):not(.locked) >> nth=3'); await page.waitForTimeout(250);
  await page.click('.creator-side .tab:has-text("Ropa")'); await page.waitForTimeout(150);
  await page.click('.opt-tile:not(.on):not(.locked) >> nth=1'); await page.waitForTimeout(250);
  const after = await page.evaluate(() => [...document.querySelectorAll('.opt-tile.on')].map((t) => t.textContent).join() + document.querySelector('.tab.on').textContent);
  ok('La vista previa cambia al personalizar', before !== after);
  const lockedClick = await page.evaluate(() => { const t = [...document.querySelectorAll('.opt-tile.locked')]; return t.length; });
  ok('Prendas premium bloqueadas en partida nueva', lockedClick > 0, lockedClick + ' bloqueadas');
  await page.click('.pose-bar button:has-text("Celebrar")'); await page.waitForTimeout(300);
  await shot('e2e-01-creator');
  await page.click('.creator-side .tab:has-text("Identidad")'); await page.waitForTimeout(150);
  await page.click('.level-pick button >> nth=1');
  await page.click('#creator-confirm');
  await page.waitForTimeout(2200);
  ok('Juego iniciado en el campus', await page.evaluate(() => UVM.world.areaId === 'campus' && UVM.store.state.player.name === 'Valeria' && UVM.store.state.player.englishLevel === 2));
  await page.click('.skip-btn').catch(() => {});
  await page.waitForTimeout(3600);
  await shot('e2e-02-campus');

  // Movement
  const p0 = await page.evaluate(() => ({ x: UVM.world.player.x, y: UVM.world.player.y }));
  await page.keyboard.down('KeyA'); await page.waitForTimeout(500); await page.keyboard.up('KeyA');
  const p1 = await page.evaluate(() => ({ x: UVM.world.player.x, y: UVM.world.player.y }));
  ok('Movimiento con teclado', p1.x < p0.x - 0.5, JSON.stringify([p0, p1]));
  // Collision: walk into fountain
  await page.evaluate(() => { UVM.world.player.x = 35.5; UVM.world.player.y = 39; });
  await page.keyboard.down('KeyW'); await page.waitForTimeout(1200); await page.keyboard.up('KeyW');
  const py = await page.evaluate(() => UVM.world.player.y);
  ok('Colisión con la fuente', py > 37.4, 'y=' + py.toFixed(2));

  // Talk to the English Professor (chapter 1)
  await page.evaluate(() => { const p = UVM.world.npcs.find((n) => n.id === 'prof-english'); UVM.world.player.x = p.x; UVM.world.player.y = p.y + 1.1; UVM.world.player.dir = 'up'; });
  await page.waitForTimeout(300);
  const tgt = await page.evaluate(() => UVM.world.target && UVM.world.target.kind);
  ok('NPC detectado como objetivo de interacción', tgt === 'npc');
  await page.keyboard.press('KeyE'); await page.waitForTimeout(600);
  await shot('e2e-03-dialogue');
  for (let i = 0; i < 30; i++) {
    const st = await page.evaluate(() => ({ a: UVM.dialogue.active || UVM.dialogue.busy, ch: !!UVM.dialogue._choices, typing: UVM.dialogue._typing }));
    if (!st.a) break;
    if (st.ch && !st.typing) { const b = await page.$('.dlg-choice:not([disabled])'); if (b) await b.click(); } else await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(1200);
  ok('Capítulo 1 completado y English Classroom desbloqueado', await page.evaluate(() => UVM.store.state.world.chapter === 2 && UVM.store.state.world.unlocked.includes('english')));
  ok('Objeto clave: mapa del campus', await page.evaluate(() => UVM.store.state.inventory.keyItems.includes('campus-map')));

  // Locked building
  await page.evaluate(() => { const d = UVM.areas.vocab.door; UVM.world.player.x = d.x + 1; UVM.world.player.y = d.y + 1.9; UVM.world.player.dir = 'up'; });
  await page.keyboard.down('KeyW'); await page.waitForTimeout(700); await page.keyboard.up('KeyW');
  ok('Edificio bloqueado no permite entrar', await page.evaluate(() => UVM.world.areaId === 'campus'));
  // Enter English classroom by walking
  await page.evaluate(() => { const d = UVM.areas.english.door; UVM.world.player.x = d.x + 1; UVM.world.player.y = d.y + 2.2; UVM.world.player.dir = 'up'; });
  await page.keyboard.down('KeyW'); await page.waitForTimeout(1200); await page.keyboard.up('KeyW');
  await page.waitForTimeout(1200);
  ok('Entrar caminando al English Classroom', await page.evaluate(() => UVM.world.areaId === 'english'), await page.evaluate(() => JSON.stringify({ x: UVM.world.player.x, y: UVM.world.player.y, a: UVM.world.areaId, dl: UVM.dialogue.active, pn: UVM.ui.anyPanel(), act: !!UVM.activities.active, cut: !!UVM.world.cutscene, tr: UVM.world.transitioning, panels: [...document.querySelectorAll('.panel h2')].map((x) => x.textContent) })));
  await shot('e2e-04-classroom');

  // Tutor station → unit → quiz
  await page.evaluate(() => { const s = UVM.world.map.stations.find((x) => x.act === 'vocab'); UVM.world.player.x = s.cx; UVM.world.player.y = s.cy + 1; UVM.world.player.dir = 'up'; });
  await page.waitForTimeout(300);
  await page.keyboard.press('KeyE'); await page.waitForTimeout(700);
  ok('Estación Tutor abre la actividad', await page.evaluate(() => UVM.activities.active && UVM.activities.active.def.id === 'vocab'));
  await page.click('.unit-card >> nth=0'); await page.waitForTimeout(600);
  await shot('e2e-05-tutor-unit');
  ok('Fichas con traducción, definiciones y ejemplos', await page.evaluate(() => document.querySelectorAll('.word-card').length >= 10 && /Definition \(EN\)/.test(document.querySelector('.word-card').textContent)));
  await page.click('.activity-layer button:has-text("Crear tarjetas de estudio")'); await page.waitForTimeout(300);
  ok('Tarjetas creadas', await page.evaluate(() => UVM.store.state.deck.length >= 10));
  await page.click('.activity-layer button:has-text("Cuestionario de la unidad")'); await page.waitForTimeout(400);
  await shot('e2e-06-quiz');
  let r = await drive(page, 80, { wrongRate: 0.2 });
  await shot('e2e-07-results');
  ok('Cuestionario de unidad con resultados', r === 'results');
  await page.click('.activity-layer button:has-text("Volver al campus")'); await page.waitForTimeout(600);
  ok('Capítulo 2 completado → Vocabulary Lab', await page.evaluate(() => UVM.store.state.world.chapter === 3 && UVM.store.state.world.unlocked.includes('vocab')), await page.evaluate(() => JSON.stringify(UVM.store.state.quests.chapterProgress)));

  // Run each activity
  const acts = [['memory'], ['wordhunt'], ['spelling'], ['flashcards'], ['grammar', { topic: 'present-simple' }], ['sentence'], ['battle'], ['writing'], ['dialogue'], ['listening'], ['reading'], ['translation'], ['aicompare'], ['exam', { variant: 'practice' }]];
  for (const [id, params] of acts) {
    await page.evaluate(([i, p]) => UVM.activities.open(i, p || {}), [id, params]);
    await page.waitForTimeout(500);
    if (id === 'grammar') { await page.click('.activity-layer button:has-text("Practicar (8)")'); await page.waitForTimeout(300); }
    if (id === 'flashcards') { await page.waitForTimeout(200); }
    await shot('e2e-act-' + id + '-a');
    r = await drive(page, 260, { wrongRate: id === 'battle' ? 0.1 : 0.15 });
    await shot('e2e-act-' + id + '-b');
    ok('Actividad ' + id + ' completa con resultados', r === 'results', r);
    await page.evaluate(() => UVM.activities.close(true));
    await page.waitForTimeout(250);
  }
  const done = await page.evaluate(() => Object.keys(UVM.store.state.stats.perActivity));
  ok('Estadísticas por actividad registradas', done.length >= 12, done.join(','));
  ok('SRS con tarjetas repasadas', await page.evaluate(() => Object.values(UVM.store.state.srs).filter((c) => c.s > 0).length > 10));
  ok('Modelo adaptativo con habilidades', await page.evaluate(() => Object.keys(UVM.store.state.skills).length >= 8));
  ok('XP y nivel aumentaron', await page.evaluate(() => UVM.store.state.player.level > 1), await page.evaluate(() => 'nivel ' + UVM.store.state.player.level));

  // Study session
  await page.evaluate(() => UVM.activities.open('study'));
  await page.waitForTimeout(400);
  await page.click('.activity-layer button:has-text("Comenzar sesión")'); await page.waitForTimeout(1500);
  await shot('e2e-08-study');
  ok('Sesión de estudio corriendo', await page.evaluate(() => UVM.study.active()));
  await drive(page, 6).catch(() => {});
  await page.evaluate(() => UVM.study._debugFinish());
  await page.waitForTimeout(800);
  await shot('e2e-09-study-summary');
  ok('Resumen de sesión con métricas', await page.evaluate(() => /Palabras repasadas/.test(document.querySelector('.activity-layer').textContent) && UVM.store.state.sessions.length === 1));
  await page.evaluate(() => UVM.activities.close(true));

  // Panels
  const panels = ['map', 'quests', 'profile', 'inventory', 'settings', 'shop', 'channel', 'wall', 'course', 'help', 'pause'];
  for (const p of panels) {
    await page.evaluate((x) => { UVM.ui.closeAllPanels(); UVM.panels[x](); }, p); await page.waitForTimeout(350);
    const tabs = await page.$$('.panel .tab');
    for (let k = 0; k < tabs.length; k++) { await tabs[k].click(); await page.waitForTimeout(180); if (p === 'profile' || p === 'settings') await shot('e2e-panel-' + p + '-' + k); }
    if (p !== 'profile' && p !== 'settings') await shot('e2e-panel-' + p);
    ok('Panel ' + p, await page.isVisible('.panel'));
  }
  await page.evaluate(() => UVM.ui.closeAllPanels());
  // Shop purchase
  const bought = await page.evaluate(() => { UVM.store.state.player.coins += 500; return UVM.achievements.buy('hair:mohawk'); });
  ok('Compra en tienda', bought && await page.evaluate(() => UVM.store.state.inventory.owned.includes('hair:mohawk')));
  // Wall post
  await page.evaluate(() => UVM.panels.wall()); await page.waitForTimeout(300);
  await page.fill('.panel textarea', 'Phrasal verbs: wake up, get up, look like.'); await page.click('.panel button:has-text("Publicar nota")'); await page.waitForTimeout(300);
  ok('Nota publicada en el muro', await page.evaluate(() => UVM.store.state.notes.some((n) => n.kind === 'wall')));
  await page.evaluate(() => UVM.ui.closeAllPanels());

  // Edit character from the game keeps progress
  const lvl = await page.evaluate(() => UVM.store.state.player.level);
  await page.evaluate(() => UVM.game.editCharacter()); await page.waitForTimeout(900);
  await page.fill('#char-name', 'Valeria R.');
  await page.click('.creator-side .tab:has-text("Cabello")'); await page.waitForTimeout(150);
  ok('Peinado comprado disponible en el creador', await page.evaluate(() => [...document.querySelectorAll('.opt-tile')].some((t) => /Cresta/.test(t.textContent) && !t.classList.contains('locked'))));
  await page.click('#creator-confirm'); await page.waitForTimeout(1300);
  ok('Editar personaje conserva progreso', await page.evaluate((l) => UVM.store.state.player.name === 'Valeria R.' && UVM.store.state.player.level === l && UVM.world.areaId != null, lvl));

  // Lost page collectible
  await page.evaluate(async () => { await UVM.world.goTo('campus', { x: 6.5, y: 16.4, dir: 'up' }); });
  await page.waitForTimeout(1200);
  await page.evaluate(() => { UVM.world.player.x = 6.5; UVM.world.player.y = 16.3; UVM.world.player.dir = 'up'; });
  await page.waitForTimeout(250);
  const pt = await page.evaluate(() => UVM.world.target && UVM.world.target.kind);
  ok('Página perdida detectada', pt === 'page', pt);
  if (pt === 'page') { await page.keyboard.press('KeyE'); await page.waitForTimeout(700); await page.keyboard.press('Enter'); await page.waitForTimeout(300); await page.click('.dlg-choice >> nth=0'); await page.waitForTimeout(1200); }
  ok('Página recolectada', await page.evaluate(() => UVM.store.state.world.pages.length === 1));

  // Student small talk
  const talked = await page.evaluate(async () => {
    const n = UVM.world.npcs.find((x) => x.kind === 'student' && !x.hidden);
    UVM.world.player.x = n.x; UVM.world.player.y = n.y + 1; n.talk();
    return n.role;
  });
  await page.waitForTimeout(400);
  for (let i = 0; i < 12; i++) { const st = await page.evaluate(() => ({ a: UVM.dialogue.active || UVM.dialogue.busy, ch: !!UVM.dialogue._choices, t: UVM.dialogue._typing })); if (!st.a) break; if (st.ch && !st.t) { const b = await page.$('.dlg-choice:not([disabled])'); if (b) await b.click(); } else await page.keyboard.press('Enter'); await page.waitForTimeout(300); }
  ok('Conversación con estudiante NPC (' + talked + ')', await page.evaluate(() => (UVM.store.state.stats.smalltalk || 0) >= 1));

  // Save / export / import
  await page.evaluate(() => UVM.store.save('test'));
  const exported = await page.evaluate(() => UVM.store.exportJSON());
  ok('Exportación JSON', exported && JSON.parse(exported).format === 'uvm-campus-quest-save');
  const bad1 = await page.evaluate(() => UVM.store.importJSON('{not json'));
  const bad2 = await page.evaluate(() => UVM.store.importJSON(JSON.stringify({ format: 'otro', state: {} })));
  const bad3 = await page.evaluate(() => UVM.store.importJSON(JSON.stringify({ format: 'uvm-campus-quest-save', state: { schema: 99, player: {} } })));
  ok('Validación rechaza archivos inválidos', !bad1.ok && !bad2.ok && !bad3.ok, [bad1.errors[0], bad2.errors[0], bad3.errors[0]].join(' | '));
  const mod = JSON.parse(exported); mod.state.player.coins = 4321; mod.state.player.name = '<b>Hack</b>';
  const imp = await page.evaluate((t) => UVM.store.importJSON(t), JSON.stringify(mod));
  ok('Importación válida y saneada', imp.ok && await page.evaluate(() => UVM.store.state.player.coins === 4321 && !/[<>]/.test(UVM.store.state.player.name)));
  // Content pack import
  const pack = await page.evaluate(() => UVM.content.importPack(UVM.content.template()));
  ok('Importar unidad JSON (paquete)', pack.ok && await page.evaluate(() => UVM.content.units.some((u) => u.pack)), JSON.stringify(pack));
  const badPack = await page.evaluate(() => UVM.content.importPack(JSON.stringify({ format: 'uvm-campus-quest-pack', name: 'x', units: [{ level: 9, words: [] }] })));
  ok('Paquete inválido rechazado con errores', !badPack.ok && badPack.errors.length > 0);

  // Reload → continue
  await page.evaluate(() => UVM.store.save('test'));
  await page.reload(); await page.waitForTimeout(700);
  await page.keyboard.press('Enter'); await page.waitForTimeout(1400);
  ok('CONTINUAR habilitado tras guardar', await page.$eval('#btn-continue', (b) => !b.disabled));
  await page.click('#btn-continue'); await page.waitForTimeout(1800);
  ok('Partida recuperada', await page.evaluate(() => UVM.store.state.player.coins >= 4321 && UVM.store.state.world.chapter >= 3 && UVM.store.state.deck.length > 0));
  await shot('e2e-10-continue');

  // Audio engine
  ok('Motor de audio inicializado', await page.evaluate(() => UVM.audio.ready && !!UVM.audio.current));

  // Offline
  const sw = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!r.active; });
  ok('Service Worker activo', sw);
  await page.waitForTimeout(1500);
  await ctx.setOffline(true);
  await page.reload(); await page.waitForTimeout(1500);
  const offlineOk = await page.evaluate(() => !!(window.UVM && UVM.world && document.querySelector('#screen-boot.active')));
  ok('Funciona sin conexión (recarga offline)', offlineOk);
  await page.keyboard.press('Enter'); await page.waitForTimeout(1200);
  await page.click('#btn-continue'); await page.waitForTimeout(1500);
  ok('Juego offline jugable', await page.evaluate(() => UVM.game.running && UVM.world.map != null));
  await shot('e2e-11-offline');
  await ctx.setOffline(false);

  // Free mode unlocks all
  await page.evaluate(() => { UVM.store.settings.freeMode = true; UVM.store.saveSettings(); });
  ok('Modo libre abre todas las áreas', await page.evaluate(() => UVM.quests.ALL_AREAS.every((a) => UVM.quests.isUnlocked(a))));
  // Visit every interior
  for (const a of ['main', 'vocab', 'grammar', 'conversation', 'listening', 'reading', 'arena', 'hub', 'cafeteria', 'lounge', 'office', 'computer']) {
    await page.evaluate((id) => UVM.world.enter(id), a); await page.waitForTimeout(700);
    await shot('e2e-int-' + a);
  }
  ok('Todos los interiores cargan', await page.evaluate(() => UVM.world.areaId === 'computer'));
  await page.evaluate(() => { UVM.store.settings.timeOfDay = 'night'; UVM.world.enter('campus', { x: 35.5, y: 41, dir: 'up' }); });
  await page.waitForTimeout(1500); await shot('e2e-12-night');
  await page.evaluate(() => { UVM.store.settings.timeOfDay = 'golden'; UVM.store.settings.freeMode = false; UVM.store.saveSettings(); });
  await page.waitForTimeout(700); await shot('e2e-13-golden');

  console.log('\nCONSOLE ERRORS (' + errors.length + '):\n' + errors.join('\n'));
  const failed = results.filter((x) => !x.pass);
  console.log('\nRESULT: ' + (results.length - failed.length) + '/' + results.length + ' passed');
  fs.writeFileSync(OUT + '/e2e-results.json', JSON.stringify({ results, errors }, null, 2));
  await browser.close();
})();
