/* Progression: XP, levels, ranks, currency, stats, history, streaks and time tracking */
(function () {
  'use strict';
  const U = UVM.util;
  const RANKS = [
    [1, 'Freshman', 'Estudiante de nuevo ingreso'], [3, 'Sophomore', 'Estudiante de segundo año'], [6, 'Junior', 'Estudiante avanzado'],
    [10, 'Senior', 'Estudiante de último año'], [15, 'Graduate Candidate', 'Candidato a graduación'], [20, 'Honors Scholar', 'Académico de honor'], [30, 'Campus Legend', 'Leyenda del campus']
  ];

  const P = (UVM.progress = {
    RANKS,
    get s() { return UVM.store.state; },
    xpForLevel(lv) { return 120 + (lv - 1) * 70; },
    levelProgress() {
      const p = this.s.player;
      return { level: p.level, xp: p.xp, need: this.xpForLevel(p.level), pct: p.xp / this.xpForLevel(p.level) };
    },
    rank(level) {
      level = level || this.s.player.level;
      let r = RANKS[0];
      RANKS.forEach((x) => { if (level >= x[0]) r = x; });
      return { en: r[1], es: r[2] };
    },

    addXP(n, reason) {
      if (!this.s || n <= 0) return;
      const p = this.s.player;
      n = Math.round(n);
      p.xp += n;
      this.day().xp += n;
      let leveled = false;
      while (p.xp >= this.xpForLevel(p.level)) {
        p.xp -= this.xpForLevel(p.level); p.level++; leveled = true;
        const bonus = 20 + p.level * 5;
        p.coins += bonus;
        UVM.bus.emit('levelup', { level: p.level, bonus });
      }
      UVM.bus.emit('xp', { n, reason, leveled });
      UVM.store.markDirty();
    },
    addCoins(n) {
      if (!this.s) return;
      this.s.player.coins = Math.max(0, this.s.player.coins + Math.round(n));
      UVM.bus.emit('coins', n);
      UVM.store.markDirty();
    },
    spend(n) {
      if (this.s.player.coins < n) return false;
      this.s.player.coins -= n; UVM.bus.emit('coins', -n); UVM.store.markDirty(); return true;
    },

    day(date) {
      const d = date || U.today();
      const daily = this.s.stats.daily;
      if (!daily[d]) {
        daily[d] = { study: 0, play: 0, xp: 0, answers: 0, correct: 0, words: 0, activities: 0 };
        // keep last 120 days
        const keys = Object.keys(daily).sort();
        while (keys.length > 120) delete daily[keys.shift()];
      }
      return daily[d];
    },

    /* Called for every graded answer anywhere in the game */
    recordAnswer(correct) {
      const st = this.s.stats;
      st.answers++; if (correct) st.correct++;
      const d = this.day(); d.answers++; if (correct) d.correct++;
      this.touchStreak();
    },

    log(entry) {
      entry.ts = Date.now();
      this.s.history.push(entry);
      if (this.s.history.length > 300) this.s.history.splice(0, this.s.history.length - 300);
    },

    activityDone(id, title, score, total, extra) {
      const st = this.s.stats;
      st.activities++;
      this.day().activities++;
      const pa = (st.perActivity[id] = st.perActivity[id] || { plays: 0, best: 0, totalPct: 0 });
      const pct = total ? Math.round((score / total) * 100) : 0;
      pa.plays++; pa.best = Math.max(pa.best, pct); pa.totalPct += pct;
      this.log(Object.assign({ type: 'activity', id, title, score, total, pct }, extra || {}));
      UVM.store.markDirty();
      return pct;
    },

    /* Gentle streak: one free "grace" day per ISO week, no harsh reset */
    touchStreak() {
      const s = this.s.streak, today = U.today();
      if (s.lastDate === today) return;
      if (!s.lastDate) s.current = 1;
      else {
        const gap = U.daysBetween(s.lastDate, today);
        const week = weekKey(new Date());
        if (gap === 1) s.current++;
        else if (gap === 2 && s.graceWeek !== week) { s.current++; s.graceWeek = week; UVM.ui.toast('Usaste tu día de gracia semanal: tu racha sigue viva.', 'gold', 'flame'); }
        else s.current = 1;
      }
      s.lastDate = today;
      s.best = Math.max(s.best, s.current);
      UVM.bus.emit('streak', s.current);
    },

    /* Time tracking — called from the main loop */
    tick(dt, studying) {
      if (!this.s) return;
      this.s.stats.playTime += dt;
      this.day().play += dt;
      if (studying) { this.s.stats.studyTime += dt; this.day().study += dt; }
    },

    wordsLearnedCount() {
      return Object.values(this.s.srs).filter((c) => c.st === 'learned' || c.st === 'review').length;
    },

    reward(xp, coins, x, y) {
      if (xp) this.addXP(xp);
      if (coins) this.addCoins(coins);
      if (x != null) {
        if (xp) UVM.ui.floatText(x, y, '+' + xp + ' XP', 'xp');
        if (coins) setTimeout(() => UVM.ui.floatText(x + 40, y + 10, '+' + coins + ' créditos', 'coin'), 200);
      }
    }
  });

  function weekKey(d) {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
    const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return t.getUTCFullYear() + '-W' + Math.ceil(((t - y0) / 86400000 + 1) / 7);
  }
})();
