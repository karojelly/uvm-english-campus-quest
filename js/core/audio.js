/* Procedural audio engine (Web Audio API): music, ambience and sound effects.
   All sounds are synthesised at runtime — no copyrighted or external audio. */
(function () {
  'use strict';
  const U = UVM.util;
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  const TRACKS = {
    menu: { bpm: 58, chords: [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]], pad: 0.16, bell: [76, 74, 72, 71, 72, 74, 76, 79], bellEvery: 2, bass: true, drums: false, arp: false },
    campus: { bpm: 80, chords: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], pad: 0.08, arp: true, arpPattern: [0, 2, 1, 3, 2, 1, 3, 2], bass: true, drums: 'lofi', bell: null },
    library: { bpm: 64, chords: [[48, 52, 55, 59], [45, 48, 52, 55], [50, 53, 57, 60], [43, 47, 50, 53]], pad: 0.07, arp: true, arpPattern: [0, 1, 2, 3, 2, 1], piano: true, bass: true, drums: false },
    challenge: { bpm: 116, chords: [[50, 53, 57, 62], [46, 50, 53, 58], [48, 52, 55, 60], [45, 49, 52, 57]], pad: 0.06, arp: true, arpPattern: [0, 2, 3, 2, 0, 3, 2, 1], bass: 'drive', drums: 'drive' },
    focus: { bpm: 54, chords: [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 59]], pad: 0.09, arp: false, bass: false, drums: false, bell: [79, 76, 74, 72], bellEvery: 4 },
    social: { bpm: 92, chords: [[55, 59, 62, 66], [52, 55, 59, 62], [48, 52, 55, 59], [50, 54, 57, 60]], pad: 0.06, arp: true, arpPattern: [0, 1, 2, 3, 2, 3, 1, 2], bass: true, drums: 'lofi' }
  };

  const A = (UVM.audio = {
    ctx: null, ready: false, current: null, ambientKind: null,
    _musicTimer: null, _step: 0, _nextTime: 0, _ambNodes: [], _birdTimer: null,

    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
      const c = this.ctx;
      this.master = c.createGain();
      this.musicBus = c.createGain();
      this.sfxBus = c.createGain();
      this.ambBus = c.createGain();
      this.comp = c.createDynamicsCompressor();
      this.comp.threshold.value = -14; this.comp.ratio.value = 3;
      this.musicBus.connect(this.master); this.sfxBus.connect(this.master); this.ambBus.connect(this.master);
      this.master.connect(this.comp); this.comp.connect(c.destination);
      // Reverb send
      this.reverb = c.createConvolver();
      this.reverb.buffer = this._impulse(2.8, 2.2);
      this.revSend = c.createGain(); this.revSend.gain.value = 0.35;
      this.revSend.connect(this.reverb); this.reverb.connect(this.musicBus);
      this.noiseBuf = this._noiseBuffer(2);
      this.ready = true;
      this.applyVolumes();
      UVM.bus.on('settings', () => this.applyVolumes());
      if (this._pendingTrack) { const t = this._pendingTrack; this._pendingTrack = null; this.playMusic(t); }
      if (this._pendingAmb) { const t = this._pendingAmb; this._pendingAmb = null; this.ambient(t); }
    },

    applyVolumes() {
      if (!this.ready) return;
      const s = UVM.store.settings, t = this.ctx.currentTime;
      this.master.gain.setTargetAtTime(s.master, t, 0.05);
      this.musicBus.gain.setTargetAtTime(s.music * 0.7, t, 0.05);
      this.sfxBus.gain.setTargetAtTime(s.sfx, t, 0.05);
      this.ambBus.gain.setTargetAtTime(s.ambient * 0.6, t, 0.05);
    },

    _impulse(sec, decay) {
      const c = this.ctx, len = Math.floor(c.sampleRate * sec), buf = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
      return buf;
    },
    _noiseBuffer(sec) {
      const c = this.ctx, len = Math.floor(c.sampleRate * sec), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return buf;
    },

    /* ---------- instruments ---------- */
    _env(g, t, a, peak, d, sus, r, end) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + a);
      g.gain.setTargetAtTime(peak * sus, t + a, d);
      g.gain.setTargetAtTime(0.0001, end, r);
    },
    _osc(type, freq, t, dur, vol, dest, opts) {
      opts = opts || {};
      const c = this.ctx, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (opts.detune) o.detune.value = opts.detune;
      if (opts.slideTo) o.frequency.exponentialRampToValueAtTime(opts.slideTo, t + (opts.slideTime || dur));
      let node = o;
      if (opts.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opts.lp; f.Q.value = opts.q || 0.7; o.connect(f); node = f; }
      node.connect(g);
      g.connect(dest);
      if (opts.rev) g.connect(this.revSend);
      this._env(g, t, opts.a || 0.005, vol, opts.d || 0.1, opts.s == null ? 0.3 : opts.s, opts.r || 0.08, t + dur);
      o.start(t); o.stop(t + dur + (opts.r || 0.08) * 6 + 0.05);
      return o;
    },
    _noise(t, dur, vol, dest, type, freq, q) {
      const c = this.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      src.buffer = this.noiseBuf; f.type = type || 'highpass'; f.frequency.value = freq || 6000; f.Q.value = q || 0.8;
      src.connect(f); f.connect(g); g.connect(dest);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.02);
    },
    _pad(notes, t, dur, vol) {
      notes.forEach((n, i) => {
        [-7, 7].forEach((dt) => this._osc('sawtooth', midi(n), t, dur, vol / notes.length, this.musicBus, { detune: dt + i, lp: 900, a: dur * 0.35, d: 0.6, s: 0.8, r: 0.9, rev: true }));
      });
    },
    _pluck(n, t, vol, piano) {
      this._osc(piano ? 'triangle' : 'triangle', midi(n), t, 0.35, vol, this.musicBus, { a: 0.004, d: 0.12, s: 0.25, r: 0.25, lp: piano ? 2600 : 1800, rev: true });
      if (piano) this._osc('sine', midi(n + 12), t, 0.2, vol * 0.3, this.musicBus, { a: 0.003, d: 0.08, s: 0.1, r: 0.2, rev: true });
    },
    _bell(n, t, vol) {
      this._osc('sine', midi(n), t, 1.2, vol, this.musicBus, { a: 0.003, d: 0.5, s: 0.2, r: 0.8, rev: true });
      this._osc('sine', midi(n) * 2.76, t, 0.5, vol * 0.25, this.musicBus, { a: 0.002, d: 0.2, s: 0.05, r: 0.3, rev: true });
    },
    _kick(t, vol) { this._osc('sine', 120, t, 0.18, vol, this.musicBus, { slideTo: 42, slideTime: 0.16, a: 0.002, d: 0.1, s: 0.0, r: 0.05 }); },
    _hat(t, vol) { this._noise(t, 0.05, vol, this.musicBus, 'highpass', 7500); },
    _snare(t, vol) { this._noise(t, 0.16, vol, this.musicBus, 'bandpass', 1800, 0.6); },

    /* ---------- music sequencer ---------- */
    playMusic(name) {
      if (!this.ready) { this._pendingTrack = name; return; }
      if (this.current === name) return;
      this.stopMusic();
      const tr = TRACKS[name]; if (!tr) return;
      this.current = name; this._step = 0; this._nextTime = this.ctx.currentTime + 0.15;
      const tick = () => {
        if (this.current !== name) return;
        const spb = 60 / tr.bpm / 2; // eighth notes
        while (this._nextTime < this.ctx.currentTime + 0.25) { this._schedule(tr, this._step, this._nextTime, spb); this._nextTime += spb; this._step++; }
        this._musicTimer = setTimeout(tick, 60);
      };
      tick();
    },
    stopMusic() { this.current = null; clearTimeout(this._musicTimer); },
    _schedule(tr, step, t, spb) {
      const bar = Math.floor(step / 8), pos = step % 8, chord = tr.chords[bar % tr.chords.length];
      if (pos === 0) this._pad(chord.map((n) => n + 12), t, spb * 8, tr.pad);
      if (tr.bass && (pos === 0 || (tr.bass === 'drive' && pos % 2 === 0) || (tr.bass === true && pos === 5)))
        this._osc('sine', midi(chord[0] - 12), t, spb * (tr.bass === 'drive' ? 0.9 : 2.5), 0.22, this.musicBus, { a: 0.01, d: 0.2, s: 0.6, r: 0.1, lp: 400 });
      if (tr.arp && tr.arpPattern) {
        const idx = tr.arpPattern[pos % tr.arpPattern.length];
        if (!(tr.piano && pos % 2 === 1 && Math.random() < 0.35)) this._pluck(chord[idx % chord.length] + 12 + (bar % 2 && idx === 3 ? 12 : 0), t, tr.piano ? 0.09 : 0.07, tr.piano);
      }
      if (tr.bell && pos === 0 && bar % (tr.bellEvery || 2) === 0) {
        const m = tr.bell, base = (bar / (tr.bellEvery || 2)) % m.length;
        this._bell(m[base], t + spb * 2, 0.07);
        this._bell(m[(base + 1) % m.length], t + spb * 5, 0.05);
      }
      if (tr.drums === 'lofi') {
        if (pos === 0 || pos === 5) this._kick(t, 0.35);
        if (pos === 4) this._snare(t, 0.08);
        if (pos % 2 === 1) this._hat(t + 0.012, 0.035);
      } else if (tr.drums === 'drive') {
        if (pos % 4 === 0) this._kick(t, 0.42);
        if (pos === 4) this._snare(t, 0.12);
        this._hat(t, pos % 2 ? 0.05 : 0.025);
      }
    },

    /* ---------- ambience ---------- */
    ambient(kind) {
      if (!this.ready) { this._pendingAmb = kind; return; }
      if (this.ambientKind === kind) return;
      this._ambNodes.forEach((n) => { try { n.stop(); } catch (e) {} });
      this._ambNodes = []; clearTimeout(this._birdTimer);
      this.ambientKind = kind;
      if (!kind) return;
      const c = this.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      src.buffer = this.noiseBuf; src.loop = true;
      f.type = kind === 'cafe' ? 'bandpass' : 'lowpass';
      f.frequency.value = kind === 'cafe' ? 700 : kind === 'campus' ? 500 : 260; f.Q.value = 0.5;
      g.gain.value = kind === 'cafe' ? 0.09 : kind === 'campus' ? 0.07 : 0.035;
      src.connect(f); f.connect(g); g.connect(this.ambBus); src.start();
      // slow breeze modulation
      const lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = 0.07; lg.gain.value = g.gain.value * 0.5; lfo.connect(lg); lg.connect(g.gain); lfo.start();
      this._ambNodes.push(src, lfo);
      if (kind === 'campus') {
        const bird = () => {
          if (this.ambientKind !== 'campus') return;
          const t = c.currentTime + 0.05, base = U.rand(2400, 3600);
          const n = U.randInt(2, 5);
          for (let i = 0; i < n; i++) this._osc('sine', base, t + i * 0.11, 0.06, 0.03, this.ambBus, { slideTo: base * U.rand(1.15, 1.4), slideTime: 0.06, a: 0.005, d: 0.03, s: 0.3, r: 0.02 });
          this._birdTimer = setTimeout(bird, U.rand(2500, 7000));
        };
        this._birdTimer = setTimeout(bird, 1500);
      }
    },

    /* ---------- sound effects ---------- */
    sfx(name, opt) {
      if (!this.ready) return;
      const c = this.ctx, t = c.currentTime + 0.005, B = this.sfxBus;
      switch (name) {
        case 'hover': this._osc('sine', 1400, t, 0.03, 0.03, B, { a: 0.002, d: 0.02, s: 0, r: 0.02 }); break;
        case 'click': this._osc('triangle', 660, t, 0.05, 0.12, B, { a: 0.002, d: 0.03, s: 0.1, r: 0.03, slideTo: 520 }); break;
        case 'back': this._osc('triangle', 520, t, 0.06, 0.1, B, { a: 0.002, d: 0.03, s: 0.1, r: 0.03, slideTo: 380 }); break;
        case 'confirm': [72, 79].forEach((n, i) => this._osc('triangle', midi(n), t + i * 0.07, 0.1, 0.13, B, { a: 0.003, d: 0.06, s: 0.3, r: 0.06 })); break;
        case 'correct': [76, 81, 88].forEach((n, i) => this._osc('sine', midi(n), t + i * 0.06, 0.12, 0.16, B, { a: 0.003, d: 0.08, s: 0.3, r: 0.1, rev: false })); break;
        case 'wrong': this._osc('triangle', 220, t, 0.22, 0.13, B, { a: 0.005, d: 0.1, s: 0.4, r: 0.08, slideTo: 165, lp: 900 }); break;
        case 'flip': this._noise(t, 0.09, 0.08, B, 'bandpass', 2500, 1.2); break;
        case 'page': this._noise(t, 0.22, 0.06, B, 'bandpass', 3500, 0.7); break;
        case 'step': this._noise(t, 0.04, 0.025 * (opt || 1), B, 'lowpass', 700); break;
        case 'door': this._osc('sine', 180, t, 0.25, 0.15, B, { slideTo: 120, a: 0.01, d: 0.1, s: 0.3, r: 0.1 }); this._noise(t, 0.2, 0.04, B, 'lowpass', 900); break;
        case 'coin': [88, 95].forEach((n, i) => this._osc('square', midi(n), t + i * 0.07, 0.08, 0.05, B, { a: 0.002, d: 0.05, s: 0.3, r: 0.05, lp: 4000 })); break;
        case 'unlock': [72, 76, 79, 84, 88].forEach((n, i) => this._bellSfx(n, t + i * 0.08, 0.1)); break;
        case 'levelup': [67, 72, 76, 79, 84].forEach((n, i) => this._osc('triangle', midi(n), t + i * 0.09, 0.25, 0.13, B, { a: 0.004, d: 0.1, s: 0.5, r: 0.2 })); this._bellSfx(96, t + 0.5, 0.08); break;
        case 'victory': [[72, 76, 79], [74, 77, 81], [76, 79, 84]].forEach((ch, i) => ch.forEach((n) => this._osc('sawtooth', midi(n), t + i * 0.18, i === 2 ? 0.8 : 0.15, 0.05, B, { a: 0.01, d: 0.1, s: 0.6, r: 0.3, lp: 2600 }))); break;
        case 'defeat': [67, 63, 60].forEach((n, i) => this._osc('triangle', midi(n), t + i * 0.2, 0.25, 0.12, B, { a: 0.01, d: 0.1, s: 0.5, r: 0.2, lp: 1200 })); break;
        case 'hit': this._noise(t, 0.12, 0.2, B, 'lowpass', 1200); this._osc('square', 160, t, 0.1, 0.08, B, { slideTo: 60, lp: 1000 }); break;
        case 'attack': this._noise(t, 0.18, 0.12, B, 'highpass', 2500); this._osc('sawtooth', 900, t, 0.15, 0.05, B, { slideTo: 200, lp: 3000 }); break;
        case 'blip': this._osc('square', opt || 520, t, 0.025, 0.025, B, { a: 0.001, d: 0.01, s: 0.2, r: 0.01, lp: 2200 }); break;
        case 'pickup': [84, 91, 96].forEach((n, i) => this._bellSfx(n, t + i * 0.05, 0.07)); break;
        case 'tick': this._osc('sine', 1800, t, 0.02, 0.04, B, { a: 0.001, d: 0.01, s: 0, r: 0.01 }); break;
        case 'quest': [69, 74, 78, 81].forEach((n, i) => this._osc('triangle', midi(n), t + i * 0.1, 0.3, 0.1, B, { a: 0.005, d: 0.15, s: 0.4, r: 0.2 })); break;
        case 'whoosh': this._noise(t, 0.35, 0.08, B, 'bandpass', 900, 0.4); break;
        case 'bell': this._bellSfx(84, t, 0.12); this._bellSfx(79, t + 0.25, 0.1); break;
        default: break;
      }
    },
    _bellSfx(n, t, v) {
      this._osc('sine', midi(n), t, 0.6, v, this.sfxBus, { a: 0.002, d: 0.25, s: 0.15, r: 0.4 });
      this._osc('sine', midi(n) * 2.76, t, 0.3, v * 0.2, this.sfxBus, { a: 0.002, d: 0.1, s: 0.05, r: 0.2 });
    }
  });

  /* ---------- Speech (pronunciation & listening) ----------
     Uses the browser's built-in speech synthesis (system voices work offline on most
     desktop/mobile OSes). Local audio files listed in the data take priority. */
  const S = (UVM.speech = {
    voices: [], en: [],
    supported: 'speechSynthesis' in window,
    init() {
      if (!this.supported) return;
      const load = () => {
        this.voices = speechSynthesis.getVoices();
        this.en = this.voices.filter((v) => /^en[-_]/i.test(v.lang) || v.lang === 'en');
        this.en.sort((a, b) => (b.localService - a.localService) || (/US|GB/.test(b.lang) - /US|GB/.test(a.lang)));
      };
      load();
      speechSynthesis.onvoiceschanged = load;
    },
    available() { return this.supported && this.en.length > 0; },
    pickVoice(idx) {
      const name = UVM.store.settings.voiceName;
      if (idx == null && name) { const v = this.en.find((x) => x.name === name); if (v) return v; }
      if (!this.en.length) return null;
      return this.en[(idx || 0) % this.en.length];
    },
    speak(text, opts) {
      opts = opts || {};
      return new Promise((resolve) => {
        if (opts.audio) {
          const a = new Audio(opts.audio);
          a.volume = UVM.store.settings.master;
          a.onended = resolve; a.onerror = () => { opts.audio = null; this.speak(text, opts).then(resolve); };
          a.play().catch(() => { opts.audio = null; this.speak(text, opts).then(resolve); });
          return;
        }
        if (!this.supported) return resolve(false);
        try {
          const u = new SpeechSynthesisUtterance(text);
          u.lang = 'en-US';
          const v = this.pickVoice(opts.voice);
          if (v) { u.voice = v; u.lang = v.lang; }
          u.rate = (opts.rate || 1) * UVM.store.settings.voiceRate;
          u.pitch = opts.pitch || 1;
          u.volume = UVM.store.settings.master;
          let done = false;
          const fin = () => { if (!done) { done = true; resolve(true); } };
          u.onend = fin; u.onerror = fin;
          setTimeout(fin, 1500 + text.length * 120);
          speechSynthesis.speak(u);
        } catch (e) { resolve(false); }
      });
    },
    stop() { if (this.supported) speechSynthesis.cancel(); }
  });
  S.init();
})();
