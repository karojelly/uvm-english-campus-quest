/* UI kit: screens, panels, toasts, effects */
(function () {
  'use strict';
  const U = UVM.util, h = U.h;

  const UI = (UVM.ui = {
    panelStack: [],

    showScreen(id) {
      U.$$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
      UVM.bus.emit('screen', id);
    },

    toast(text, kind, icon) {
      const wrap = U.$('#toasts');
      if (!wrap) return;
      const ic = icon || (kind === 'ok' ? 'check' : kind === 'error' ? 'x' : kind === 'gold' ? 'star' : kind === 'warn' ? 'info' : 'info');
      const t = h('div.toast' + (kind ? '.' + kind : ''), { role: 'status' }, [UVM.icon(ic, 18), h('div', text)]);
      wrap.appendChild(t);
      while (wrap.children.length > 4) wrap.firstChild.remove();
      setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 3400);
    },

    /* Panel: { title, sub, icon, body: Node|fn, foot, tabs:[{id,label,icon,render}], cls, onClose } */
    panel(opts) {
      const root = U.$('#overlays');
      const close = () => UI.closePanel(ov);
      const head = h('div.panel-head', [
        h('div.ph-icon', UVM.icon(opts.icon || 'info', 22)),
        h('div', [h('h2', opts.title), opts.sub ? h('div.ph-sub', opts.sub) : null]),
        opts.noClose ? null : h('button.btn.icon.ghost.panel-close', { 'aria-label': 'Cerrar', title: 'Cerrar (Esc)', on: { click: () => { UVM.audio.sfx('back'); close(); } } }, UVM.icon('x', 20))
      ]);
      const body = h('div.panel-body');
      const panel = h('div.panel' + (opts.cls ? '.' + opts.cls : ''), { role: 'dialog', 'aria-modal': 'true', 'aria-label': opts.title }, [head]);
      let tabsEl = null;
      if (opts.tabs) {
        tabsEl = h('div.tabs', { role: 'tablist' });
        panel.appendChild(tabsEl);
        const select = (id) => {
          U.$$('.tab', tabsEl).forEach((b) => { const on = b.dataset.id === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
          U.clear(body);
          const tab = opts.tabs.find((t) => t.id === id);
          const content = tab.render(body, select);
          if (content) U.append(body, content);
          body.scrollTop = 0;
        };
        opts.tabs.forEach((t) => tabsEl.appendChild(h('button.tab', { role: 'tab', dataset: { id: t.id }, on: { click: () => { UVM.audio.sfx('click'); select(t.id); } } }, [t.icon ? UVM.icon(t.icon, 16) : null, t.label])));
        panel.appendChild(body);
        select(opts.initialTab || opts.tabs[0].id);
      } else {
        panel.appendChild(body);
        const content = typeof opts.body === 'function' ? opts.body(body, close) : opts.body;
        if (content) U.append(body, content);
      }
      if (opts.foot) panel.appendChild(h('div.panel-foot', typeof opts.foot === 'function' ? opts.foot(close) : opts.foot));
      const ov = h('div.overlay', { on: { mousedown: (e) => { if (e.target === ov && !opts.noClose) close(); } } }, panel);
      ov._opts = opts;
      root.appendChild(ov);
      this.panelStack.push(ov);
      UVM.audio.sfx('whoosh');
      UVM.bus.emit('panel-open');
      setTimeout(() => { const f = panel.querySelector('input,button.primary'); if (f && opts.autofocus !== false) f.focus({ preventScroll: true }); }, 60);
      ov.refresh = () => { if (opts.tabs) { const on = U.$('.tab.on', tabsEl); if (on) on.click(); } };
      return ov;
    },
    closePanel(ov) {
      ov = ov || this.panelStack[this.panelStack.length - 1];
      if (!ov) return;
      this.panelStack = this.panelStack.filter((p) => p !== ov);
      ov.remove();
      if (ov._opts && ov._opts.onClose) ov._opts.onClose();
      UVM.bus.emit('panel-close');
    },
    closeAllPanels() { while (this.panelStack.length) this.closePanel(); },
    anyPanel() { return this.panelStack.length > 0; },

    confirm(title, text, okLabel, danger) {
      return new Promise((resolve) => {
        let done = false;
        const ov = UI.panel({
          title, icon: danger ? 'info' : 'check', cls: 'narrow',
          body: h('p', text),
          onClose: () => { if (!done) resolve(false); },
          foot: (close) => [
            h('button.btn', { on: { click: () => { done = true; resolve(false); close(); } } }, 'Cancelar'),
            h('button.btn' + (danger ? '.bad' : '.primary'), { on: { click: () => { done = true; resolve(true); close(); } } }, okLabel || 'Aceptar')
          ]
        });
        return ov;
      });
    },

    fade(fn, ms) {
      const c = U.$('#fade');
      return new Promise((res) => {
        c.classList.add('on');
        setTimeout(async () => {
          try { await fn(); } catch (e) { console.error(e); }
          setTimeout(() => { c.classList.remove('on'); res(); }, ms || 120);
        }, 470);
      });
    },

    floatText(x, y, text, cls) {
      const fx = U.$('#fx-global');
      const el = h('div.float-text' + (cls ? '.' + cls : ''), { style: { left: x + 'px', top: y + 'px' } }, text);
      fx.appendChild(el);
      setTimeout(() => el.remove(), 1500);
    },

    confetti(n) {
      if (UVM.store.settings.reduceMotion || !UVM.store.settings.particles) return;
      const fx = U.$('#fx-global');
      const W = window.innerWidth, colors = ['#e0233f', '#ffffff', '#d9b26b', '#8a0c21', '#c9c9d1'];
      for (let i = 0; i < (n || 70); i++) {
        const el = h('div.confetti', { style: { left: W / 2 + 'px', top: '40%', background: U.pick(colors), borderRadius: Math.random() < .3 ? '50%' : '2px' } });
        fx.appendChild(el);
        const ang = U.rand(-Math.PI, 0), sp = U.rand(260, 760), dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp;
        el.animate([
          { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
          { transform: `translate(${dx * .6}px, ${dy * .6}px) rotate(${U.rand(180, 540)}deg)`, opacity: 1, offset: .35 },
          { transform: `translate(${dx}px, ${dy + 900}px) rotate(${U.rand(540, 1080)}deg)`, opacity: 0 }
        ], { duration: U.rand(1600, 2600), easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => el.remove();
      }
    },

    banner(kicker, title, sub) {
      const fx = U.$('#fx-global');
      const el = h('div.reward-banner', [h('div.rb-k', kicker), h('div.rb-t', title), sub ? h('div.rb-s', sub) : null]);
      fx.appendChild(el);
      setTimeout(() => el.remove(), 2700);
    },

    ring(pct, size, stroke, color) {
      size = size || 170; stroke = stroke || 10;
      const r = (size - stroke) / 2, c = 2 * Math.PI * r;
      const svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="${stroke}"/>` +
        `<circle class="ring-val" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color || '#e0233f'}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" style="transition: stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)"/></svg>`;
      const wrap = h('div', { html: svg });
      requestAnimationFrame(() => requestAnimationFrame(() => { const v = wrap.querySelector('.ring-val'); if (v) v.style.strokeDashoffset = c * (1 - U.clamp(pct, 0, 1)); }));
      wrap._set = (p) => { const v = wrap.querySelector('.ring-val'); if (v) v.style.strokeDashoffset = c * (1 - U.clamp(p, 0, 1)); };
      return wrap;
    },

    speakBtn(text, opts) {
      const b = h('button.speak-btn', { title: 'Escuchar pronunciación', 'aria-label': 'Escuchar: ' + text, type: 'button' }, UVM.icon('speak', 16));
      b.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!UVM.speech.supported) { UI.toast('Tu navegador no ofrece síntesis de voz. Usa la transcripción.', 'warn'); return; }
        if (!UVM.speech.available()) UI.toast('No se encontró una voz en inglés instalada en el sistema; se usará la voz predeterminada.', 'warn');
        UVM.speech.stop();
        b.classList.add('playing');
        await UVM.speech.speak(text, opts);
        b.classList.remove('playing');
      });
      return b;
    },

    bar(pct, cls) { return h('div.bar' + (cls ? '.' + cls : ''), h('i', { style: { width: U.clamp(pct, 0, 100) + '%' } })); },

    toggle(checked, onChange, label) {
      const input = h('input', { type: 'checkbox', checked: !!checked, 'aria-label': label || '' });
      input.addEventListener('change', () => { UVM.audio.sfx('click'); onChange(input.checked); });
      return h('label.toggle', [input, h('span')]);
    },

    applySettingsToDom() {
      const s = UVM.store.settings;
      document.documentElement.style.setProperty('--text-scale', s.textScale);
      document.body.classList.toggle('hc', !!s.highContrast);
      document.body.classList.toggle('reduce-motion', !!s.reduceMotion);
    }
  });

  UVM.bus.on('toast', (t) => UI.toast(t.text, t.kind));
  UVM.bus.on('settings', () => UI.applySettingsToDom());
})();
