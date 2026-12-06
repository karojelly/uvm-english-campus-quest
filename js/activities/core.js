/* Activity framework: shared shell (intro → play → results), question widgets,
   answer recording (adaptive model + SRS + session), scoring and rewards. */
(function () {
  'use strict';
  const U = UVM.util, h = U.h, I = (n, s) => UVM.icon(n, s || 18);

  const ACT = (UVM.activities = {
    defs: {}, active: null,
    define(id, def) { def.id = id; this.defs[id] = def; },

    open(id, params) {
      const def = this.defs[id];
      if (!def) { console.warn('unknown activity', id); return; }
      if (this.active) this.close(true);
      UVM.ui.closeAllPanels();
      UVM.dialogue.close();
      const ctx = new Runner(def, params || {});
      this.active = ctx;
      ctx.mount();
      return ctx;
    },
    close(silent) {
      const a = this.active; if (!a) return;
      a.destroy();
      this.active = null;
      if (UVM.world.areaId) { const ar = UVM.areas[UVM.world.areaId]; UVM.audio.playMusic(ar.music || 'campus'); UVM.audio.ambient(ar.ambient || 'campus'); }
      if (!silent) UVM.audio.sfx('back');
      UVM.bus.emit('activity:close');
      UVM.hud && UVM.hud.refresh();
    }
  });

  class Runner {
    constructor(def, params) {
      this.def = def; this.params = params; this.answers = 0; this.correct = 0; this.review = []; this.started = Date.now(); this.finished = false; this.cleanup = [];
      this.difficulty = params.difficulty || this.suggestDifficulty();
    }
    suggestDifficulty() {
      const shift = this.def.skill ? UVM.adaptive.difficultyShift(this.def.skill) : 0;
      return U.clamp(2 + shift + (this.params.harder ? 1 : 0), 1, 3);
    }
    mount() {
      const def = this.def;
      this.progressEl = h('i');
      this.hudEl = h('div.act-hud');
      this.body = h('div.act-body');
      this.inner = h('div.act-inner' + (def.wide ? '.wide' : ''));
      this.body.appendChild(this.inner);
      this.layer = h('div.activity-layer' + (def.theme ? '.theme-' + def.theme : ''), { role: 'dialog', 'aria-label': def.title }, [
        h('div.act-top', [h('div.act-icon', I(def.icon || 'book', 20)), h('div', [h('h2', def.title), h('div.act-sub', def.titleEs || '')]), this.hudEl,
          h('button.btn.icon.ghost', { 'aria-label': 'Salir de la actividad', title: 'Salir (Esc)', on: { click: () => this.quit() } }, I('x', 20))]),
        h('div.act-progress', this.progressEl), this.body
      ]);
      U.$('#activity-root').appendChild(this.layer);
      UVM.audio.sfx('whoosh');
      if (def.music) UVM.audio.playMusic(def.music);
      if (def.noIntro || this.params.skipIntro) this.start(); else this.intro();
    }
    destroy() {
      this.cleanup.forEach((f) => { try { f(); } catch (e) {} });
      UVM.speech.stop();
      if (this.layer) this.layer.remove();
    }
    clear() { U.clear(this.inner); this.body.scrollTop = 0; return this.inner; }
    setProgress(f) { this.progressEl.style.width = U.clamp(f, 0, 1) * 100 + '%'; }
    setHud(nodes) { U.clear(this.hudEl); U.append(this.hudEl, nodes); }
    chip(icon, text) { return h('div.chip', [I(icon, 15), text]); }
    async quit() {
      if (this.finished || this.answers === 0 || await UVM.ui.confirm('Salir de la actividad', 'Tu progreso en esta ronda no se calificará, pero las respuestas ya dadas sí cuentan para tu aprendizaje. ¿Salir?', 'Salir')) ACT.close();
    }
    onKey(fn) { const off = UVM.bus.on('key', (e) => { if (ACT.active === this && !UVM.ui.anyPanel()) fn(e); }); this.cleanup.push(off); }

    /* ---------- Intro: objectives, rules, difficulty ---------- */
    intro() {
      const def = this.def, el = this.clear();
      const diffs = [[1, 'Básico', 'Menos opciones'], [2, 'Estándar', 'Equilibrado'], [3, 'Reto', 'Más exigente']];
      const pick = def.difficulty === false ? null : h('div.diff-pick', diffs.map(([v, l, s]) => h('button' + (this.difficulty === v ? '.on' : ''), { type: 'button', on: { click: (e) => { this.difficulty = v; U.$$('button', pick).forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); UVM.audio.sfx('click'); } } }, [l, h('small', s)])));
      const shift = def.skill ? UVM.adaptive.difficultyShift(def.skill) : 0;
      const m = def.skill ? UVM.adaptive.mastery(def.skill) : null;
      el.appendChild(h('div.act-intro.stagger', [
        h('div.hero', [h('div.tag.red', [I(def.icon, 13), def.kicker || 'Actividad']), h('h1', { style: { marginTop: '10px' } }, def.title), h('p.lead', def.lead || ''),
          def.source ? h('p.tiny', h('span.tag.comp', def.source)) : null,
          h('div.row', { style: { marginTop: '18px' } }, [h('button.btn.primary.lg', { on: { click: () => { UVM.audio.sfx('confirm'); this.start(); } } }, [h('span.shine'), I('play', 18), 'Comenzar']), def.extraIntroBtn ? def.extraIntroBtn(this) : null])]),
        h('div', [
          h('div.intro-block', [h('h4', [I('target', 14), 'Objetivos']), h('ul', (def.objectives || []).map((o) => h('li', o)))]),
          h('div.intro-block', [h('h4', [I('scroll', 14), 'Reglas']), h('ul', (def.rules || []).map((o) => h('li', o)))]),
          h('div.intro-block', [h('h4', [I('star', 14), 'Puntuación y recompensas']), h('ul', [h('li', def.scoring || 'Cada respuesta correcta suma puntos. Al terminar recibes XP y créditos según tu desempeño.'), h('li', 'Tus respuestas alimentan tu repaso espaciado y las recomendaciones del Orientador.')])]),
          pick ? h('div.intro-block', [h('h4', [I('layers', 14), 'Dificultad' + (shift ? ' · sugerida por tu desempeño' : '')]), pick, m != null ? h('p.tiny.muted', { style: { marginTop: '6px' } }, 'Tu dominio actual en esta habilidad: ' + Math.round(m * 100) + '%') : null]) : null
        ])
      ]));
    }
    start() {
      this.clear();
      this.qStart = Date.now();
      try { this.def.run(this); } catch (e) { console.error(e); UVM.ui.toast('Error en la actividad: ' + e.message, 'error'); }
    }

    /* ---------- Recording ---------- */
    record(skill, correct, opts) {
      opts = opts || {};
      this.answers++; if (correct) this.correct++;
      const ms = opts.ms != null ? opts.ms : Date.now() - (this.qStart || Date.now());
      UVM.adaptive.record(skill, correct, ms, opts.item || (opts.word ? 'w:' + opts.word : null));
      if (opts.word && UVM.content.byId[opts.word]) UVM.srs.fromActivity(opts.word, correct);
      if (!correct && opts.reviewText) this.review.push({ ok: false, q: opts.reviewText, a: opts.reviewAnswer || '', note: opts.note || '' });
      this.qStart = Date.now();
    }

    /* ---------- Multiple choice question ---------- */
    mcq(o) {
      return new Promise((resolve) => {
        const el = o.container || this.clear();
        const t0 = Date.now();
        this._lastAnswer = o.answer; this._lastTyped = null;
        let options = o.options.map((t, i) => ({ t, i }));
        if (o.shuffle !== false) options = U.shuffle(options);
        const fb = h('div');
        const actions = h('div.act-actions');
        const btns = [];
        const answer = (opt, btn) => {
          if (btns.some((b) => b.disabled && b.classList.contains('picked'))) return;
          btns.forEach((b) => { b.disabled = true; });
          btn.classList.add('picked');
          const ok = opt.i === o.answer;
          if (o.exam) {
            btn.style.borderColor = 'var(--fog)'; btn.style.background = 'rgba(255,255,255,.1)';
            UVM.audio.sfx('click');
            if (o.skill) this.record(o.skill, ok, { ms: Date.now() - t0, word: o.word, item: o.item, reviewText: o.reviewText || o.prompt, reviewAnswer: o.options[o.answer], note: o.explain });
            setTimeout(() => { off(); resolve({ ok, picked: opt.i }); }, 380);
            return;
          }
          btns.forEach((b) => { if (+b.dataset.i === o.answer) b.classList.add('correct'); else if (b !== btn) b.classList.add('dim'); });
          if (!ok) btn.classList.add('wrong');
          UVM.audio.sfx(ok ? 'correct' : 'wrong');
          if (ok) { const r = btn.getBoundingClientRect(); if (o.points !== false) UVM.ui.floatText(r.left + r.width / 2, r.top, '+' + (o.points || 10), 'xp'); }
          if (o.skill) this.record(o.skill, ok, { ms: Date.now() - t0, word: o.word, item: o.item, reviewText: o.reviewText || o.prompt, reviewAnswer: o.options[o.answer], note: o.explain });
          if (!o.silentFeedback) {
            U.append(fb, h('div.feedback.' + (ok ? 'ok' : 'bad'), [h('div.fb-ico', I(ok ? 'check' : 'x', 16)), h('div', [h('b', ok ? (o.okText || U.pick(['¡Correcto!', '¡Excelente!', '¡Muy bien!', 'Exacto.'])) : 'Respuesta correcta: ' + o.options[o.answer]), o.explain ? h('div.small', o.explain) : null])]));
          }
          if (o.after) o.after(ok, fb);
          if (o.autoNext) { setTimeout(() => resolve({ ok, picked: opt.i }), o.autoNext); return; }
          const nb = h('button.btn.primary', { on: { click: () => { off(); resolve({ ok, picked: opt.i }); } } }, [o.nextLabel || 'Continuar', I('right', 16)]);
          actions.appendChild(nb);
          if (!document.body.classList.contains('touch')) nb.focus({ preventScroll: true });
        };
        const grid = h('div.options' + (o.oneCol || o.options.some((x) => String(x).length > 38) ? '.one' : ''));
        options.forEach((opt, k) => {
          const b = h('button.opt', { type: 'button', dataset: { i: opt.i }, on: { click: () => answer(opt, b) } }, [h('span.k', String.fromCharCode(65 + k)), h('span', String(opt.t))]);
          btns.push(b); grid.appendChild(b);
        });
        const hintBtn = o.hint ? h('button.btn.sm.ghost', { on: { click: () => {
          if (!UVM.achievements.useConsumable('hint')) { UVM.ui.toast('No tienes pergaminos de pista. Cómpralos en la tienda.', 'warn', 'bulb'); return; }
          let removed = 0; U.shuffle(btns).forEach((b) => { if (removed < 2 && +b.dataset.i !== o.answer && !b.disabled) { b.disabled = true; b.classList.add('dim'); removed++; } });
          hintBtn.remove(); UVM.audio.sfx('pickup');
        } } }, [I('bulb', 14), 'Usar pista (' + (UVM.store.state.inventory.consumables.hint || 0) + ')']) : null;
        const card = h('div.q-card', [
          h('div.q-kicker', [o.kicker || '', o.counter ? h('span.tag', o.counter) : null, o.tag ? h('span.tag.comp', o.tag) : null]),
          h('div.q-prompt', [o.prompt, o.speak ? h('span', { style: { marginLeft: '10px' } }, UVM.ui.speakBtn(o.speak)) : null]),
          o.help ? h('div.q-help', o.help) : null,
          o.extra || null, grid, fb, h('div.row.between', [hintBtn || h('span'), actions])
        ]);
        el.appendChild(card);
        const off = UVM.bus.on('key', (e) => {
          if (ACT.active !== this || UVM.ui.anyPanel()) return;
          const k = { KeyA: 0, KeyB: 1, KeyC: 2, KeyD: 3, Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 }[e.code];
          if (k != null && btns[k] && !btns[k].disabled) btns[k].click();
          if (e.code === 'Enter' && actions.firstChild && document.activeElement !== actions.firstChild) { e.preventDefault(); actions.firstChild.click(); }
        });
        this.cleanup.push(off);
      });
    }

    /* ---------- Typed answer ---------- */
    typed(o) {
      return new Promise((resolve) => {
        const el = o.container || this.clear();
        const t0 = Date.now();
        this._lastTyped = { accept: o.accept, model: (o.explain || '').replace(/^Modelo: /, '') }; this._lastAnswer = null;
        const input = h(o.multiline ? 'textarea.input' : 'input.input', { placeholder: o.placeholder || 'Escribe tu respuesta en inglés…', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, 'aria-label': 'Respuesta' });
        const fb = h('div'), actions = h('div.act-actions');
        let done = false;
        const check = () => {
          if (done) return;
          const val = input.value.trim();
          if (!val) { input.focus(); return; }
          done = true; input.disabled = true;
          let ok, near = null;
          if (o.check) { const r = o.check(val); ok = r.ok; near = r.note; }
          else { ok = U.matches(val, o.accept); if (!ok) { const c = U.closest(val, o.accept); if (c.dist <= Math.max(1, Math.floor(U.answerKey(c.best).length / 12))) near = 'Casi: revisa la ortografía o un detalle. Esperado: "' + c.best + '"'; } }
          if (o.exam) {
            if (o.skill) this.record(o.skill, ok, { ms: Date.now() - t0, word: o.word, item: o.item, reviewText: o.reviewText || o.prompt, reviewAnswer: (o.accept || [])[0], note: o.explain });
            UVM.audio.sfx('click'); setTimeout(() => resolve({ ok, value: val }), 250); return;
          }
          UVM.audio.sfx(ok ? 'correct' : 'wrong');
          if (o.skill) this.record(o.skill, ok, { ms: Date.now() - t0, word: o.word, item: o.item, reviewText: o.reviewText || o.prompt, reviewAnswer: (o.accept || [])[0], note: o.explain });
          U.append(fb, h('div.feedback.' + (ok ? 'ok' : 'bad'), [h('div.fb-ico', I(ok ? 'check' : 'x', 16)), h('div', [h('b', ok ? '¡Correcto!' : (near || 'Respuesta esperada: ' + (o.accept || [''])[0])), (ok && o.accept && o.accept.length > 1 && !U.matches(val, o.accept[0])) ? h('div.small', 'También se acepta: ' + o.accept[0]) : null, o.explain ? h('div.small', o.explain) : null, h('div.tiny.muted', 'Corrección local por respuestas esperadas y patrones; no es una evaluación semántica completa.')])]));
          const nb = h('button.btn.primary', { on: { click: () => resolve({ ok, value: val }) } }, ['Continuar', I('right', 16)]);
          U.clear(actions).appendChild(nb); nb.focus({ preventScroll: true });
        };
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !o.multiline) { e.preventDefault(); check(); } });
        el.appendChild(h('div.q-card', [h('div.q-kicker', [o.kicker || '', o.counter ? h('span.tag', o.counter) : null]), h('div.q-prompt', [o.prompt, o.speak ? h('span', { style: { marginLeft: '10px' } }, UVM.ui.speakBtn(o.speak)) : null]), o.help ? h('div.q-help', o.help) : null, o.extra || null, input, fb, actions]));
        actions.appendChild(h('button.btn.primary', { on: { click: check } }, [I('check', 16), 'Comprobar']));
        setTimeout(() => input.focus({ preventScroll: true }), 50);
      });
    }

    /* ---------- Results & rewards ---------- */
    finish(r) {
      if (this.finished) return; this.finished = true;
      const def = this.def;
      const score = r.score != null ? r.score : this.correct, total = r.total != null ? r.total : this.answers;
      const actId = r.as || def.id;
      const pct = UVM.progress.activityDone(actId, r.title || def.title, score, total, r.extra);
      const s = UVM.store.state;
      const diffMult = [1, 1, 1.25, 1.5][this.difficulty] || 1;
      let xp = Math.round((15 + score * 7) * diffMult * (r.xpMult || 1));
      let coins = Math.round((6 + score * 2) * diffMult * (r.xpMult || 1));
      if (pct === 100 && total >= 3) { xp += 25; coins += 10; }
      const first = (s.stats.perActivity[actId] || {}).plays === 1;
      if (first) xp += 20;
      if (s.player.boost > 0) { xp = Math.round(xp * 1.2); s.player.boost--; }
      if (r.noReward) { xp = Math.round(xp * 0.3); coins = Math.round(coins * 0.3); }
      UVM.progress.addXP(xp); UVM.progress.addCoins(coins);
      if (UVM.study) UVM.study.onActivity(actId);
      UVM.bus.emit('activity:complete', Object.assign({ id: actId, pct, score, total }, r.extra || {}));
      UVM.store.save('activity');
      // UI
      const el = this.clear();
      this.setProgress(1);
      const grade = pct >= 90 ? ['Sobresaliente', 'victory'] : pct >= 70 ? ['¡Muy bien!', 'victory'] : pct >= 50 ? ['Buen intento', 'confirm'] : ['Sigue practicando', 'defeat'];
      UVM.audio.sfx(r.sound || grade[1]);
      if (pct >= 70) UVM.ui.confetti(pct >= 90 ? 90 : 50);
      const ring = UVM.ui.ring(pct / 100, 170, 11, pct >= 70 ? '#3fae7a' : pct >= 50 ? '#e0a24f' : '#e0233f');
      const reviewList = (r.review || this.review).slice(0, 12);
      el.appendChild(h('div.results.stagger', [
        h('div.grade-ring', [ring, h('div.val', [pct + '%', h('small', score + ' / ' + total)])]),
        h('h1', r.headline || grade[0]),
        h('p.muted', r.message || this.feedbackText(pct)),
        h('div.reward-row', [h('div.reward-pill', [I('spark', 18), '+' + xp + ' XP']), h('div.reward-pill', { style: { animationDelay: '.1s' } }, [I('coin', 18), '+' + coins + ' créditos']), first ? h('div.reward-pill', { style: { animationDelay: '.2s' } }, [I('star', 18), 'Primera vez +20 XP']) : null, s.player.boost >= 0 && r.boosted ? null : null]),
        r.extraNode || null,
        reviewList.length ? h('div.review-list', [h('h3', 'Aspectos a reforzar'), reviewList.map((x) => h('div.review-item' + (x.ok ? '.ok' : ''), [h('div.ri-ico', I(x.ok ? 'check' : 'x', 16)), h('div', [h('div', x.q), x.a ? h('div.small', [h('b', 'Correcto: '), x.a]) : null, x.note ? h('div.tiny.muted', x.note) : null])]))]) : null,
        h('div.row.center', { style: { marginTop: '22px' } }, [
          r.retry !== false ? h('button.btn', { on: { click: () => { ACT.open(def.id, Object.assign({}, this.params, { difficulty: this.difficulty })); } } }, [I('refresh', 16), 'Jugar otra vez']) : null,
          r.extraBtn || null,
          h('button.btn.primary', { on: { click: () => ACT.close() } }, ['Volver al campus', I('right', 16)])
        ])
      ]));
    }
    feedbackText(pct) {
      if (pct >= 90) return 'Dominas este contenido. El juego te propondrá retos más difíciles.';
      if (pct >= 70) return 'Buen desempeño. Repasa los puntos marcados para consolidar.';
      if (pct >= 50) return 'Vas por buen camino. Las palabras y temas fallados se programaron para repasarse pronto.';
      return 'Los errores son información valiosa: el sistema reforzará estos temas en tus próximas sesiones.';
    }
  }
  ACT.Runner = Runner;
})();
