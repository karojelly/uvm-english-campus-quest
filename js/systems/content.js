/* Content manager: builds the runtime content index from data/*.js plus imported
   JSON packs (stored locally). Lets you add official units later without code. */
(function () {
  'use strict';
  const U = UVM.util;
  const PKEY = 'uvmcq.packs.v1';

  const C = (UVM.content = {
    words: [], byId: {}, units: [], packs: [],

    build() {
      this.words = []; this.byId = {}; this.units = [];
      const base = UVM.data.vocabulary;
      base.units.forEach((u) => this._addUnit(u, base.source || 'complementary', null));
      this.packs = this.loadPacks();
      this.packs.forEach((p) => (p.units || []).forEach((u) => this._addUnit(u, p.source || 'imported', p.name)));
      this.units.sort((a, b) => a.level - b.level || a.unit - b.unit || (a.pack ? 1 : 0) - (b.pack ? 1 : 0));
      const g = UVM.data.grammar.topics;
      this.grammar = g;
      this.grammarById = {}; g.forEach((t) => (this.grammarById[t.id] = t));
      this.reading = UVM.data.reading.cases;
      this.listening = UVM.data.listening.tracks;
      this.dialogues = UVM.data.dialogues.scenarios;
      this.smalltalk = UVM.data.dialogues.smalltalk;
      this.expressions = UVM.data.translation.expressions;
      this.typed = UVM.data.translation.typed;
      this.writing = UVM.data.writing.tasks;
      this.aicompare = UVM.data.aicompare.cases;
      // merge extra content types from packs
      this.packs.forEach((p) => {
        if (Array.isArray(p.reading)) this.reading = this.reading.concat(p.reading.filter(validReading));
        if (Array.isArray(p.listening)) this.listening = this.listening.concat(p.listening.filter(validListening));
      });
      return this;
    },

    _addUnit(u, source, packName) {
      const key = (packName ? 'P' + U.hash(packName).toString(36) + '-' : '') + 'L' + u.level + 'U' + u.unit;
      const unit = { key, level: u.level, unit: u.unit, title: u.title, titleEs: u.titleEs || u.title, source, pack: packName, words: [] };
      (u.words || []).forEach((w) => {
        const o = Array.isArray(w) ? { en: w[0], es: w[1], pos: w[2], defEn: w[3], defEs: w[4], exEn: w[5], exEs: w[6], diff: w[7] || 1 } : Object.assign({}, w);
        if (!o.en || !o.es) return;
        o.id = key + ':' + U.norm(o.en).replace(/\s+/g, '-');
        if (this.byId[o.id]) return;
        o.level = u.level; o.unit = u.unit; o.unitKey = key; o.unitTitle = u.title; o.source = source; o.audio = o.audio || null;
        o.diff = U.clamp(parseInt(o.diff, 10) || 1, 1, 3);
        this.words.push(o); this.byId[o.id] = o; unit.words.push(o.id);
      });
      if (unit.words.length) this.units.push(unit);
    },

    unitsForLevel(level) { return this.units.filter((u) => u.level === level); },
    unit(key) { return this.units.find((u) => u.key === key); },
    wordsForLevel(level, spread) {
      return this.words.filter((w) => spread ? Math.abs(w.level - level) <= spread : w.level === level);
    },
    /* Words near the player's level, weighted by adaptive needs */
    pickWords(n, opts) {
      opts = opts || {};
      const lvl = opts.level || UVM.store.state.player.englishLevel;
      let pool = opts.unitKey ? this.unit(opts.unitKey).words.map((id) => this.byId[id]) : this.words.filter((w) => w.level <= lvl && w.level >= Math.max(1, lvl - 1));
      if (!pool.length) pool = this.words.slice();
      const srs = UVM.store.state.srs;
      const weighted = pool.map((w) => {
        const c = srs[w.id];
        let wt = 1;
        if (c) { if (c.st === 'difficult') wt += 2.5; if (c.st === 'learned') wt *= 0.5; if (c.w > c.c) wt += 1; }
        else wt += 0.6;
        if (w.level === lvl) wt += 0.8;
        if (opts.diff) wt *= w.diff === opts.diff ? 1.6 : 0.8;
        return { w, k: Math.random() * wt };
      });
      weighted.sort((a, b) => b.k - a.k);
      return weighted.slice(0, n).map((x) => x.w);
    },
    distractors(word, n, field) {
      field = field || 'es';
      const same = this.words.filter((w) => w.id !== word.id && w[field] !== word[field] && w.pos === word.pos);
      const any = this.words.filter((w) => w.id !== word.id && w[field] !== word[field]);
      const pool = U.shuffle(same.length >= n ? same : any);
      const out = [], seen = new Set([U.norm(word[field])]);
      for (const w of pool) { const k = U.norm(w[field]); if (!seen.has(k)) { seen.add(k); out.push(w); } if (out.length >= n) break; }
      return out;
    },

    /* ---------- Content packs ---------- */
    loadPacks() {
      try { const raw = localStorage.getItem(PKEY); const arr = raw ? JSON.parse(raw) : []; return Array.isArray(arr) ? arr : []; }
      catch (e) { return []; }
    },
    savePacks() {
      try { localStorage.setItem(PKEY, JSON.stringify(this.packs)); return true; }
      catch (e) { UVM.ui.toast('No se pudo guardar el paquete (almacenamiento lleno).', 'error'); return false; }
    },
    validatePack(obj) {
      const errors = [];
      if (!obj || typeof obj !== 'object') return ['El archivo está vacío.'];
      if (obj.format !== 'uvm-campus-quest-pack') errors.push('Falta "format": "uvm-campus-quest-pack".');
      if (!obj.name || typeof obj.name !== 'string') errors.push('Falta "name" (nombre del paquete).');
      if (!Array.isArray(obj.units) || !obj.units.length) errors.push('"units" debe ser una lista con al menos una unidad.');
      (obj.units || []).forEach((u, i) => {
        if (!(u.level >= 1 && u.level <= 5)) errors.push('Unidad ' + (i + 1) + ': "level" debe ser 1–5.');
        if (!(u.unit >= 1)) errors.push('Unidad ' + (i + 1) + ': "unit" debe ser un número.');
        if (!u.title) errors.push('Unidad ' + (i + 1) + ': falta "title".');
        if (!Array.isArray(u.words) || !u.words.length) errors.push('Unidad ' + (i + 1) + ': "words" está vacío.');
        (u.words || []).forEach((w, j) => {
          const ok = Array.isArray(w) ? (w[0] && w[1]) : (w && w.en && w.es);
          if (!ok) errors.push('Unidad ' + (i + 1) + ', palabra ' + (j + 1) + ': requiere al menos "en" y "es".');
        });
      });
      return errors.slice(0, 8);
    },
    importPack(text) {
      let obj;
      try { obj = JSON.parse(text); } catch (e) { return { ok: false, errors: ['JSON inválido: ' + e.message] }; }
      const errors = this.validatePack(obj);
      if (errors.length) return { ok: false, errors };
      obj.source = obj.source === 'official' ? 'official' : 'imported';
      obj.imported = new Date().toISOString();
      this.packs = this.packs.filter((p) => p.name !== obj.name).concat([obj]);
      if (!this.savePacks()) return { ok: false, errors: ['Sin espacio de almacenamiento.'] };
      this.build();
      const n = obj.units.reduce((s, u) => s + u.words.length, 0);
      return { ok: true, units: obj.units.length, words: n };
    },
    removePack(name) {
      this.packs = this.packs.filter((p) => p.name !== name);
      this.savePacks(); this.build();
    },
    template() {
      return JSON.stringify({
        format: 'uvm-campus-quest-pack', name: 'Mi paquete de unidades', source: 'imported',
        description: 'Ejemplo: copia las palabras de tu unidad. Campos opcionales: defEn, defEs, exEn, exEs, pos, diff (1-3), audio (ruta local).',
        units: [{ level: 1, unit: 4, title: 'My New Unit', titleEs: 'Mi nueva unidad', words: [
          { en: 'example', es: 'ejemplo', pos: 'noun', defEn: 'Something that shows what others are like.', defEs: 'Algo que muestra cómo son otros.', exEn: 'This is an example.', exEs: 'Este es un ejemplo.', diff: 1 },
          ['tutor', 'tutor', 'noun', 'A teacher who helps one student or a small group.', 'Profesor que ayuda a un estudiante o grupo pequeño.', 'My tutor explains grammar clearly.', 'Mi tutor explica la gramática con claridad.', 1]
        ] }]
      }, null, 2);
    }
  });

  function validReading(r) { return r && r.id && Array.isArray(r.text) && Array.isArray(r.questions); }
  function validListening(l) { return l && l.id && Array.isArray(l.lines) && Array.isArray(l.questions); }
})();
