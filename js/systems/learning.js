/* Spaced repetition (SM-2 variant) + adaptive learning model.
   Everything runs locally from the saved state. */
(function () {
  'use strict';
  const U = UVM.util;
  const DAY = 86400000;

  /* ================= SRS ================= */
  const SRS = (UVM.srs = {
    get s() { return UVM.store.state; },
    card(id, create) {
      let c = this.s.srs[id];
      if (!c && create) c = this.s.srs[id] = { e: 2.5, i: 0, d: 0, r: 0, l: 0, s: 0, c: 0, w: 0, t: 0, st: 'new' };
      return c;
    },
    /* grade: 0 again, 1 hard, 2 good, 3 easy */
    grade(id, g) {
      const c = this.card(id, true), now = Date.now();
      const wasNew = c.s === 0;
      c.s++; c.t = now;
      if (g === 0) {
        c.w++; c.l += c.r > 0 ? 1 : 0; c.r = 0; c.i = 0;
        c.e = Math.max(1.3, c.e - 0.2);
        c.d = now + 10 * 60 * 1000; // again in 10 minutes
      } else {
        c.c++;
        if (c.r === 0) c.i = g === 1 ? 0.5 : g === 2 ? 1 : 3;
        else if (c.r === 1) c.i = g === 1 ? 2 : g === 2 ? 3 : 6;
        else c.i = Math.round(c.i * (g === 1 ? 1.2 : g === 2 ? c.e : c.e * 1.35) * 10) / 10;
        c.e = U.clamp(c.e + (g === 1 ? -0.15 : g === 3 ? 0.15 : 0), 1.3, 3.0);
        c.r++;
        c.d = now + c.i * DAY;
      }
      c.st = this.status(c);
      if (wasNew) { UVM.progress.day().words++; UVM.bus.emit('word:new', id); }
      UVM.bus.emit('word:review', { id, g, card: c });
      UVM.store.markDirty();
      return c;
    },
    /* Activities report answers; only move the schedule when the card is due or new */
    fromActivity(id, correct) {
      const c = this.card(id, false);
      if (!c || c.s === 0 || c.d <= Date.now()) return this.grade(id, correct ? 2 : 0);
      c.s++; c.t = Date.now();
      if (correct) c.c++; else { c.w++; c.d = Math.min(c.d, Date.now() + DAY); }
      c.st = this.status(c);
      UVM.bus.emit('word:review', { id, g: correct ? 2 : 0, card: c, light: true });
      return c;
    },
    status(c) {
      if (!c || c.s === 0) return 'new';
      const acc = c.c / Math.max(1, c.s);
      if (c.l >= 2 || (c.s >= 3 && acc < 0.6)) return 'difficult';
      if (c.i >= 7 && acc >= 0.75) return 'learned';
      if (c.r >= 2) return 'review';
      return 'learning';
    },
    due(limitNew) {
      const now = Date.now(), s = this.s;
      const inDeck = s.deck.filter((id) => UVM.content.byId[id]);
      const due = inDeck.filter((id) => { const c = s.srs[id]; return c && c.s > 0 && c.d <= now; })
        .sort((a, b) => s.srs[a].d - s.srs[b].d);
      const fresh = inDeck.filter((id) => !s.srs[id] || s.srs[id].s === 0).slice(0, limitNew == null ? s.goals.dailyWords : limitNew);
      return { due, fresh, queue: due.concat(fresh) };
    },
    counts() {
      const s = this.s, out = { total: s.deck.length, new: 0, learning: 0, review: 0, learned: 0, difficult: 0, due: 0 };
      const now = Date.now();
      s.deck.forEach((id) => {
        const c = s.srs[id];
        const st = c ? c.st : 'new';
        out[st] = (out[st] || 0) + 1;
        if (c && c.s > 0 && c.d <= now) out.due++;
      });
      return out;
    },
    addToDeck(ids) {
      let n = 0;
      ids.forEach((id) => { if (!this.s.deck.includes(id)) { this.s.deck.push(id); n++; } });
      if (n) { UVM.bus.emit('deck:add', n); UVM.store.markDirty(); }
      return n;
    },
    retention() {
      // share of reviews in the last 30 days that were correct
      const cards = Object.values(this.s.srs).filter((c) => c.s > 0 && c.t > Date.now() - 30 * DAY);
      const seen = cards.reduce((a, c) => a + c.s, 0), ok = cards.reduce((a, c) => a + c.c, 0);
      return seen ? ok / seen : 0;
    }
  });

  /* ================= Adaptive model ================= */
  const SKILLS = {
    vocab: 'Vocabulario', grammar: 'Gramática', reading: 'Reading', listening: 'Listening',
    writing: 'Writing', spelling: 'Spelling', translation: 'Traducción', dialogue: 'Conversación', critical: 'Pensamiento crítico'
  };
  const A = (UVM.adaptive = {
    SKILLS,
    get s() { return UVM.store.state; },
    rec(key) {
      return (this.s.skills[key] = this.s.skills[key] || { n: 0, ok: 0, ewma: 0.5, t: 0, tn: 0, last: 0, streak: 0 });
    },
    /* skill: 'grammar:present-perfect' or 'vocab'. ms: response time. item: stable item id */
    record(skill, correct, ms, item) {
      const keys = [skill];
      if (skill.includes(':')) keys.push(skill.split(':')[0]);
      keys.forEach((k) => {
        const r = this.rec(k);
        r.n++; if (correct) r.ok++;
        r.ewma = r.ewma * 0.82 + (correct ? 1 : 0) * 0.18;
        // time only counts on correct answers and is capped (speed ≠ mastery)
        if (correct && ms > 0 && ms < 120000) { r.t += ms; r.tn++; }
        r.streak = correct ? r.streak + 1 : 0;
        r.last = Date.now();
      });
      if (item) {
        const e = this.s.itemErrors;
        if (!correct) e[item] = (e[item] || 0) + 1;
        else if (e[item]) { e[item] = Math.max(0, e[item] - 0.5); if (!e[item]) delete e[item]; }
        const keys2 = Object.keys(e);
        if (keys2.length > 400) keys2.slice(0, keys2.length - 400).forEach((k) => delete e[k]);
      }
      UVM.progress.recordAnswer(correct);
      if (UVM.study) UVM.study.onAnswer(skill, correct, item);
      UVM.bus.emit('answer', { correct, skill });
      UVM.store.markDirty();
    },
    /* Mastery 0..1: EWMA accuracy shrunk toward 0.5 until there is enough evidence,
       plus a small fluency bonus from response time on correct answers. */
    mastery(key) {
      const r = this.s.skills[key];
      if (!r || !r.n) return null;
      const conf = Math.min(1, r.n / 12);
      let m = 0.5 + (r.ewma - 0.5) * conf;
      const acc = r.ok / r.n;
      m = m * 0.75 + acc * conf * 0.25 + (1 - conf) * 0.125;
      if (r.tn >= 5) {
        const avg = r.t / r.tn;
        const fluency = U.clamp((15000 - avg) / 12000, 0, 1);
        m = m * 0.92 + fluency * 0.08 * (acc > 0.7 ? 1 : 0);
      }
      return U.clamp(m, 0, 1);
    },
    level(key) {
      const m = this.mastery(key);
      if (m == null) return { label: 'Sin datos', cls: '' };
      if (m >= 0.85) return { label: 'Dominado', cls: 'ok' };
      if (m >= 0.65) return { label: 'En progreso', cls: 'warn' };
      return { label: 'Requiere refuerzo', cls: 'red' };
    },
    /* Difficulty hint for an activity: -1 easier, 0 same, +1 harder */
    difficultyShift(key) {
      const r = this.s.skills[key], m = this.mastery(key);
      if (!r || r.n < 6) return 0;
      if (m >= 0.85 && r.n >= 10) return 1;
      if (m < 0.5) return -1;
      return 0;
    },
    weakGrammar() {
      return UVM.content.grammar
        .map((t) => ({ t, m: this.mastery('grammar:' + t.id), r: this.s.skills['grammar:' + t.id] }))
        .filter((x) => x.m != null && x.r.n >= 3 && x.m < 0.65)
        .sort((a, b) => a.m - b.m);
    },
    repeatedErrors(n) {
      return Object.entries(this.s.itemErrors).filter(([, v]) => v >= 2).sort((a, b) => b[1] - a[1]).slice(0, n || 6);
    },
    recommendations() {
      const out = [], s = this.s;
      const cnt = SRS.counts();
      if (cnt.due > 0) out.push({ icon: 'cards', text: 'Tienes ' + cnt.due + ' tarjetas listas para repasar.', act: 'flashcards', prio: 10 });
      if (cnt.difficult > 0) out.push({ icon: 'flame', text: cnt.difficult + ' palabras difíciles necesitan refuerzo.', act: 'flashcards', params: { filter: 'difficult' }, prio: 8 });
      this.weakGrammar().slice(0, 2).forEach((x) => out.push({ icon: 'book', text: 'Refuerza ' + x.t.title + ' (' + Math.round(x.m * 100) + '% de dominio).', act: 'grammar', params: { topic: x.t.id }, prio: 9 }));
      Object.keys(SKILLS).forEach((k) => {
        const m = this.mastery(k), r = s.skills[k];
        if (m != null && r.n >= 5 && m < 0.6 && k !== 'grammar' && k !== 'vocab') out.push({ icon: 'target', text: SKILLS[k] + ': precisión baja. Practica con una actividad de refuerzo.', act: skillActivity(k), prio: 7 });
        if (m != null && r.n >= 12 && m >= 0.88) out.push({ icon: 'zap', text: SKILLS[k] + ' dominado: prueba un nivel más difícil.', act: skillActivity(k), params: { harder: true }, prio: 4 });
      });
      ['reading', 'listening', 'writing'].forEach((k) => { if (!s.skills[k]) out.push({ icon: 'compass', text: 'Aún no practicas ' + SKILLS[k] + '. Pruébalo hoy.', act: skillActivity(k), prio: 3 }); });
      if (!s.deck.length) out.push({ icon: 'layers', text: 'Crea tus primeras tarjetas de estudio en la Estación Tutor.', act: 'vocab', prio: 6 });
      const d = UVM.progress.day();
      if (d.study < s.goals.dailyMinutes * 60) out.push({ icon: 'clock', text: 'Te faltan ' + Math.ceil((s.goals.dailyMinutes * 60 - d.study) / 60) + ' min para tu meta diaria de estudio.', act: 'study', prio: 5 });
      return out.sort((a, b) => b.prio - a.prio).slice(0, 6);
    }
  });
  function skillActivity(k) {
    return { vocab: 'vocab', grammar: 'grammar', reading: 'reading', listening: 'listening', writing: 'writing', spelling: 'spelling', translation: 'translation', dialogue: 'dialogue', critical: 'aicompare' }[k] || 'vocab';
  }
  A.skillActivity = skillActivity;
})();
