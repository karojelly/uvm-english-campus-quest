/* Dialogue box with portrait, typewriter text, optional translation, voice and choices */
(function () {
  'use strict';
  const U = UVM.util, h = U.h;
  const D = (UVM.dialogue = {
    active: false, _resolve: null, _typing: false, _full: '', _choices: null, _showTrans: null,

    el() { return U.$('#dialogue'); },

    say(o) {
      return new Promise((resolve) => {
        this.active = true;
        const root = this.el();
        U.clear(root);
        const showT = this._showTrans != null ? this._showTrans : UVM.store.settings.showTranslations;
        const portrait = h('div.dlg-portrait');
        if (o.app) portrait.appendChild(UVM.avatar.canvas(o.app, 4, 'down', 0, o.pose || 'stand'));
        else portrait.appendChild(h('div', { style: { color: 'var(--red-bright)', marginBottom: '38px' } }, UVM.icon(o.icon || 'info', 40)));
        const textEl = h('div.dlg-text', { 'aria-live': 'polite' });
        const transEl = h('div.dlg-trans', { style: { display: showT && o.trans ? 'block' : 'none' } }, o.trans || '');
        const actions = h('div.dlg-actions');
        if (o.text && o.en !== false) {
          actions.appendChild(UVM.ui.speakBtn(o.text, { pitch: o.pitch || 1 }));
        }
        if (o.trans) {
          const tb = h('button.btn.sm.ghost', { type: 'button', on: { click: (e) => { e.stopPropagation(); const on = transEl.style.display === 'none'; transEl.style.display = on ? 'block' : 'none'; this._showTrans = on; tb.textContent = on ? 'Ocultar traducción' : 'Ver traducción'; } } }, showT ? 'Ocultar traducción' : 'Ver traducción');
          actions.appendChild(tb);
        }
        if (o.explain) actions.appendChild(h('button.btn.sm.ghost', { type: 'button', on: { click: (e) => { e.stopPropagation(); UVM.ui.toast(o.explain, 'info', 'bulb'); } } }, [UVM.icon('bulb', 14), 'Explicación']));
        const choiceWrap = h('div.dlg-choices');
        const next = h('div.dlg-next', { 'aria-hidden': 'true' }, UVM.icon('down', 20));
        const main = h('div.dlg-main', [h('div.dlg-name', [o.kicker ? h('span.tag.red', o.kicker) : null, o.name || '']), textEl, transEl, actions, choiceWrap]);
        const box = h('div.dlg-box', [portrait, main, next]);
        root.appendChild(box);
        root.classList.add('show');
        this._choices = o.choices || null;
        this._resolve = resolve;
        this._next = next;
        this._choiceWrap = choiceWrap;
        this._full = o.text || '';
        this._textEl = textEl;
        next.style.display = 'none';
        box.addEventListener('click', (e) => { if (e.target.closest('button')) return; this.advance(); });
        if (UVM.store.settings.autoSpeak && o.text) { UVM.speech.stop(); UVM.speech.speak(o.text, { pitch: o.pitch || 1 }); }
        this.type(o.voice || 520);
      });
    },

    type(voice) {
      const el = this._textEl, full = this._full;
      const speed = UVM.store.settings.reduceMotion ? 0 : 26 / (UVM.store.settings.dialogueSpeed || 1);
      this._typing = true;
      if (!speed) { el.textContent = full; this.done(); return; }
      let i = 0;
      const step = () => {
        if (!this._typing) return;
        i += 1;
        el.textContent = full.slice(0, i);
        if (i % 3 === 0 && full[i] !== ' ') UVM.audio.sfx('blip', voice + (i % 5) * 12);
        if (i >= full.length) { this.done(); return; }
        this._timer = setTimeout(step, speed * (/[.,!?]/.test(full[i - 1]) ? 5 : 1));
      };
      step();
    },
    done() {
      this._typing = false;
      clearTimeout(this._timer);
      this._textEl.textContent = this._full;
      if (this._choices) {
        U.clear(this._choiceWrap);
        this._choices.forEach((c, i) => {
          const b = h('button.dlg-choice', { type: 'button', on: { click: (e) => { e.stopPropagation(); this.pick(i, b); } } }, [h('span.k', String(i + 1)), c.label || c, c.es && (UVM.store.settings.showTranslations || this._showTrans) ? h('span.tiny.muted', { style: { display: 'block', marginLeft: '32px' } }, c.es) : null]);
          this._choiceWrap.appendChild(b);
        });
        const first = this._choiceWrap.querySelector('button');
        if (first && !document.body.classList.contains('touch')) first.focus({ preventScroll: true });
      } else this._next.style.display = 'block';
    },
    advance() {
      if (!this.active) return;
      if (this._typing) { this.done(); return; }
      if (this._choices) return;
      this.finish(undefined);
    },
    pick(i, btn) {
      const c = this._choices[i];
      if (c && c.feedback) {
        // show correct/incorrect state before resolving
        U.$$('.dlg-choice', this._choiceWrap).forEach((b, k) => { b.disabled = true; if (this._choices[k].correct) b.classList.add('good'); });
        if (!c.correct) btn.classList.add('badc');
        UVM.audio.sfx(c.correct ? 'correct' : 'wrong');
        setTimeout(() => this.finish(i), 900);
        return;
      }
      UVM.audio.sfx('click');
      this.finish(i);
    },
    finish(val) {
      const r = this._resolve;
      this._resolve = null; this._choices = null; this.active = false;
      this.el().classList.remove('show');
      UVM.speech.stop();
      if (r) r(val);
    },
    async seq(lines, base) {
      for (const l of lines) {
        const r = await this.say(Object.assign({}, base || {}, typeof l === 'string' ? { text: l } : Array.isArray(l) ? { text: l[0], trans: l[1] } : l));
        if (r === 'abort') return;
      }
    },
    close() { if (this.active) this.finish(undefined); }
  });

  UVM.bus.on('key', (e) => {
    if (!D.active) return;
    if (['Space', 'Enter', 'KeyE'].includes(e.code)) {
      if (document.activeElement && document.activeElement.classList.contains('dlg-choice')) return;
      e.preventDefault(); D.advance();
    }
    if (D._choices && /^Digit[1-4]$/.test(e.code)) {
      const i = parseInt(e.code.slice(5), 10) - 1;
      const btn = U.$$('.dlg-choice', D._choiceWrap)[i];
      if (btn && !btn.disabled) btn.click();
    }
  });
})();
