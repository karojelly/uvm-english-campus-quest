/* Examinations (practice, midterm, final) and the Intensive Study Session system */
(function () {
  'use strict';
  const U = UVM.util, h = U.h, I = (n, s) => UVM.icon(n, s || 18);
  const ACT = UVM.activities;
  const C = () => UVM.content;
  const lvl = () => UVM.store.state.player.englishLevel;

  /* ================= EXAMS ================= */
  const VARIANTS = {
    practice: { title: 'Examen de práctica', vocab: 5, grammar: 5, reading: 2, listening: 2, writing: 1, critical: 0, pass: 60 },
    midterm: { title: 'Evaluación Parcial', vocab: 6, grammar: 6, reading: 3, listening: 2, writing: 2, critical: 1, pass: 60 },
    final: { title: 'Examen Final', vocab: 8, grammar: 8, reading: 4, listening: 3, writing: 3, critical: 2, pass: 70 }
  };
  const SEC = { vocab: 'Vocabulario', grammar: 'Gramática', reading: 'Reading', listening: 'Listening', writing: 'Writing', critical: 'Pensamiento crítico' };

  ACT.define('exam', {
    title: 'Examination Arena', titleEs: 'Evaluaciones', icon: 'clipboard', kicker: 'Examination Arena', difficulty: false, theme: 'battle', music: 'focus',
    lead: 'Evaluación global: vocabulario, gramática, reading, listening, writing y pensamiento crítico. Sin retroalimentación hasta el final, como un examen real.',
    objectives: ['Demostrar lo aprendido en todas las habilidades.', 'Identificar fortalezas y temas a reforzar.'],
    rules: ['Práctica: 15 preguntas, aprueba con 60%.', 'Evaluación Parcial: 20 preguntas, aprueba con 60%.', 'Examen Final: 28 preguntas, aprueba con 70% (requiere aprobar la Parcial).', 'No hay límite de tiempo; puedes escuchar el audio y ver la transcripción.'],
    scoring: 'Al final verás tu calificación por sección y un repaso de errores. Aprobar el Examen Final otorga un certificado del juego.',
    extraIntroBtn(ctx) {
      const sel = h('select.input', { style: { maxWidth: '240px' }, 'aria-label': 'Tipo de evaluación', on: { change: (e) => { ctx.params.variant = e.target.value; } } }, Object.keys(VARIANTS).map((k) => h('option', { value: k, selected: (ctx.params.variant || 'practice') === k }, VARIANTS[k].title)));
      return sel;
    },
    run(ctx) {
      const s = UVM.store.state;
      const variant = ctx.params.variant || 'practice';
      const V = VARIANTS[variant];
      if (variant === 'final' && !(s.inventory.keyItems.includes('exam-pass') || UVM.store.settings.freeMode || s.world.chapter >= 10)) {
        const el = ctx.clear();
        el.appendChild(h('div.empty', [h('h2', 'Examen Final bloqueado'), h('p', 'Necesitas el Pase al examen final: aprueba la Evaluación Parcial (Capítulo 9).'), h('button.btn.primary', { on: { click: () => ACT.open('exam', { variant: 'midterm' }) } }, 'Ir a la Evaluación Parcial')]));
        return;
      }
      const L = Math.max(lvl(), variant === 'final' ? Math.min(5, lvl() + 1) : lvl());
      const items = [];
      C().pickWords(V.vocab, { level: lvl() }).forEach((w, k) => items.push({ sec: 'vocab', q: UVM.qgen.vocab(w, ['en-es', 'es-en', 'def-en', 'example'][k % 4], 2) }));
      U.sample(C().grammar.filter((t) => t.level <= L).flatMap((t) => t.exercises.map((e, i) => ({ t, e, i }))), V.grammar).forEach(({ t, e, i }) => items.push({ sec: 'grammar', q: { kicker: t.title, prompt: e.q, options: e.o, answer: e.a, explain: e.e, item: 'g:' + t.id + ':' + i, skillKey: 'grammar:' + t.id } }));
      const cs = U.pick(C().reading.filter((r) => r.level <= L).slice(-4));
      const lt = U.pick(C().listening.filter((r) => r.level <= L).slice(-4));
      const wr = U.sample(C().typed.filter((t) => t.level <= L), V.writing);
      const cr = U.sample(C().aicompare, V.critical);
      const total = items.length + V.reading + V.listening + wr.length + cr.length;
      const secScore = {}; Object.keys(SEC).forEach((k) => (secScore[k] = { ok: 0, n: 0 }));
      const review = [];
      let n = 0;
      const step = () => { ctx.setProgress(n / total); ctx.setHud([ctx.chip('clipboard', (n + 1) + ' / ' + total)]); };
      const mark = (sec, ok, q, a) => { secScore[sec].n++; if (ok) secScore[sec].ok++; else review.push({ q: '[' + SEC[sec] + '] ' + q, a }); n++; };
      (async () => {
        // Vocabulary + grammar
        for (const it of U.shuffle(items)) {
          step();
          const r = await ctx.mcq(Object.assign({}, it.q, { exam: true, counter: (n + 1) + ' / ' + total, kicker: SEC[it.sec] + ' · ' + (it.q.kicker || ''), skill: it.q.skillKey || 'vocab' }));
          mark(it.sec, r.ok, it.q.prompt, it.q.options[it.q.answer]);
        }
        // Reading
        if (cs && V.reading) {
          const text = h('div.case-file', { style: { marginBottom: '16px' } }, [h('h2', cs.title), h('div.text', cs.text.map((p) => h('p', p)))]);
          for (const q of cs.questions.slice(0, V.reading)) {
            step(); const el = ctx.clear(); el.appendChild(text);
            const r = await ctx.mcq({ container: el, exam: true, kicker: 'Reading · ' + cs.title, counter: (n + 1) + ' / ' + total, prompt: q.q, options: q.o, answer: q.a, skill: 'reading', item: 'rd:' + cs.id, oneCol: true, shuffle: q.type !== 'tf' });
            mark('reading', r.ok, q.q, q.o[q.a]);
          }
        }
        // Listening
        if (lt && V.listening) {
          for (const q of lt.questions.slice(0, V.listening)) {
            step(); const el = ctx.clear();
            const tr = h('div.transcript', { style: { display: UVM.store.settings.transcriptAlways || !UVM.speech.available() ? 'block' : 'none' } }, lt.lines.map(([sp, t]) => h('p', [h('span.spk', lt.speakers[sp].label), t])));
            el.appendChild(h('div.player', [h('button.play-big', { 'aria-label': 'Reproducir', on: { click: async () => { for (const [sp, t] of lt.lines) { const c = lt.speakers[sp]; await UVM.speech.speak(t, { voice: c.voice, pitch: c.pitch }); } } } }, I('play', 30)), h('div.grow', [h('b', 'Listening · ' + lt.title), h('div.small.muted', 'Escucha la conversación y responde.')]), h('button.btn.sm', { on: { click: () => { tr.style.display = tr.style.display === 'none' ? 'block' : 'none'; } } }, [I('eye', 14), 'Transcripción'])]));
            el.appendChild(tr);
            const r = await ctx.mcq({ container: el, exam: true, kicker: 'Listening', counter: (n + 1) + ' / ' + total, prompt: q.q, options: q.o, answer: q.a, skill: 'listening', item: 'lis:' + lt.id });
            mark('listening', r.ok, q.q, q.o[q.a]);
          }
        }
        // Writing (translation)
        for (const t of wr) { step(); const r = await ctx.typed({ exam: true, kicker: 'Writing · traduce al inglés', counter: (n + 1) + ' / ' + total, prompt: t.es, accept: t.accept, skill: 'writing', item: 'ty:' + U.answerKey(t.es).slice(0, 30) }); mark('writing', r.ok, t.es, t.accept[0]); }
        // Critical thinking
        for (const c of cr) {
          step(); const el = ctx.clear();
          el.appendChild(h('div.term', '> ' + c.prompt)); el.appendChild(h('div.compare', [h('div.resp', [h('h4', 'Respuesta A'), h('p', c.A)]), h('div.resp', [h('h4', 'Respuesta B'), h('p', c.B)])]));
          const r = await ctx.mcq({ container: el, exam: true, kicker: 'Pensamiento crítico', counter: (n + 1) + ' / ' + total, prompt: '¿Qué respuesta es correcta?', options: ['Respuesta A', 'Respuesta B'], answer: c.correct === 'A' ? 0 : 1, shuffle: false, skill: 'critical' });
          mark('critical', r.ok, c.prompt, 'Respuesta ' + c.correct + ': ' + c.error);
        }
        const score = Object.values(secScore).reduce((a, x) => a + x.ok, 0);
        const pct = Math.round(score / total * 100), passed = pct >= V.pass;
        const breakdown = h('div.chart-box', { style: { textAlign: 'left', marginTop: '10px' } }, [h('h4', 'Resultados por sección'), UVM.panels.Charts.hbars(Object.keys(SEC).filter((k) => secScore[k].n).map((k) => ({ l: SEC[k], v: secScore[k].ok / secScore[k].n, t: secScore[k].ok + '/' + secScore[k].n, cls: secScore[k].ok / secScore[k].n >= 0.7 ? 'ok' : '' })))]);
        const cert = variant === 'final' && passed ? h('div.cert', { style: { marginTop: '20px' } }, [h('div.tiny', { style: { letterSpacing: '.3em' } }, 'UVM ENGLISH: THE CAMPUS QUEST'), h('h1', 'Certificate of Completion'), h('div', 'This certifies that'), h('div.nm', s.player.name), h('div', 'has passed the Final Examination with a score of ' + pct + '%.'), h('div.small', { style: { marginTop: '12px' } }, 'Campus Coyoacán · ' + new Date().toLocaleDateString()), h('div.tiny', { style: { marginTop: '10px', opacity: 0.7 } }, 'Certificado del juego · no es un documento académico oficial')]) : null;
        ctx.finish({ score, total, title: V.title, review, extra: { variant, passed }, headline: passed ? (variant === 'final' ? '¡Aprobaste el Examen Final!' : 'Aprobado') : 'No aprobado (' + V.pass + '% requerido)', sound: passed ? 'victory' : 'defeat', xpMult: variant === 'final' ? 2 : variant === 'midterm' ? 1.5 : 1, extraNode: h('div', [breakdown, cert]), message: passed ? 'Excelente preparación. Revisa las secciones más bajas para seguir mejorando.' : 'Repasa las secciones marcadas y vuelve a intentarlo. Puedes presentar las veces que quieras.' });
      })();
    }
  });

  /* ================= STUDY SESSION SYSTEM ================= */
  const GOALS = { vocab: 'Repaso de vocabulario', grammar: 'Gramática', mixed: 'Práctica mixta', skills: 'Reading y listening' };
  const ST = (UVM.study = {
    cur: null,
    start(cfg) {
      this.cur = { start: Date.now(), dur: cfg.min * 60, min: cfg.min, goal: cfg.goal, goalLabel: GOALS[cfg.goal] + ' · ' + cfg.min + ' min', breaks: cfg.breaks, elapsed: 0, studied: 0, focusSince: 0, onBreak: false, breakLeft: 0, paused: false, answers: 0, correct: 0, words: new Set(), activities: [], errors: {}, items: {} };
      UVM.audio.sfx('bell');
      UVM.bus.emit('session:start', this.cur);
    },
    active() { return !!this.cur; },
    tick(dt) {
      const c = this.cur; if (!c || c.paused) return;
      if (c.onBreak) { c.breakLeft -= dt; if (c.breakLeft <= 0) { c.onBreak = false; UVM.audio.sfx('bell'); UVM.ui.toast('Fin del descanso. ¡De vuelta al enfoque!', 'info', 'clock'); } return; }
      c.elapsed += dt; c.focusSince += dt;
      if (ACT.active && UVM.input.idleSeconds() < 90 && document.visibilityState === 'visible') c.studied += dt;
      if (c.breaks && c.focusSince >= 25 * 60 && c.dur - c.elapsed > 4 * 60) { c.focusSince = 0; c.onBreak = true; c.breakLeft = 5 * 60; UVM.audio.sfx('bell'); UVM.ui.toast('Descanso de 5 minutos: estírate, toma agua. Puedes saltarlo.', 'gold', 'coffee'); }
      if (c.elapsed >= c.dur) this.end(true);
    },
    onAnswer(skill, correct, item) {
      const c = this.cur; if (!c || c.onBreak) return;
      c.answers++; if (correct) c.correct++;
      if (!correct) { const k = skill.split(':')[0]; c.errors[k] = (c.errors[k] || 0) + 1; if (skill.includes(':')) c.errors[skill] = (c.errors[skill] || 0) + 1; }
      if (item && item.startsWith('w:')) c.words.add(item.slice(2));
    },
    onActivity(id) { if (this.cur && id !== 'study') this.cur.activities.push(id); },
    end(completed) {
      const c = this.cur; if (!c) return null;
      this.cur = null;
      const sum = { start: c.start, duration: Math.round(c.elapsed), studied: Math.round(c.studied), planned: c.dur, goal: c.goal, goalLabel: c.goalLabel, answers: c.answers, correct: c.correct, accuracy: U.pct(c.correct, c.answers), words: c.words.size, activities: c.activities.length, activityIds: c.activities, errors: c.errors, completed: !!completed };
      const s = UVM.store.state;
      s.sessions.push(sum); if (s.sessions.length > 100) s.sessions.shift();
      if (completed) { UVM.progress.addXP(40 + c.min * 2); UVM.progress.addCoins(15 + c.min); UVM.bus.emit('session:complete', sum); }
      UVM.store.save('session');
      UVM.audio.sfx(completed ? 'victory' : 'confirm');
      this.lastSummary = sum;
      if (ACT.active && ACT.active.def.id === 'study') ACT.active.showSummary(sum);
      else ACT.open('study', { summary: sum });
      return sum;
    },
    summaryNode(sum) {
      const errs = Object.entries(sum.errors).filter(([k]) => !k.includes(':')).sort((a, b) => b[1] - a[1]);
      const topics = Object.entries(sum.errors).filter(([k]) => k.startsWith('grammar:')).sort((a, b) => b[1] - a[1]).map(([k]) => C().grammarById[k.split(':')[1]]).filter(Boolean);
      const recs = UVM.adaptive.recommendations().slice(0, 3);
      const stat = (v, l) => h('div.card.stat', [h('b', v), h('span', l)]);
      return h('div.stagger', [
        h('div.grid3', [stat(U.fmtTime(sum.duration), 'Tiempo de sesión'), stat(U.fmtTime(sum.studied), 'Estudio efectivo'), stat(sum.words, 'Palabras repasadas'), stat(sum.activities, 'Actividades completadas'), stat(sum.accuracy + '%', 'Precisión (' + sum.answers + ' resp.)'), stat(sum.completed ? 'Completa' : 'Parcial', 'Estado')]),
        h('div.grid2', { style: { marginTop: '12px' } }, [
          h('div.chart-box', [h('h4', 'Errores frecuentes'), errs.length ? h('div.list', errs.map(([k, v]) => h('div.list-item', [h('div.li-ico', I('x')), h('div.grow', UVM.adaptive.SKILLS[k] || k), h('span.tag.red', v)]))) : h('div.empty', 'Sin errores registrados. ¡Excelente!'),
            topics.length ? h('div', [h('h4', { style: { marginTop: '12px' } }, 'Temas que requieren refuerzo'), h('div.row', topics.map((t) => h('button.btn.sm', { on: { click: () => ACT.open('grammar', { topic: t.id }) } }, t.title)))]) : null]),
          h('div.chart-box', [h('h4', 'Recomendaciones para la siguiente sesión'), h('div.list', recs.map((r) => h('div.list-item', [h('div.li-ico', I(r.icon)), h('div.grow.small', r.text), h('button.btn.sm', { on: { click: () => ACT.open(r.act, r.params) } }, 'Ir')])))])])
      ]);
    }
  });

  ACT.define('study', {
    title: 'Study Lounge', titleEs: 'Sesión de estudio sin distracciones', icon: 'clock', theme: 'focus', noIntro: true, music: 'focus',
    run(ctx) {
      ctx.showSummary = (sum) => {
        const el = ctx.clear(); ctx.setProgress(1); ctx.setHud([]);
        el.appendChild(h('div.results', [h('h1', sum.completed ? 'Sesión completada' : 'Sesión finalizada'), h('p.muted', sum.goalLabel + (sum.completed ? ' · +' + (40 + Math.round(sum.planned / 60) * 2) + ' XP' : ''))]));
        el.appendChild(ST.summaryNode(sum));
        el.appendChild(h('div.row.center', { style: { marginTop: '20px' } }, [h('button.btn', { on: { click: () => config() } }, [I('refresh', 16), 'Nueva sesión']), h('button.btn.primary', { on: { click: () => ACT.close() } }, ['Volver al campus', I('right', 16)])]));
        if (sum.completed) UVM.ui.confetti(60);
      };
      const config = () => {
        const el = ctx.clear(); ctx.setProgress(0);
        let min = 25, goal = 'mixed', breaks = true;
        const durs = h('div.diff-pick', [15, 25, 45, 60].map((m) => h('button' + (m === min ? '.on' : ''), { type: 'button', on: { click: (e) => { min = m; U.$$('button', durs).forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); UVM.audio.sfx('click'); } } }, [h('b', { style: { fontSize: '1.4em' } }, m), h('small', 'minutos')])));
        const goals = h('div.diff-pick', Object.keys(GOALS).map((g) => h('button' + (g === goal ? '.on' : ''), { type: 'button', on: { click: (e) => { goal = g; U.$$('button', goals).forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); UVM.audio.sfx('click'); } } }, GOALS[g])));
        const last = UVM.store.state.sessions.slice(-1)[0];
        el.appendChild(h('div.act-intro', [
          h('div.hero', [h('div.tag.red', [I('clock', 13), 'Estudio intensivo']), h('h1', { style: { marginTop: '10px' } }, 'Sesión de estudio'), h('p.lead', 'Un espacio sin distracciones: temporizador, tareas encadenadas según tu objetivo y un resumen con recomendaciones al terminar.'),
            h('div.intro-block', [h('h4', 'Duración'), durs]), h('div.intro-block', [h('h4', 'Objetivo'), goals]),
            h('div.setting-row', [h('div.lbl', ['Descansos opcionales', h('small', '5 minutos cada 25 de enfoque (sesiones de 45 y 60 min); puedes saltarlos')]), UVM.ui.toggle(breaks, (v) => { breaks = v; }, 'Descansos')]),
            h('button.btn.primary.lg', { style: { marginTop: '16px' }, on: { click: () => { ST.start({ min, goal, breaks }); running(); } } }, [h('span.shine'), I('play', 18), 'Comenzar sesión'])]),
          h('div', [h('div.intro-block', [h('h4', [I('info', 14), 'Cómo funciona']), h('ul', [h('li', 'El temporizador corre mientras la sesión está activa (puedes pausarla).'), h('li', 'El "estudio efectivo" solo cuenta cuando respondes actividades con interacción reciente.'), h('li', 'Puedes abrir cualquier actividad del campus: la sesión sigue registrando tu progreso.'), h('li', 'Al terminar verás tiempo, palabras, actividades, precisión, errores y recomendaciones.')])]),
            last ? h('div.chart-box', [h('h4', 'Última sesión'), h('div.small', U.fmtTime(last.studied) + ' de estudio efectivo · ' + last.accuracy + '% de precisión · ' + new Date(last.start).toLocaleDateString())]) : null])
        ]));
      };
      const running = () => {
        const el = ctx.clear();
        const c = ST.cur;
        const ring = UVM.ui.ring(0, 240, 12, '#7fc3ff');
        const tEl = h('span'), stEl = h('small');
        const taskWrap = h('div', { style: { marginTop: '18px' } });
        const pauseBtn = h('button.btn', { on: { click: () => { c.paused = !c.paused; pauseBtn.lastChild.textContent = c.paused ? 'Reanudar' : 'Pausar'; UVM.audio.sfx('click'); } } }, [I('clock', 16), h('span', 'Pausar')]);
        const skipBtn = h('button.btn', { style: { display: 'none' }, on: { click: () => { c.onBreak = false; c.breakLeft = 0; UVM.audio.sfx('click'); } } }, [I('right', 16), 'Saltar descanso']);
        el.appendChild(h('div.focus-timer', [h('div.ring', [ring, h('div.t', h('div', [tEl, stEl]))]), h('div.small.muted', { style: { marginTop: '8px' } }, c.goalLabel),
          h('div.row.center', { style: { marginTop: '12px' } }, [pauseBtn, skipBtn, h('button.btn.bad', { on: { click: async () => { if (await UVM.ui.confirm('Terminar sesión', 'La sesión se guardará como parcial si no alcanzaste el tiempo planeado. ¿Terminar?', 'Terminar')) ST.end(c.elapsed >= c.dur * 0.98); } } }, [I('flag', 16), 'Terminar'])]),
          h('div.row.center', { style: { marginTop: '10px' } }, [['flashcards', 'Flashcards', 'cards'], ['grammar', 'Gramática', 'book'], ['reading', 'Reading', 'search'], ['listening', 'Listening', 'headphones'], ['writing', 'Writing', 'pencil']].map(([id, l, ic]) => h('button.btn.sm.ghost', { on: { click: () => ACT.open(id) } }, [I(ic, 14), l])))]));
        el.appendChild(taskWrap);
        const upd = () => {
          if (!ST.cur) return;
          const left = c.onBreak ? c.breakLeft : c.dur - c.elapsed;
          tEl.textContent = U.fmtClock(left);
          stEl.textContent = c.paused ? 'En pausa' : c.onBreak ? 'Descanso' : 'Enfoque · ' + U.fmtTime(c.studied) + ' efectivos';
          ring._set(c.onBreak ? 1 - c.breakLeft / 300 : c.elapsed / c.dur);
          ctx.setProgress(c.elapsed / c.dur);
          skipBtn.style.display = c.onBreak ? '' : 'none';
          taskWrap.style.opacity = c.onBreak || c.paused ? 0.35 : 1; taskWrap.style.pointerEvents = c.onBreak || c.paused ? 'none' : '';
        };
        const iv = setInterval(upd, 250); ctx.cleanup.push(() => clearInterval(iv)); upd();
        // endless chain of quick tasks
        const task = async () => {
          if (!ST.cur || ACT.active !== ctx) return;
          U.clear(taskWrap);
          const g = c.goal === 'mixed' ? U.pick(['vocab', 'grammar', 'vocab', 'translation']) : c.goal === 'skills' ? U.pick(['vocab', 'grammar']) : c.goal;
          if (g === 'grammar') {
            const ts = C().grammar.filter((t) => t.level <= lvl()); const t = U.pick(UVM.adaptive.weakGrammar().length && Math.random() < 0.6 ? UVM.adaptive.weakGrammar().map((x) => x.t) : ts); const i = Math.floor(Math.random() * t.exercises.length), e = t.exercises[i];
            await ctx.mcq({ container: taskWrap, kicker: 'Tarea rápida · ' + t.title, prompt: e.q, options: e.o, answer: e.a, explain: e.e, skill: 'grammar:' + t.id, item: 'g:' + t.id + ':' + i, autoNext: 1600 });
          } else if (g === 'translation') {
            const e = U.pick(C().expressions.filter((x) => x.level <= lvl() + 1));
            await ctx.mcq({ container: taskWrap, kicker: 'Tarea rápida · expresión', prompt: '"' + e.en + '"', help: e.ctx, options: e.o, answer: e.a, skill: 'translation', item: 'ex:' + e.en, oneCol: true, autoNext: 1600 });
          } else {
            const due = UVM.srs.due(5).queue; const w = due.length ? C().byId[due[0]] : C().pickWords(1)[0];
            if (!UVM.store.state.deck.includes(w.id)) UVM.srs.addToDeck([w.id]);
            await ctx.mcq(Object.assign(UVM.qgen.vocab(w, U.pick(['en-es', 'es-en', 'def-en', 'example']), 2), { container: taskWrap, skill: 'vocab', autoNext: 1500 }));
          }
          if (c.goal === 'skills' && Math.random() < 0.3) { U.clear(taskWrap); taskWrap.appendChild(h('div.card', { style: { textAlign: 'center' } }, [h('p', 'Objetivo de la sesión: reading y listening.'), h('div.row.center', [h('button.btn.primary', { on: { click: () => ACT.open('reading') } }, [I('search', 16), 'Reading Detective']), h('button.btn.primary', { on: { click: () => ACT.open('listening') } }, [I('headphones', 16), 'Listening']), h('button.btn', { on: { click: task } }, 'Seguir con tareas rápidas')])])); return; }
          task();
        };
        task();
      };
      if (ctx.params.summary) ctx.showSummary(ctx.params.summary);
      else if (ST.cur) running();
      else config();
    }
  });
  // expose for tests
  ST._debugFinish = () => { if (ST.cur) { ST.cur.elapsed = ST.cur.dur; ST.cur.studied = Math.max(ST.cur.studied, 60); ST.end(true); } };
})();
