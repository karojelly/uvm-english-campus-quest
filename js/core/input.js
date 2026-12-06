/* Input: keyboard, touch joystick and shortcuts. Ignores keys while typing in fields. */
(function () {
  'use strict';
  const MAP = {
    up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'],
    run: ['ShiftLeft', 'ShiftRight'], act: ['KeyE', 'Space', 'Enter']
  };
  const I = (UVM.input = {
    pressed: new Set(), bound: false, lastInput: Date.now(),
    down(name) { return (MAP[name] || []).some((k) => this.pressed.has(k)); },
    typing(e) { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); },
    bind() {
      if (this.bound) return; this.bound = true;
      window.addEventListener('keydown', (e) => {
        this.lastInput = Date.now();
        if (this.typing(e)) return;
        this.pressed.add(e.code);
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && document.getElementById('screen-game').classList.contains('active') && !UVM.ui.anyPanel() && !UVM.activities.active) e.preventDefault();
        UVM.bus.emit('key', e);
      });
      window.addEventListener('keyup', (e) => { this.pressed.delete(e.code); });
      window.addEventListener('blur', () => this.pressed.clear());
      ['pointerdown', 'touchstart', 'wheel'].forEach((ev) => window.addEventListener(ev, () => { this.lastInput = Date.now(); }, { passive: true }));
      window.addEventListener('pointermove', () => { this.lastInput = Date.now(); }, { passive: true });
      if (('ontouchstart' in window) || navigator.maxTouchPoints > 0) document.body.classList.add('touch');
      window.addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true, passive: true });
    },
    idleSeconds() { return (Date.now() - this.lastInput) / 1000; },

    /* Virtual joystick */
    joystick(el) {
      const knob = el.querySelector('.knob');
      let id = null, cx = 0, cy = 0;
      const R = 46;
      const set = (x, y) => {
        let dx = x - cx, dy = y - cy; const d = Math.hypot(dx, dy);
        if (d > R) { dx = dx / d * R; dy = dy / d * R; }
        knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        UVM.world.joy.x = Math.abs(dx) > 8 ? dx / R : 0; UVM.world.joy.y = Math.abs(dy) > 8 ? dy / R : 0;
      };
      el.addEventListener('pointerdown', (e) => { id = e.pointerId; try { el.setPointerCapture(id); } catch (err) { /* synthetic or lost pointer */ } const r = el.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; set(e.clientX, e.clientY); });
      el.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e.clientX, e.clientY); });
      const end = (e) => { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; UVM.world.joy.x = 0; UVM.world.joy.y = 0; };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    }
  });
})();
