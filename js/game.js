/* Game orchestrator: start/continue, main loop, intro cinematic, NPC conversations,
   stations, collectibles, epilogue. */
(function () {
  'use strict';
  const U = UVM.util, h = U.h;
  const st = () => UVM.store.state;
  const CH = () => UVM.data.characters;

  const G = (UVM.game = {
    running: false, last: 0, acc: { save: 0, mini: 0, goal: 0 },

    /* ---------- Start / continue ---------- */
    startNew() {
      this.enterGame('campus', { x: 35.5, y: 51.2, dir: 'up' });
      setTimeout(() => this.intro(false), 400);
    },
    async continueGame() {
      let ok = UVM.store.load();
      if (!ok) ok = await UVM.store.recoverFromIDB();
      if (!ok) { UVM.ui.toast('No se pudo cargar la partida guardada.', 'error'); return; }
      UVM.ui.fade(() => this.resume(), 200);
    },
    resume() {
      const w = st().world;
      const area = w.area && UVM.areas[w.area] ? w.area : 'campus';
      const spawn = w.x != null ? { x: w.x, y: w.y, dir: w.dir } : (area === 'campus' ? { x: 35.5, y: 46, dir: 'up' } : null);
      this.enterGame(area, spawn);
      const s = st();
      const name = s.player.name;
      setTimeout(() => {
        UVM.ui.toast('Bienvenido de vuelta, ' + name + '.', 'ok', 'hand');
        const due = UVM.srs.counts().due; if (due) setTimeout(() => UVM.ui.toast('Tienes ' + due + ' tarjetas listas para repasar (F).', 'gold', 'cards'), 1200);
      }, 700);
      if (!s.world.introDone && s.world.chapter === 1) setTimeout(() => this.intro(false), 600);
    },
    enterGame(area, spawn) {
      UVM.scenes.MenuBG.stop();
      UVM.ui.showScreen('screen-game');
      UVM.world.resize();
      UVM.hud.build();
      UVM.hud.invalidateMap();
      UVM.world.enter(area, spawn);
      UVM.quests.ensureDaily();
      UVM.progress.touchStreak();
      UVM.achievements.check();
      this.running = true;
      UVM.store.save('enter');
    },
    toMenu() {
      this.running = false;
      UVM.activities.close(true);
      UVM.dialogue.close();
      UVM.ui.fade(() => UVM.scenes.menu());
    },
    editCharacter() {
      if (UVM.activities.active) UVM.activities.close(true);
      UVM.ui.fade(() => { this.running = false; UVM.scenes.creator('game'); });
    },
    returnFromCreator() {
      UVM.ui.showScreen('screen-game');
      UVM.world.resize();
      UVM.hud.build();
      this.running = true;
      UVM.audio.playMusic(UVM.areas[UVM.world.areaId].music || 'campus');
    },

    /* ---------- Main loop ---------- */
    loop(ts) {
      requestAnimationFrame((t) => G.loop(t));
      const dt = Math.min(0.05, ((ts - (G.last || ts)) / 1000) || 0.016);
      G.last = ts;
      if (!G.running || !st()) return;
      const visible = document.visibilityState === 'visible';
      const act = UVM.activities.active;
      const studying = !!act && visible && UVM.input.idleSeconds() < 90 && !(act.def.id === 'study' && UVM.study.cur && (UVM.study.cur.paused || UVM.study.cur.onBreak));
      if (visible) UVM.progress.tick(dt, studying);
      UVM.study.tick(dt);
      // world: update & render (lighter when an activity covers the screen)
      if (!act) { UVM.world.update(dt); UVM.world.render(); }
      G.acc.mini += dt; if (G.acc.mini > 0.2 && !act) { G.acc.mini = 0; UVM.hud.drawMinimap(); }
      G.acc.goal += dt; if (G.acc.goal > 5) { G.acc.goal = 0; UVM.quests.checkStudyGoal(); UVM.hud.refresh(); }
      G.acc.save += dt; if (G.acc.save > 30) { G.acc.save = 0; UVM.store.save('tick'); }
      // focus-session mini timer
      const mini = U.$('#focus-mini');
      const sc = UVM.study.cur;
      if (sc && !(act && act.def.id === 'study')) {
        mini.style.display = 'flex';
        mini.lastChild.textContent = (sc.onBreak ? 'Descanso ' + U.fmtClock(sc.breakLeft) : 'Sesión ' + U.fmtClock(sc.dur - sc.elapsed)) + (sc.paused ? ' · pausa' : '');
      } else mini.style.display = 'none';
    },

    /* ---------- Keyboard shortcuts ---------- */
    onKey(e) {
      if (!U.$('#screen-game').classList.contains('active') || !G.running) return;
      if (UVM.input.typing(e)) return;
      if (e.code === 'Escape') {
        if (UVM.dialogue.active) return;
        if (UVM.ui.anyPanel()) { UVM.ui.closePanel(); return; }
        if (UVM.activities.active) { UVM.activities.active.quit(); return; }
        UVM.panels.pause(); return;
      }
      if (UVM.ui.anyPanel() || UVM.activities.active || UVM.dialogue.active || UVM.world.cutscene) return;
      const map = { KeyM: () => UVM.panels.map(), KeyQ: () => UVM.panels.quests(), KeyI: () => UVM.panels.inventory(), KeyF: () => UVM.activities.open('flashcards'), KeyP: () => UVM.panels.profile(), KeyC: () => G.editCharacter(), KeyT: () => UVM.activities.open('study'), KeyH: () => UVM.panels.help() };
      if (map[e.code]) { UVM.audio.sfx('click'); map[e.code](); return; }
      if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); UVM.world.interact(); }
    },

    /* ---------- Intro cinematic ---------- */
    async intro(replay) {
      const W = UVM.world, s = st();
      if (W.areaId !== 'campus') await W.goTo('campus', { x: 35.5, y: 46, dir: 'up' });
      const scr = U.$('#screen-game');
      W.cutscene = { move: null };
      const lb = U.$('#letterbox'); lb.classList.add('on');
      const skip = h('button.btn.sm.skip-btn', { on: { click: () => { skipped = true; } } }, ['Saltar', UVM.icon('right', 14)]);
      let skipped = false;
      scr.appendChild(skip);
      const caption = async (k, t, sub, ms) => {
        if (skipped) return;
        const c = h('div.cine-caption.in', [h('div.k', k), h('div.t', t), sub ? h('div.s', sub) : null]);
        scr.appendChild(c); await U.wait(ms || 2600); c.style.transition = 'opacity .6s'; c.style.opacity = 0; await U.wait(600); c.remove();
      };
      if (!replay) { W.player.x = 35.5; W.player.y = 51.2; W.player.dir = 'up'; }
      else { W.player.x = 35.5; W.player.y = 44; }
      UVM.audio.playMusic('menu');
      await caption('Primer día', 'UVM Campus Coyoacán', 'Your story begins here.', 2800);
      // walk up the boulevard
      if (!skipped) { W.cutscene.move = { x: 0, y: -1 }; const t0 = Date.now(); while (!skipped && W.player.y > 41 && Date.now() - t0 < 6000) await U.wait(50); W.cutscene.move = null; }
      if (skipped) { W.player.x = 35.5; W.player.y = 41; W.player.dir = 'up'; }
      await caption('Capítulo 1', 'First Day', 'Busca al Profesor de Inglés junto a la fuente.', 2200);
      skip.remove();
      lb.classList.remove('on');
      UVM.audio.playMusic('campus');
      W.cutscene = null;
      // the professor notices you
      const prof = W.npcs.find((n) => n.id === 'prof-english');
      if (prof) { prof.bubble = { txt: '!', t: 2 }; }
      if (!replay) { s.world.introDone = true; UVM.store.save('intro'); }
      setTimeout(() => UVM.ui.toast('Usa WASD o las flechas para moverte y E para interactuar.', 'info', 'keyboard'), 400);
    },

    /* ---------- Conversations ---------- */
    async talkTo(npc) {
      if (UVM.dialogue.busy) return;
      UVM.dialogue.busy = true;
      try { await this._talkTo(npc); } finally { UVM.dialogue.busy = false; }
    },
    async _talkTo(npc) {
      const s = st(), D = UVM.dialogue;
      const base = { name: npc.role, app: npc.app, voice: (npc.def && npc.def.voice) || 560 };
      const face = () => { const p = UVM.world.player, dx = p.x - npc.x, dy = p.y - npc.y; npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); };
      if (npc.behavior !== 'seat' && npc.behavior !== 'sit') face();
      if (npc.kind === 'teacher') { await this.talkTeacher(npc, base); UVM.bus.emit('talk', { id: npc.id, kind: npc.kind }); return; }
      UVM.bus.emit('talk', { id: npc.id, kind: npc.kind });
      // special student roles
      if (npc.seed === 'clerk' || npc.id === 'st-clerk') { await D.say(Object.assign({}, base, { text: 'Hi! Welcome to the university store. Want to see what we have?', trans: '¡Hola! Bienvenido a la tienda universitaria. ¿Quieres ver lo que tenemos?' })); return UVM.panels.shop(); }
      if (npc.seed === 'cashier' || npc.id === 'st-cashier') {
        const r = await D.say(Object.assign({}, base, { text: 'Hi there! What can I get you?', trans: '¡Hola! ¿Qué te sirvo?', choices: [{ label: 'Practice ordering lunch in English', es: 'Practicar cómo pedir la comida en inglés' }, { label: 'A coffee, please.', es: 'Un café, por favor.' }, { label: 'Nothing, thanks.', es: 'Nada, gracias.' }] }));
        if (r === 0) return UVM.activities.open('dialogue', { id: 'd3' });
        if (r === 1) return UVM.panels.coffee();
        return;
      }
      if (npc.line) {
        await D.say(Object.assign({}, base, { text: npc.line[0], trans: npc.line[1] }));
        if (npc.seed === 'recep') { const r = await D.say(Object.assign({}, base, { text: 'Do you want to see the campus map?', trans: '¿Quieres ver el mapa del campus?', choices: [{ label: 'Yes, please.', es: 'Sí, por favor.' }, { label: 'No, thanks.', es: 'No, gracias.' }] })); if (r === 0) UVM.panels.map(); }
        return;
      }
      // small talk mini-lesson
      const pool = UVM.content.smalltalk;
      const q = pool[(npc.qIndex + U.hash(U.today())) % pool.length];
      const choices = U.shuffle(q.o.map((t, i) => ({ label: t, correct: i === q.a, feedback: true })));
      const t0 = Date.now();
      const r = await D.say(Object.assign({}, base, { kicker: 'Small talk', text: q.q, trans: q.es, choices }));
      if (r == null) return;
      const ok = choices[r].correct;
      UVM.adaptive.record('dialogue', ok, Date.now() - t0, 'st:' + q.q.slice(0, 24));
      s.stats.smalltalk = (s.stats.smalltalk || 0) + 1;
      if (!s.world.talked.includes(npc.id)) s.world.talked.push(npc.id);
      UVM.bus.emit('smalltalk', { correct: ok, id: npc.id });
      if (ok) { UVM.progress.reward(8, 3); await D.say(Object.assign({}, base, { text: q.r, trans: '(Respuesta natural: ¡bien hecho!)' })); }
      else await D.say(Object.assign({}, base, { text: 'Sorry, what do you mean?', trans: 'Una respuesta más natural sería: "' + q.o[q.a] + '"', explain: 'Respuesta natural: ' + q.o[q.a] }));
      if (Math.random() < 0.35) { const l = U.pick(CH().ambientLines); await D.say(Object.assign({}, base, { text: l[0], trans: l[1] })); }
    },

    async talkTeacher(npc, base) {
      const s = st(), D = UVM.dialogue, id = npc.id, def = npc.def;
      const say = (text, trans, extra) => D.say(Object.assign({}, base, { text: text.replace(/\{name\}/g, s.player.name), trans: trans && trans.replace(/\{name\}/g, s.player.name) }, extra || {}));
      if (id === 'prof-english') {
        if (s.world.chapter === 1 && !s.world.flags.metProf) {
          s.world.flags.metProf = true;
          await say('Ah, there you are! Welcome to UVM, {name}. I\'m your English Professor.', '¡Ah, ahí estás! Bienvenido a la UVM, {name}. Soy tu Profesor de Inglés.');
          await say('This semester we\'ll work with a flipped classroom: you prepare before class, and in class we practice speaking together.', 'Este semestre trabajaremos con aula invertida: te preparas antes de clase y en clase practicamos hablando juntos.');
          await say('Mastering English will open many doors in your academic life. And this campus is full of ways to practice.', 'Dominar el inglés te abrirá muchas puertas en tu vida académica. Y este campus está lleno de formas de practicar.');
          const r = await say('You chose LEVEL ' + s.player.englishLevel + '. Does that feel right for you?', 'Elegiste el LEVEL ' + s.player.englishLevel + '. ¿Te parece adecuado?', { choices: [{ label: 'Yes, it\'s perfect.', es: 'Sí, es perfecto.' }, { label: 'I\'d like to change it.', es: 'Me gustaría cambiarlo.' }] });
          if (r === 1) UVM.panels.changeLevel();
          await say('Take this campus map. Our classroom is building B, right next to the Main Hall. Meet me there!', 'Toma este mapa del campus. Nuestro salón es el edificio B, junto al edificio principal. ¡Te veo ahí!');
          UVM.audio.sfx('pickup'); UVM.ui.toast('Recibiste: Mapa del campus (tecla M).', 'gold', 'map');
          return;
        }
        const tips = def.lines;
        const r = await say(U.pick(['Hello again, {name}! How can I help you?', 'Good to see you, {name}. Ready to practice?', 'Hi, {name}! Remember: a little every day.']), '¿En qué te puedo ayudar?', { choices: [
          { label: 'What should I do now?', es: '¿Qué debo hacer ahora?' }, { label: 'I want to study vocabulary.', es: 'Quiero estudiar vocabulario.' }, { label: 'Can I change my English level?', es: '¿Puedo cambiar mi nivel de inglés?' }, { label: 'Any advice?', es: '¿Algún consejo?' }] });
        if (r === 0) { const q = UVM.quests.currentObjectiveText(); await say('Your next step: ' + q.d.replace(/\(.*\)/, ''), q.k + ' · ' + q.t + ': ' + q.d); }
        else if (r === 1) UVM.activities.open('vocab');
        else if (r === 2) UVM.panels.changeLevel();
        else if (r === 3) { const t = U.pick(tips); await say(t[0], t[1]); }
        return;
      }
      if (id === 'prof-advisor') {
        const cnt = UVM.srs.counts(), recs = UVM.adaptive.recommendations();
        await say('Welcome, {name}. Let\'s look at your progress together.', 'Bienvenido, {name}. Revisemos juntos tu progreso.');
        await say('You have studied ' + Math.round(s.stats.studyTime / 60) + ' minutes, answered ' + s.stats.answers + ' questions with ' + U.pct(s.stats.correct, s.stats.answers) + '% accuracy, and you have ' + cnt.total + ' words in your deck.', 'Llevas ' + Math.round(s.stats.studyTime / 60) + ' min de estudio efectivo y ' + U.pct(s.stats.correct, s.stats.answers) + '% de precisión.');
        if (recs[0]) await say('My main recommendation: ' + recs[0].text, 'Recomendación principal: ' + recs[0].text, { en: false });
        const r = await say('What would you like to review?', '¿Qué te gustaría revisar?', { choices: [{ label: 'My skills and recommendations', es: 'Mis habilidades y recomendaciones' }, { label: 'The course board', es: 'El tablero de curso' }, { label: 'My learning history', es: 'Mi historial de aprendizaje' }, { label: 'Thank you!', es: '¡Gracias!' }] });
        if (r === 0) UVM.panels.profile('skills'); else if (r === 1) UVM.panels.course(); else if (r === 2) UVM.panels.profile('history');
        return;
      }
      if (id === 'librarian') {
        const r = await say('Shh... Welcome to the Reading Library. We have unsolved cases on the board. Want one?', 'Shh... Bienvenido a la Reading Library. Hay casos sin resolver en el tablero. ¿Quieres uno?', { choices: [{ label: 'Yes, I\'d love to solve a case.', es: 'Sí, me encantaría resolver un caso.' }, { label: 'Not now, thanks.', es: 'Ahora no, gracias.' }] });
        if (r === 0) UVM.activities.open('reading');
        return;
      }
      // teachers with a themed micro-challenge
      if (def.challenge) {
        const today = U.today(), key = 'ch-' + id, already = s.world.flags[key] === today;
        const r = await say(U.pick(['Hello! I\'m the ' + def.roleEn + '. Do you have a minute for a quick English challenge?', 'Hi there! Care for a quick question from my subject — in English?']), 'Soy ' + def.role + '. ¿Tienes un minuto para un reto rápido en inglés?', { choices: [{ label: 'Sure!', es: '¡Claro!' }, { label: 'Maybe later.', es: 'Quizás después.' }] });
        if (r !== 0) return;
        let good = 0;
        for (const q of def.challenge) {
          const choices = U.shuffle(q.o.map((t, i) => ({ label: t, correct: i === q.a, feedback: true })));
          const t0 = Date.now();
          const k = await D.say(Object.assign({}, base, { kicker: def.roleEn, text: q.q, trans: q.es, choices }));
          if (k == null) return;
          const ok = choices[k].correct; if (ok) good++;
          UVM.adaptive.record('vocab', ok, Date.now() - t0, 'tc:' + q.q.slice(0, 24));
        }
        if (!already) { s.world.flags[key] = today; UVM.progress.reward(10 * good + 5, 4 * good); }
        await say(good === def.challenge.length ? 'Excellent! Perfect score.' : 'Good effort! You got ' + good + ' out of ' + def.challenge.length + '.', already ? '(Ya recibiste la recompensa de hoy de este profesor; la práctica sí cuenta.)' : 'Recompensa: +' + (10 * good + 5) + ' XP');
        return;
      }
      const l = def.lines ? U.pick(def.lines) : ['Hello!', '¡Hola!'];
      await say(l[0], l[1]);
    },

    /* ---------- Stations & collectibles ---------- */
    openStation(stn) {
      const a = stn.act;
      if (a.startsWith('panel:')) {
        const [, p, arg] = a.split(':');
        const fn = { map: () => UVM.panels.map(), quests: () => UVM.panels.quests(), credits: () => UVM.panels.credits(), shop: () => UVM.panels.shop(), channel: () => UVM.panels.channel(), course: () => UVM.panels.course(), wall: () => UVM.panels.wall(), coffee: () => UVM.panels.coffee(), profile: () => UVM.panels.profile(arg) }[p];
        if (fn) fn();
        return;
      }
      if (a.startsWith('talk:')) { const n = UVM.world.npcs.find((x) => x.id === a.slice(5)); if (n) n.talk(); return; }
      UVM.activities.open(a, Object.assign({}, stn.params || {}));
    },
    async findPage(page) {
      const s = st();
      if (s.world.pages.includes(page.id) || UVM.dialogue.busy) return;
      UVM.dialogue.busy = true;
      try { await this._findPage(page, s); } finally { UVM.dialogue.busy = false; }
    },
    async _findPage(page, s) {
      const rnd = U.seeded(page.id + s.id);
      const pool = UVM.content.words.filter((w) => w.level <= s.player.englishLevel + 1);
      const w = pool[Math.floor(rnd() * pool.length)];
      UVM.audio.sfx('pickup');
      const opts = U.shuffle([w].concat(UVM.content.distractors(w, 2, 'es')).map((x) => ({ label: x.es, correct: x.id === w.id, feedback: true })));
      const r = await UVM.dialogue.say({ name: 'Página perdida', icon: 'feather', kicker: s.world.pages.length + 1 + ' / ' + UVM.world.PAGES.length, text: '"' + w.en + '" — ' + w.exEn, trans: 'Encontraste una página de un cuaderno. ¿Qué significa "' + w.en + '"?', choices: opts });
      const ok = r != null && opts[r].correct;
      s.world.pages.push(page.id);
      UVM.srs.addToDeck([w.id]);
      UVM.srs.fromActivity(w.id, ok);
      UVM.adaptive.record('vocab', ok, 0, 'w:' + w.id);
      UVM.progress.reward(ok ? 25 : 10, ok ? 15 : 5);
      UVM.ui.toast((ok ? '¡Correcto! ' : '') + '"' + w.en + '" = ' + w.es + '. Se agregó a tus flashcards.', ok ? 'gold' : 'info', 'feather');
      UVM.bus.emit('page:found', { id: page.id });
      UVM.store.save('page');
    },

    /* ---------- Helpers ---------- */
    objectiveArea() {
      const s = st(); if (!s) return null;
      const ch = s.world.chapter;
      if (ch === 9) return UVM.quests.progressOf('midterm', 'advisor') ? 'arena' : 'office';
      return { 2: 'english', 3: 'vocab', 4: 'grammar', 5: 'conversation', 6: 'listening', 7: 'reading', 8: 'lounge', 10: 'arena' }[ch] || null;
    },

    async epilogue() {
      const s = st();
      await UVM.ui.fade(() => UVM.world.enter('campus', { x: 35.5, y: 40, dir: 'up' }, { silent: true }));
      UVM.ui.banner('Festival de Inglés del campus', 'Congratulations, ' + s.player.name + '!', 'Aprobaste el Examen Final');
      UVM.ui.confetti(140);
      UVM.audio.sfx('victory');
      const prof = UVM.data.characters.teachers.find((t) => t.id === 'prof-english');
      await U.wait(2600);
      await UVM.dialogue.seq([
        ['{name}, I\'m so proud of you. You arrived on your first day, and now you can communicate, read, listen and write in English.', '{name}, estoy muy orgulloso. Llegaste en tu primer día y ahora puedes comunicarte, leer, escuchar y escribir en inglés.'],
        ['But remember: learning a language never really ends. The campus is all yours now — keep practicing a little every day.', 'Pero recuerda: aprender un idioma nunca termina. El campus es todo tuyo: sigue practicando un poco cada día.']
      ].map(([a, b]) => ({ text: a.replace('{name}', s.player.name), trans: b.replace('{name}', s.player.name) })), { name: prof.role, app: prof.app, voice: prof.voice });
      UVM.ui.toast('Modo libre desbloqueado: todas las áreas están abiertas.', 'gold', 'unlock');
    }
  });

  UVM.bus.on('key', (e) => G.onKey(e));
  UVM.bus.on('chapter:complete', (ch) => {
    if (ch.n === 10) {
      const wait = () => { if (UVM.activities.active) return setTimeout(wait, 800); G.epilogue(); };
      UVM.bus.on('activity:close', function once() { UVM.bus.off('activity:close', once); setTimeout(wait, 500); });
    }
    if (UVM.world.areaId === 'campus' && ch.n === 1) {
      // professor walks around the plaza after the first meeting
      const p = UVM.world.npcs.find((n) => n.id === 'prof-english'); if (p) { p.behavior = 'wander'; p.radius = 4; }
    }
  });
})();
