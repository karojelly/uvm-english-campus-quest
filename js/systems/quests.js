/* Quests: main story chapters, side quests, daily objectives and personal goals */
(function () {
  'use strict';
  const U = UVM.util;
  const isAct = (ids, min) => (p) => ids.includes(p.id) && (min == null || p.pct >= min);

  const CHAPTERS = [
    { n: 1, id: 'first-day', title: 'Primer día', titleEn: 'First Day', desc: 'Llegaste al campus. Busca al Profesor de Inglés en la plaza central, junto a la fuente.',
      objectives: [{ id: 'meet', text: 'Habla con el Profesor de Inglés', ev: 'talk', match: (p) => p.id === 'prof-english' }],
      unlock: ['english'], reward: { xp: 60, coins: 30, item: 'campus-map' } },
    { n: 2, id: 'tutor', title: 'La Estación Tutor', titleEn: 'The Tutor Station', desc: 'En el English Classroom hay una estación inspirada en la gema personalizada: elige tu nivel, estudia una unidad y resuelve su cuestionario.',
      objectives: [
        { id: 'enter', text: 'Entra al English Classroom', ev: 'area:enter', match: (p) => p.id === 'english' },
        { id: 'study', text: 'Estudia el vocabulario de una unidad', ev: 'vocab:studied' },
        { id: 'quiz', text: 'Completa el cuestionario de la unidad', ev: 'activity:complete', match: isAct(['vocab-quiz']) }],
      unlock: ['vocab'], reward: { xp: 90, coins: 40 } },
    { n: 3, id: 'words', title: 'Laboratorio de vocabulario', titleEn: 'The Vocabulary Lab', desc: 'Practica las palabras de forma activa y empieza a construir tu mazo de repaso.',
      objectives: [
        { id: 'game', text: 'Completa Memory Cards o Word Hunt', ev: 'activity:complete', match: isAct(['memory', 'wordhunt']) },
        { id: 'cards', text: 'Repasa 5 tarjetas', ev: 'word:review', n: 5 }],
      unlock: ['grammar', 'cafeteria'], reward: { xp: 110, coins: 50, item: 'library-pass' } },
    { n: 4, id: 'grammar', title: 'Gramática en la biblioteca', titleEn: 'Grammar in the Library', desc: 'La Grammar Library guarda lecciones y una arena de duelos gramaticales.',
      objectives: [
        { id: 'lesson', text: 'Estudia una lección de gramática', ev: 'grammar:lesson' },
        { id: 'battle', text: 'Gana un Grammar Battle', ev: 'activity:complete', match: (p) => p.id === 'battle' && p.won }],
      unlock: ['conversation', 'hub'], reward: { xp: 130, coins: 60 } },
    { n: 5, id: 'voices', title: 'Voces del campus', titleEn: 'Campus Voices', desc: 'Conversa en inglés con estudiantes del campus y practica en el Conversation Center.',
      objectives: [
        { id: 'talk', text: 'Responde bien a 3 estudiantes del campus', ev: 'smalltalk', match: (p) => p.correct, n: 3 },
        { id: 'sim', text: 'Completa un Dialogue Simulator', ev: 'activity:complete', match: isAct(['dialogue']) }],
      unlock: ['listening'], reward: { xp: 150, coins: 60 } },
    { n: 6, id: 'listen', title: 'Escucha con atención', titleEn: 'Listen Closely', desc: 'La Listening Room tiene cabinas de audio. Escucha, comprende y responde.',
      objectives: [{ id: 'listen', text: 'Supera un Listening Challenge (60%+)', ev: 'activity:complete', match: isAct(['listening'], 60) }],
      unlock: ['reading'], reward: { xp: 160, coins: 70 } },
    { n: 7, id: 'detective', title: 'El lector detective', titleEn: 'The Reading Detective', desc: 'En la Reading Library hay casos sin resolver. Solo la comprensión lectora los resuelve.',
      objectives: [{ id: 'case', text: 'Resuelve un caso de Reading Detective', ev: 'activity:complete', match: (p) => p.id === 'reading' && p.solved }],
      unlock: ['computer', 'lounge'], reward: { xp: 180, coins: 80, item: 'lab-keycard' } },
    { n: 8, id: 'focus', title: 'Herramientas digitales', titleEn: 'Digital Tools', desc: 'El Computer Lab reúne las herramientas del ecosistema digital. El Study Lounge es para concentrarte.',
      objectives: [
        { id: 'tool', text: 'Usa Translation Lab, Spelling Challenge o AI Compare', ev: 'activity:complete', match: isAct(['translation', 'spelling', 'aicompare']) },
        { id: 'session', text: 'Completa una sesión de estudio', ev: 'session:complete' }],
      unlock: ['office', 'arena'], reward: { xp: 200, coins: 90 } },
    { n: 9, id: 'midterm', title: 'La evaluación parcial', titleEn: 'The Midterm', desc: 'Visita al Orientador Académico para revisar tu progreso y supera la Evaluación Parcial en la Examination Arena.',
      objectives: [
        { id: 'advisor', text: 'Habla con el Orientador Académico', ev: 'talk', match: (p) => p.id === 'prof-advisor' },
        { id: 'mid', text: 'Aprueba la Evaluación Parcial (60%+)', ev: 'activity:complete', match: (p) => p.id === 'exam' && p.variant === 'midterm' && p.pct >= 60 }],
      unlock: [], reward: { xp: 260, coins: 120, item: 'exam-pass' } },
    { n: 10, id: 'final', title: 'Examen final', titleEn: 'Final Examination', desc: 'Todo lo que has aprendido se pone a prueba. Aprueba el Examen Final con 70% o más.',
      objectives: [{ id: 'final', text: 'Aprueba el Examen Final (70%+)', ev: 'activity:complete', match: (p) => p.id === 'exam' && p.variant === 'final' && p.pct >= 70 }],
      unlock: [], reward: { xp: 400, coins: 250 } }
  ];
  const ALL_AREAS = ['campus', 'main', 'english', 'vocab', 'grammar', 'cafeteria', 'conversation', 'hub', 'listening', 'reading', 'computer', 'lounge', 'office', 'arena'];

  const SIDE = [
    { id: 'words15', title: 'Aprende 15 palabras nuevas', ev: 'word:new', n: 15, reward: { xp: 100, coins: 50 } },
    { id: 'difficult10', title: 'Repasa 10 palabras difíciles', ev: 'word:review', match: (p) => p.card && (p.card.st === 'difficult' || p.card.l > 0), n: 10, reward: { xp: 90, coins: 40 } },
    { id: 'grammar1', title: 'Completa una actividad de gramática', ev: 'activity:complete', match: isAct(['grammar', 'battle', 'sentence']), reward: { xp: 50, coins: 25 } },
    { id: 'read1', title: 'Lee un texto en inglés', ev: 'activity:complete', match: isAct(['reading']), reward: { xp: 50, coins: 25 } },
    { id: 'listen1', title: 'Resuelve un desafío de listening', ev: 'activity:complete', match: isAct(['listening']), reward: { xp: 50, coins: 25 } },
    { id: 'session1', title: 'Completa una sesión de estudio', ev: 'session:complete', reward: { xp: 80, coins: 40 } },
    { id: 'exam1', title: 'Supera una evaluación', ev: 'activity:complete', match: (p) => p.id === 'exam' && p.pct >= 60, reward: { xp: 120, coins: 60 } },
    { id: 'pages', title: 'Encuentra 6 páginas perdidas en el campus', ev: 'page:found', n: 6, reward: { xp: 120, coins: 80, item: 'quill' } },
    { id: 'social5', title: 'Conversa con 5 estudiantes', ev: 'smalltalk', n: 5, reward: { xp: 70, coins: 35 } },
    { id: 'shop1', title: 'Compra un artículo en la tienda universitaria', ev: 'shop:buy', reward: { xp: 30, coins: 0 } },
    { id: 'perfect', title: 'Obtén 100% en el cuestionario de una unidad', ev: 'activity:complete', match: (p) => p.id === 'vocab-quiz' && p.pct === 100, reward: { xp: 120, coins: 60 } },
    { id: 'writer', title: 'Completa 2 sesiones de Writing Studio', ev: 'activity:complete', match: isAct(['writing']), n: 2, reward: { xp: 100, coins: 50 } },
    { id: 'critic', title: 'Detecta respuestas erróneas en AI Compare (70%+)', ev: 'activity:complete', match: isAct(['aicompare'], 70), reward: { xp: 90, coins: 45 } },
    { id: 'wall', title: 'Publica una nota en el Muro de recursos', ev: 'wall:post', reward: { xp: 30, coins: 20 } }
  ];

  const DAILY_POOL = [
    { id: 'd-review', title: 'Repasa 10 tarjetas', ev: 'word:review', n: 10, reward: { xp: 40, coins: 20 } },
    { id: 'd-acts', title: 'Completa 2 actividades', ev: 'activity:complete', n: 2, reward: { xp: 40, coins: 20 } },
    { id: 'd-correct', title: 'Responde 20 preguntas correctamente', ev: 'answer', match: (p) => p.correct, n: 20, reward: { xp: 45, coins: 20 } },
    { id: 'd-new', title: 'Aprende 5 palabras nuevas', ev: 'word:new', n: 5, reward: { xp: 35, coins: 15 } },
    { id: 'd-talk', title: 'Conversa con 2 estudiantes del campus', ev: 'smalltalk', n: 2, reward: { xp: 30, coins: 15 } },
    { id: 'd-grammar', title: 'Practica un tema de gramática', ev: 'activity:complete', match: isAct(['grammar', 'battle', 'sentence']), reward: { xp: 35, coins: 15 } },
    { id: 'd-skill', title: 'Haz una actividad de reading o listening', ev: 'activity:complete', match: isAct(['reading', 'listening']), reward: { xp: 40, coins: 20 } },
    { id: 'd-write', title: 'Completa una actividad de escritura o traducción', ev: 'activity:complete', match: isAct(['writing', 'translation', 'spelling']), reward: { xp: 40, coins: 20 } }
  ];

  const Q = (UVM.quests = {
    CHAPTERS, SIDE, ALL_AREAS,
    get s() { return UVM.store.state; },

    init() {
      ['talk', 'area:enter', 'vocab:studied', 'activity:complete', 'word:review', 'word:new', 'grammar:lesson', 'smalltalk', 'session:complete', 'page:found', 'shop:buy', 'answer', 'wall:post']
        .forEach((ev) => UVM.bus.on(ev, (p) => this.handle(ev, p || {})));
    },

    chapter() { return CHAPTERS.find((c) => c.n === this.s.world.chapter) || null; },
    progressOf(chId, objId) { return ((this.s.quests.chapterProgress[chId] || {})[objId]) || 0; },
    isUnlocked(area) { return UVM.store.settings.freeMode || this.s.world.unlocked.includes(area); },
    unlockReason(area) {
      const ch = CHAPTERS.find((c) => c.unlock.includes(area));
      return ch ? 'Se desbloquea al completar el Capítulo ' + ch.n + ': ' + ch.title : 'Bloqueado';
    },

    handle(ev, p) {
      if (!this.s) return;
      // Main chapter
      const ch = this.chapter();
      if (ch) {
        const prog = (this.s.quests.chapterProgress[ch.id] = this.s.quests.chapterProgress[ch.id] || {});
        let changed = false;
        ch.objectives.forEach((o) => {
          if (o.ev !== ev) return;
          const need = o.n || 1;
          if ((prog[o.id] || 0) >= need) return;
          if (o.match && !o.match(p)) return;
          prog[o.id] = (prog[o.id] || 0) + 1; changed = true;
          if (prog[o.id] >= need) { UVM.audio.sfx('confirm'); UVM.ui.toast('Objetivo cumplido: ' + o.text, 'ok', 'check'); }
        });
        if (changed) {
          UVM.bus.emit('quest:update');
          if (ch.objectives.every((o) => (prog[o.id] || 0) >= (o.n || 1))) setTimeout(() => this.completeChapter(ch), 700);
        }
      }
      // Side quests
      const side = this.s.quests.side;
      SIDE.forEach((q) => {
        if (q.ev !== ev) return;
        const st = (side[q.id] = side[q.id] || { p: 0, done: false, claimed: false });
        if (st.done) return;
        if (q.match && !q.match(p)) return;
        st.p++;
        if (st.p >= (q.n || 1)) { st.done = true; UVM.audio.sfx('quest'); UVM.ui.toast('Misión secundaria lista para cobrar: ' + q.title, 'gold', 'scroll'); UVM.bus.emit('quest:update'); }
      });
      // Daily
      const daily = this.ensureDaily();
      daily.list.forEach((d) => {
        const def = DAILY_POOL.find((x) => x.id === d.id);
        if (!def || d.done || def.ev !== ev) return;
        if (def.match && !def.match(p)) return;
        d.p++;
        if (d.p >= (def.n || 1)) { d.done = true; UVM.audio.sfx('quest'); UVM.ui.toast('Objetivo diario completado: ' + def.title, 'gold', 'calendar'); UVM.bus.emit('quest:update'); }
      });
      UVM.store.markDirty();
    },

    completeChapter(ch) {
      if (this.s.world.chapter !== ch.n) return;
      this.s.quests.completed.push(ch.id);
      this.s.world.chapter = ch.n + 1;
      const r = ch.reward;
      UVM.progress.addXP(r.xp); UVM.progress.addCoins(r.coins);
      if (r.item && !this.s.inventory.keyItems.includes(r.item)) this.s.inventory.keyItems.push(r.item);
      const newly = ch.unlock.filter((a) => !this.s.world.unlocked.includes(a));
      newly.forEach((a) => this.s.world.unlocked.push(a));
      if (ch.n === 10) ALL_AREAS.forEach((a) => { if (!this.s.world.unlocked.includes(a)) this.s.world.unlocked.push(a); });
      UVM.store.save('chapter');
      UVM.audio.sfx('levelup');
      UVM.ui.banner('Capítulo ' + ch.n + ' completado', ch.title, '+' + r.xp + ' XP · +' + r.coins + ' créditos');
      UVM.ui.confetti(80);
      if (newly.length) setTimeout(() => {
        UVM.audio.sfx('unlock');
        UVM.ui.toast('Nueva área desbloqueada: ' + newly.map((a) => UVM.areas[a].name).join(', '), 'gold', 'unlock');
      }, 2200);
      UVM.bus.emit('chapter:complete', ch);
      UVM.bus.emit('quest:update');
    },

    claimSide(id) {
      const q = SIDE.find((x) => x.id === id), st = this.s.quests.side[id];
      if (!q || !st || !st.done || st.claimed) return;
      st.claimed = true;
      UVM.progress.addXP(q.reward.xp); UVM.progress.addCoins(q.reward.coins);
      if (q.reward.item && !this.s.inventory.owned.includes(q.reward.item)) this.s.inventory.owned.push(q.reward.item);
      UVM.audio.sfx('coin');
      UVM.ui.toast('Recompensa: +' + q.reward.xp + ' XP, +' + q.reward.coins + ' créditos', 'gold', 'gift');
      UVM.store.save('claim');
      UVM.bus.emit('quest:update');
    },

    ensureDaily() {
      const q = this.s.quests, today = U.today();
      if (q.daily.date !== today) {
        const rng = U.seeded(today + this.s.id);
        const pool = DAILY_POOL.slice().sort(() => rng() - 0.5);
        q.daily = { date: today, list: pool.slice(0, 3).map((d) => ({ id: d.id, p: 0, done: false, claimed: false })), goalClaimed: false };
      }
      return q.daily;
    },
    dailyDef(id) { return DAILY_POOL.find((x) => x.id === id); },
    claimDaily(id) {
      const d = this.ensureDaily().list.find((x) => x.id === id);
      const def = this.dailyDef(id);
      if (!d || !d.done || d.claimed) return;
      d.claimed = true;
      UVM.progress.addXP(def.reward.xp); UVM.progress.addCoins(def.reward.coins);
      UVM.audio.sfx('coin');
      UVM.store.save('claim');
      UVM.bus.emit('quest:update');
    },
    /* Personal daily study goal (minutes) */
    studyGoalStatus() {
      const d = UVM.progress.day(), goal = this.s.goals.dailyMinutes * 60;
      return { done: d.study >= goal, pct: goal ? d.study / goal : 0, studied: d.study, goal };
    },
    checkStudyGoal() {
      const st = this.studyGoalStatus(), daily = this.ensureDaily();
      if (st.done && !daily.goalClaimed) {
        daily.goalClaimed = true;
        UVM.progress.addXP(60); UVM.progress.addCoins(30);
        UVM.audio.sfx('levelup');
        UVM.ui.banner('Meta diaria cumplida', this.s.goals.dailyMinutes + ' minutos de estudio', '+60 XP · +30 créditos');
        UVM.bus.emit('quest:update');
      }
    },
    pendingClaims() {
      let n = 0;
      Object.values(this.s.quests.side).forEach((s) => { if (s.done && !s.claimed) n++; });
      this.ensureDaily().list.forEach((d) => { if (d.done && !d.claimed) n++; });
      return n;
    },
    currentObjectiveText() {
      const ch = this.chapter();
      if (!ch) return { k: 'Modo libre', t: 'Campus completo', d: 'Estudia, repasa y supera tus marcas.' };
      const o = ch.objectives.find((x) => this.progressOf(ch.id, x.id) < (x.n || 1));
      const prog = o && o.n ? ' (' + this.progressOf(ch.id, o.id) + '/' + o.n + ')' : '';
      return { k: 'Capítulo ' + ch.n, t: ch.title, d: o ? o.text + prog : 'Completado' };
    }
  });
})();
