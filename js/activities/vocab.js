/* Vocabulary activities: Tutor Station (gem-inspired explorer + unit quiz), Flashcards (SRS),
   Memory Cards, Word Hunt, Spelling Challenge */
(function () {
  'use strict';
  const U = UVM.util, h = U.h, I = (n, s) => UVM.icon(n, s || 18);
  const ACT = UVM.activities;
  const C = () => UVM.content;

  /* ---------- Question generator for words ---------- */
  const Q = (UVM.qgen = {
    vocab(w, type, diff) {
      const n = diff === 1 ? 3 : 4;
      const blank = (s) => { const re = new RegExp('\\b' + w.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w*', 'i'); return re.test(s) ? s.replace(re, '_____') : null; };
      if (type === 'example') { const b = blank(w.exEn); if (!b) type = 'def-en'; else { const d = C().distractors(w, n - 1, 'en'); return { kicker: 'Completa el ejemplo', prompt: b, help: w.exEs, options: [w.en].concat(d.map((x) => x.en)), answer: 0, explain: '"' + w.exEn + '"', word: w.id }; } }
      if (type === 'es-en') { const d = C().distractors(w, n - 1, 'en'); return { kicker: 'Español → Inglés', prompt: '¿Cómo se dice "' + w.es + '"?', options: [w.en].concat(d.map((x) => x.en)), answer: 0, explain: w.en + ' (' + w.pos + '): ' + w.defEs, word: w.id }; }
      if (type === 'def-en') { const d = C().distractors(w, n - 1, 'en'); return { kicker: 'Definición en inglés', prompt: w.defEn, options: [w.en].concat(d.map((x) => x.en)), answer: 0, explain: w.en + ' = ' + w.es + '. ' + w.defEs, word: w.id }; }
      if (type === 'def-es') { const d = C().distractors(w, n - 1, 'defEn'); return { kicker: 'Elige la definición correcta', prompt: w.en, speak: w.en, options: [w.defEn].concat(d.map((x) => x.defEn)), answer: 0, explain: w.defEs, word: w.id, oneCol: true }; }
      const d = C().distractors(w, n - 1, 'es');
      return { kicker: 'Inglés → Español', prompt: w.en, speak: w.en, help: w.pos, options: [w.es].concat(d.map((x) => x.es)), answer: 0, explain: w.exEn + ' — ' + w.exEs, word: w.id };
    }
  });

  /* ================= TUTOR STATION / VOCABULARY EXPLORER ================= */
  ACT.define('vocab', {
    title: 'Estación Tutor', titleEs: 'Vocabulary Explorer · inspirada en la gema personalizada', icon: 'book', skill: 'vocab', theme: 'lab', wide: true, noIntro: true, music: 'library',
    run(ctx) {
      const s = UVM.store.state;
      let level = (ctx.params.unitKey && C().unit(ctx.params.unitKey)) ? C().unit(ctx.params.unitKey).level : s.player.englishLevel;
      const units = () => {
        const el = ctx.clear(); ctx.setProgress(0); ctx.setHud([]);
        el.appendChild(h('div.row.between', { style: { marginBottom: '14px' } }, [h('div', [h('h1', { style: { marginBottom: '2px' } }, 'Elige tu nivel y unidad'), h('p.muted', { style: { margin: 0 } }, 'Como la gema del proyecto: nivel 1–5 → unidad → vocabulario con traducción, definiciones y ejemplos en ambos idiomas → cuestionario → retroalimentación → tarjetas de estudio.')]), h('span.tag.comp', 'Contenido complementario original')]));
        el.appendChild(h('div.level-pick', { style: { marginBottom: '18px' } }, [1, 2, 3, 4, 5].map((n) => h('button' + (n === level ? '.on' : ''), { type: 'button', on: { click: () => { level = n; UVM.audio.sfx('click'); units(); } } }, [h('b', n), h('span.tiny', 'LEVEL')]))));
        el.appendChild(h('div.unit-grid.stagger', C().unitsForLevel(level).map((u) => {
          const learned = u.words.filter((id) => { const c = s.srs[id]; return c && (c.st === 'learned' || c.st === 'review'); }).length;
          const seen = u.words.filter((id) => s.srs[id] && s.srs[id].s > 0).length;
          const inDeck = u.words.filter((id) => s.deck.includes(id)).length;
          return h('div.unit-card', { tabindex: 0, role: 'button', on: { click: () => unitView(u), keydown: (e) => { if (e.key === 'Enter') unitView(u); } } }, [
            h('div.uc-n', 'Level ' + u.level + ' · Unit ' + u.unit), h('h3', u.title), h('div.small.muted', u.titleEs + ' · ' + u.words.length + ' palabras'),
            h('div', { style: { margin: '10px 0 4px' } }, UVM.ui.bar(seen / u.words.length * 100)), h('div.tiny.muted', seen + ' vistas · ' + learned + ' consolidadas · ' + inDeck + ' en tu mazo'),
            u.source !== 'complementary' ? h('span.tag.ok', { style: { marginTop: '8px' } }, u.pack || 'Importada') : null
          ]);
        })));
      };
      const unitView = (u) => {
        s.lastUnit = { level: u.level, unit: u.unit };
        const el = ctx.clear(); UVM.audio.sfx('page');
        let studied = false;
        const markStudied = () => { if (!studied) { studied = true; UVM.bus.emit('vocab:studied', { unit: u.key }); } };
        const tm = setTimeout(markStudied, 15000); ctx.cleanup.push(() => clearTimeout(tm));
        const words = u.words.map((id) => C().byId[id]);
        const showEs = { v: UVM.store.settings.showTranslations };
        el.appendChild(h('div.row.between', { style: { marginBottom: '14px' } }, [
          h('div', [h('button.btn.sm.ghost', { on: { click: units } }, [I('left', 14), 'Unidades']), h('h1', { style: { margin: '6px 0 0' } }, 'Unit ' + u.unit + ': ' + u.title), h('p.muted', { style: { margin: 0 } }, 'Level ' + u.level + ' · ' + u.titleEs + ' · ' + words.length + ' palabras')]),
          h('div.row', [
            h('button.btn', { on: { click: () => { const n = UVM.srs.addToDeck(u.words); markStudied(); UVM.audio.sfx('confirm'); UVM.ui.toast(n ? n + ' tarjetas creadas en tu mazo.' : 'Estas palabras ya están en tu mazo.', 'ok', 'cards'); } } }, [I('cards', 16), 'Crear tarjetas de estudio']),
            h('button.btn.primary', { on: { click: () => { markStudied(); quiz(u); } } }, [I('clipboard', 16), 'Cuestionario de la unidad'])])]));
        el.appendChild(h('div.col.stagger', words.map((w) => h('div.word-card', [
          h('div.wc-head', [h('span.wc-word', w.en), UVM.ui.speakBtn(w.en, { audio: w.audio }), h('span.tag', w.pos), h('span.wc-es', w.es), h('span.tag' + (w.diff === 3 ? '.red' : w.diff === 2 ? '.warn' : '.ok'), ['', 'Fácil', 'Media', 'Difícil'][w.diff]), s.srs[w.id] ? h('span.tag', { title: 'Estado de repaso' }, { new: 'Nueva', learning: 'Aprendiendo', review: 'En revisión', learned: 'Aprendida', difficult: 'Difícil' }[s.srs[w.id].st]) : null]),
          h('div.wc-def', [h('div', [h('span.lbl', 'Definition (EN)'), w.defEn || '—']), h('div', [h('span.lbl', 'Definición (ES)'), w.defEs || '—'])]),
          h('div', { style: { marginTop: '10px', paddingLeft: '12px', borderLeft: '2px solid var(--red-bright)' } }, [h('div.en', [w.exEn, ' ', w.exEn ? UVM.ui.speakBtn(w.exEn) : null]), h('div.small.muted', w.exEs)]),
          h('div.tiny.muted', { style: { marginTop: '8px' } }, 'Unidad de procedencia: Level ' + w.level + ' · Unit ' + w.unit + ' (' + w.unitTitle + ') · ' + (w.source === 'complementary' ? 'contenido complementario' : 'paquete importado'))
        ]))));
        el.appendChild(h('div.row.center', { style: { marginTop: '20px' } }, [h('button.btn.primary.lg', { on: { click: () => { markStudied(); quiz(u); } } }, [h('span.shine'), 'He repasado el vocabulario: ir al cuestionario', I('right', 16)])]));
      };
      const quiz = async (u) => {
        const words = U.shuffle(u.words.map((id) => C().byId[id]));
        const types = ['en-es', 'es-en', 'def-en', 'example', 'def-es'];
        const n = Math.min(10, words.length);
        const wrong = [];
        ctx.answers = 0; ctx.correct = 0; ctx.review = [];
        for (let i = 0; i < n; i++) {
          ctx.setProgress(i / n);
          ctx.setHud([ctx.chip('check', ctx.correct + '/' + i)]);
          const q = Q.vocab(words[i], types[i % types.length], ctx.difficulty);
          const r = await ctx.mcq(Object.assign(q, { skill: 'vocab', counter: (i + 1) + ' / ' + n, reviewText: words[i].en + ' — ' + words[i].es }));
          if (!r.ok) wrong.push(words[i].id);
        }
        const btn = wrong.length ? h('button.btn', { on: { click: () => { const k = UVM.srs.addToDeck(wrong); UVM.ui.toast(k + ' palabras falladas agregadas a tus tarjetas.', 'ok', 'cards'); } } }, [I('cards', 16), 'Crear tarjetas con las falladas']) : null;
        ctx.finish({ as: 'vocab-quiz', title: 'Cuestionario · ' + u.title, score: ctx.correct, total: n, extraBtn: btn, message: wrong.length ? 'Aciertos: ' + ctx.correct + '. Palabras a reforzar: ' + wrong.map((id) => C().byId[id].en).join(', ') + '.' : 'Dominaste todas las palabras de la unidad.' });
      };
      if (ctx.params.unitKey && C().unit(ctx.params.unitKey)) unitView(C().unit(ctx.params.unitKey)); else units();
    }
  });

  /* ================= FLASHCARDS (spaced repetition) ================= */
  ACT.define('flashcards', {
    title: 'Flashcards', titleEs: 'Tarjetas con repetición espaciada', icon: 'cards', skill: 'vocab', theme: 'lab', noIntro: true, music: 'focus',
    run(ctx) {
      const s = UVM.store.state;
      const home = () => {
        const el = ctx.clear(); ctx.setProgress(0);
        const c = UVM.srs.counts(), d = UVM.srs.due();
        el.appendChild(h('h1', 'Tu mazo de estudio'));
        el.appendChild(h('p.muted', 'Las palabras difíciles aparecen con más frecuencia; las dominadas se revisan periódicamente. Algoritmo local inspirado en SM‑2.'));
        const stat = (v, l, cls) => h('div.card.stat', [h('b', { style: cls ? { color: cls } : null }, v), h('span', l)]);
        el.appendChild(h('div.grid3', [stat(d.due.length, 'Para repasar hoy', '#ffd98a'), stat(d.fresh.length, 'Nuevas de hoy'), stat(c.total, 'Total en el mazo'), stat(c.learned, 'Aprendidas', '#7fdcae'), stat(c.difficult, 'Difíciles', '#ff8a9b'), stat(c.learning + c.review, 'En proceso')]));
        const row = h('div.row.center', { style: { marginTop: '22px' } });
        if (d.queue.length) row.appendChild(h('button.btn.primary.lg', { on: { click: () => review(d.queue) } }, [h('span.shine'), I('play', 18), 'Repasar ' + d.queue.length + ' tarjetas']));
        if (c.difficult) row.appendChild(h('button.btn.lg', { on: { click: () => review(s.deck.filter((id) => s.srs[id] && s.srs[id].st === 'difficult')) } }, [I('flame', 18), 'Solo difíciles']));
        if (!d.queue.length && c.total) {
          el.appendChild(h('div.feedback.ok', [h('div.fb-ico', I('check', 16)), h('div', [h('b', '¡Estás al día!'), h('div.small', 'No hay tarjetas programadas para hoy. Puedes hacer un repaso libre (no altera tu calendario) o agregar palabras nuevas.')])]));
          row.appendChild(h('button.btn.primary.lg', { on: { click: () => { const ids = s.deck.filter((id) => C().byId[id]).sort((a, b) => ((s.srs[b] || {}).w || 0) - ((s.srs[a] || {}).w || 0)); review(U.shuffle(ids.slice(0, 30)).slice(0, 15), true); } } }, [h('span.shine'), I('refresh', 18), 'Repaso libre del mazo']));
        }
        const lvl = s.player.englishLevel;
        row.appendChild(h('button.btn.lg', { on: { click: () => { const ws = C().pickWords(10, { level: lvl }).map((w) => w.id); const n = UVM.srs.addToDeck(ws); UVM.ui.toast(n ? n + ' palabras nuevas agregadas.' : 'No hay palabras nuevas de tu nivel; prueba otro nivel o importa unidades.', n ? 'ok' : 'warn', 'cards'); home(); } } }, [I('plus', 18), 'Agregar 10 palabras de mi nivel']));
        el.appendChild(row);
        if (!c.total) el.appendChild(h('div.empty', 'Tu mazo está vacío. Crea tarjetas desde la Estación Tutor o agrega palabras de tu nivel.'));
        // Browse lists
        const tabs = [['all', 'Todas'], ['new', 'Pendientes'], ['difficult', 'Difíciles'], ['learned', 'Aprendidas']];
        const list = h('div.list', { style: { marginTop: '10px' } });
        const filt = (k) => { U.clear(list); s.deck.filter((id) => C().byId[id]).filter((id) => { const st = s.srs[id] ? s.srs[id].st : 'new'; return k === 'all' || st === k || (k === 'new' && st === 'learning'); }).slice(0, 120).forEach((id) => { const w = C().byId[id], cd = s.srs[id]; list.appendChild(h('div.list-item', [UVM.ui.speakBtn(w.en), h('div.grow', [h('b', w.en), h('span.muted', ' — ' + w.es)]), h('span.tiny.muted', cd && cd.s ? 'Próximo repaso: ' + (cd.d <= Date.now() ? 'hoy' : new Date(cd.d).toLocaleDateString()) : 'Nueva'), h('span.tag', cd ? { new: 'Nueva', learning: 'Aprendiendo', review: 'En revisión', learned: 'Aprendida', difficult: 'Difícil' }[cd.st] : 'Nueva')])); }); if (!list.children.length) list.appendChild(h('div.empty', 'Sin palabras en esta categoría.')); };
        const tabEl = h('div.tabs', { style: { padding: 0, marginTop: '26px' } }, tabs.map(([k, l], i) => h('button.tab' + (i === 0 ? '.on' : ''), { on: { click: (e) => { U.$$('.tab', tabEl).forEach((t) => t.classList.remove('on')); e.currentTarget.classList.add('on'); filt(k); } } }, l)));
        el.appendChild(tabEl); el.appendChild(list); filt(ctx.params.filter || 'all');
        if (ctx.params.filter === 'difficult' && c.difficult && !ctx._autostarted) { ctx._autostarted = true; review(s.deck.filter((id) => s.srs[id] && s.srs[id].st === 'difficult')); }
      };
      const review = (queue, free) => {
        queue = queue.slice(0, 40);
        let i = 0, good = 0;
        const reviewed = [];
        const next = () => {
          if (i >= queue.length) {
            return ctx.finish({ score: good, total: queue.length, title: free ? 'Repaso libre de flashcards' : 'Repaso de flashcards', retry: false, message: 'Repasaste ' + queue.length + ' tarjetas. ' + (queue.length - good) + ' se programaron para volver pronto.', review: reviewed.filter((r) => !r.ok).map((r) => ({ q: r.w.en, a: r.w.es })), extraBtn: h('button.btn', { on: { click: () => { ctx.finished = false; home(); } } }, [I('cards', 16), 'Ver mi mazo']) });
          }
          const w = C().byId[queue[i]];
          if (!w) { i++; return next(); }
          ctx.setProgress(i / queue.length); ctx.setHud([ctx.chip('cards', (i + 1) + '/' + queue.length)]);
          const el = ctx.clear();
          const t0 = Date.now();
          const card = h('div.flash', { tabindex: 0, role: 'button', 'aria-label': 'Tarjeta: ' + w.en + '. Pulsa para voltear.' }, [
            h('div.face.front', [h('div.fw', w.en), h('div.fpos', w.pos), h('div', { style: { marginTop: '14px' } }, UVM.ui.speakBtn(w.en, { audio: w.audio })), h('div.fhint', 'Toca o pulsa Espacio para voltear')]),
            h('div.face.back', [h('div.fes', w.es), h('div.fdef', w.defEn), h('div.fex', w.exEn), h('div.fext', w.exEs)])]);
          const grades = h('div.grade-row', { style: { visibility: 'hidden' } });
          const c = s.srs[w.id];
          const preview = (g) => { if (!c || !c.r) return ['10 min', '12 h', '1 día', '3 días'][g]; const i2 = g === 1 ? Math.max(1, Math.round(c.i * 1.2)) : g === 2 ? Math.round(c.i * c.e) : Math.round(c.i * c.e * 1.35); return g === 0 ? '10 min' : i2 + ' días'; };
          [[0, 'Otra vez', 'bad'], [1, 'Difícil', ''], [2, 'Bien', 'ok'], [3, 'Fácil', 'ok']].forEach(([g, l, cls]) => grades.appendChild(h('button.btn' + (cls ? '.' + cls : ''), { on: { click: () => { if (free) UVM.srs.fromActivity(w.id, g >= 2); else UVM.srs.grade(w.id, g); UVM.adaptive.record('vocab', g >= 2, Date.now() - t0, 'w:' + w.id); ctx.answers++; if (g >= 2) { good++; ctx.correct++; } reviewed.push({ w, ok: g >= 2 }); UVM.audio.sfx(g >= 2 ? 'correct' : 'flip'); i++; next(); } } }, [l, h('small', preview(g))])));
          const flip = () => { card.classList.toggle('flipped'); UVM.audio.sfx('flip'); grades.style.visibility = 'visible'; };
          card.addEventListener('click', flip);
          el.appendChild(h('div.flash-wrap', card)); el.appendChild(grades);
          el.appendChild(h('p.tiny.muted', { style: { textAlign: 'center', marginTop: '10px' } }, 'Atajos: Espacio voltear · 1 Otra vez · 2 Difícil · 3 Bien · 4 Fácil'));
          card.focus({ preventScroll: true });
        };
        ctx.onKey((e) => { if (e.code === 'Space') { const c = U.$('.flash', ctx.inner); if (c) { e.preventDefault(); c.click(); } } const k = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 }[e.code]; const g = U.$('.grade-row', ctx.inner); if (k != null && g && g.style.visibility === 'visible') g.children[k].click(); });
        next();
      };
      home();
    }
  });

  /* ================= MEMORY CARDS ================= */
  ACT.define('memory', {
    title: 'Memory Cards', titleEs: 'Memorama de vocabulario', icon: 'cards', skill: 'vocab', theme: 'lab', kicker: 'Vocabulary Lab',
    lead: 'Encuentra los pares palabra–traducción. Entrena tu memoria visual y tu velocidad de reconocimiento.',
    objectives: ['Relacionar cada palabra en inglés con su traducción.', 'Completar el tablero con el menor número de movimientos.'],
    rules: ['Voltea dos cartas por turno.', 'Si forman un par (inglés ↔ español) se quedan descubiertas.', 'Básico: 6 pares · Estándar: 8 · Reto: 10.'],
    scoring: 'Cada par encontrado al primer intento cuenta como acierto. Los errores repetidos programan la palabra para repaso.',
    run(ctx) {
      const pairs = [6, 6, 8, 10][ctx.difficulty];
      const words = C().pickWords(pairs);
      const cards = U.shuffle(words.flatMap((w) => [{ w, side: 'en' }, { w, side: 'es' }]));
      const el = ctx.clear();
      const cols = pairs <= 6 ? 4 : 5;
      const grid = h('div.mem-grid', { style: { gridTemplateColumns: 'repeat(' + cols + ', minmax(0, 1fr))', maxWidth: cols * 140 + 'px' } });
      let open = [], matched = 0, moves = 0, lock = false;
      const missed = new Set(), t0 = Date.now();
      const timer = ctx.chip('clock', '0 s'), mv = ctx.chip('refresh', '0 movimientos');
      ctx.setHud([mv, timer]);
      const iv = setInterval(() => { timer.lastChild.textContent = Math.round((Date.now() - t0) / 1000) + ' s'; }, 500); ctx.cleanup.push(() => clearInterval(iv));
      cards.forEach((c) => {
        const b = h('button.mem-card', { type: 'button', 'aria-label': 'Carta oculta' }, h('div.in', [h('div.f'), h('div.b' + (c.side === 'es' ? '.es' : ''), c.side === 'en' ? c.w.en : c.w.es)]));
        b.addEventListener('click', () => {
          if (lock || b.classList.contains('up') || b.classList.contains('matched')) return;
          b.classList.add('up'); b.setAttribute('aria-label', c.side === 'en' ? c.w.en : c.w.es); UVM.audio.sfx('flip');
          if (c.side === 'en') UVM.speech.speak(c.w.en, { rate: 1.05 });
          open.push({ b, c });
          if (open.length === 2) {
            moves++; mv.lastChild.textContent = moves + ' movimientos';
            const [a, d] = open; open = [];
            if (a.c.w.id === d.c.w.id && a.c.side !== d.c.side) {
              a.b.classList.add('matched'); d.b.classList.add('matched'); matched++; UVM.audio.sfx('correct');
              ctx.record('vocab', !missed.has(a.c.w.id), { word: a.c.w.id, ms: 3000, reviewText: a.c.w.en + ' — ' + a.c.w.es });
              ctx.setProgress(matched / pairs);
              if (matched === pairs) setTimeout(() => ctx.finish({ score: pairs - missed.size, total: pairs, message: 'Completaste el tablero en ' + moves + ' movimientos y ' + Math.round((Date.now() - t0) / 1000) + ' segundos.' }), 700);
            } else {
              lock = true; missed.add(a.c.w.id); missed.add(d.c.w.id);
              setTimeout(() => { a.b.classList.remove('up'); d.b.classList.remove('up'); a.b.setAttribute('aria-label', 'Carta oculta'); d.b.setAttribute('aria-label', 'Carta oculta'); lock = false; UVM.audio.sfx('flip'); }, 900);
            }
          }
        });
        grid.appendChild(b);
      });
      el.appendChild(grid);
      el.appendChild(h('p.tiny.muted', { style: { textAlign: 'center', marginTop: '14px' } }, 'Las cartas en rojo están en español. Al voltear una palabra en inglés escucharás su pronunciación.'));
    }
  });

  /* ================= WORD HUNT ================= */
  ACT.define('wordhunt', {
    title: 'Word Hunt', titleEs: 'Cacería de palabras', icon: 'search', skill: 'vocab', theme: 'lab', kicker: 'Vocabulary Lab', wide: true,
    lead: 'Las palabras están escondidas en el escenario entre objetos y señuelos. Lee la pista y encuentra la palabra correcta.',
    objectives: ['Reconocer palabras a partir de su significado.', 'Distinguir la palabra correcta entre señuelos parecidos.'],
    rules: ['Busca la palabra que corresponde a la pista resaltada.', 'Haz clic sobre ella en el escenario.', 'Tienes 120 segundos. Un clic equivocado resta tiempo (−5 s).', 'Básico: pistas en español · Reto: definiciones en inglés.'],
    run(ctx) {
      const n = [6, 6, 7, 8][ctx.difficulty];
      const words = C().pickWords(n);
      const decoys = C().pickWords(n + 6).filter((w) => !words.includes(w)).slice(0, ctx.difficulty + 4);
      const el = ctx.clear();
      const stage = h('div.hunt-stage');
      const cv = h('canvas', { width: 1280, height: 720 });
      stage.appendChild(cv);
      drawHuntScene(cv.getContext('2d'), U.pick(['library', 'board', 'desk']));
      const clues = h('div.hunt-clues');
      el.appendChild(stage); el.appendChild(clues);
      let cur = 0, found = 0, timeLeft = 120, done = false;
      const t0 = Date.now();
      const timer = ctx.chip('clock', '120 s'); ctx.setHud([timer, ctx.chip('search', '0/' + n)]);
      const positions = [];
      const place = () => { for (let k = 0; k < 40; k++) { const x = U.rand(8, 92), y = U.rand(10, 90); if (positions.every((p) => Math.abs(p.x - x) > 13 || Math.abs(p.y - y) > 9)) { positions.push({ x, y }); return { x, y }; } } return { x: U.rand(8, 92), y: U.rand(10, 90) }; };
      const all = U.shuffle(words.map((w) => ({ w, real: true })).concat(decoys.map((w) => ({ w, real: false }))));
      const colors = ['#d8cfb8', '#c9b48a', '#b8c4cc', '#e8e2d2', '#a8a196'];
      all.forEach((it) => {
        const p = place();
        const b = h('button.hunt-word', { type: 'button', style: { left: p.x + '%', top: p.y + '%', color: U.pick(colors), opacity: ctx.difficulty === 3 ? 0.62 : 0.78, fontSize: (ctx.difficulty === 3 ? U.rand(13, 17) : U.rand(15, 20)) + 'px', transform: 'translate(-50%,-50%) rotate(' + U.rand(-16, 16) + 'deg)' } }, it.w.en);
        b.addEventListener('click', () => {
          if (done) return;
          const target = words[cur];
          if (it.w.id === target.id) {
            b.classList.add('found'); UVM.audio.sfx('pickup'); found++;
            ctx.record('vocab', true, { word: target.id });
            cur++; renderClues(); ctx.setProgress(cur / n); ctx.hudEl.lastChild.lastChild.textContent = found + '/' + n;
            if (cur >= n) end();
          } else {
            b.classList.remove('miss'); void b.offsetWidth; b.classList.add('miss'); UVM.audio.sfx('wrong'); timeLeft -= 5;
            ctx.record('vocab', false, { word: target.id, reviewText: clueText(target), reviewAnswer: target.en });
          }
        });
        stage.appendChild(b);
      });
      const clueText = (w) => ctx.difficulty === 3 ? w.defEn : ctx.difficulty === 2 && w.diff > 1 ? w.es + ' · ' + w.defEn : w.es;
      const renderClues = () => { U.clear(clues); words.forEach((w, i) => clues.appendChild(h('div.hunt-clue' + (i === cur ? '.cur' : i < cur ? '.done' : ''), [i === cur ? I('search', 14) : null, ' ', clueText(w)]))); };
      renderClues();
      const end = () => { if (done) return; done = true; clearInterval(iv); words.slice(cur).forEach((w) => ctx.record('vocab', false, { word: w.id, reviewText: clueText(w), reviewAnswer: w.en })); setTimeout(() => ctx.finish({ score: found, total: n, message: 'Encontraste ' + found + ' de ' + n + ' palabras en ' + Math.round((Date.now() - t0) / 1000) + ' s.' }), 600); };
      const iv = setInterval(() => { timeLeft -= 0.5; timer.lastChild.textContent = Math.max(0, Math.ceil(timeLeft)) + ' s'; if (timeLeft <= 10 && timeLeft % 1 === 0) UVM.audio.sfx('tick'); if (timeLeft <= 0) end(); }, 500);
      ctx.cleanup.push(() => clearInterval(iv));
    }
  });
  function drawHuntScene(c, kind) {
    const R = (x, y, w, hh, col) => { c.fillStyle = col; c.fillRect(x, y, w, hh); };
    const g = c.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, kind === 'board' ? '#3a2a1c' : '#2a1f18'); g.addColorStop(1, '#16110d');
    c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
    const rnd = U.seeded(kind + Date.now());
    if (kind === 'board') {
      R(40, 40, 1200, 640, '#8a6a42');
      for (let i = 0; i < 2000; i++) R(40 + rnd() * 1200, 40 + rnd() * 640, 3, 3, rnd() < 0.5 ? '#7a5c38' : '#9a7a50');
      for (let i = 0; i < 34; i++) { const x = 60 + rnd() * 1100, y = 60 + rnd() * 560, w = 80 + rnd() * 120, hh = 60 + rnd() * 90; c.save(); c.translate(x + w / 2, y + hh / 2); c.rotate((rnd() - 0.5) * 0.3); R(-w / 2, -hh / 2, w, hh, ['#f2efe8', '#ffe08a', '#ffb3c0', '#a8d8c0', '#b8d4ff'][Math.floor(rnd() * 5)]); for (let l = 0; l < 4; l++) R(-w / 2 + 10, -hh / 2 + 14 + l * 12, w * (0.4 + rnd() * 0.4), 3, 'rgba(0,0,0,.18)'); R(-4, -hh / 2 - 4, 8, 8, '#c4122f'); c.restore(); }
    } else if (kind === 'library') {
      for (let s = 0; s < 5; s++) { R(0, 40 + s * 140, 1280, 14, '#3a2418'); for (let x = 0; x < 1280;) { const w = 16 + rnd() * 22, hh = 70 + rnd() * 50; R(x, 40 + s * 140 - hh, w - 2, hh, ['#6a1020', '#2c3e57', '#2f5a3a', '#8a6a3a', '#4a2a4a', '#3a3a44', '#7a3a22'][Math.floor(rnd() * 7)]); R(x + 3, 40 + s * 140 - hh + 10, w - 8, 3, 'rgba(217,178,107,.5)'); x += w; } }
      c.fillStyle = 'rgba(255,210,140,.12)'; c.beginPath(); c.arc(640, 200, 520, 0, Math.PI * 2); c.fill();
    } else {
      R(0, 0, 1280, 720, '#4a3020'); for (let y = 0; y < 720; y += 36) R(0, y, 1280, 2, '#3a2418');
      for (let i = 0; i < 26; i++) { const x = rnd() * 1180, y = rnd() * 640; c.save(); c.translate(x, y); c.rotate((rnd() - 0.5) * 0.8); const t = rnd(); if (t < 0.4) { R(0, 0, 150, 200, '#f4efe2'); for (let l = 0; l < 10; l++) R(14, 18 + l * 16, 100 + rnd() * 20, 3, 'rgba(0,0,0,.15)'); } else if (t < 0.6) { R(0, 0, 160, 110, ['#8a0c21', '#2c3e57', '#2f6b4f'][Math.floor(rnd() * 3)]); R(8, 8, 144, 4, '#d9b26b'); } else if (t < 0.8) { c.fillStyle = '#e8e2d2'; c.beginPath(); c.arc(40, 40, 40, 0, Math.PI * 2); c.fill(); c.fillStyle = '#5a3a22'; c.beginPath(); c.arc(40, 40, 30, 0, Math.PI * 2); c.fill(); } else { R(0, 0, 200, 14, '#c9a15b'); R(190, 0, 20, 14, '#1a1a1f'); } c.restore(); }
    }
    const v = c.createRadialGradient(640, 360, 200, 640, 360, 760); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = v; c.fillRect(0, 0, 1280, 720);
  }

  /* ================= SPELLING ================= */
  ACT.define('spelling', {
    title: 'Spelling Challenge', titleEs: 'Reto de ortografía', icon: 'keyboard', skill: 'spelling', theme: 'lab', kicker: 'Dictado',
    lead: 'Escucha la palabra, lee su significado y escríbela correctamente en inglés.',
    objectives: ['Escribir correctamente palabras del vocabulario.', 'Relacionar pronunciación, significado y escritura.'],
    rules: ['Puedes escuchar la palabra las veces que quieras (voz del sistema).', 'Las pistas revelan letras pero reducen tu puntuación.', 'Si no hay voz disponible, usa el significado y la definición.'],
    run(ctx) {
      const n = 8;
      const words = C().pickWords(n).filter((w) => w.en.length <= 22);
      let i = 0, score = 0;
      const next = async () => {
        if (i >= words.length) return ctx.finish({ score: Math.round(score), total: words.length });
        const w = words[i]; ctx.setProgress(i / words.length); ctx.setHud([ctx.chip('star', Math.round(score) + ' pts')]);
        const el = ctx.clear();
        let hints = 0;
        const letters = h('div.letter-hints');
        const drawHints = () => { U.clear(letters); w.en.split('').forEach((ch, k) => letters.appendChild(h('span' + (ch === ' ' || ch === '-' || k < hints ? '.shown' : ''), ch === ' ' ? '·' : ch === '-' ? '-' : k < hints ? ch : ''))); };
        drawHints();
        const hintBtn = h('button.btn.sm', { on: { click: () => { if (hints < w.en.length - 1) { hints++; drawHints(); UVM.audio.sfx('tick'); } } } }, [I('bulb', 14), 'Revelar letra']);
        if (ctx.difficulty < 3) setTimeout(() => UVM.speech.speak(w.en, { rate: 0.9, audio: w.audio }), 300);
        const r = await ctx.typed({ kicker: 'Palabra ' + (i + 1) + ' de ' + words.length, prompt: w.es, help: (ctx.difficulty === 1 ? w.defEs : w.defEn) + ' · (' + w.pos + ')', speak: w.en, accept: [w.en], word: w.id, skill: 'spelling', placeholder: 'Escribe la palabra…', extra: h('div', [letters, h('div.row.center', hintBtn)]), reviewText: w.es, container: el });
        if (r.ok) score += Math.max(0.4, 1 - hints * 0.15);
        i++; next();
      };
      next();
    }
  });
})();
