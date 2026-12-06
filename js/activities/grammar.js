/* Grammar activities: Grammar Library lessons, Sentence Builder, Grammar Battle, Writing Studio */
(function () {
  'use strict';
  const U = UVM.util, h = U.h, I = (n, s) => UVM.icon(n, s || 18);
  const ACT = UVM.activities;
  const C = () => UVM.content;
  const lvl = () => UVM.store.state.player.englishLevel;
  const topicsNear = (extra) => C().grammar.filter((t) => t.level <= lvl() + (extra || 0));

  /* ================= GRAMMAR LIBRARY ================= */
  ACT.define('grammar', {
    title: 'Grammar Library', titleEs: 'Lecciones y práctica de gramática', icon: 'book', skill: 'grammar', theme: 'library', noIntro: true, wide: true, music: 'library',
    run(ctx) {
      const list = () => {
        const el = ctx.clear(); ctx.setProgress(0);
        el.appendChild(h('div.row.between', [h('div', [h('h1', { style: { marginBottom: '2px' } }, 'Grammar Library'), h('p.muted', { style: { margin: 0 } }, 'Cada tema incluye explicación, ejemplos, errores comunes, ejercicios y evaluación.')]), h('span.tag.comp', 'Contenido complementario original')]));
        [1, 2, 3, 4, 5].forEach((L) => {
          const ts = C().grammar.filter((t) => t.level === L);
          if (!ts.length) return;
          el.appendChild(h('h3', { style: { marginTop: '22px' } }, 'LEVEL ' + L + (L === lvl() ? ' · tu nivel' : '')));
          el.appendChild(h('div.unit-grid', ts.map((t) => {
            const m = UVM.adaptive.mastery('grammar:' + t.id), lv = UVM.adaptive.level('grammar:' + t.id);
            return h('div.unit-card', { tabindex: 0, role: 'button', on: { click: () => lesson(t), keydown: (e) => { if (e.key === 'Enter') lesson(t); } } }, [h('div.uc-n', t.titleEs), h('h3', t.title), h('div.small.muted', t.summary), h('div', { style: { marginTop: '10px' } }, UVM.ui.bar((m || 0) * 100, (m || 0) >= 0.85 ? 'ok' : '')), h('div.tiny.muted', m == null ? 'Sin práctica todavía' : lv.label + ' · ' + Math.round(m * 100) + '%')]);
          })));
        });
      };
      const lesson = (t) => {
        const el = ctx.clear(); UVM.audio.sfx('page');
        UVM.bus.emit('grammar:lesson', { id: t.id });
        el.appendChild(h('div.lesson', [
          h('button.btn.sm.ghost', { on: { click: list } }, [I('left', 14), 'Temas']),
          h('div.row.between', [h('div', [h('h1', { style: { margin: '8px 0 0' } }, t.title), h('div.muted', t.titleEs + ' · LEVEL ' + t.level)]), h('button.btn.primary', { on: { click: () => practice(t) } }, [I('pencil', 16), 'Practicar (' + t.exercises.length + ')'])]),
          h('p', { style: { marginTop: '14px', fontSize: '1.05em' } }, t.summary),
          h('h3', 'Estructura'), t.formulas.map((f) => h('div.formula', f)),
          h('h3', 'Notas clave'), h('ul', t.notes.map((n) => h('li', n))),
          h('h3', 'Ejemplos'), t.examples.map(([en, es]) => h('div.ex', [h('div.en', [en, ' ', UVM.ui.speakBtn(en)]), h('div.es', es)])),
          h('h3', 'Errores comunes'), t.mistakes.map(([w, r, n]) => h('div.mistake', [h('s', w), ' → ', h('b', r), h('div.tiny.muted', n)])),
          h('div.row.center', { style: { marginTop: '24px' } }, [h('button.btn', { on: { click: () => ACT.open('sentence', { topic: t.id, skipIntro: true }) } }, [I('puzzle', 16), 'Sentence Builder']), h('button.btn', { on: { click: () => ACT.open('battle', { topic: t.id }) } }, [I('sword', 16), 'Grammar Battle']), h('button.btn.primary', { on: { click: () => practice(t) } }, [I('pencil', 16), 'Practicar y evaluar'])])
        ]));
      };
      const practice = async (t) => {
        ctx.answers = 0; ctx.correct = 0; ctx.review = [];
        const ex = U.shuffle(t.exercises.map((e, i) => Object.assign({ idx: i }, e)));
        for (let i = 0; i < ex.length; i++) {
          ctx.setProgress(i / ex.length); ctx.setHud([ctx.chip('check', ctx.correct + '/' + i)]);
          const e = ex[i];
          const red = ctx.difficulty === 1 ? reduce(e) : { o: e.o, a: e.a };
          await ctx.mcq({ kicker: t.title, counter: (i + 1) + ' / ' + ex.length, prompt: e.q, options: red.o, answer: red.a, explain: e.e, skill: 'grammar:' + t.id, item: 'g:' + t.id + ':' + e.idx, hint: true });
        }
        ctx.finish({ title: 'Gramática · ' + t.title, extra: { topic: t.id }, message: 'Dominio actual de ' + t.title + ': ' + Math.round((UVM.adaptive.mastery('grammar:' + t.id) || 0) * 100) + '%.' });
      };
      const reduce = (e) => { const wrong = e.o.map((x, i) => i).filter((i) => i !== e.a); const keep = U.shuffle(wrong).slice(0, 2).concat([e.a]).sort(); return { o: keep.map((i) => e.o[i]), a: keep.indexOf(e.a) }; };
      if (ctx.params.topic && C().grammarById[ctx.params.topic]) lesson(C().grammarById[ctx.params.topic]); else list();
    }
  });

  /* ================= SENTENCE BUILDER ================= */
  ACT.define('sentence', {
    title: 'Sentence Builder', titleEs: 'Construye oraciones', icon: 'puzzle', skill: 'grammar', theme: 'library', kicker: 'Estructura',
    lead: 'Ordena las palabras para formar oraciones correctas. Entrena el orden sujeto–verbo–complemento, auxiliares y conectores.',
    objectives: ['Construir 6 oraciones gramaticalmente correctas.', 'Identificar la posición de auxiliares, adverbios y complementos.'],
    rules: ['Toca las palabras para colocarlas en orden; tócalas de nuevo para regresarlas.', 'Comprueba cuando la oración esté completa.', 'La pista coloca la siguiente palabra correcta (resta medio punto).', 'Reto: se agregan palabras señuelo.'],
    run(ctx) {
      const pool = [];
      const topics = ctx.params.topic ? [C().grammarById[ctx.params.topic]] : topicsNear(ctx.difficulty === 3 ? 1 : 0);
      topics.forEach((t) => t.sentences.forEach((s) => pool.push({ s, t })));
      const items = U.sample(pool, Math.min(6, pool.length));
      let i = 0, score = 0;
      const next = () => {
        if (i >= items.length) return ctx.finish({ score: Math.round(score), total: items.length });
        const { s, t } = items[i];
        ctx.setProgress(i / items.length); ctx.setHud([ctx.chip('star', Math.round(score * 10) / 10 + ' pts')]);
        const el = ctx.clear();
        const target = s.split(' ');
        const decoys = ctx.difficulty === 3 ? U.sample(['does', 'did', 'is', 'are', 'was', 'the', 'a', 'to', 'have', 'will'].filter((d) => !target.includes(d)), 2) : [];
        let tokens = U.shuffle(target.map((w, k) => ({ w, k })).concat(decoys.map((w) => ({ w, k: -1 }))));
        const placed = [];
        let hints = 0, checked = false;
        const t0 = Date.now();
        const slot = h('div.sb-slot', { 'aria-label': 'Tu oración' });
        const poolEl = h('div.sb-pool');
        const fb = h('div');
        const render = () => {
          U.clear(slot); U.clear(poolEl);
          placed.forEach((tk, idx) => slot.appendChild(h('button.token.placed', { type: 'button', on: { click: () => { if (checked) return; placed.splice(idx, 1); tokens.push(tk); UVM.audio.sfx('click'); render(); } } }, tk.w)));
          if (!placed.length) slot.appendChild(h('span.muted.small', 'Toca las palabras de abajo en el orden correcto…'));
          tokens.forEach((tk, idx) => poolEl.appendChild(h('button.token', { type: 'button', on: { click: () => { if (checked) return; tokens.splice(idx, 1); placed.push(tk); UVM.audio.sfx('click'); render(); } } }, tk.w)));
        };
        render();
        const check = () => {
          if (checked) return;
          const built = placed.map((p) => p.w).join(' ');
          const ok = U.answerKey(built) === U.answerKey(s);
          checked = true;
          slot.classList.add(ok ? 'ok' : 'bad'); UVM.audio.sfx(ok ? 'correct' : 'wrong');
          ctx.record('grammar:' + t.id, ok, { ms: Date.now() - t0, item: 'sb:' + U.answerKey(s), reviewText: built || '(vacío)', reviewAnswer: s + (/\?$/.test(s) ? '' : '.'), note: t.title });
          if (ok) score += Math.max(0.3, 1 - hints * 0.5);
          U.append(fb, h('div.feedback.' + (ok ? 'ok' : 'bad'), [h('div.fb-ico', I(ok ? 'check' : 'x', 16)), h('div', [h('b', ok ? '¡Oración correcta!' : 'Orden correcto:'), h('div.en', [s, ' ', UVM.ui.speakBtn(s)]), h('div.tiny.muted', 'Tema: ' + t.title + ' (' + t.titleEs + ')')])]));
          U.clear(actions).appendChild(h('button.btn.primary', { on: { click: () => { i++; next(); } } }, ['Continuar', I('right', 16)]));
        };
        const actions = h('div.act-actions', [
          h('button.btn', { on: { click: () => { if (checked) return; const k = placed.length; const want = target[k]; if (want == null) return; const ok = placed.every((p, j) => p.w === target[j]); if (!ok) { tokens = tokens.concat(placed.splice(0)); } const idx = tokens.findIndex((tk) => tk.w === target[placed.length]); if (idx >= 0) { placed.push(tokens.splice(idx, 1)[0]); hints++; UVM.audio.sfx('pickup'); render(); } } } }, [I('bulb', 16), 'Pista']),
          h('button.btn', { on: { click: () => { if (checked) return; tokens = tokens.concat(placed.splice(0)); render(); } } }, [I('refresh', 16), 'Reiniciar']),
          h('button.btn.primary', { on: { click: check } }, [I('check', 16), 'Comprobar'])]);
        el.appendChild(h('div.q-card', [h('div.q-kicker', [t.title, h('span.tag', (i + 1) + ' / ' + items.length)]), h('div.q-prompt', 'Ordena la oración'), h('div.q-help', /\?$/.test(s) || /^(do|does|did|is|are|can|have|has|what|where|when|how|why|who)\b/i.test(s) ? 'Es una pregunta.' : 'Es una oración afirmativa o negativa.'), slot, poolEl, fb, actions]));
        ctx.onKey((e) => { if (e.code === 'Enter' && !checked && placed.length) check(); });
      };
      next();
    }
  });

  /* ================= GRAMMAR BATTLE ================= */
  const FOES = {
    'present-simple': ['Routine Wraith', '#7fc3ff'], 'present-continuous': ['The Restless Echo', '#8be0b0'], 'past-simple': ['Phantom of Yesterday', '#d9b26b'],
    'past-continuous': ['The Interrupted Shade', '#c3aee6'], 'present-perfect': ['The Tense Chimera', '#e0233f'], 'future-forms': ['Oracle of Will', '#ffd98a'],
    'modal-verbs': ['Modal Golem', '#b8c4cc'], comparatives: ['Twin Titans', '#ff8a5b'], articles: ['Article Imp', '#a8d8c0'], prepositions: ['Preposition Specter', '#7fa3ff'],
    pronouns: ['Mirror Mimic', '#e2c6ff'], conditionals: ['The If-Hydra', '#ff6b81'], 'sentence-structure': ['Syntax Serpent', '#9fe0d0'], questions: ['The Riddler Owl', '#f2d39a']
  };
  ACT.define('battle', {
    title: 'Grammar Battle', titleEs: 'Duelo gramatical', icon: 'sword', skill: 'grammar', theme: 'battle', kicker: 'Arena de duelos', music: 'challenge',
    lead: 'Criaturas ficticias se alimentan de los errores gramaticales. Derrótalas respondiendo bien: cada acierto es un ataque.',
    objectives: ['Vencer al adversario antes de perder tu energía.', 'Aplicar reglas gramaticales con precisión bajo presión ligera.'],
    rules: ['Respuesta correcta: atacas (los aciertos seguidos hacen combo).', 'Respuesta incorrecta: el adversario te golpea.', 'Pergamino de pista: elimina dos opciones. Escudo: bloquea un golpe.', 'No hay límite de tiempo: la precisión importa más que la velocidad.'],
    extraIntroBtn(ctx) {
      const sel = h('select.input', { style: { maxWidth: '260px' }, 'aria-label': 'Adversario', on: { change: (e) => { ctx.params.topic = e.target.value; } } }, [h('option', { value: '' }, 'Adversario recomendado')].concat(C().grammar.map((t) => h('option', { value: t.id, selected: ctx.params.topic === t.id }, FOES[t.id][0] + ' · ' + t.title))));
      return sel;
    },
    run(ctx) {
      let topic = ctx.params.topic && C().grammarById[ctx.params.topic];
      if (!topic) { const weak = UVM.adaptive.weakGrammar(); topic = weak.length ? weak[0].t : U.pick(topicsNear(0)); }
      const [foeName, foeColor] = FOES[topic.id];
      const s = UVM.store.state;
      let hp = 100, combo = 0, shieldOn = false;
      const foeMax = [0, 100, 130, 160][ctx.difficulty] || 100; let foe = foeMax;
      const el = ctx.clear();
      const cv = h('canvas', { width: 900, height: 260 });
      const meHp = h('div.hp', h('i', { style: { width: '100%' } })), foeHp = h('div.hp', h('i', { style: { width: '100%' } }));
      const comboEl = h('div.combo');
      const arena = h('div.arena', [cv, h('div.fighter-hud.me', [h('div.nm', s.player.name), meHp]), h('div.fighter-hud.foe', [h('div.nm', foeName), foeHp]), comboEl]);
      const qWrap = h('div');
      const shieldBtn = h('button.btn.sm', { on: { click: () => { if (shieldOn) return; if (!UVM.achievements.useConsumable('shield')) return UVM.ui.toast('No tienes escudos. Cómpralos en la tienda.', 'warn', 'shield'); shieldOn = true; shieldBtn.disabled = true; UVM.audio.sfx('pickup'); UVM.ui.toast('Escudo activo: bloqueará el siguiente golpe.', 'ok', 'shield'); } } }, [I('shield', 14), 'Escudo (' + (s.inventory.consumables.shield || 0) + ')']);
      el.appendChild(h('div.battle', [arena, h('div.row.between', [h('div.small.muted', 'Tema: ' + topic.title + ' · ' + topic.titleEs), shieldBtn]), qWrap]));
      // animation state
      const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      const anim = { t: 0, meX: 0, foeX: 0, foeFlash: 0, meFlash: 0, parts: [], foeDead: 0, meDead: 0 };
      let raf;
      const loop = () => {
        anim.t += 1 / 60;
        g.clearRect(0, 0, 900, 260);
        // floor glow
        const gr = g.createRadialGradient(450, 260, 20, 450, 260, 420); gr.addColorStop(0, 'rgba(196,18,47,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 900, 260);
        // player
        const px = 200 + anim.meX, py = 230;
        g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(px, py, 34, 9, 0, 0, Math.PI * 2); g.fill();
        g.globalAlpha = 1 - anim.meDead;
        UVM.avatar.draw(g, s.player.appearance, px, py + Math.sin(anim.t * 3) * 2, 6, 'right', 0, anim.meX > 10 ? 'cheer' : 'stand');
        if (anim.meFlash > 0) { g.fillStyle = 'rgba(255,60,60,' + anim.meFlash + ')'; g.fillRect(px - 60, py - 170, 120, 170); anim.meFlash -= 0.05; }
        g.globalAlpha = 1;
        // foe (procedural phantom)
        const fx = 690 + anim.foeX, fy = 120 + Math.sin(anim.t * 2) * 8;
        g.globalAlpha = 1 - anim.foeDead;
        drawFoe(g, fx, fy, foeColor, anim.t, anim.foeFlash);
        g.globalAlpha = 1;
        if (anim.foeFlash > 0) anim.foeFlash -= 0.04;
        anim.meX *= 0.86; anim.foeX *= 0.86;
        anim.parts = anim.parts.filter((p) => (p.life -= 1 / 60) > 0);
        anim.parts.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.15; g.fillStyle = p.c; g.globalAlpha = Math.max(0, p.life); g.fillRect(p.x, p.y, 4, 4); g.globalAlpha = 1; });
        if (anim.foeDead > 0 && anim.foeDead < 1) anim.foeDead += 0.02;
        if (anim.meDead > 0 && anim.meDead < 1) anim.meDead += 0.02;
        raf = requestAnimationFrame(loop);
      };
      loop(); ctx.cleanup.push(() => cancelAnimationFrame(raf));
      const burst = (x, y, c) => { for (let k = 0; k < 26; k++) anim.parts.push({ x, y, vx: U.rand(-5, 5), vy: U.rand(-6, 2), c, life: U.rand(0.5, 1.1) }); };
      const exercises = U.shuffle(topic.exercises.map((e, i) => Object.assign({ idx: i }, e)).concat(C().grammar.filter((t) => t.id !== topic.id && Math.abs(t.level - topic.level) <= 1).flatMap((t) => t.exercises.slice(0, 2).map((e, i) => Object.assign({ idx: i, t: t.id }, e)))));
      let qi = 0;
      const round = async () => {
        if (foe <= 0 || hp <= 0 || qi >= exercises.length) {
          const won = foe <= 0;
          if (won) { s.stats.battleWins = (s.stats.battleWins || 0) + 1; anim.foeDead = 0.01; } else anim.meDead = hp <= 0 ? 0.01 : 0;
          await U.wait(1200);
          return ctx.finish({ extra: { won, topic: topic.id }, headline: won ? '¡Victoria!' : hp <= 0 ? 'Derrota' : 'Duelo terminado', sound: won ? 'victory' : 'defeat', message: won ? foeName + ' fue derrotado. Tu dominio de ' + topic.title + ' se fortaleció.' : 'El adversario resistió. Revisa la lección de ' + topic.title + ' y vuelve a intentarlo.', xpMult: won ? 1.3 : 0.8, extraBtn: h('button.btn', { on: { click: () => ACT.open('grammar', { topic: topic.id }) } }, [I('book', 16), 'Ver lección']) });
        }
        const e = exercises[qi++];
        ctx.setProgress(1 - foe / foeMax);
        comboEl.textContent = combo >= 2 ? 'COMBO ×' + combo : '';
        U.clear(qWrap);
        const r = await ctx.mcq({ container: qWrap, kicker: (e.t ? C().grammarById[e.t].title : topic.title), prompt: e.q, options: e.o, answer: e.a, explain: e.e, skill: 'grammar:' + (e.t || topic.id), item: 'g:' + (e.t || topic.id) + ':' + e.idx, hint: true, points: false, autoNext: 1500 });
        if (r.ok) {
          combo++;
          const dmg = 18 + Math.min(combo, 4) * 3 + ctx.difficulty * 2;
          foe = Math.max(0, foe - dmg); anim.meX = 80; anim.foeFlash = 1; UVM.audio.sfx('attack'); setTimeout(() => UVM.audio.sfx('hit'), 120);
          burst(690, 130, foeColor); arena.classList.remove('shake'); void arena.offsetWidth; arena.classList.add('shake');
          foeHp.firstChild.style.width = (foe / foeMax * 100) + '%';
          UVM.ui.floatText(window.innerWidth * 0.68, 180, '-' + dmg, 'xp');
        } else {
          combo = 0;
          if (shieldOn) { shieldOn = false; UVM.audio.sfx('confirm'); UVM.ui.toast('¡El escudo bloqueó el golpe!', 'ok', 'shield'); }
          else { const dmg = 14 + ctx.difficulty * 4; hp = Math.max(0, hp - dmg); anim.foeX = -90; anim.meFlash = 0.6; UVM.audio.sfx('hit'); burst(200, 150, '#ff6060'); meHp.firstChild.style.width = hp + '%'; }
        }
        round();
      };
      round();
    }
  });
  function drawFoe(g, x, y, col, t, flash) {
    const P = 6;
    g.save(); g.translate(x, y);
    const glow = g.createRadialGradient(0, 0, 10, 0, 0, 110); glow.addColorStop(0, U.color.rgba(col, 0.35)); glow.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = glow; g.fillRect(-120, -120, 240, 240);
    const body = flash > 0.5 ? '#ffffff' : col, dark = U.color.shade(col, -0.45);
    // pixel ghost body
    const rows = [[-4, 4], [-6, 6], [-7, 7], [-8, 8], [-8, 8], [-8, 8], [-8, 8], [-8, 8], [-8, 8], [-8, 8], [-8, 8]];
    rows.forEach(([a, b], r) => { g.fillStyle = r < 2 ? U.color.shade(body, 0.2) : body; g.fillRect(a * P, (r - 8) * P, (b - a) * P, P); });
    for (let k = -8; k < 8; k += 2) { const wob = Math.sin(t * 6 + k) > 0 ? 1 : 0; g.fillStyle = body; g.fillRect(k * P, 3 * P, P * 2, (1 + wob) * P); }
    g.fillStyle = dark; g.fillRect(-8 * P, 2 * P, 16 * P, P);
    // eyes
    g.fillStyle = '#120a10'; g.fillRect(-5 * P, -4 * P, 3 * P, 3 * P); g.fillRect(2 * P, -4 * P, 3 * P, 3 * P);
    g.fillStyle = '#fff'; g.fillRect(-4 * P, -4 * P, P, P); g.fillRect(3 * P, -4 * P, P, P);
    g.fillStyle = '#120a10'; g.fillRect(-2 * P, 0, 4 * P, P);
    // crown runes
    g.fillStyle = '#d9b26b'; g.fillRect(-3 * P, -10 * P, P, 2 * P); g.fillRect(0, -11 * P, P, 3 * P); g.fillRect(3 * P, -10 * P, P, 2 * P);
    g.restore();
  }

  /* ================= WRITING STUDIO ================= */
  ACT.define('writing', {
    title: 'Writing Studio', titleEs: 'Taller de escritura', icon: 'pencil', skill: 'writing', theme: 'library', kicker: 'Writing',
    lead: 'Completa oraciones, ordena palabras, corrige errores, responde preguntas y redacta párrafos breves.',
    source: 'Corrección local por respuestas esperadas y patrones. No es una IA ni una corrección semántica perfecta.',
    objectives: ['Producir oraciones correctas y textos cortos con estructuras específicas.', 'Detectar y corregir errores frecuentes.'],
    rules: ['Cada sesión tiene 5 tareas de distintos tipos.', 'En respuestas abiertas y párrafos se revisan requisitos concretos (conectores, tiempos verbales, extensión).', 'Siempre verás un modelo de respuesta para comparar.'],
    run(ctx) {
      const L = lvl() + (ctx.difficulty === 3 ? 1 : ctx.difficulty === 1 ? -1 : 0);
      const tasks = C().writing.filter((t) => t.level <= Math.max(1, L));
      const fixes = topicsNear(0).flatMap((t) => t.fix.map((f) => ({ type: 'fix', level: t.level, w: f.w, r: f.r, e: f.e, topic: t.id })));
      const orders = topicsNear(0).flatMap((t) => t.sentences.map((sn) => ({ type: 'order', s: sn, topic: t.id })));
      const pick = (arr, n) => U.sample(arr, n);
      const set = [].concat(pick(tasks.filter((t) => t.type === 'complete'), 1), pick(fixes, 1), pick(orders, 1), pick(tasks.filter((t) => t.type === 'answer'), 1), pick(tasks.filter((t) => t.type === (L >= 3 ? 'paragraph' : 'answer')), 1));
      let i = 0;
      const next = async () => {
        if (i >= set.length) return ctx.finish({ score: ctx.correct, total: ctx.answers });
        const t = set[i]; ctx.setProgress(i / set.length); ctx.setHud([ctx.chip('pencil', (i + 1) + '/' + set.length)]);
        const counter = (i + 1) + ' / ' + set.length;
        if (t.type === 'complete') {
          const blanks = t.blanks;
          await ctx.typed({ kicker: 'Completa la oración', counter, prompt: t.q, help: 'Escribe las palabras que faltan en orden, separadas por coma. Pista: ' + t.hint, placeholder: blanks.length > 1 ? 'palabra 1, palabra 2' : 'respuesta', skill: 'writing', item: 'wr:' + U.answerKey(t.q).slice(0, 30), explain: 'Modelo: ' + t.model,
            check: (v) => { const parts = v.split(/\s*[,;/]\s*/); const ok = blanks.length === parts.length ? blanks.every((acc, k) => U.matches(parts[k], acc)) : U.answerKey(v) === U.answerKey(blanks.map((b) => b[0]).join(' ')); return { ok, note: ok ? null : 'Esperado: ' + blanks.map((b) => b[0]).join(', ') }; } });
        } else if (t.type === 'fix') {
          await ctx.typed({ kicker: 'Corrige el error', counter, prompt: t.w, help: 'Reescribe la oración completa corregida.', accept: t.r, skill: 'grammar:' + t.topic, item: 'fix:' + U.answerKey(t.w), explain: t.e, reviewText: t.w });
        } else if (t.type === 'order') {
          const words = U.shuffle(t.s.split(' '));
          await ctx.typed({ kicker: 'Ordena las palabras y escríbelas', counter, prompt: words.join(' / '), help: 'Escribe la oración en el orden correcto (la puntuación final es opcional).', accept: [t.s, t.s + '.', t.s + '?'], skill: 'writing', item: 'ord:' + U.answerKey(t.s) });
        } else if (t.type === 'answer') {
          await ctx.typed({ kicker: 'Respuesta escrita', counter, prompt: t.prompt, multiline: true, placeholder: 'Escribe en inglés…', skill: 'writing', item: 'ans:' + U.answerKey(t.prompt).slice(0, 30), explain: 'Modelo: ' + t.model,
            check: (v) => { const k = ' ' + U.norm(v) + ' ', words = U.norm(v).split(' ').filter(Boolean).length; const pats = t.patterns.map((p) => new RegExp(p, 'i').test(k)); const ok = words >= t.minWords && pats.every(Boolean); return { ok, note: ok ? null : 'Revisa: ' + [words < t.minWords ? 'mínimo ' + t.minWords + ' palabras (llevas ' + words + ')' : null].concat(t.checks.filter((_, j) => !pats[j])).filter(Boolean).join(' · ') }; } });
        } else {
          // paragraph with live checklist
          await paragraph(ctx, t, counter);
        }
        i++; next();
      };
      next();
    }
  });
  function paragraph(ctx, t, counter) {
    return new Promise((resolve) => {
      const el = ctx.clear();
      const ta = h('textarea.input', { placeholder: 'Write your paragraph here…', style: { minHeight: '180px' }, spellcheck: false });
      const wc = h('span.tag', '0 palabras');
      const reqs = [{ label: 'Mínimo ' + t.minWords + ' palabras', test: (txt, n) => n >= t.minWords }].concat(t.require.map((r) => ({ label: r.label, test: (txt) => r.any.some((a) => (' ' + txt + ' ').includes(' ' + a)) })));
      const list = h('ul.writing-check', reqs.map((r) => h('li', [I('target', 16), r.label])));
      const fb = h('div'), actions = h('div.act-actions');
      const update = () => { const txt = U.norm(ta.value), n = txt.split(' ').filter(Boolean).length; wc.textContent = n + ' palabras'; reqs.forEach((r, k) => { const ok = r.test(txt, n); list.children[k].classList.toggle('ok', ok); list.children[k].firstChild.replaceWith(I(ok ? 'check' : 'target', 16)); }); };
      ta.addEventListener('input', update);
      const t0 = Date.now();
      const submit = () => {
        const txt = U.norm(ta.value), n = txt.split(' ').filter(Boolean).length;
        const met = reqs.filter((r) => r.test(txt, n)).length, ok = met === reqs.length;
        ctx.record('writing', ok, { ms: Date.now() - t0, item: 'par:' + U.answerKey(t.prompt).slice(0, 20), reviewText: t.prompt, reviewAnswer: 'Modelo: ' + t.model });
        UVM.audio.sfx(ok ? 'correct' : 'wrong'); ta.disabled = true;
        U.append(fb, h('div.feedback.' + (ok ? 'ok' : 'bad'), [h('div.fb-ico', I(ok ? 'check' : 'x', 16)), h('div', [h('b', ok ? 'Cumpliste todos los requisitos.' : 'Cumpliste ' + met + ' de ' + reqs.length + ' requisitos.'), h('div.small', [h('b', 'Modelo: '), h('span.en', t.model)]), h('div.tiny.muted', 'La revisión es local: verifica requisitos y conectores, no evalúa el sentido completo. Compara tu texto con el modelo o compártelo con tu profesor.')])]));
        U.clear(actions).appendChild(h('button.btn.primary', { on: { click: () => resolve(ok) } }, ['Continuar', I('right', 16)]));
      };
      actions.appendChild(h('button.btn.primary', { on: { click: () => { if (!ta.value.trim()) return ta.focus(); submit(); } } }, [I('check', 16), 'Entregar párrafo']));
      el.appendChild(h('div.q-card', [h('div.q-kicker', ['Redacción', h('span.tag', counter), wc]), h('div.q-prompt', t.prompt), ta, list, fb, actions]));
    });
  }
})();
