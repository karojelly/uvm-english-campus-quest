/* Achievements, badges, key items and the university store */
(function () {
  'use strict';
  const U = UVM.util;
  const st = () => UVM.store.state;
  const pa = (id) => (st().stats.perActivity[id] || { plays: 0, best: 0 });

  const LIST = [
    { id: 'first-steps', title: 'Primeros pasos', desc: 'Habla con el Profesor de Inglés.', icon: 'hand', check: (s) => s.quests.completed.includes('first-day') },
    { id: 'first-deck', title: 'Mazo inicial', desc: 'Crea tus primeras tarjetas de estudio.', icon: 'cards', check: (s) => s.deck.length >= 10 },
    { id: 'words25', title: 'Coleccionista de palabras', desc: 'Repasa 25 palabras distintas.', icon: 'layers', check: (s) => Object.values(s.srs).filter((c) => c.s > 0).length >= 25 },
    { id: 'words75', title: 'Diccionario andante', desc: 'Repasa 75 palabras distintas.', icon: 'book', check: (s) => Object.values(s.srs).filter((c) => c.s > 0).length >= 75 },
    { id: 'learned20', title: 'Memoria de largo plazo', desc: 'Consolida 20 palabras (estado aprendida o en revisión).', icon: 'brain', check: () => UVM.progress.wordsLearnedCount() >= 20 },
    { id: 'streak3', title: 'Constancia', desc: 'Estudia 3 días seguidos.', icon: 'flame', check: (s) => s.streak.best >= 3 },
    { id: 'streak7', title: 'Semana completa', desc: 'Racha de 7 días.', icon: 'flame', check: (s) => s.streak.best >= 7 },
    { id: 'acts10', title: 'Estudiante activo', desc: 'Completa 10 actividades.', icon: 'check', check: (s) => s.stats.activities >= 10 },
    { id: 'acts50', title: 'Incansable', desc: 'Completa 50 actividades.', icon: 'zap', check: (s) => s.stats.activities >= 50 },
    { id: 'perfect', title: 'Sin errores', desc: 'Obtén 100% en cualquier actividad.', icon: 'star', check: (s) => Object.values(s.stats.perActivity).some((p) => p.best === 100) },
    { id: 'battle3', title: 'Duelista gramatical', desc: 'Gana 3 Grammar Battles.', icon: 'sword', check: (s) => (s.stats.battleWins || 0) >= 3 },
    { id: 'detective3', title: 'Gran detective', desc: 'Resuelve 3 casos de lectura.', icon: 'search', check: (s) => (s.stats.casesSolved || []).length >= 3 },
    { id: 'listener', title: 'Buen oído', desc: 'Completa 4 Listening Challenges.', icon: 'headphones', check: () => pa('listening').plays >= 4 },
    { id: 'speaker', title: 'Conversador', desc: 'Completa 4 diálogos del simulador.', icon: 'chat', check: () => pa('dialogue').plays >= 4 },
    { id: 'critic', title: 'Pensamiento crítico', desc: 'Obtén 100% en AI Compare.', icon: 'scale', check: () => pa('aicompare').best === 100 },
    { id: 'study1h', title: 'Una hora de estudio', desc: 'Acumula 60 minutos de estudio efectivo.', icon: 'clock', check: (s) => s.stats.studyTime >= 3600 },
    { id: 'study5h', title: 'Cinco horas', desc: 'Acumula 5 horas de estudio efectivo.', icon: 'clock', check: (s) => s.stats.studyTime >= 18000 },
    { id: 'sessions5', title: 'Concentración', desc: 'Completa 5 sesiones de estudio.', icon: 'target', check: (s) => s.sessions.filter((x) => x.completed).length >= 5 },
    { id: 'explorer', title: 'Explorador del campus', desc: 'Entra a 8 edificios distintos.', icon: 'compass', check: (s) => (s.world.visited || []).length >= 8 },
    { id: 'pages', title: 'Páginas perdidas', desc: 'Encuentra todas las páginas del campus.', icon: 'feather', check: (s) => s.world.pages.length >= 8 },
    { id: 'social', title: 'Sociable', desc: 'Conversa con 10 estudiantes.', icon: 'message', check: (s) => (s.stats.smalltalk || 0) >= 10 },
    { id: 'style', title: 'Estilo propio', desc: 'Compra 3 artículos en la tienda.', icon: 'shirt', check: (s) => s.inventory.owned.length >= 3 },
    { id: 'grammar5', title: 'Arquitecto de oraciones', desc: 'Alcanza 85% de dominio en 5 temas de gramática.', icon: 'puzzle', check: () => UVM.content.grammar.filter((t) => (UVM.adaptive.mastery('grammar:' + t.id) || 0) >= 0.85).length >= 5 },
    { id: 'midterm', title: 'Parcial aprobado', desc: 'Aprueba la Evaluación Parcial.', icon: 'clipboard', check: (s) => s.quests.completed.includes('midterm') },
    { id: 'graduate', title: 'Graduado del Campus Quest', desc: 'Aprueba el Examen Final.', icon: 'cap', check: (s) => s.quests.completed.includes('final') },
    { id: 'night', title: 'Búho nocturno', desc: 'Completa una actividad después de las 22:00.', icon: 'eye', check: (s) => !!s.stats.nightOwl },
    { id: 'early', title: 'Madrugador', desc: 'Completa una actividad antes de las 8:00.', icon: 'spark', check: (s) => !!s.stats.earlyBird }
  ];

  const KEY_ITEMS = {
    'student-id': { name: 'Credencial de estudiante', desc: 'Tu identificación del campus. Te da acceso al Main Hall.', icon: 'user' },
    'campus-map': { name: 'Mapa del campus', desc: 'Regalo del Profesor de Inglés. Abre el mapa con la tecla M.', icon: 'map' },
    'library-pass': { name: 'Pase de biblioteca', desc: 'Acceso a la Grammar Library y la Reading Library.', icon: 'book' },
    'lab-keycard': { name: 'Tarjeta del laboratorio', desc: 'Acceso al Computer Lab.', icon: 'monitor' },
    'exam-pass': { name: 'Pase al examen final', desc: 'Autoriza tu Examen Final en la Examination Arena.', icon: 'clipboard' }
  };
  const CONSUMABLES = {
    hint: { name: 'Pergamino de pista', desc: 'Elimina dos opciones incorrectas en Grammar Battle y exámenes de práctica.', price: 30, icon: 'bulb' },
    shield: { name: 'Escudo de concentración', desc: 'Bloquea un golpe en Grammar Battle.', price: 45, icon: 'shield' }
  };

  const ACH = (UVM.achievements = {
    LIST, KEY_ITEMS, CONSUMABLES,
    init() {
      let t = null;
      const queue = () => { clearTimeout(t); t = setTimeout(() => this.check(), 400); };
      ['activity:complete', 'word:review', 'chapter:complete', 'session:complete', 'page:found', 'smalltalk', 'shop:buy', 'streak', 'area:enter', 'deck:add'].forEach((e) => UVM.bus.on(e, queue));
      UVM.bus.on('activity:complete', () => {
        const hr = new Date().getHours();
        if (hr >= 22) st().stats.nightOwl = true;
        if (hr < 8) st().stats.earlyBird = true;
      });
    },
    check() {
      const s = st(); if (!s) return;
      LIST.forEach((a) => {
        if (s.achievements[a.id]) return;
        let ok = false;
        try { ok = a.check(s); } catch (e) { ok = false; }
        if (ok) {
          s.achievements[a.id] = Date.now();
          UVM.progress.addXP(40); UVM.progress.addCoins(20);
          UVM.audio.sfx('unlock');
          UVM.ui.toast('Logro desbloqueado: ' + a.title, 'gold', 'medal');
          UVM.bus.emit('achievement', a);
        }
      });
      UVM.store.markDirty();
    },
    count() { return Object.keys(st().achievements).length; },

    /* Store: cosmetics come from the avatar option catalog (UVM.avatar.OPTIONS with price) */
    shopItems() {
      const out = [];
      const O = UVM.avatar.OPTIONS;
      Object.keys(O).forEach((cat) => {
        (O[cat].items || []).forEach((it) => { if (it.price) out.push({ id: cat + ':' + it.id, cat, item: it, price: it.price, name: it.label, catLabel: O[cat].label }); });
      });
      return out;
    },
    owns(id) { return st().inventory.owned.includes(id); },
    buy(id) {
      const it = this.shopItems().find((x) => x.id === id);
      if (!it || this.owns(id)) return false;
      if (!UVM.progress.spend(it.price)) { UVM.audio.sfx('wrong'); UVM.ui.toast('No tienes créditos suficientes. Completa actividades para ganar más.', 'warn', 'coin'); return false; }
      st().inventory.owned.push(id);
      UVM.audio.sfx('coin');
      UVM.ui.toast('Compraste: ' + it.name + '. Equípalo desde Mi personaje.', 'ok', 'bag');
      UVM.bus.emit('shop:buy', { id });
      UVM.store.save('buy');
      return true;
    },
    buyConsumable(id) {
      const c = CONSUMABLES[id];
      if (!UVM.progress.spend(c.price)) { UVM.audio.sfx('wrong'); UVM.ui.toast('Créditos insuficientes.', 'warn', 'coin'); return false; }
      const inv = st().inventory.consumables;
      inv[id] = (inv[id] || 0) + 1;
      UVM.audio.sfx('coin');
      UVM.bus.emit('shop:buy', { id });
      UVM.store.save('buy');
      return true;
    },
    useConsumable(id) {
      const inv = st().inventory.consumables;
      if (!inv[id]) return false;
      inv[id]--; UVM.store.markDirty(); return true;
    }
  });
})();
