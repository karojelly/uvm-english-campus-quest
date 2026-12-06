/* UVM English: The Campus Quest — core utilities
   Global namespace (classic scripts so the game also runs from file://) */
(function () {
  'use strict';
  const UVM = (window.UVM = window.UVM || {});
  UVM.VERSION = '1.0.0';
  UVM.data = UVM.data || {};

  const U = (UVM.util = {});

  U.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.rand = (a, b) => a + Math.random() * (b - a);
  U.randInt = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  U.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  U.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  U.sample = (arr, n) => U.shuffle(arr).slice(0, n);
  U.uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  U.today = (d = new Date()) => {
    const z = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  };
  U.daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
  U.fmtTime = (sec) => {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return h + ' h ' + String(m).padStart(2, '0') + ' min';
    if (m) return m + ' min ' + String(s).padStart(2, '0') + ' s';
    return s + ' s';
  };
  U.fmtClock = (sec) => {
    sec = Math.max(0, Math.ceil(sec));
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  };
  U.pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);

  /* Seeded RNG (mulberry32) for deterministic NPC looks and world */
  U.seeded = (seed) => {
    let t = typeof seed === 'string' ? U.hash(seed) : seed >>> 0;
    return () => {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  };
  U.hash = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };

  /* Text normalisation for local answer checking */
  U.norm = (s) => String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[’‘`´]/g, "'")
    .replace(/[^a-z0-9'ñ\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  U.expandContractions = (s) => s
    .replace(/\bi'm\b/g, 'i am').replace(/\byou're\b/g, 'you are').replace(/\bwe're\b/g, 'we are')
    .replace(/\bthey're\b/g, 'they are').replace(/\bhe's\b/g, 'he is').replace(/\bshe's\b/g, 'she is')
    .replace(/\bit's\b/g, 'it is').replace(/\bdon't\b/g, 'do not').replace(/\bdoesn't\b/g, 'does not')
    .replace(/\bdidn't\b/g, 'did not').replace(/\bisn't\b/g, 'is not').replace(/\baren't\b/g, 'are not')
    .replace(/\bwasn't\b/g, 'was not').replace(/\bweren't\b/g, 'were not').replace(/\bcan't\b/g, 'cannot')
    .replace(/\bwon't\b/g, 'will not').replace(/\bhaven't\b/g, 'have not').replace(/\bhasn't\b/g, 'has not')
    .replace(/\bi've\b/g, 'i have').replace(/\bi'll\b/g, 'i will').replace(/\bwould've\b/g, 'would have')
    .replace(/\bi'd\b/g, 'i would').replace(/\bshouldn't\b/g, 'should not').replace(/\bcouldn't\b/g, 'could not');
  U.answerKey = (s) => U.expandContractions(U.norm(s)).replace(/'/g, '');
  U.matches = (input, accepted) => {
    const k = U.answerKey(input);
    return (Array.isArray(accepted) ? accepted : [accepted]).some((a) => U.answerKey(a) === k);
  };
  U.levenshtein = (a, b) => {
    a = a || ''; b = b || '';
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = new Array(n + 1), cur = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      cur[0] = i;
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      [prev, cur] = [cur, prev];
    }
    return prev[n];
  };
  U.closest = (input, accepted) => {
    const k = U.answerKey(input);
    let best = null, bd = 1e9;
    (Array.isArray(accepted) ? accepted : [accepted]).forEach((a) => {
      const d = U.levenshtein(k, U.answerKey(a));
      if (d < bd) { bd = d; best = a; }
    });
    return { best, dist: bd };
  };
  U.escape = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Tiny element builder: h('div.cls#id', {attrs, on:{click}}, children) */
  U.h = function (sel, attrs, children) {
    if (Array.isArray(attrs) || typeof attrs === 'string' || typeof attrs === 'number' || attrs instanceof Node) { children = attrs; attrs = {}; }
    attrs = attrs || {};
    const m = sel.match(/^([a-z0-9-]+)?((?:[.#][\w-]+)*)$/i);
    const el = document.createElement((m && m[1]) || 'div');
    if (m && m[2]) m[2].replace(/([.#])([\w-]+)/g, (_, t, v) => { if (t === '.') el.classList.add(v); else el.id = v; });
    for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'on') { for (const ev in v) el.addEventListener(ev, v[ev]); }
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'class') String(v).split(/\s+/).filter(Boolean).forEach((c) => el.classList.add(c));
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k in el && typeof v !== 'string' && k !== 'list') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    U.append(el, children);
    return el;
  };
  U.append = (el, children) => {
    if (children == null || children === false) return el;
    if (!Array.isArray(children)) children = [children];
    children.forEach((c) => {
      if (c == null || c === false) return;
      if (Array.isArray(c)) U.append(el, c);
      else el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    });
    return el;
  };
  U.clear = (el) => { while (el && el.firstChild) el.removeChild(el.firstChild); return el; };
  U.$ = (s, r) => (r || document).querySelector(s);
  U.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  U.wait = (ms) => new Promise((r) => setTimeout(r, ms));
  U.nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

  /* Event bus */
  const listeners = {};
  UVM.bus = {
    on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); return () => this.off(ev, fn); },
    off(ev, fn) { listeners[ev] = (listeners[ev] || []).filter((f) => f !== fn); },
    emit(ev, payload) {
      (listeners[ev] || []).slice().forEach((fn) => {
        try { fn(payload); } catch (e) { console.error('[bus]', ev, e); }
      });
    }
  };

  U.prefersReducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  U.download = (filename, text, mime) => {
    const blob = new Blob([text], { type: mime || 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  U.color = {
    shade(hex, amt) {
      let c = hex.replace('#', '');
      if (c.length === 3) c = c.split('').map((x) => x + x).join('');
      const n = parseInt(c, 16);
      let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      if (amt < 0) { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
      else { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
      return '#' + [r, g, b].map((v) => Math.round(U.clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
    },
    rgba(hex, a) {
      let c = hex.replace('#', '');
      if (c.length === 3) c = c.split('').map((x) => x + x).join('');
      const n = parseInt(c, 16);
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
    }
  };
})();
