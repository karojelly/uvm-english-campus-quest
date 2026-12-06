/* Scenes: boot (press start), cinematic main menu, character creator */
(function () {
  'use strict';
  const U = UVM.util, h = U.h, I = (n, s) => UVM.icon(n, s || 18);
  const T = 16;

  /* ================= EMBLEM (original game crest, not an official logo) ================= */
  UVM.emblem = (size) => {
    const s = size || 96;
    const el = h('div', { html: `<svg width="${s}" height="${s}" viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0233f"/><stop offset="1" stop-color="#8a0c21"/></linearGradient></defs>
      <path d="M48 6 84 18v28c0 22-15 36-36 44C27 82 12 68 12 46V18z" fill="url(#eg)" stroke="#f2efe8" stroke-width="2.5"/>
      <path d="M26 40c8-4 15-4 22 1 7-5 14-5 22-1v24c-8-4-15-4-22 1-7-5-14-5-22-1z" fill="#f2efe8"/>
      <path d="M48 41v24" stroke="#8a0c21" stroke-width="2"/>
      <path d="M48 16l3.5 7.2 7.9 1.1-5.7 5.6 1.3 7.8L48 34l-7 3.7 1.3-7.8-5.7-5.6 7.9-1.1z" fill="#d9b26b"/></svg>` });
    return el.firstChild;
  };

  /* ================= MENU BACKGROUND (animated campus fly-over) ================= */
  const MenuBG = {
    raf: null, t: 0, parts: [],
    start(canvas) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d');
      this.map = UVM.world.buildCampus();
      this.list = this.map.props.map((p) => ({ y: p.y, img: p.spr, x: p.x * T - p.spr.width / 2, py: p.y * T - p.spr.height }))
        .concat(this.map.buildings.map((b) => ({ y: b.base / T, img: b.canvas, x: b.x, py: b.y }))).sort((a, b) => a.y - b.y);
      this.npcs = [];
      for (let i = 0; i < 16; i++) this.npcs.push({ app: UVM.avatar.random('menu' + i), x: 24 + Math.random() * 24, y: 28 + Math.random() * 14, vx: (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random()), dir: 0 });
      const loop = (ts) => { this.raf = requestAnimationFrame(loop); this.draw(ts / 1000); };
      cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(loop);
    },
    stop() { cancelAnimationFrame(this.raf); this.raf = null; },
    draw(t) {
      const cv = this.canvas, ctx = this.ctx, dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = cv.clientWidth, H = cv.clientHeight;
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const S = Math.max(2, Math.round(W / 420)) * dpr;
      const red = UVM.store.settings.reduceMotion;
      const cx = 35.5 * T + Math.sin(t * 0.05) * 140 + (red ? 0 : 0), cy = 30 * T + Math.cos(t * 0.04) * 90;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#1a2416'; ctx.fillRect(0, 0, cv.width, cv.height);
      const ox = cv.width / 2 - cx * S, oy = cv.height / 2 - cy * S;
      ctx.setTransform(S, 0, 0, S, ox, oy);
      ctx.drawImage(this.map.ground, 0, 0);
      const items = this.list.slice();
      this.npcs.forEach((n) => {
        if (!red) { n.x += n.vx * 0.016; if (n.x < 20 || n.x > 52) n.vx *= -1; }
        items.push({ y: n.y, npc: n });
      });
      items.sort((a, b) => a.y - b.y).forEach((it) => {
        if (it.npc) { const n = it.npc; UVM.avatar.draw(ctx, n.app, n.x * T, n.y * T, 1, n.vx > 0 ? 'right' : 'left', Math.floor(t * 7) % 4, 'stand'); }
        else ctx.drawImage(it.img, Math.round(it.x), Math.round(it.py));
      });
      // golden-hour lighting & petals
      ctx.fillStyle = 'rgba(255,120,60,.16)'; ctx.fillRect(0, 0, this.map.w * T, this.map.h * T);
      ctx.fillStyle = 'rgba(30,8,20,.30)'; ctx.fillRect(0, 0, this.map.w * T, this.map.h * T);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (!red && UVM.store.settings.particles) {
        if (this.parts.length < 60) this.parts.push({ x: Math.random() * cv.width, y: -10, vy: 20 + Math.random() * 40, vx: 10 + Math.random() * 30, r: Math.random() * 6 });
        this.parts.forEach((p) => { p.y += p.vy * 0.016 * dpr; p.x += (p.vx + Math.sin(t + p.r) * 20) * 0.016 * dpr; p.r += 0.05; ctx.fillStyle = 'rgba(190,160,235,.8)'; ctx.fillRect(p.x, p.y, (Math.sin(p.r) > 0 ? 3 : 2) * dpr, 2 * dpr); });
        this.parts = this.parts.filter((p) => p.y < cv.height + 10);
      }
      // light rays
      const g = ctx.createLinearGradient(cv.width, 0, cv.width * 0.3, cv.height);
      g.addColorStop(0, 'rgba(255,190,120,.22)'); g.addColorStop(0.5, 'rgba(255,190,120,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
    }
  };

  /* ================= BOOT ================= */
  const Scenes = (UVM.scenes = {
    MenuBG,
    boot() {
      const scr = U.$('#screen-boot');
      U.clear(scr);
      const bar = h('i');
      U.append(scr, [UVM.emblem(96), h('div.boot-title', ['UVM English', h('small', 'The Campus Quest')]), h('div.boot-loading', bar), h('div.boot-press', 'Pulsa cualquier tecla o toca para comenzar'), h('div.boot-note', 'El audio se activa después de tu primera interacción · Funciona sin conexión')]);
      UVM.ui.showScreen('screen-boot');
      requestAnimationFrame(() => { bar.style.width = '100%'; });
      const go = () => {
        window.removeEventListener('keydown', go); scr.removeEventListener('pointerdown', go);
        UVM.audio.init();
        UVM.audio.sfx('bell');
        UVM.ui.fade(() => Scenes.menu(), 200);
      };
      window.addEventListener('keydown', go); scr.addEventListener('pointerdown', go);
    },

    /* ================= MAIN MENU ================= */
    menu() {
      UVM.game.running = false;
      UVM.activities.close(true);
      UVM.ui.closeAllPanels();
      const scr = U.$('#screen-menu');
      U.clear(scr);
      const has = UVM.store.hasSave(), meta = UVM.store.saveMeta();
      const cv = h('canvas#menu-canvas');
      const item = (idx, label, fn, opts) => {
        opts = opts || {};
        const b = h('button.menu-item', { type: 'button', disabled: !!opts.disabled, 'aria-disabled': opts.disabled ? 'true' : null, id: opts.id || null, on: { click: () => { if (b.disabled) return; UVM.audio.sfx('confirm'); fn(); }, mouseenter: () => { if (!b.disabled) UVM.audio.sfx('hover'); } } }, [h('span.idx', idx), label, opts.hint ? h('span.hint', opts.hint) : null]);
        return b;
      };
      const saveCard = meta ? h('div.menu-save-card', [UVM.avatar.canvas(meta.appearance, 2), h('div', [h('b', meta.name), h('div.tiny.muted', 'Nivel ' + meta.level + ' · Capítulo ' + Math.min(meta.chapter, 10) + ' · English L' + meta.englishLevel), h('div.tiny.muted', 'Guardado: ' + new Date(meta.updated).toLocaleString())])]) : null;
      U.append(scr, [cv, h('div.menu-vignette'),
        h('div.menu-wrap', [
          h('div.menu-kicker', [h('span.bar'), 'Universidad del Valle de México · Campus Coyoacán']),
          h('h1.menu-title', [h('span.uvm', 'UVM'), ' English']),
          h('div.menu-sub', 'The Campus Quest'),
          h('nav.menu-list', { 'aria-label': 'Menú principal' }, [
            item('01', 'Nuevo juego', () => Scenes.newGame(), { id: 'btn-new' }),
            item('02', 'Continuar', () => UVM.game.continueGame(), { disabled: !has, hint: has ? null : 'sin partida guardada', id: 'btn-continue' }),
            item('03', 'Mi personaje', () => { if (has) { UVM.store.load(); Scenes.creator('menu-edit'); } else UVM.ui.toast('Primero crea un personaje con "Nuevo juego".', 'info', 'user'); }, { disabled: !has, id: 'btn-character' }),
            item('04', 'Configuración', () => UVM.panels.settings(), { id: 'btn-settings' }),
            item('05', 'Créditos', () => UVM.panels.credits(), { id: 'btn-credits' })
          ]),
          saveCard
        ]),
        h('div.menu-footer', [h('div', [h('b', 'Asignatura: Inglés'), ' · Metodología: aula invertida']), h('div', 'Proyecto educativo no oficial · v' + UVM.VERSION + ' · Offline')])
      ]);
      UVM.ui.showScreen('screen-menu');
      UVM.audio.playMusic('menu'); UVM.audio.ambient(null);
      requestAnimationFrame(() => MenuBG.start(cv));
      const first = U.$('.menu-item:not(:disabled)', scr); if (first) first.focus({ preventScroll: true });
    },

    async newGame() {
      if (UVM.store.hasSave() && !(await UVM.ui.confirm('Nuevo juego', 'Ya existe una partida guardada. Si empiezas una nueva, se reemplazará (puedes exportarla antes desde Configuración > Datos). ¿Continuar?', 'Empezar de nuevo', true))) return;
      UVM.ui.fade(() => Scenes.creator('new'));
    },

    /* ================= CHARACTER CREATOR ================= */
    creator(mode) {
      MenuBG.stop();
      const isNew = mode === 'new';
      const s = UVM.store.state;
      const A = UVM.avatar, O = A.OPTIONS;
      const app = Object.assign({}, UVM.store.DEFAULT_APPEARANCE, isNew ? A.random('start' + Date.now(), { acc: 'none', bag: 'classic' }) : s.player.appearance);
      // keep new characters on free items only
      if (isNew) Object.keys(O).forEach((cat) => { const opt = O[cat].items.find((x) => x.id === app[cat]); if (opt && opt.price) app[cat] = O[cat].items[0].id; });
      let name = isNew ? '' : s.player.name, level = isNew ? 1 : s.player.englishLevel;
      let dir = 'down', pose = 'stand', frame = 0;
      const scr = U.$('#screen-creator'); U.clear(scr);
      const canvas = h('canvas#creator-canvas', { width: 216, height: 312 });
      const ctx = canvas.getContext('2d');
      let raf, t = 0;
      const draw = () => {
        t += 1 / 60;
        const walking = pose === 'walk';
        frame = walking ? Math.floor(t * 7) % 4 : 0;
        ctx.clearRect(0, 0, 216, 312); ctx.imageSmoothingEnabled = false;
        const bob = pose === 'stand' ? Math.round(Math.sin(t * 2.4)) : 0;
        A.draw(ctx, app, 108, 300 + bob * 2, 12, dir, frame, walking ? 'stand' : pose);
        raf = requestAnimationFrame(draw);
      };
      const poses = [['stand', 'Reposo'], ['walk', 'Caminar'], ['wave', 'Saludar'], ['cheer', 'Celebrar'], ['read', 'Leer'], ['sit', 'Sentado']];
      const poseBar = h('div.pose-bar', poses.map(([p, l]) => h('button.btn.sm' + (p === pose ? '.on' : ''), { type: 'button', on: { click: (e) => { pose = p; U.$$('.btn', poseBar).forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); UVM.audio.sfx('click'); if (p !== 'walk' && p !== 'stand') dir = 'down'; } } }, l)));
      const dirs = ['down', 'left', 'up', 'right'];
      const rotate = (d) => { dir = dirs[(dirs.indexOf(dir) + d + 4) % 4]; UVM.audio.sfx('click'); };
      const opts = h('div.creator-opts');
      const tabsEl = h('div.tabs', { role: 'tablist' });
      const nameInput = h('input.input#char-name', { value: name, maxlength: 24, placeholder: 'Escribe el nombre de tu protagonista', autocomplete: 'off', 'aria-label': 'Nombre del protagonista', on: { input: (e) => { name = e.target.value; } } });
      const tile = (cat, it) => {
        const prev = Object.assign({}, app, { [cat]: it.id });
        const locked = isNew ? !!it.price : A.isLocked(cat, it.id);
        const b = h('button.opt-tile' + (app[cat] === it.id ? '.on' : '') + (locked ? '.locked' : ''), { type: 'button', title: locked ? 'Disponible en la Tienda universitaria (' + it.price + ' créditos)' : it.label, on: { click: () => {
          if (locked) { UVM.audio.sfx('wrong'); UVM.ui.toast(it.label + ': disponible en la Tienda universitaria del Student Hub por ' + it.price + ' créditos.', 'info', 'lock'); return; }
          app[cat] = it.id; UVM.audio.sfx('click'); render();
        } } }, [A.thumb(prev, cat, 3), it.label, locked ? h('span.lock', I('lock', 12)) : null]);
        return b;
      };
      const swatches = (key, colors) => {
        const wrap = h('div.swatches', colors.map((c) => h('button.swatch' + (String(app[key]).toLowerCase() === c.toLowerCase() ? '.on' : ''), { type: 'button', 'aria-label': 'Color ' + c, style: { background: c }, on: { click: () => { app[key] = c; UVM.audio.sfx('click'); render(); } } })));
        const custom = h('label.swatch.custom', { title: 'Color personalizado' }, h('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(app[key]) ? app[key] : '#c4122f', 'aria-label': 'Color personalizado', on: { input: (e) => { app[key] = e.target.value; render(true); } } }));
        wrap.appendChild(custom);
        return wrap;
      };
      const group = (title, content) => h('div.opt-group', [h('div.ttl', title), content]);
      const TABS = [
        ['id', 'Identidad', 'user', () => [
          group('Nombre del protagonista', [nameInput, h('div.tiny.muted', { style: { marginTop: '6px' } }, 'Aparecerá en diálogos, misiones, perfil y estadísticas. Puedes cambiarlo después.')]),
          group('Presentación visual', h('div.opt-tiles', O.body.items.map((it) => tile('body', it)))),
          group('Tono de piel', h('div.swatches', A.SKINS.map((c, i) => h('button.swatch' + (app.skin === i ? '.on' : ''), { type: 'button', 'aria-label': 'Tono de piel ' + (i + 1), style: { background: c }, on: { click: () => { app.skin = i; UVM.audio.sfx('click'); render(); } } })))),
          isNew ? group('Nivel de inglés inicial', [h('div.level-pick', [1, 2, 3, 4, 5].map((n) => h('button' + (level === n ? '.on' : ''), { type: 'button', on: { click: () => { level = n; UVM.audio.sfx('click'); render(); } } }, [h('b', n), h('span.tiny', 'LEVEL')]))), h('div.tiny.muted', { style: { marginTop: '6px' } }, 'Niveles 1–5 del curso (no equivalen automáticamente a CEFR). Podrás cambiarlo cuando quieras.')]) : null
        ]],
        ['face', 'Rostro', 'eye', () => [group('Tipo de rostro', h('div.opt-tiles', O.face.items.map((it) => tile('face', it)))), group('Ojos', h('div.opt-tiles', O.eyes.items.map((it) => tile('eyes', it)))), group('Color de ojos', swatches('eyeColor', A.EYE_COLORS))]],
        ['hair', 'Cabello', 'feather', () => [group('Peinado', h('div.opt-tiles', O.hair.items.map((it) => tile('hair', it)))), group('Color de cabello', swatches('hairColor', A.HAIR_COLORS))]],
        ['clothes', 'Ropa', 'shirt', () => [group('Vestimenta universitaria · superior', h('div.opt-tiles', O.top.items.map((it) => tile('top', it)))), group('Color de la prenda superior', swatches('topColor', A.CLOTH)), group('Prenda inferior', h('div.opt-tiles', O.bottom.items.map((it) => tile('bottom', it)))), group('Color de la prenda inferior', swatches('bottomColor', A.CLOTH)), group('Calzado', swatches('shoes', ['#1d1d1f', '#f5f3ee', '#7a4b2a', '#3a2516', '#c4122f', '#2c3e57']))]],
        ['acc', 'Accesorios', 'backpack', () => [group('Accesorio', h('div.opt-tiles', O.acc.items.map((it) => tile('acc', it)))), group('Color del accesorio', swatches('accColor', A.CLOTH)), group('Mochila', h('div.opt-tiles', O.bag.items.map((it) => tile('bag', it)))), group('Color de la mochila', swatches('bagColor', ['#26262b', '#2c3e57', '#8a0c21', '#c4122f', '#5a7a3a', '#7a4b2a', '#c9a15b', '#e8e6e1']))]]
      ];
      let tab = 'id';
      const render = (keepScroll) => {
        const sc = opts.scrollTop;
        U.clear(tabsEl);
        TABS.forEach(([id, l, ic]) => tabsEl.appendChild(h('button.tab' + (tab === id ? '.on' : ''), { type: 'button', role: 'tab', 'aria-selected': tab === id, on: { click: () => { tab = id; UVM.audio.sfx('click'); render(); opts.scrollTop = 0; } } }, [I(ic, 15), l])));
        if (keepScroll === true) return;
        U.clear(opts);
        U.append(opts, TABS.find((x) => x[0] === tab)[3]());
        opts.scrollTop = sc;
        if (tab === 'id') { const ni = U.$('#char-name', opts); if (ni && document.activeElement !== ni && !name) setTimeout(() => ni.focus({ preventScroll: true }), 50); }
      };
      const confirm = async () => {
        name = (name || '').replace(/[<>]/g, '').trim();
        if (!name) { tab = 'id'; render(); UVM.audio.sfx('wrong'); UVM.ui.toast('Escribe el nombre de tu protagonista.', 'warn', 'user'); setTimeout(() => { const ni = U.$('#char-name'); if (ni) ni.focus(); }, 80); return; }
        cancelAnimationFrame(raf);
        UVM.audio.sfx('levelup');
        if (isNew) {
          UVM.store.newGame(name, app, level);
          UVM.ui.fade(() => UVM.game.startNew(), 300);
        } else {
          s.player.name = name.slice(0, 24); s.player.appearance = Object.assign({}, app);
          UVM.avatar.clearCache(); UVM.store.save('appearance'); UVM.bus.emit('appearance');
          UVM.ui.toast('Personaje actualizado. Tu progreso académico se conserva.', 'ok', 'check');
          if (mode === 'menu-edit') UVM.ui.fade(() => Scenes.menu());
          else UVM.ui.fade(() => UVM.game.returnFromCreator());
        }
      };
      const randomize = () => { const r = A.random('r' + Math.random()); Object.keys(r).forEach((k) => { const opt = O[k] && O[k].items.find((x) => x.id === r[k]); const lock = opt && opt.price && (isNew || A.isLocked(k, r[k])); if (!lock) app[k] = r[k]; }); UVM.audio.sfx('whoosh'); render(); };
      const back = () => { cancelAnimationFrame(raf); UVM.audio.sfx('back'); if (mode === 'game') UVM.ui.fade(() => UVM.game.returnFromCreator()); else UVM.ui.fade(() => Scenes.menu()); };
      U.append(scr, h('div.creator', [
        h('div.creator-stage', [
          h('div.stage-title', [h('div.k', isNew ? 'Nuevo juego · Paso 1' : 'Mi personaje'), h('h1', isNew ? 'Crea a tu protagonista' : 'Edita tu apariencia')]),
          h('div.stage-floor'), canvas,
          h('div.rotate-bar', [h('button.btn.icon.sm', { type: 'button', 'aria-label': 'Girar a la izquierda', on: { click: () => rotate(-1) } }, I('left', 16)), 'Girar', h('button.btn.icon.sm', { type: 'button', 'aria-label': 'Girar a la derecha', on: { click: () => rotate(1) } }, I('right', 16))]),
          poseBar
        ]),
        h('div.creator-side', [tabsEl, opts, h('div.creator-foot', [
          h('button.btn', { type: 'button', on: { click: back } }, [I('left', 16), 'Volver']),
          h('button.btn', { type: 'button', title: 'Apariencia aleatoria', on: { click: randomize } }, [I('dice', 16), 'Aleatorio']),
          h('button.btn.primary.grow#creator-confirm', { type: 'button', on: { click: confirm } }, [h('span.shine'), isNew ? 'Comenzar la aventura' : 'Guardar cambios', I('right', 16)])
        ])])
      ]));
      render();
      UVM.ui.showScreen('screen-creator');
      UVM.audio.playMusic('menu');
      draw();
    }
  });
})();
