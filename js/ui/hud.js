/* In-game HUD: profile card, currencies, quest tracker, dock, minimap, prompts */
(function () {
  'use strict';
  const U = UVM.util, h = U.h;

  const HUD = (UVM.hud = {
    root: null,
    build() {
      const scr = U.$('#screen-game');
      U.$$('.hud', scr).forEach((n) => n.remove());
      const dockBtn = (icon, tip, key, fn, id) => h('button.dock-btn', { type: 'button', 'aria-label': tip, id: id || null, on: { click: () => { UVM.audio.sfx('click'); fn(); } } }, [UVM.icon(icon, 22), h('span.key', key), h('span.tip', tip + (key ? ' (' + key + ')' : ''))]);
      this.avatarBox = h('div.hud-avatar');
      this.nameEl = h('div.hud-name'); this.metaEl = h('div.hud-meta');
      this.xpBar = h('div.bar.hud-xp', h('i'));
      this.coinEl = h('span'); this.streakEl = h('span'); this.studyEl = h('span');
      this.questK = h('div.hq-k'); this.questT = h('div.hq-t'); this.questD = h('div.hq-d');
      this.prompt = h('div.interact-prompt', { on: { click: () => UVM.world.interact() } }, [h('kbd', 'E'), h('span')]);
      this.area = h('div.hud-area', [h('div.k'), h('div.t'), h('div.l')]);
      this.mini = h('canvas', { width: 216, height: 162 });
      this.saveInd = h('div.save-indicator', [UVM.icon('refresh', 14), 'Guardado']);
      this.questBadge = h('span.badge', { style: { display: 'none' } });
      this.cardBadge = h('span.badge', { style: { display: 'none' } });
      const questBtn = dockBtn('scroll', 'Misiones', 'Q', () => UVM.panels.quests(), 'dock-quests'); questBtn.appendChild(this.questBadge);
      const cardBtn = dockBtn('cards', 'Flashcards', 'F', () => UVM.activities.open('flashcards'), 'dock-cards'); cardBtn.appendChild(this.cardBadge);
      const root = h('div.hud', [
        h('div.hud-top', [
          h('div.hud-profile', { title: 'Perfil (P)', on: { click: () => UVM.panels.profile() } }, [this.avatarBox, h('div', [this.nameEl, this.metaEl, this.xpBar])]),
          h('div.hud-chips', [
            h('div.chip', { title: 'Créditos' }, [UVM.icon('coin', 16), this.coinEl]),
            h('div.chip.streak', { title: 'Racha de días' }, [UVM.icon('flame', 16), this.streakEl]),
            h('div.chip.study', { title: 'Estudio efectivo de hoy / meta' }, [UVM.icon('clock', 16), this.studyEl])
          ]),
          h('div.hud-quest', { on: { click: () => UVM.panels.quests() } }, [this.questK, this.questT, this.questD])
        ]),
        this.area, this.prompt, this.saveInd,
        h('div.minimap', { title: 'Mapa (M)', on: { click: () => UVM.panels.map() } }, this.mini),
        h('div.hud-dock', [
          dockBtn('map', 'Mapa', 'M', () => UVM.panels.map(), 'dock-map'), questBtn,
          dockBtn('bag', 'Inventario', 'I', () => UVM.panels.inventory(), 'dock-inv'), cardBtn,
          h('div.dock-sep'),
          dockBtn('user', 'Perfil y estadísticas', 'P', () => UVM.panels.profile(), 'dock-profile'),
          dockBtn('shirt', 'Mi personaje', 'C', () => UVM.game.editCharacter(), 'dock-char'),
          dockBtn('clock', 'Sesión de estudio', 'T', () => UVM.activities.open('study'), 'dock-study'),
          dockBtn('settings', 'Menú', 'Esc', () => UVM.panels.pause(), 'dock-menu')
        ]),
        h('div.touch-controls', [h('div.joystick', h('div.knob')), h('button.action-btn', { type: 'button', on: { click: () => UVM.world.interact() } }, 'E')])
      ]);
      scr.appendChild(root);
      this.root = root;
      UVM.input.joystick(U.$('.joystick', root));
      this.refresh();
      if (!this._bound) {
        this._bound = true;
        ['xp', 'coins', 'levelup', 'quest:update', 'streak', 'saved', 'appearance', 'word:review', 'deck:add', 'chapter:complete'].forEach((ev) => UVM.bus.on(ev, () => this.refresh()));
        UVM.bus.on('saved', (r) => { if (r === 'tick') return; this.saveInd.classList.add('on'); clearTimeout(this._st); this._st = setTimeout(() => this.saveInd.classList.remove('on'), 1200); });
        UVM.bus.on('levelup', (d) => { UVM.audio.sfx('levelup'); UVM.ui.banner('Nivel ' + d.level, UVM.progress.rank(d.level).es, '+' + d.bonus + ' créditos de bonificación'); UVM.ui.confetti(60); });
      }
    },
    refresh() {
      const s = UVM.store.state; if (!s || !this.root) return;
      const p = s.player, lp = UVM.progress.levelProgress();
      U.clear(this.avatarBox).appendChild(UVM.avatar.canvas(p.appearance, 3, 'down'));
      this.nameEl.textContent = p.name;
      this.metaEl.textContent = 'Nv. ' + p.level + ' · ' + UVM.progress.rank().es + ' · English L' + p.englishLevel;
      this.xpBar.firstChild.style.width = Math.round(lp.pct * 100) + '%';
      this.coinEl.textContent = p.coins;
      this.streakEl.textContent = s.streak.current + (s.streak.current === 1 ? ' día' : ' días');
      const g = UVM.quests.studyGoalStatus();
      this.studyEl.textContent = Math.floor(g.studied / 60) + '/' + s.goals.dailyMinutes + ' min';
      const q = UVM.quests.currentObjectiveText();
      U.clear(this.questK).append(UVM.icon('flag', 12), q.k);
      this.questT.textContent = q.t; this.questD.textContent = q.d;
      const pend = UVM.quests.pendingClaims();
      this.questBadge.style.display = pend ? 'grid' : 'none'; this.questBadge.textContent = pend;
      const due = UVM.srs.counts().due;
      this.cardBadge.style.display = due ? 'grid' : 'none'; this.cardBadge.textContent = due > 99 ? '99+' : due;
    },
    areaTitle(t, k) {
      const a = this.area; if (!a) return;
      a.classList.remove('show'); void a.offsetWidth;
      a.querySelector('.k').textContent = k; a.querySelector('.t').textContent = t;
      a.classList.add('show');
    },
    updatePrompt(t) {
      const el = this.prompt; if (!el) return;
      const W = UVM.world;
      if (!t || UVM.dialogue.active || UVM.dialogue.busy || UVM.ui.anyPanel() || UVM.activities.active || W.cutscene) { el.classList.remove('show'); return; }
      const x = W.vw / 2 + (t.x * 16 - W.cam.x) * W.S, y = W.vh / 2 + (t.y * 16 - W.cam.y) * W.S;
      el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px';
      el.lastChild.textContent = t.label;
      el.firstChild.textContent = document.body.classList.contains('touch') ? 'Tap' : 'E';
      if (!el.classList.contains('show')) el.classList.add('show');
    },
    drawMinimap() {
      const c = this.mini; if (!c || !UVM.world.map) return;
      const ctx = c.getContext('2d'), W = UVM.world, m = W.map;
      ctx.clearRect(0, 0, c.width, c.height);
      if (m.outdoor) {
        if (!this._miniBase) this._miniBase = HUD.renderMapBase(3);
        ctx.drawImage(this._miniBase, 0, 0, c.width, c.height);
        const sx = c.width / m.w, sy = c.height / m.h;
        const tgt = UVM.game.objectiveArea();
        if (tgt && UVM.areas[tgt] && UVM.areas[tgt].door) { const d = UVM.areas[tgt].door, pulse = 3 + Math.sin(W.time * 4) * 1.5; ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc((d.x + 1) * sx, (d.y + 0.5) * sy, pulse + 3, 0, Math.PI * 2); ctx.stroke(); }
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(W.player.x * sx, W.player.y * sy, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e0233f'; ctx.beginPath(); ctx.arc(W.player.x * sx, W.player.y * sy, 2, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#17171b'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(m.ground, 0, 0, m.w * 16, m.h * 16, 8, 8, c.width - 16, c.height - 16);
        const sx = (c.width - 16) / m.w, sy = (c.height - 16) / m.h;
        ctx.fillStyle = '#e0233f'; ctx.beginPath(); ctx.arc(8 + W.player.x * sx, 8 + W.player.y * sy, 4, 0, Math.PI * 2); ctx.fill();
      }
    },
    renderMapBase(scale) {
      const W = UVM.world, m = W.buildCampus();
      const c = document.createElement('canvas'); c.width = m.w * scale; c.height = m.h * scale;
      const ctx = c.getContext('2d');
      const col = { 0: '#33482b', 1: '#8f897f', 2: '#b3ab9c', 3: '#2e5a74', 4: '#5a3a2a', 5: '#22381f', 6: '#555', 7: '#3a3633', 8: '#8f897f' };
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { ctx.fillStyle = col[m.tiles[y * m.w + x]] || '#333'; ctx.fillRect(x * scale, y * scale, scale, scale); }
      m.props.forEach((p) => { if (p.type === 'tree') { ctx.fillStyle = p.kind === 'jacaranda' ? '#6a4ea3' : '#2a4d30'; ctx.fillRect((p.x - 1) * scale, (p.y - 2) * scale, 2 * scale, 2 * scale); } });
      UVM.areaOrder.forEach((id) => {
        const a = UVM.areas[id], b = a.b, un = UVM.quests.isUnlocked(id);
        ctx.fillStyle = un ? (UVM.areaColors[id] || '#c4122f') : '#3a3a44';
        ctx.fillRect(b.x * scale, b.y * scale, b.w * scale, b.h * scale);
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(b.x * scale, (b.y + b.h - 1) * scale, b.w * scale, scale);
        ctx.fillStyle = un ? '#fff' : '#888'; ctx.font = '700 ' + (scale * 3.2) + 'px DM Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(a.letter, (b.x + b.w / 2) * scale, (b.y + b.h / 2 - 0.5) * scale);
      });
      return c;
    },
    invalidateMap() { this._miniBase = null; }
  });
  UVM.bus.on('chapter:complete', () => HUD.invalidateMap());
  UVM.bus.on('settings', () => HUD.invalidateMap());
})();
