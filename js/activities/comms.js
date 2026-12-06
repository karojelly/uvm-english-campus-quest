/* Communication activities: Dialogue Simulator, Listening Challenge, Reading Detective,
   Translation Lab, AI Compare */
(function () {
  'use strict';
  const U = UVM.util, h = U.h, I = (n, s) => UVM.icon(n, s || 18);
  const ACT = UVM.activities;
  const C = () => UVM.content;
  const lvl = () => UVM.store.state.player.englishLevel;
  const chooser = (ctx, items, render, title, sub) => {
    const el = ctx.clear();
    el.appendChild(h('h1', title)); if (sub) el.appendChild(h('p.muted', sub));
    const L = lvl();
    const sorted = items.slice().sort((a, b) => Math.abs(a.level - L) - Math.abs(b.level - L) || a.level - b.level);
    const done = UVM.store.state.stats.done || {};
    el.appendChild(h('div.unit-grid.stagger', sorted.map((it) => h('div.unit-card', { tabindex: 0, role: 'button', on: { click: () => render(it), keydown: (e) => { if (e.key === 'Enter') render(it); } } }, [h('div.uc-n', 'LEVEL ' + it.level + (it.level === L ? ' · tu nivel' : '')), h('h3', it.title), h('div.small.muted', it.titleEs), done[it.id] ? h('span.tag.ok', { style: { marginTop: '8px' } }, 'Mejor: ' + done[it.id] + '%') : null]))));
  };
  const markDone = (id, pct) => { const s = UVM.store.state; s.stats.done = s.stats.done || {}; s.stats.done[id] = Math.max(s.stats.done[id] || 0, pct); };

  /* ================= DIALOGUE SIMULATOR ================= */
  ACT.define('dialogue', {
    title: 'Dialogue Simulator', titleEs: 'Simulador de conversaciones', icon: 'chat', skill: 'dialogue', kicker: 'Conversation Center', difficulty: false, music: 'social',
    lead: 'Conversa en situaciones reales del campus. Elige la respuesta más natural y apropiada para cada momento.',
    objectives: ['Responder de forma natural, correcta y adecuada al contexto.', 'Reconocer registro formal e informal.'],
    rules: ['Cada turno tiene tres respuestas: natural (2 pts), mejorable (1 pt) e incorrecta (0 pts).', 'Recibirás retroalimentación inmediata en cada turno.', 'Puedes escuchar cada línea y ver su traducción.'],
    scoring: 'Tu puntuación es la suma de la calidad de tus respuestas.',
    run(ctx) {
      const play = async (d) => {
        const el = ctx.clear();
        const chat = h('div.chat'), opts = h('div', { style: { marginTop: '16px' } });
        el.appendChild(h('div.row.between', { style: { marginBottom: '12px' } }, [h('div', [h('h2', { style: { margin: 0 } }, d.title), h('div.small.muted', d.titleEs + ' · Con: ' + d.partner + ' · ' + d.setting)]), h('span.tag', 'LEVEL ' + d.level)]));
        el.appendChild(chat); el.appendChild(opts);
        const showT = UVM.store.settings.showTranslations;
        let pts = 0;
        const say = async (text, es) => { const typing = h('div.typing', [h('i'), h('i'), h('i')]); chat.appendChild(typing); ctx.body.scrollTop = 1e9; await U.wait(UVM.store.settings.reduceMotion ? 50 : 650); typing.remove(); chat.appendChild(h('div.bubble.npc', [text, ' ', UVM.ui.speakBtn(text), showT ? h('span.bt', es) : null])); UVM.audio.sfx('blip', 600); if (UVM.store.settings.autoSpeak) UVM.speech.speak(text); ctx.body.scrollTop = 1e9; };
        for (let k = 0; k < d.turns.length; k++) {
          const turn = d.turns[k];
          ctx.setProgress(k / d.turns.length); ctx.setHud([ctx.chip('star', pts + ' pts')]);
          await say(turn.npc, turn.es);
          const t0 = Date.now();
          const choice = await new Promise((res) => {
            U.clear(opts);
            U.shuffle(turn.o).forEach((o, j) => opts.appendChild(h('button.dlg-choice', { type: 'button', on: { click: () => res(o) } }, [h('span.k', String(j + 1)), o.t, showT ? h('span.tiny.muted', { style: { display: 'block', marginLeft: '32px' } }, o.es) : null])));
            ctx.onKey((e) => { const n = { Digit1: 0, Digit2: 1, Digit3: 2 }[e.code]; if (n != null && opts.children[n]) opts.children[n].click(); });
          });
          U.clear(opts);
          pts += choice.s;
          chat.appendChild(h('div.bubble.me' + (choice.s === 1 ? '.weak' : choice.s === 0 ? '.bad' : ''), choice.t));
          chat.appendChild(h('div.bubble.sys', [I(choice.s === 2 ? 'check' : choice.s === 1 ? 'info' : 'x', 14), ' ', choice.fb]));
          UVM.audio.sfx(choice.s === 2 ? 'correct' : choice.s === 1 ? 'confirm' : 'wrong');
          ctx.record('dialogue', choice.s === 2, { ms: Date.now() - t0, item: 'dlg:' + d.id + ':' + k, reviewText: turn.npc, reviewAnswer: turn.o.find((o) => o.s === 2).t, note: choice.fb });
          ctx.body.scrollTop = 1e9;
          await U.wait(450);
        }
        await say(d.end, d.endEs);
        const total = d.turns.length * 2;
        markDone(d.id, Math.round(pts / total * 100));
        opts.appendChild(h('div.row.center', h('button.btn.primary', { on: { click: () => ctx.finish({ score: pts, total, title: 'Diálogo · ' + d.title, extra: { scenario: d.id } }) } }, ['Ver resultados', I('right', 16)])));
      };
      const forced = ctx.params.id && C().dialogues.find((d) => d.id === ctx.params.id);
      if (forced) play(forced); else chooser(ctx, C().dialogues, play, 'Elige una situación', 'Las situaciones de tu nivel aparecen primero.');
    }
  });

  /* ================= LISTENING CHALLENGE ================= */
  ACT.define('listening', {
    title: 'Listening Challenge', titleEs: 'Comprensión auditiva', icon: 'headphones', skill: 'listening', kicker: 'Listening Room', difficulty: false, music: null,
    lead: 'Escucha conversaciones del campus y responde. Siempre tienes una transcripción accesible.',
    objectives: ['Comprender la idea general y los detalles de una conversación.', 'Desarrollar el oído antes de leer la transcripción.'],
    rules: ['Primera escucha: idea general. Segunda: detalles. Después, la transcripción si la necesitas.', 'Puedes ajustar la velocidad y repetir el audio.', 'El audio usa la voz instalada en tu sistema (funciona sin internet) o archivos locales si se agregan.', 'Ver la transcripción antes de responder se registra como "con apoyo".'],
    run(ctx) {
      UVM.audio.stopMusic();
      const play = (tr) => {
        const el = ctx.clear();
        let plays = 0, playing = false, rate = 1, supported = false;
        const transcriptOn = UVM.store.settings.transcriptAlways;
        const wave = h('div.wave', Array.from({ length: 48 }, (_, i) => h('i', { style: { height: (20 + Math.abs(Math.sin(i * 0.7)) * 70) + '%', animationDelay: (i * 0.04) + 's' } })));
        const transcript = h('div.transcript', { style: { display: transcriptOn ? 'block' : 'none' } }, tr.lines.map(([sp, txt]) => h('p', [h('span.spk', (tr.speakers[sp] || {}).label || sp), txt])));
        let usedTranscript = transcriptOn;
        const tBtn = h('button.btn.sm', { on: { click: () => { const on = transcript.style.display === 'none'; transcript.style.display = on ? 'block' : 'none'; tBtn.lastChild.textContent = on ? 'Ocultar transcripción' : 'Mostrar transcripción'; if (on) { usedTranscript = true; qBtn.disabled = false; } } } }, [I('eye', 14), h('span', transcriptOn ? 'Ocultar transcripción' : 'Mostrar transcripción')]);
        const playBtn = h('button.play-big', { 'aria-label': 'Reproducir audio' }, I('play', 30));
        const status = h('div.small.muted', 'Pulsa reproducir · ' + tr.lines.length + ' intervenciones');
        const run = async () => {
          if (playing) { playing = false; UVM.speech.stop(); return; }
          playing = true; plays++; wave.classList.add('on'); U.clear(playBtn).appendChild(I('x', 28));
          status.textContent = 'Reproduciendo… (escucha ' + plays + ')';
          for (let k = 0; k < tr.lines.length && playing; k++) {
            const [sp, txt] = tr.lines[k], cfg = tr.speakers[sp] || {};
            U.$$('p', transcript).forEach((p, j) => p.classList.toggle('cur', j === k));
            const ok = await UVM.speech.speak(txt, { voice: cfg.voice, pitch: cfg.pitch, rate, audio: tr.audio && tr.audio[k] });
            supported = supported || ok !== false;
            await U.wait(250);
          }
          playing = false; wave.classList.remove('on'); U.clear(playBtn).appendChild(I('play', 30)); U.$$('p', transcript).forEach((p) => p.classList.remove('cur'));
          status.textContent = 'Escuchado ' + plays + ' vez/veces. ' + (plays === 1 ? 'Escucha otra vez para captar detalles.' : '');
          if (!UVM.speech.available()) { transcript.style.display = 'block'; usedTranscript = true; status.textContent = 'No se encontró una voz en inglés en tu sistema: usa la transcripción.'; }
          qBtn.disabled = false;
        };
        playBtn.addEventListener('click', run);
        const speed = h('select.input', { style: { width: 'auto', minHeight: '34px', padding: '4px 10px' }, 'aria-label': 'Velocidad', on: { change: (e) => { rate = parseFloat(e.target.value); } } }, [[0.75, '0.75×'], [0.9, '0.9×'], [1, '1×']].map(([v, l]) => h('option', { value: v, selected: v === 1 }, l)));
        const qBtn = h('button.btn.primary', { disabled: !UVM.speech.supported ? false : true, on: { click: () => questions() } }, ['Responder preguntas', I('right', 16)]);
        if (!UVM.speech.available()) { transcript.style.display = 'block'; usedTranscript = true; qBtn.disabled = false; }
        el.appendChild(h('h2', tr.title)); el.appendChild(h('p.muted', tr.titleEs + ' · LEVEL ' + tr.level + ' · ' + Object.values(tr.speakers).map((s) => s.label).join(' & ')));
        el.appendChild(h('div.player', [playBtn, h('div.grow', [wave, status])]));
        el.appendChild(h('div.row.between', { style: { marginTop: '12px' } }, [h('div.row', [tBtn, h('span.small.muted', 'Velocidad'), speed]), qBtn]));
        el.appendChild(transcript);
        if (!UVM.speech.available()) el.appendChild(h('div.feedback.info', [h('div.fb-ico', I('info', 16)), h('div.small', 'Tu navegador no tiene voces en inglés instaladas o no las ha cargado todavía. La transcripción garantiza que puedas completar la actividad. En Windows/macOS/Android puedes instalar voces de inglés en la configuración del sistema.')]));
        const questions = async () => {
          UVM.speech.stop(); playing = false;
          const supportedFlag = usedTranscript;
          const qWrap = h('div', { style: { marginTop: '18px' } });
          ctx.clear(); ctx.inner.appendChild(h('div.row.between', [h('h2', tr.title), h('div.row', [h('button.btn.sm', { on: { click: () => { UVM.speech.stop(); (async () => { for (const [sp, txt] of tr.lines) { const c = tr.speakers[sp] || {}; await UVM.speech.speak(txt, { voice: c.voice, pitch: c.pitch, rate }); } })(); } } }, [I('volume', 14), 'Escuchar de nuevo']), tBtn])]));
          ctx.inner.appendChild(transcript); ctx.inner.appendChild(qWrap);
          for (let k = 0; k < tr.questions.length; k++) {
            const q = tr.questions[k];
            ctx.setProgress(k / tr.questions.length);
            U.clear(qWrap);
            await ctx.mcq({ container: qWrap, kicker: 'Pregunta ' + (k + 1) + ' de ' + tr.questions.length, prompt: q.q, options: q.o, answer: q.a, explain: q.e, skill: 'listening', item: 'lis:' + tr.id + ':' + k });
          }
          const pct = Math.round(ctx.correct / tr.questions.length * 100);
          markDone(tr.id, pct);
          ctx.finish({ score: ctx.correct, total: tr.questions.length, title: 'Listening · ' + tr.title, extra: { track: tr.id, supported: supportedFlag || usedTranscript }, message: (usedTranscript ? 'Usaste la transcripción como apoyo. ' : 'Respondiste solo escuchando. ') + 'Escuchaste el audio ' + plays + ' vez/veces.' });
        };
      };
      chooser(ctx, C().listening, play, 'Elige una grabación', 'Todas incluyen transcripción. Las de tu nivel aparecen primero.');
    }
  });

  /* ================= READING DETECTIVE ================= */
  ACT.define('reading', {
    title: 'Reading Detective', titleEs: 'Detective de lectura', icon: 'search', skill: 'reading', theme: 'library', kicker: 'Reading Library', difficulty: false, wide: true, music: 'library',
    lead: 'Cada caso es un misterio que solo se resuelve comprendiendo el texto. Reúne pistas respondiendo preguntas y deduce la solución.',
    objectives: ['Comprender ideas principales y detalles.', 'Inferir significado de vocabulario y expresiones en contexto.', 'Deducir una conclusión a partir de evidencia.'],
    rules: ['Lee el expediente completo (puedes volver a él en cualquier momento).', 'Cada respuesta correcta te da una pista.', 'La deducción final resuelve el caso.', 'Toca las palabras resaltadas para ver su traducción.'],
    run(ctx) {
      const play = async (cs) => {
        const glossary = {};
        C().words.forEach((w) => { if (!w.en.includes(' ') && w.en.length > 3) glossary[w.en.toLowerCase()] = w; });
        const markText = (p) => {
          const frag = h('p');
          p.split(/(\b[A-Za-z']+\b)/).forEach((tok) => {
            const w = glossary[tok.toLowerCase()];
            if (w) frag.appendChild(h('mark', { title: w.es, style: { cursor: 'help' }, on: { click: () => UVM.ui.toast(w.en + ' = ' + w.es + ' · ' + w.defEs, 'info', 'book') } }, tok));
            else frag.appendChild(document.createTextNode(tok));
          });
          return frag;
        };
        const file = h('div.case-file', [h('div.stamp', 'CASE #' + cs.id.slice(1)), h('h2', cs.title), h('p', { style: { fontStyle: 'italic', color: '#5a4a3a' } }, cs.titleEs + ' — ' + cs.brief), h('div.text', cs.text.map(markText))]);
        const clues = h('div.clue-board', cs.questions.map(() => h('span.clue.empty-clue', [I('lock', 12), 'Pista oculta'])));
        const qWrap = h('div', { style: { marginTop: '18px' } });
        const el = ctx.clear();
        el.appendChild(h('div.grid2', { style: { alignItems: 'start', gridTemplateColumns: '1.1fr .9fr' } }, [file, h('div', [h('h3', [I('search', 18), ' Tablero de pistas']), clues, qWrap])]));
        if (window.innerWidth < 860) U.$('.grid2', el).style.gridTemplateColumns = '1fr';
        let found = 0;
        for (let k = 0; k < cs.questions.length; k++) {
          const q = cs.questions[k];
          ctx.setProgress(k / (cs.questions.length + 1)); ctx.setHud([ctx.chip('search', found + ' pistas')]);
          U.clear(qWrap);
          const r = await ctx.mcq({ container: qWrap, kicker: { mc: 'Comprensión', tf: 'True or False', vocab: 'Vocabulario en contexto', expr: 'Interpretación de expresiones' }[q.type], counter: (k + 1) + ' / ' + cs.questions.length, prompt: q.q, options: q.o, answer: q.a, explain: q.e, skill: 'reading', item: 'rd:' + cs.id + ':' + k, shuffle: q.type !== 'tf', oneCol: true });
          if (r.ok) { found++; clues.children[k].replaceWith(h('span.clue', [I('feather', 12), q.clue])); UVM.audio.sfx('pickup'); }
          else clues.children[k].replaceWith(h('span.clue.empty-clue', [I('x', 12), 'Pista perdida']));
        }
        ctx.setProgress(0.9);
        U.clear(qWrap);
        qWrap.appendChild(h('div.feedback.info', [h('div.fb-ico', I('target', 16)), h('div', [h('b', 'Deducción final'), h('div.small', 'Con ' + found + ' pistas, ¿cuál es la solución del caso?')])]));
        const fin = await ctx.mcq({ container: qWrap, kicker: 'Resolver el caso', prompt: cs.final.q, options: cs.final.o, answer: cs.final.a, explain: cs.final.e, skill: 'reading', item: 'rd:' + cs.id + ':final', oneCol: true, nextLabel: 'Cerrar expediente' });
        const s = UVM.store.state;
        if (fin.ok) { s.stats.casesSolved = s.stats.casesSolved || []; if (!s.stats.casesSolved.includes(cs.id)) s.stats.casesSolved.push(cs.id); }
        const total = cs.questions.length + 1, score = found + (fin.ok ? 1 : 0);
        markDone(cs.id, Math.round(score / total * 100));
        ctx.finish({ score, total, title: 'Caso · ' + cs.title, extra: { solved: fin.ok, case: cs.id }, headline: fin.ok ? '¡Caso resuelto!' : 'Caso sin resolver', message: fin.ok ? 'Tu comprensión lectora resolvió el misterio con ' + found + ' pistas.' : 'La deducción no coincidió con la evidencia. Relee el expediente y vuelve a intentarlo.' });
      };
      chooser(ctx, C().reading, play, 'Expedientes abiertos', 'Elige un caso. Los de tu nivel aparecen primero.');
    }
  });

  /* ================= TRANSLATION LAB ================= */
  ACT.define('translation', {
    title: 'Translation Lab', titleEs: 'Laboratorio de traducción', icon: 'globe', skill: 'translation', theme: 'lab', kicker: 'Computer Lab',
    lead: 'Traduce expresiones idiomáticas según su contexto y escribe traducciones del español al inglés.',
    objectives: ['Comprender expresiones que no se traducen literalmente.', 'Producir oraciones en inglés a partir del español.'],
    rules: ['Alterna preguntas de expresiones en contexto y traducción escrita.', 'La traducción escrita se corrige localmente contra varias respuestas aceptadas (se aceptan contracciones).', 'Si tu respuesta es casi correcta, verás el detalle a revisar.'],
    run(ctx) {
      const L = lvl() + (ctx.difficulty - 2);
      const ex = U.sample(C().expressions.filter((e) => e.level <= Math.max(1, L + 1)), 4);
      const ty = U.sample(C().typed.filter((e) => e.level <= Math.max(1, L)), 4);
      const items = []; for (let k = 0; k < 4; k++) { if (ex[k]) items.push({ k: 'ex', d: ex[k] }); if (ty[k]) items.push({ k: 'ty', d: ty[k] }); }
      let i = 0;
      const next = async () => {
        if (i >= items.length) return ctx.finish({});
        const it = items[i]; ctx.setProgress(i / items.length); ctx.setHud([ctx.chip('check', ctx.correct + '/' + i)]);
        const counter = (i + 1) + ' / ' + items.length;
        if (it.k === 'ex') await ctx.mcq({ kicker: 'Expresión en contexto', counter, prompt: '"' + it.d.en + '"', speak: it.d.ctx, help: it.d.ctx, options: it.d.o, answer: it.d.a, skill: 'translation', item: 'ex:' + it.d.en, oneCol: true, explain: 'Contexto: ' + it.d.ctx });
        else await ctx.typed({ kicker: 'Traduce al inglés', counter, prompt: it.d.es, accept: it.d.accept, skill: 'translation', item: 'ty:' + U.answerKey(it.d.es).slice(0, 30), reviewText: it.d.es });
        i++; next();
      };
      next();
    }
  });

  /* ================= AI COMPARE (inspired by the Vicuna proposal) ================= */
  ACT.define('aicompare', {
    title: 'AI Compare', titleEs: 'Pensamiento crítico ante la IA', icon: 'scale', skill: 'critical', theme: 'lab', kicker: 'Computer Lab · inspirado en Vicuna', difficulty: false,
    lead: 'Dos "asistentes" responden la misma pregunta de gramática. Compara su claridad, sus ejemplos y detecta cuál es incorrecta.',
    source: 'Las respuestas son textos de ejemplo escritos para el juego; no son salidas reales de ningún modelo de IA.',
    objectives: ['Comparar claridad expositiva y calidad de ejemplos.', 'Identificar errores en explicaciones que suenan convincentes.', 'Aplicar la regla de oro: contrastar con los materiales del curso y el docente.'],
    rules: ['Cada caso tiene dos preguntas: cuál es correcta y cuál es el error.', 'Al final de cada caso verás la explicación y la regla de oro.'],
    run(ctx) {
      const cases = U.sample(C().aicompare, 5);
      let i = 0;
      const next = async () => {
        if (i >= cases.length) return ctx.finish({ message: 'Regla de oro: las respuestas de la IA deben contrastarse con los materiales del curso y con el docente. No se asume infalibilidad.' });
        const c = cases[i]; ctx.setProgress(i / cases.length); ctx.setHud([ctx.chip('scale', (i + 1) + '/' + cases.length)]);
        const el = ctx.clear();
        const respA = h('div.resp', [h('h4', 'Respuesta A'), h('p', c.A)]), respB = h('div.resp', [h('h4', 'Respuesta B'), h('p', c.B)]);
        el.appendChild(h('div.term', '> ' + c.prompt));
        el.appendChild(h('div.compare', [respA, respB]));
        const qWrap = h('div', { style: { marginTop: '16px' } }); el.appendChild(qWrap);
        const r1 = await ctx.mcq({ container: qWrap, kicker: 'Paso 1 · Exactitud', prompt: '¿Qué respuesta es correcta según las reglas del inglés?', options: ['Respuesta A', 'Respuesta B', 'Ambas son correctas', 'Ninguna es correcta'], answer: c.correct === 'A' ? 0 : 1, shuffle: false, skill: 'critical', item: 'ai:' + c.prompt.slice(0, 20), explain: c.error });
        (c.correct === 'A' ? respA : respB).classList.add('pick-ok'); (c.correct === 'A' ? respB : respA).classList.add('pick-bad');
        U.clear(qWrap);
        const others = U.sample(C().aicompare.filter((x) => x !== c).map((x) => x.error), 2);
        await ctx.mcq({ container: qWrap, kicker: 'Paso 2 · Detecta el error', prompt: '¿Cuál es el problema de la respuesta incorrecta?', options: [c.error].concat(others), answer: 0, oneCol: true, skill: 'critical', item: 'ai2:' + c.prompt.slice(0, 20), explain: 'Claridad: ' + c.why + ' Regla de oro: verifica con tus materiales y tu profesor.' });
        i++; next();
      };
      next();
    }
  });
})();
