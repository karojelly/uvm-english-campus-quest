/* Save system: localStorage (primary) + rotating backup + IndexedDB mirror.
   Export / import JSON with validation and migration. */
(function () {
  'use strict';
  const U = UVM.util;
  const KEY = 'uvmcq.save.v1';
  const BAK = 'uvmcq.save.bak';
  const SKEY = 'uvmcq.settings.v1';
  const SCHEMA = 1;

  const DEFAULT_SETTINGS = {
    master: 0.8, music: 0.55, sfx: 0.8, ambient: 0.5,
    reduceMotion: false, particles: true, screenShake: true,
    showTranslations: true, transcriptAlways: false, autoSpeak: false,
    voiceRate: 0.95, voiceName: '', textScale: 1, highContrast: false,
    freeMode: false, dialogueSpeed: 1, uiLang: 'es', showFps: false, timeOfDay: 'auto'
  };

  const DEFAULT_APPEARANCE = {
    body: 'b', skin: 2, face: 'oval', eyes: 'round', eyeColor: '#3b2a20',
    hair: 'short', hairColor: '#2b1d16', top: 'hoodie', topColor: '#c8102e',
    bottom: 'jeans', bottomColor: '#2c3e57', shoes: '#1d1d1f',
    acc: 'none', accColor: '#1d1d1f', bag: 'classic', bagColor: '#26262b'
  };

  function newState(name, appearance, englishLevel) {
    const now = Date.now();
    return {
      schema: SCHEMA, gameVersion: UVM.VERSION, created: now, updated: now, id: U.uid(),
      player: { name: name || 'Student', appearance: Object.assign({}, DEFAULT_APPEARANCE, appearance || {}), englishLevel: englishLevel || 1, level: 1, xp: 0, coins: 60 },
      world: { area: 'campus', x: null, y: null, dir: 'down', chapter: 1, unlocked: ['campus', 'main'], flags: {}, talked: [], pages: [] },
      quests: { completed: [], side: {}, daily: { date: '', list: [] }, chapterProgress: {} },
      inventory: { owned: [], keyItems: ['student-id'], consumables: { hint: 3, shield: 1 }, equipped: {} },
      achievements: {},
      srs: {},
      deck: [],
      skills: {},
      itemErrors: {},
      stats: { playTime: 0, studyTime: 0, activities: 0, answers: 0, correct: 0, perActivity: {}, daily: {}, wordsLearned: 0 },
      history: [],
      sessions: [],
      goals: { dailyMinutes: 20, dailyWords: 15, weeklyDays: 5 },
      streak: { current: 0, best: 0, lastDate: '', graceWeek: '' },
      notes: [],
      lastUnit: { level: 1, unit: 1 }
    };
  }

  const store = (UVM.store = {
    state: null,
    settings: Object.assign({}, DEFAULT_SETTINGS),
    DEFAULT_APPEARANCE,
    lastError: null,
    _dirty: false,
    _timer: null,

    loadSettings() {
      try {
        const raw = localStorage.getItem(SKEY);
        if (raw) this.settings = Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
      } catch (e) { console.warn('settings load', e); }
      return this.settings;
    },
    saveSettings() {
      try { localStorage.setItem(SKEY, JSON.stringify(this.settings)); }
      catch (e) { this._error('No se pudo guardar la configuración', e); }
      UVM.bus.emit('settings', this.settings);
    },

    hasSave() {
      try { return !!localStorage.getItem(KEY) || !!localStorage.getItem(BAK); } catch (e) { return false; }
    },
    saveMeta() {
      try {
        const raw = localStorage.getItem(KEY) || localStorage.getItem(BAK);
        if (!raw) return null;
        const s = JSON.parse(raw);
        return { name: s.player.name, level: s.player.level, englishLevel: s.player.englishLevel, updated: s.updated, chapter: s.world.chapter, appearance: s.player.appearance };
      } catch (e) { return null; }
    },

    newGame(name, appearance, englishLevel) {
      this.state = newState(name, appearance, englishLevel);
      this.save('new');
      return this.state;
    },

    load() {
      let raw = null, src = 'primary';
      try { raw = localStorage.getItem(KEY); } catch (e) { this._error('No se puede acceder al almacenamiento local', e); }
      let parsed = this._parse(raw);
      if (!parsed) {
        try { raw = localStorage.getItem(BAK); } catch (e) { raw = null; }
        parsed = this._parse(raw); src = 'backup';
      }
      if (!parsed) return false;
      const v = this.validate(parsed);
      if (!v.ok) { this._error('La partida guardada está dañada: ' + v.errors[0]); return false; }
      this.state = v.state;
      if (src === 'backup') UVM.bus.emit('toast', { text: 'Se recuperó la partida desde la copia de respaldo.', kind: 'warn' });
      return true;
    },

    /* Async recovery from IndexedDB mirror (used when localStorage was wiped) */
    async recoverFromIDB() {
      const raw = await idb.get('save');
      const parsed = this._parse(raw);
      if (!parsed) return false;
      const v = this.validate(parsed);
      if (!v.ok) return false;
      this.state = v.state;
      this.save('recovered');
      return true;
    },

    _parse(raw) { if (!raw) return null; try { return JSON.parse(raw); } catch (e) { return null; } },

    save(reason) {
      if (!this.state) return false;
      this.state.updated = Date.now();
      this.state.gameVersion = UVM.VERSION;
      let json;
      try { json = JSON.stringify(this.state); } catch (e) { this._error('Error al serializar la partida', e); return false; }
      try {
        const prev = localStorage.getItem(KEY);
        if (prev && reason !== 'tick') localStorage.setItem(BAK, prev);
        localStorage.setItem(KEY, json);
      } catch (e) {
        // Quota exceeded: trim history and retry once
        try {
          this.state.history = this.state.history.slice(-80);
          this.state.sessions = this.state.sessions.slice(-30);
          localStorage.removeItem(BAK);
          localStorage.setItem(KEY, JSON.stringify(this.state));
        } catch (e2) { this._error('No hay espacio para guardar. Exporta tu partida como respaldo.', e2); return false; }
      }
      idb.set('save', json).catch(() => {});
      this._dirty = false;
      UVM.bus.emit('saved', reason);
      return true;
    },
    markDirty() {
      this._dirty = true;
      clearTimeout(this._timer);
      this._timer = setTimeout(() => this.save('auto'), 1500);
    },

    deleteSave() {
      try { localStorage.removeItem(KEY); localStorage.removeItem(BAK); } catch (e) {}
      idb.del('save').catch(() => {});
      this.state = null;
    },

    exportJSON() {
      if (!this.state) return null;
      const payload = { format: 'uvm-campus-quest-save', schema: SCHEMA, exported: new Date().toISOString(), settings: this.settings, state: this.state };
      return JSON.stringify(payload, null, 2);
    },

    importJSON(text) {
      let obj;
      try { obj = JSON.parse(text); } catch (e) { return { ok: false, errors: ['El archivo no es JSON válido.'] }; }
      if (!obj || obj.format !== 'uvm-campus-quest-save' || !obj.state) return { ok: false, errors: ['El archivo no es un respaldo de UVM English: The Campus Quest.'] };
      const v = this.validate(obj.state);
      if (!v.ok) return v;
      this.state = v.state;
      if (obj.settings && typeof obj.settings === 'object') {
        const clean = {};
        Object.keys(DEFAULT_SETTINGS).forEach((k) => { if (typeof obj.settings[k] === typeof DEFAULT_SETTINGS[k]) clean[k] = obj.settings[k]; });
        this.settings = Object.assign({}, DEFAULT_SETTINGS, clean);
        this.saveSettings();
      }
      this.save('import');
      return { ok: true, errors: [], state: this.state };
    },

    /* Structural validation + repair against the default template */
    validate(s) {
      const errors = [];
      if (!s || typeof s !== 'object') return { ok: false, errors: ['Estructura vacía.'] };
      if (typeof s.schema !== 'number' || s.schema > SCHEMA) errors.push('Versión de guardado no compatible.');
      if (!s.player || typeof s.player !== 'object') errors.push('Falta el perfil del jugador.');
      if (errors.length) return { ok: false, errors };
      const base = newState();
      const out = deepMerge(base, s);
      // Sanitise critical fields
      const p = out.player;
      p.name = String(p.name || 'Student').replace(/[<>]/g, '').slice(0, 24) || 'Student';
      p.level = U.clamp(parseInt(p.level, 10) || 1, 1, 99);
      p.xp = Math.max(0, Number(p.xp) || 0);
      p.coins = U.clamp(Math.floor(Number(p.coins) || 0), 0, 999999);
      p.englishLevel = U.clamp(parseInt(p.englishLevel, 10) || 1, 1, 5);
      p.appearance = Object.assign({}, DEFAULT_APPEARANCE, p.appearance || {});
      Object.keys(p.appearance).forEach((k) => { if (typeof p.appearance[k] === 'string') p.appearance[k] = p.appearance[k].slice(0, 32); });
      out.world.chapter = U.clamp(parseInt(out.world.chapter, 10) || 1, 1, 11);
      ['unlocked', 'talked', 'pages'].forEach((k) => { if (!Array.isArray(out.world[k])) out.world[k] = []; });
      ['completed'].forEach((k) => { if (!Array.isArray(out.quests[k])) out.quests[k] = []; });
      if (!Array.isArray(out.deck)) out.deck = [];
      if (!Array.isArray(out.history)) out.history = [];
      if (!Array.isArray(out.sessions)) out.sessions = [];
      if (!Array.isArray(out.notes)) out.notes = [];
      if (!Array.isArray(out.inventory.owned)) out.inventory.owned = [];
      if (!Array.isArray(out.inventory.keyItems)) out.inventory.keyItems = [];
      if (typeof out.srs !== 'object' || Array.isArray(out.srs)) out.srs = {};
      out.schema = SCHEMA;
      return { ok: true, errors: [], state: out };
    },

    _error(msg, e) {
      this.lastError = msg;
      if (e) console.warn(msg, e);
      UVM.bus.emit('toast', { text: msg, kind: 'error' });
    }
  });

  function deepMerge(base, src) {
    if (Array.isArray(base)) return Array.isArray(src) ? src : base;
    if (base && typeof base === 'object') {
      const out = Object.assign({}, base);
      if (src && typeof src === 'object' && !Array.isArray(src)) {
        Object.keys(src).forEach((k) => {
          out[k] = (k in base) ? deepMerge(base[k], src[k]) : src[k];
        });
      }
      return out;
    }
    return (src === undefined || src === null || typeof src !== typeof base) ? base : src;
  }

  /* Minimal IndexedDB key/value mirror */
  const idb = (UVM.idb = {
    _db: null,
    open() {
      if (this._db) return Promise.resolve(this._db);
      return new Promise((res, rej) => {
        if (!window.indexedDB) return rej(new Error('no idb'));
        let req;
        try { req = indexedDB.open('uvm-campus-quest', 1); } catch (e) { return rej(e); }
        req.onupgradeneeded = () => req.result.createObjectStore('kv');
        req.onsuccess = () => { this._db = req.result; res(this._db); };
        req.onerror = () => rej(req.error);
      });
    },
    async get(k) {
      try {
        const db = await this.open();
        return await new Promise((res) => {
          const r = db.transaction('kv').objectStore('kv').get(k);
          r.onsuccess = () => res(r.result); r.onerror = () => res(null);
        });
      } catch (e) { return null; }
    },
    async set(k, v) {
      const db = await this.open();
      return new Promise((res, rej) => {
        const tx = db.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(v, k);
        tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error);
      });
    },
    async del(k) {
      const db = await this.open();
      return new Promise((res) => {
        const tx = db.transaction('kv', 'readwrite');
        tx.objectStore('kv').delete(k);
        tx.oncomplete = () => res(true); tx.onerror = () => res(false);
      });
    }
  });

  store.loadSettings();
})();
