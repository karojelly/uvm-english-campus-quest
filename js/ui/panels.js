/* Panels: pause, map, quests, profile & stats, inventory, settings, store, course board,
   group channel, resource wall, credits, help */
(function () {
  'use strict';
  const U = UVM.util, h = U.h, I = (n, s) => UVM.icon(n, s || 18);
  const st = () => UVM.store.state;

  /* ---------- tiny SVG charts ---------- */
  const Charts = {
    bars(items, opts) {
      opts = opts || {}; const W = 560, H = opts.h || 170, pad = 26, max = Math.max(1, ...items.map((i) => i.v));
      const bw = (W - pad * 2) / items.length;
      let s = `<svg viewBox="0 0 ${W} ${H + 24}" role="img" aria-label="${U.escape(opts.label || 'Gráfica')}">`;
      for (let g = 0; g <= 4; g++) { const y = pad / 2 + (H - pad) * (g / 4); s += `<line x1="${pad}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,.06)"/>`; }
      items.forEach((it, i) => {
        const bh = (H - pad) * (it.v / max), x = pad + i * bw + bw * 0.18, y = pad / 2 + (H - pad) - bh;
        s += `<rect x="${x}" y="${y}" width="${bw * 0.64}" height="${Math.max(0, bh)}" rx="3" fill="${it.c || '#e0233f'}"><title>${U.escape(it.l)}: ${U.escape(it.t || it.v)}</title></rect>`;
        if (opts.values && it.v) s += `<text x="${x + bw * 0.32}" y="${y - 4}" fill="#c9c9d1" font-size="10" text-anchor="middle">${U.escape(it.t || it.v)}</text>`;
        s += `<text x="${x + bw * 0.32}" y="${H + 14}" fill="#8d8d99" font-size="10" text-anchor="middle">${U.escape(it.l)}</text>`;
      });
      return h('div', { html: s + '</svg>' });
    },
    hbars(items) {
      return h('div', items.map((it) => h('div.skill-row', [h('span', it.l), UVM.ui.bar(it.v * 100, it.cls), h('b', { style: { textAlign: 'right' } }, it.t != null ? it.t : Math.round(it.v * 100) + '%')])));
    },
    donut(parts, label) {
      const total = parts.reduce((a, p) => a + p.v, 0) || 1, R = 54, C = 2 * Math.PI * R;
      let off = 0, s = `<svg viewBox="0 0 160 160" width="150" height="150"><circle cx="80" cy="80" r="${R}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="18"/>`;
      parts.forEach((p) => { const len = C * p.v / total; if (p.v) s += `<circle cx="80" cy="80" r="${R}" fill="none" stroke="${p.c}" stroke-width="18" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 80 80)"><title>${U.escape(p.l)}: ${p.v}</title></circle>`; off += len; });
      s += `<text x="80" y="78" text-anchor="middle" fill="#fff" font-size="24" font-family="Lora, serif" font-weight="700">${parts.reduce((a, p) => a + p.v, 0)}</text><text x="80" y="98" text-anchor="middle" fill="#8d8d99" font-size="10">${U.escape(label || '')}</text></svg>`;
      return h('div.row', [h('div', { html: s }), h('div.col', { style: { gap: '4px' } }, parts.map((p) => h('div.row', { style: { gap: '8px' } }, [h('span', { style: { width: '10px', height: '10px', borderRadius: '3px', background: p.c, display: 'inline-block' } }), h('span.small', p.l + ': '), h('b.small', p.v)])))]);
    }
  };

  const P = (UVM.panels = {
    Charts,

    /* ---------- Pause ---------- */
    pause() {
      if (UVM.ui.anyPanel()) return;
      const item = (icon, label, fn, cls) => h('button.btn' + (cls ? '.' + cls : ''), { style: { justifyContent: 'flex-start', width: '100%' }, on: { click: fn } }, [I(icon), label]);
      UVM.ui.panel({
        title: 'Pausa', sub: 'UVM English: The Campus Quest', icon: 'menu', cls: 'narrow',
        body: (b, close) => h('div.col', [
          item('play', 'Continuar', close, 'primary'),
          item('shirt', 'Mi personaje', () => { close(); UVM.game.editCharacter(); }),
          item('user', 'Perfil y estadísticas', () => { close(); P.profile(); }),
          item('settings', 'Configuración', () => { close(); P.settings(); }),
          item('download', 'Guardar ahora', () => { if (UVM.store.save('manual')) UVM.ui.toast('Partida guardada.', 'ok', 'check'); }),
          item('upload', 'Exportar respaldo (JSON)', () => P.exportSave()),
          item('keyboard', 'Controles y ayuda', () => { close(); P.help(); }),
          item('info', 'Créditos', () => { close(); P.credits(); }),
          item('home', 'Volver al menú principal', async () => { close(); UVM.store.save('menu'); UVM.game.toMenu(); })
        ])
      });
    },

    exportSave() {
      const txt = UVM.store.exportJSON(); if (!txt) return;
      const name = 'uvm-campus-quest-' + U.answerKey(st().player.name).replace(/\s+/g, '-') + '-' + U.today() + '.json';
      U.download(name, txt);
      UVM.ui.toast('Respaldo exportado: ' + name, 'ok', 'download');
    },

    /* ---------- Map ---------- */
    map() {
      const W = UVM.world;
      UVM.ui.panel({
        title: 'Mapa del campus', sub: 'UVM Campus Coyoacán · ' + UVM.quests.ALL_AREAS.filter((a) => UVM.quests.isUnlocked(a)).length + '/14 áreas abiertas', icon: 'map', cls: 'wide',
        body: () => {
          const base = UVM.hud.renderMapBase(10);
          const c = h('canvas', { width: base.width, height: base.height });
          const ctx = c.getContext('2d'); ctx.drawImage(base, 0, 0);
          const tgt = UVM.game.objectiveArea();
          if (tgt && UVM.areas[tgt] && UVM.areas[tgt].b) { const b = UVM.areas[tgt].b; ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 4; ctx.setLineDash([8, 6]); ctx.strokeRect(b.x * 10 - 4, b.y * 10 - 4, b.w * 10 + 8, b.h * 10 + 8); }
          if (W.areaId === 'campus' && W.player) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(W.player.x * 10, W.player.y * 10, 9, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e0233f'; ctx.beginPath(); ctx.arc(W.player.x * 10, W.player.y * 10, 6, 0, Math.PI * 2); ctx.fill(); }
          else if (W.areaId && UVM.areas[W.areaId].b) { const b = UVM.areas[W.areaId].b; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.setLineDash([]); ctx.strokeRect(b.x * 10, b.y * 10, b.w * 10, b.h * 10); }
          const legend = h('div.map-legend', UVM.areaOrder.map((id) => {
            const a = UVM.areas[id], un = UVM.quests.isUnlocked(id);
            return h('div', { title: un ? a.desc : UVM.quests.unlockReason(id) }, [h('span.dot', { style: { background: un ? UVM.areaColors[id] : '#3a3a44' } }), h('span', [h('b', a.letter + '. ' + a.name), h('div.tiny.muted', un ? a.desc : UVM.quests.unlockReason(id))])]);
          }));
          return [h('div.map-wrap', c), h('p.small.muted', { style: { marginTop: '10px' } }, [I('target', 14), ' El recuadro dorado marca el edificio de tu objetivo actual. Las letras corresponden a las áreas A–M.']), legend];
        }
      });
    },

    /* ---------- Quests ---------- */
    quests(initial) {
      UVM.ui.panel({
        title: 'Misiones y objetivos', sub: 'Las recompensas se ganan aprendiendo', icon: 'scroll', initialTab: initial,
        tabs: [
          { id: 'story', label: 'Historia', icon: 'flag', render: () => {
            const s = st(), cur = s.world.chapter;
            return h('div.list', UVM.quests.CHAPTERS.map((c) => {
              const done = c.n < cur, active = c.n === cur;
              return h('div.list-item' + (done ? '.done' : '') + (active ? '.active-q' : ''), { style: { alignItems: 'flex-start', opacity: c.n > cur ? 0.5 : 1 } }, [
                h('div.li-ico', I(done ? 'check' : active ? 'flag' : 'lock')),
                h('div.grow', [h('b', 'Capítulo ' + c.n + ' · ' + c.title), h('div.small.muted', c.n > cur ? 'Bloqueado' : c.desc),
                  active ? h('ul.writing-check', c.objectives.map((o) => { const pr = UVM.quests.progressOf(c.id, o.id), n = o.n || 1; return h('li' + (pr >= n ? '.ok' : ''), [I(pr >= n ? 'check' : 'target', 16), o.text + (n > 1 ? ' (' + Math.min(pr, n) + '/' + n + ')' : '')]); })) : null,
                  c.n <= cur ? h('div.tiny.muted', 'Recompensa: ' + c.reward.xp + ' XP · ' + c.reward.coins + ' créditos' + (c.unlock.length ? ' · Desbloquea: ' + c.unlock.map((a) => UVM.areas[a].name).join(', ') : '')) : null])
              ]);
            }).concat(cur > 10 ? [h('div.card', [h('h3', 'Aventura completada'), h('p.muted', 'Todo el campus está abierto. Sigue estudiando: tus objetivos diarios y misiones secundarias continúan.')])] : []));
          } },
          { id: 'side', label: 'Secundarias', icon: 'star', render: (b, sel) => h('div.list', UVM.quests.SIDE.map((q) => {
            const s = st().quests.side[q.id] || { p: 0 }, n = q.n || 1;
            return h('div.list-item' + (s.claimed ? '.done' : ''), [h('div.li-ico', I(s.claimed ? 'check' : s.done ? 'gift' : 'star')), h('div.grow', [h('b', q.title), UVM.ui.bar(Math.min(1, s.p / n) * 100, s.done ? 'ok' : ''), h('div.tiny.muted', Math.min(s.p, n) + '/' + n + ' · ' + q.reward.xp + ' XP · ' + q.reward.coins + ' créditos')]),
              s.done && !s.claimed ? h('button.btn.sm.primary', { on: { click: () => { UVM.quests.claimSide(q.id); sel('side'); } } }, 'Cobrar') : s.claimed ? h('span.tag.ok', 'Cobrada') : null]);
          })) },
          { id: 'daily', label: 'Diarias', icon: 'calendar', render: (b, sel) => {
            const d = UVM.quests.ensureDaily(), g = UVM.quests.studyGoalStatus();
            return [h('div.card', { style: { marginBottom: '12px' } }, [h('div.row.between', [h('b', 'Meta personal: ' + st().goals.dailyMinutes + ' min de estudio efectivo'), h('span.tag' + (g.done ? '.ok' : ''), Math.floor(g.studied / 60) + ' / ' + st().goals.dailyMinutes + ' min')]), UVM.ui.bar(g.pct * 100, g.done ? 'ok' : ''), h('div.tiny.muted', { style: { marginTop: '6px' } }, 'Se cuenta solo el tiempo dentro de actividades con interacción reciente (no el tiempo explorando).')]),
              h('div.list', d.list.map((x) => { const def = UVM.quests.dailyDef(x.id), n = def.n || 1; return h('div.list-item' + (x.claimed ? '.done' : ''), [h('div.li-ico', I(x.claimed ? 'check' : 'calendar')), h('div.grow', [h('b', def.title), UVM.ui.bar(Math.min(1, x.p / n) * 100, x.done ? 'ok' : ''), h('div.tiny.muted', Math.min(x.p, n) + '/' + n + ' · ' + def.reward.xp + ' XP · ' + def.reward.coins + ' créditos')]), x.done && !x.claimed ? h('button.btn.sm.primary', { on: { click: () => { UVM.quests.claimDaily(x.id); sel('daily'); } } }, 'Cobrar') : null]); })),
              h('p.tiny.muted', { style: { marginTop: '10px' } }, 'Los objetivos diarios cambian cada día. Perder un día no borra tu progreso: tu racha tiene un día de gracia por semana.')];
          } },
          { id: 'goals', label: 'Metas personales', icon: 'target', render: (b, sel) => {
            const g = st().goals;
            const num = (label, key, min, max, step, suf) => {
              const out = h('b', g[key] + ' ' + suf);
              const r = h('input.range', { type: 'range', min, max, step, value: g[key], on: { input: (e) => { g[key] = parseInt(e.target.value, 10); out.textContent = g[key] + ' ' + suf; UVM.store.markDirty(); UVM.hud.refresh(); } } });
              return h('div.setting-row', [h('div.lbl', [label]), h('div.row', { style: { minWidth: '260px' } }, [r, out])]);
            };
            return [h('p.muted', 'Configura metas realistas. El juego te las recordará y otorgará bonificaciones al cumplirlas.'),
              num('Minutos de estudio por día', 'dailyMinutes', 5, 120, 5, 'min'),
              num('Palabras nuevas por día (flashcards)', 'dailyWords', 5, 40, 1, 'palabras'),
              num('Días de estudio por semana', 'weeklyDays', 1, 7, 1, 'días')];
          } }
        ]
      });
    },

    /* ---------- Profile ---------- */
    profile(initial) {
      const s = st();
      UVM.ui.panel({
        title: 'Perfil de ' + s.player.name, sub: UVM.progress.rank().en + ' · ' + UVM.progress.rank().es, icon: 'user', cls: 'wide', initialTab: initial,
        tabs: [
          { id: 'summary', label: 'Resumen', icon: 'user', render: () => {
            const lp = UVM.progress.levelProgress(), cnt = UVM.srs.counts();
            const topicsMastered = UVM.content.grammar.filter((t) => (UVM.adaptive.mastery('grammar:' + t.id) || 0) >= 0.85).length;
            const stat = (v, l) => h('div.card.stat', [h('b', v), h('span', l)]);
            return [
              h('div.profile-head', [UVM.avatar.canvas(s.player.appearance, 5, 'down', 0, 'wave'), h('div.grow', [h('h2', { style: { marginBottom: '2px' } }, s.player.name), h('div.muted', 'Nivel ' + s.player.level + ' · ' + UVM.progress.rank().es + ' · Inglés: LEVEL ' + s.player.englishLevel), h('div', { style: { marginTop: '10px', maxWidth: '420px' } }, [UVM.ui.bar(lp.pct * 100, 'gold'), h('div.tiny.muted', { style: { marginTop: '4px' } }, lp.xp + ' / ' + lp.need + ' XP para el nivel ' + (lp.level + 1))])]),
                h('div.col', [h('button.btn.sm', { on: { click: () => { UVM.ui.closeAllPanels(); UVM.game.editCharacter(); } } }, [I('shirt', 16), 'Editar personaje']), h('button.btn.sm', { on: { click: () => P.changeLevel() } }, [I('layers', 16), 'Cambiar nivel de inglés'])])]),
              h('div.grid3.stagger', [stat(UVM.progress.wordsLearnedCount(), 'Palabras consolidadas'), stat(cnt.total, 'Palabras en tu mazo'), stat(topicsMastered + '/' + UVM.content.grammar.length, 'Temas dominados'),
                stat(s.quests.completed.length + Object.values(s.quests.side).filter((x) => x.claimed).length, 'Misiones completadas'), stat(UVM.achievements.count() + '/' + UVM.achievements.LIST.length, 'Logros'), stat(s.stats.activities, 'Actividades'),
                stat(U.fmtTime(s.stats.studyTime), 'Estudio efectivo'), stat(U.fmtTime(s.stats.playTime), 'Tiempo de juego total'), stat(U.pct(s.stats.correct, s.stats.answers) + '%', 'Precisión global (' + s.stats.answers + ' resp.)'),
                stat(s.streak.current + ' / ' + s.streak.best, 'Racha actual / mejor'), stat(Math.round(UVM.srs.retention() * 100) + '%', 'Retención (30 días)'), stat(s.player.coins, 'Créditos')])
            ];
          } },
          { id: 'stats', label: 'Estadísticas', icon: 'chart', render: () => {
            const days = [], today = new Date();
            for (let i = 13; i >= 0; i--) { const d = new Date(today); d.setDate(d.getDate() - i); const k = U.today(d), v = s.stats.daily[k] || { study: 0, play: 0 }; days.push({ l: String(d.getDate()), v: Math.round(v.study / 60), t: Math.round(v.study / 60) + ' min', play: Math.round(v.play / 60) }); }
            const acc = Object.keys(UVM.adaptive.SKILLS).map((k) => { const r = s.skills[k]; return { l: UVM.adaptive.SKILLS[k], v: r && r.n ? r.ok / r.n : 0, t: r && r.n ? Math.round(r.ok / r.n * 100) + '% (' + r.n + ')' : '—', cls: r && r.n && r.ok / r.n >= 0.8 ? 'ok' : '' }; });
            const cnt = UVM.srs.counts();
            const totalPlay = s.stats.playTime || 1;
            return [h('div.grid2', [
              h('div.chart-box', [h('h4', 'Minutos de estudio efectivo · últimos 14 días'), Charts.bars(days, { values: true, label: 'Minutos de estudio por día' })]),
              h('div.chart-box', [h('h4', 'Vocabulario por estado (mazo)'), Charts.donut([{ l: 'Nuevas', v: cnt.new, c: '#8d8d99' }, { l: 'Aprendiendo', v: cnt.learning, c: '#e0a24f' }, { l: 'En revisión', v: cnt.review, c: '#7fc3ff' }, { l: 'Aprendidas', v: cnt.learned, c: '#3fae7a' }, { l: 'Difíciles', v: cnt.difficult, c: '#e0233f' }], 'palabras')])]),
              h('div.grid2', { style: { marginTop: '12px' } }, [
                h('div.chart-box', [h('h4', 'Precisión por habilidad'), Charts.hbars(acc)]),
                h('div.chart-box', [h('h4', 'Tiempo de juego vs. estudio efectivo'), Charts.hbars([{ l: 'Estudio efectivo', v: s.stats.studyTime / totalPlay, t: U.fmtTime(s.stats.studyTime), cls: 'ok' }, { l: 'Exploración y otros', v: Math.max(0, totalPlay - s.stats.studyTime) / totalPlay, t: U.fmtTime(Math.max(0, totalPlay - s.stats.studyTime)) }]),
                  h('p.tiny.muted', { style: { marginTop: '10px' } }, 'El estudio efectivo solo cuenta mientras estás dentro de una actividad o sesión y has interactuado en los últimos 90 segundos.'),
                  h('h4', { style: { marginTop: '14px' } }, 'Mejores resultados por actividad'),
                  Charts.hbars(Object.entries(s.stats.perActivity).slice(0, 12).map(([k, v]) => ({ l: k === 'vocab-quiz' ? 'Cuestionario de unidad' : (UVM.activities.defs[k] && UVM.activities.defs[k].title) || k, v: v.best / 100, t: v.best + '% · ' + v.plays + 'x', cls: v.best >= 80 ? 'ok' : '' })))])])];
          } },
          { id: 'skills', label: 'Habilidades', icon: 'brain', render: () => {
            const recs = UVM.adaptive.recommendations();
            const sk = Object.keys(UVM.adaptive.SKILLS).map((k) => { const m = UVM.adaptive.mastery(k), lv = UVM.adaptive.level(k); return { l: UVM.adaptive.SKILLS[k], v: m || 0, t: m == null ? '—' : Math.round(m * 100) + '%', cls: lv.cls === 'ok' ? 'ok' : '' }; });
            const gr = UVM.content.grammar.map((t) => { const m = UVM.adaptive.mastery('grammar:' + t.id); return { l: t.title, v: m || 0, t: m == null ? '—' : Math.round(m * 100) + '%', cls: (m || 0) >= 0.85 ? 'ok' : '' }; });
            const errs = UVM.adaptive.repeatedErrors(8);
            return [h('div.grid2', [h('div.chart-box', [h('h4', 'Dominio por habilidad (modelo adaptativo)'), Charts.hbars(sk), h('p.tiny.muted', 'El dominio combina precisión reciente, cantidad de intentos y fluidez. La rapidez nunca compensa respuestas incorrectas.')]),
              h('div.chart-box', [h('h4', 'Dominio por tema gramatical'), Charts.hbars(gr)])]),
              h('div.grid2', { style: { marginTop: '12px' } }, [h('div.chart-box', [h('h4', 'Recomendaciones'), recs.length ? h('div.list', recs.map((r) => h('div.list-item', [h('div.li-ico', I(r.icon)), h('div.grow.small', r.text), h('button.btn.sm', { on: { click: () => { UVM.ui.closeAllPanels(); UVM.activities.open(r.act, r.params); } } }, 'Ir')]))) : h('div.empty', 'Juega algunas actividades para recibir recomendaciones.')]),
                h('div.chart-box', [h('h4', 'Errores repetidos'), errs.length ? h('div.list', errs.map(([k, v]) => h('div.list-item', [h('div.li-ico', I('x')), h('div.grow.small', P.describeItem(k)), h('span.tag.red', v.toFixed(0) + ' errores')]))) : h('div.empty', 'Sin errores repetidos por ahora.')])])];
          } },
          { id: 'history', label: 'Historial', icon: 'history', render: () => {
            const hist = s.history.slice().reverse().slice(0, 80), ses = s.sessions.slice().reverse().slice(0, 20);
            return h('div.grid2', [h('div.chart-box', [h('h4', 'Actividades recientes'), hist.length ? h('div.list', hist.map((e) => h('div.list-item', [h('div.li-ico', I(e.type === 'activity' ? 'check' : 'info')), h('div.grow', [h('b.small', e.title || e.id), h('div.tiny.muted', new Date(e.ts).toLocaleString())]), e.total ? h('span.tag' + (e.pct >= 70 ? '.ok' : e.pct < 50 ? '.red' : ''), e.score + '/' + e.total + ' · ' + e.pct + '%') : null]))) : h('div.empty', 'Aún no hay actividades.')]),
              h('div.chart-box', [h('h4', 'Sesiones de estudio'), ses.length ? h('div.list', ses.map((x) => h('div.list-item', [h('div.li-ico', I('clock')), h('div.grow', [h('b.small', U.fmtTime(x.studied) + ' · ' + (x.goalLabel || '')), h('div.tiny.muted', new Date(x.start).toLocaleString() + ' · ' + x.answers + ' respuestas · ' + x.accuracy + '%')]), h('span.tag' + (x.completed ? '.ok' : ''), x.completed ? 'Completa' : 'Parcial')]))) : h('div.empty', 'Aún no hay sesiones. Visita el Study Lounge.')])]);
          } },
          { id: 'ach', label: 'Logros', icon: 'medal', render: () => h('div.grid-auto', UVM.achievements.LIST.map((a) => { const got = s.achievements[a.id]; return h('div.ach' + (got ? '.got' : ''), [h('div.medal', I(got ? a.icon : 'lock', 20)), h('div', [h('b.small', a.title), h('div.tiny.muted', a.desc), got ? h('div.tiny', { style: { color: 'var(--gold)' } }, new Date(got).toLocaleDateString()) : null])]); })) }
        ]
      });
    },
    describeItem(k) {
      const parts = k.split(':');
      if (parts[0] === 'w') { const w = UVM.content.byId[parts.slice(1).join(':')]; return w ? 'Palabra: ' + w.en + ' (' + w.es + ')' : k; }
      if (parts[0] === 'g') { const t = UVM.content.grammarById[parts[1]]; return t ? 'Gramática: ' + t.title + ' · ejercicio ' + (parseInt(parts[2], 10) + 1) : k; }
      return k.replace(/^[a-z]+:/, '');
    },

    changeLevel() {
      const s = st();
      UVM.ui.panel({ title: 'Nivel de inglés', sub: 'Puedes cambiarlo cuando quieras', icon: 'layers', cls: 'narrow',
        body: (b, close) => {
          const pick = h('div.level-pick', [1, 2, 3, 4, 5].map((n) => h('button' + (s.player.englishLevel === n ? '.on' : ''), { type: 'button', on: { click: () => { s.player.englishLevel = n; s.lastUnit = { level: n, unit: 1 }; UVM.store.save('level'); UVM.hud.refresh(); UVM.audio.sfx('confirm'); UVM.ui.toast('Nivel de inglés: LEVEL ' + n, 'ok', 'layers'); close(); } } }, [h('b', n), h('span.tiny', 'LEVEL')])));
          return [h('p.muted', 'Los niveles 1–5 organizan las unidades y la dificultad de las actividades. No corresponden automáticamente a certificaciones CEFR.'), pick];
        } });
    },

    /* ---------- Inventory ---------- */
    inventory() {
      const s = st();
      UVM.ui.panel({ title: 'Inventario', sub: s.player.coins + ' créditos', icon: 'bag',
        tabs: [
          { id: 'key', label: 'Objetos clave', icon: 'shield', render: () => h('div.list', s.inventory.keyItems.map((k) => { const d = UVM.achievements.KEY_ITEMS[k]; return d ? h('div.list-item', [h('div.li-ico', I(d.icon)), h('div.grow', [h('b', d.name), h('div.small.muted', d.desc)])]) : null; })) },
          { id: 'cons', label: 'Consumibles', icon: 'bulb', render: (b, sel) => h('div.list', Object.keys(UVM.achievements.CONSUMABLES).map((k) => { const d = UVM.achievements.CONSUMABLES[k]; return h('div.list-item', [h('div.li-ico', I(d.icon)), h('div.grow', [h('b', d.name + ' × ' + (s.inventory.consumables[k] || 0)), h('div.small.muted', d.desc)]), h('button.btn.sm', { on: { click: () => { if (UVM.achievements.buyConsumable(k)) sel('cons'); } } }, [I('coin', 14), d.price])]); })) },
          { id: 'ward', label: 'Guardarropa', icon: 'shirt', render: () => {
            const owned = UVM.achievements.shopItems().filter((i) => UVM.achievements.owns(i.id));
            return owned.length ? h('div.grid-auto', owned.map((i) => P.shopCard(i, true))) : h('div.empty', [h('p', 'Aún no tienes artículos especiales.'), h('p.small', 'Gana créditos estudiando y visita la Tienda universitaria en el Student Hub.')]);
          } },
          { id: 'coll', label: 'Colección', icon: 'feather', render: () => h('div', [h('p.muted', 'Páginas perdidas encontradas en el campus: ' + s.world.pages.length + '/' + UVM.world.PAGES.length), UVM.ui.bar(s.world.pages.length / UVM.world.PAGES.length * 100, 'gold'), h('p.small.muted', { style: { marginTop: '10px' } }, 'Cada página contiene una palabra. Explora jardines, rincones y caminos: brillan con luz dorada.')]) }
        ] });
    },
    shopCard(it, ownedView) {
      const app = Object.assign({}, st().player.appearance, { [it.cat]: it.item.id });
      if (it.cat === 'acc' && app.accColor === app.topColor) app.accColor = '#1a1a1f';
      const owned = UVM.achievements.owns(it.id);
      return h('div.shop-item' + (owned ? '.owned' : ''), [UVM.avatar.thumb(app, it.cat, 4), h('b.small', it.name), h('span.tiny.muted', it.catLabel),
        ownedView ? h('button.btn.sm', { on: { click: () => { const a = st().player.appearance; a[it.cat] = it.item.id; UVM.avatar.clearCache(); UVM.store.save('equip'); UVM.bus.emit('appearance'); UVM.ui.toast('Equipado: ' + it.name, 'ok', 'shirt'); } } }, 'Equipar')
          : owned ? h('span.tag.ok', 'Comprado') : h('button.btn.sm.primary', { on: { click: (e) => { if (UVM.achievements.buy(it.id)) { const ov = UVM.ui.panelStack[UVM.ui.panelStack.length - 1]; if (ov && ov.refresh) ov.refresh(); } } } }, [I('coin', 14), it.price])]);
    },
    shop() {
      UVM.ui.panel({ title: 'Tienda universitaria', sub: 'Artículos estéticos · se pagan con créditos ganados aprendiendo', icon: 'bag', cls: 'wide',
        tabs: [
          { id: 'cos', label: 'Ropa y accesorios', icon: 'shirt', render: () => [h('p.muted', [I('coin', 14), ' Tienes ', h('b', st().player.coins), ' créditos.']), h('div.grid-auto', UVM.achievements.shopItems().map((i) => P.shopCard(i)))] },
          { id: 'cons', label: 'Consumibles', icon: 'bulb', render: (b, sel) => h('div.list', Object.keys(UVM.achievements.CONSUMABLES).map((k) => { const d = UVM.achievements.CONSUMABLES[k]; return h('div.list-item', [h('div.li-ico', I(d.icon)), h('div.grow', [h('b', d.name + ' (tienes ' + (st().inventory.consumables[k] || 0) + ')'), h('div.small.muted', d.desc)]), h('button.btn.sm.primary', { on: { click: () => { if (UVM.achievements.buyConsumable(k)) sel('cons'); } } }, [I('coin', 14), d.price])]); })) }
        ] });
    },
    coffee() {
      UVM.ui.panel({ title: 'Café de la cafetería', icon: 'coffee', cls: 'narrow',
        body: (b, close) => [h('p', 'Un café caliente: tus próximas 3 actividades darán +20% de XP.'), h('p.small.muted', 'Order in English: "Can I have a coffee, please?"')],
        foot: (close) => [h('button.btn', { on: { click: close } }, 'No, gracias'), h('button.btn.primary', { on: { click: () => { if (UVM.progress.spend(15)) { st().player.boost = 3; UVM.audio.sfx('coin'); UVM.ui.toast('Boost activo: +20% XP en 3 actividades.', 'gold', 'coffee'); close(); } else UVM.ui.toast('Créditos insuficientes.', 'warn', 'coin'); } } }, [I('coin', 14), '15 · Comprar'])] });
    },

    /* ---------- Course board (inspired by the Blackboard proposal) ---------- */
    course() {
      const s = st(), lvl = s.player.englishLevel;
      const units = UVM.content.unitsForLevel(lvl);
      const ch = UVM.quests.chapter();
      const best = (id) => (s.stats.perActivity[id] || {}).best;
      UVM.ui.panel({ title: 'Tablero de curso', sub: 'Inspirado en la propuesta de Blackboard del proyecto · sin conexión con la plataforma real', icon: 'board', cls: 'wide',
        body: () => [h('div.grid3', [
          h('div.chart-box', [h('h4', 'Antes de la unidad · materiales'), h('div.list', units.map((u) => h('div.list-item', [h('div.li-ico', I('book')), h('div.grow', [h('b.small', 'Unit ' + u.unit + ': ' + u.title), h('div.tiny.muted', u.words.length + ' palabras · ' + (u.source === 'complementary' ? 'contenido complementario' : u.source))]), h('button.btn.sm', { on: { click: () => { UVM.ui.closeAllPanels(); UVM.activities.open('vocab', { unitKey: u.key }); } } }, 'Abrir')])).concat(UVM.content.grammar.filter((t) => t.level === lvl).map((t) => h('div.list-item', [h('div.li-ico', I('feather')), h('div.grow', [h('b.small', 'Lección: ' + t.title), h('div.tiny.muted', t.titleEs)]), h('button.btn.sm', { on: { click: () => { UVM.ui.closeAllPanels(); UVM.activities.open('grammar', { topic: t.id }); } } }, 'Abrir')]))))]),
          h('div.chart-box', [h('h4', 'Durante la unidad · actividades asignadas'), h('div.list', (ch ? ch.objectives.map((o) => { const pr = UVM.quests.progressOf(ch.id, o.id), n = o.n || 1; return h('div.list-item' + (pr >= n ? '.done' : ''), [h('div.li-ico', I(pr >= n ? 'check' : 'clipboard')), h('div.grow.small', o.text)]); }) : [h('div.empty', 'Sin tareas de historia pendientes.')]).concat(UVM.quests.ensureDaily().list.map((d) => h('div.list-item' + (d.done ? '.done' : ''), [h('div.li-ico', I(d.done ? 'check' : 'calendar')), h('div.grow.small', UVM.quests.dailyDef(d.id).title + ' (diaria)')]))))]),
          h('div.chart-box', [h('h4', 'Fin de la unidad · calificaciones'), h('div.list', [['vocab-quiz', 'Cuestionarios de unidad'], ['grammar', 'Gramática'], ['reading', 'Reading Detective'], ['listening', 'Listening'], ['writing', 'Writing'], ['exam', 'Evaluaciones']].map(([id, l]) => h('div.list-item', [h('div.li-ico', I('chart')), h('div.grow.small', l), h('span.tag' + (best(id) >= 70 ? '.ok' : best(id) != null ? '.warn' : ''), best(id) != null ? best(id) + '%' : '—')]))),
            h('h4', { style: { marginTop: '14px' } }, 'Observaciones del Orientador'), h('div.list', UVM.adaptive.recommendations().slice(0, 3).map((r) => h('div.list-item', [h('div.li-ico', I(r.icon)), h('div.small', r.text)])))])])]
      });
    },

    /* ---------- Group channel (inspired by the Teams proposal) ---------- */
    channel() {
      const s = st();
      const msgs = P.channelMessages();
      UVM.ui.panel({ title: 'Canal del grupo · English', sub: 'Inspirado en la propuesta de Microsoft Teams · mensajes de NPC ficticios, sin conexión real', icon: 'message',
        tabs: [
          { id: 'feed', label: 'Conversación', icon: 'chat', render: (b, sel) => {
            const input = h('input.input', { placeholder: 'Escribe un mensaje en inglés para tu grupo…', maxlength: 200 });
            const post = () => { const v = input.value.trim(); if (!v) return; s.notes.push({ id: U.uid(), kind: 'channel', text: v, ts: Date.now() }); UVM.store.markDirty(); UVM.audio.sfx('confirm'); sel('feed'); };
            input.addEventListener('keydown', (e) => { if (e.key === 'Enter') post(); });
            const mine = s.notes.filter((n) => n.kind === 'channel').map((n) => ({ who: s.player.name, me: true, text: n.text, ts: n.ts }));
            const all = msgs.concat(mine).sort((a, b) => a.ts - b.ts);
            return [h('div.chat', all.map((m) => h('div.bubble' + (m.me ? '.me' : '.npc'), [h('div.tiny', { style: { opacity: 0.7, fontFamily: 'var(--font-ui)', fontWeight: 700 } }, m.who), m.text, m.es ? h('span.bt', m.es) : null]))), h('div.row', { style: { marginTop: '14px' } }, [input, h('button.btn.primary', { on: { click: post } }, 'Enviar')])];
          } },
          { id: 'pron', label: 'Práctica de pronunciación', icon: 'speak', render: () => {
            const phrases = UVM.content.pickWords(8).map((w) => w.exEn);
            return [h('p.muted', 'Escucha el modelo con la voz del sistema y repítelo en voz alta. Este juego no graba ni evalúa tu voz (no hay reconocimiento de voz offline): marca honestamente cómo te fue.'),
              h('div.list', phrases.map((p) => { const out = h('span.tag', 'Pendiente'); return h('div.list-item', [UVM.ui.speakBtn(p, { rate: 0.85 }), h('div.grow.en', p), h('button.btn.sm.ok', { on: { click: () => { out.className = 'tag ok'; out.textContent = 'Lo dije bien'; UVM.adaptive.record('dialogue', true, 0, null); } } }, 'Bien'), h('button.btn.sm', { on: { click: () => { out.className = 'tag warn'; out.textContent = 'Repetir'; } } }, 'Repetir'), out]); }))];
          } }
        ] });
    },
    channelMessages() {
      const s = st(), base = Date.now() - 3600 * 1000 * 5;
      const m = [
        { who: 'Profesor de Inglés', text: 'Welcome to the group channel! Remember to review your unit before Thursday\'s class.', es: '¡Bienvenidos al canal! Recuerden repasar su unidad antes de la clase del jueves.' },
        { who: 'Compañero de equipo', text: 'Does anyone want to practice the dialogue for the cafeteria situation?', es: '¿Alguien quiere practicar el diálogo de la cafetería?' },
        { who: 'Alumna de inglés', text: 'Tip: I review 10 flashcards on the bus every morning. It really works!', es: 'Tip: repaso 10 tarjetas en el camión cada mañana. ¡Funciona!' },
        { who: 'Estudiante de intercambio', text: 'If an AI explanation sounds weird, compare it with your notes. I learned that the hard way, haha.', es: 'Si una explicación de IA suena rara, compárala con tus apuntes. Lo aprendí por las malas, jaja.' }
      ];
      if (s.stats.activities > 0) m.push({ who: 'Tutor par', text: 'Nice work, ' + s.player.name + '! I saw you completed ' + s.stats.activities + ' activities. Keep going!', es: '¡Buen trabajo! Vi que completaste ' + s.stats.activities + ' actividades.' });
      const weak = UVM.adaptive.weakGrammar()[0];
      if (weak) m.push({ who: 'Profesor de Inglés', text: 'Hey ' + s.player.name + ', ' + weak.t.title + ' seems tricky for you. Try the lesson in the Grammar Library.', es: weak.t.titleEs + ' parece difícil para ti. Prueba la lección en la Grammar Library.' });
      return m.map((x, i) => Object.assign(x, { ts: base + i * 600000 }));
    },

    /* ---------- Resource wall (inspired by the Padlet proposal) ---------- */
    wall() {
      const s = st();
      const seed = [
        { title: 'Aula invertida', text: 'Before class: study vocabulary and grammar at your own pace. In class: conversation and teamwork.', color: '#ffe08a' },
        { title: 'Regla de oro', text: 'Compare every AI answer with your course materials and your teacher. Never assume it is infallible.', color: '#ffb3c0' },
        { title: 'Estación Tutor', text: 'Choose a level (1–5) and a unit; review translations, definitions and examples; take the quiz; create flashcards.', color: '#a8d8c0' }
      ];
      const colors = ['#ffe08a', '#ffb3c0', '#a8d8c0', '#b8d4ff', '#e2c6ff', '#f2efe8'];
      UVM.ui.panel({ title: 'Muro de recursos', sub: 'Inspirado en la propuesta de Padlet · tus notas se guardan solo en este dispositivo', icon: 'pin', cls: 'wide',
        body: (b) => {
          const render = () => {
            U.clear(b);
            const title = h('input.input', { placeholder: 'Título (p. ej. "Phrasal verbs")', maxlength: 40 });
            const text = h('textarea.input', { placeholder: 'Escribe tu nota, un ejemplo o un recurso…', maxlength: 400, style: { minHeight: '70px' } });
            let color = colors[0];
            const sw = h('div.swatches', colors.map((c, i) => h('button.swatch' + (i === 0 ? '.on' : ''), { type: 'button', style: { background: c }, 'aria-label': 'Color ' + (i + 1), on: { click: (e) => { color = c; U.$$('.swatch', sw).forEach((x) => x.classList.remove('on')); e.currentTarget.classList.add('on'); } } })));
            const add = () => { if (!text.value.trim()) return UVM.ui.toast('Escribe algo en la nota.', 'warn'); s.notes.push({ id: U.uid(), kind: 'wall', title: title.value.trim(), text: text.value.trim(), color, ts: Date.now() }); UVM.store.markDirty(); UVM.audio.sfx('confirm'); UVM.bus.emit('wall:post'); render(); };
            const notes = seed.map((n) => Object.assign({ seed: true }, n)).concat(s.notes.filter((n) => n.kind === 'wall'));
            U.append(b, [h('div.card', { style: { marginBottom: '16px' } }, [h('div.grid2', [title, sw]), h('div', { style: { margin: '10px 0' } }, text), h('button.btn.primary', { on: { click: add } }, [I('pin', 16), 'Publicar nota'])]),
              h('div.note-wall', notes.map((n, i) => h('div.note', { style: { background: n.color, '--rot': ((i * 37) % 5 - 2) + 'deg' } }, [n.seed ? null : h('button.x', { 'aria-label': 'Borrar nota', on: { click: () => { s.notes = s.notes.filter((x) => x.id !== n.id); UVM.store.markDirty(); render(); } } }, I('x', 14)), h('b', n.title || 'Nota'), h('p', { style: { margin: '6px 0 0' } }, n.text), n.seed ? h('div.tiny', { style: { opacity: 0.6, marginTop: '6px' } }, 'Profesor de Inglés') : null])))]);
          };
          render();
        } });
    },

    /* ---------- Settings ---------- */
    settings(initial) {
      const S = UVM.store.settings;
      const save = () => { UVM.store.saveSettings(); };
      const range = (label, key, sub) => { const out = h('b', Math.round(S[key] * 100) + '%'); return h('div.setting-row', [h('div.lbl', [label, sub ? h('small', sub) : null]), h('div.row', { style: { minWidth: '220px' } }, [h('input.range', { type: 'range', min: 0, max: 1, step: 0.05, value: S[key], 'aria-label': label, on: { input: (e) => { S[key] = parseFloat(e.target.value); out.textContent = Math.round(S[key] * 100) + '%'; UVM.audio.applyVolumes(); }, change: () => { save(); UVM.audio.sfx('click'); } } }), out])]); };
      const tog = (label, key, sub, after) => h('div.setting-row', [h('div.lbl', [label, sub ? h('small', sub) : null]), UVM.ui.toggle(S[key], (v) => { S[key] = v; save(); if (after) after(v); }, label)]);
      const select = (label, key, opts, sub, after) => h('div.setting-row', [h('div.lbl', [label, sub ? h('small', sub) : null]), h('select.input', { style: { maxWidth: '240px' }, 'aria-label': label, on: { change: (e) => { S[key] = typeof S[key] === 'number' ? parseFloat(e.target.value) : e.target.value; save(); if (after) after(); } } }, opts.map(([v, l]) => h('option', { value: v, selected: String(S[key]) === String(v) }, l)))]);
      UVM.ui.panel({ title: 'Configuración', icon: 'settings', initialTab: initial,
        tabs: [
          { id: 'audio', label: 'Audio', icon: 'volume', render: () => [range('Volumen general', 'master'), range('Música', 'music', 'Música original generada con Web Audio'), range('Efectos', 'sfx'), range('Ambiente', 'ambient', 'Brisa, aves y murmullo'),
            h('div.setting-row', [h('div.lbl', ['Voz para pronunciación', h('small', UVM.speech.available() ? UVM.speech.en.length + ' voces en inglés instaladas en tu sistema' : 'No se detectaron voces en inglés: se mostrarán transcripciones')]), h('select.input', { style: { maxWidth: '240px' }, on: { change: (e) => { S.voiceName = e.target.value; save(); UVM.speech.speak('Hello! This is my voice.'); } } }, [h('option', { value: '' }, 'Automática')].concat(UVM.speech.en.map((v) => h('option', { value: v.name, selected: S.voiceName === v.name }, v.name + ' (' + v.lang + ')' + (v.localService ? '' : ' · en línea')))))]),
            select('Velocidad de la voz', 'voiceRate', [[0.7, 'Lenta'], [0.85, 'Pausada'], [0.95, 'Normal'], [1.1, 'Rápida']]),
            tog('Leer diálogos en voz alta automáticamente', 'autoSpeak')] },
          { id: 'visual', label: 'Visual y accesibilidad', icon: 'eye', render: () => [
            tog('Reducir animaciones', 'reduceMotion', 'También respeta la preferencia de movimiento reducido del sistema', () => UVM.ui.applySettingsToDom()),
            tog('Partículas ambientales', 'particles', 'Pétalos de jacaranda, agua, polvo, luciérnagas'),
            tog('Alto contraste', 'highContrast', null, () => UVM.ui.applySettingsToDom()),
            select('Tamaño del texto', 'textScale', [[0.9, 'Pequeño'], [1, 'Normal'], [1.12, 'Grande'], [1.25, 'Muy grande']], null, () => UVM.ui.applySettingsToDom()),
            select('Iluminación del campus', 'timeOfDay', [['auto', 'Según la hora real'], ['day', 'Siempre de día'], ['golden', 'Atardecer dorado'], ['night', 'Noche']]),
            select('Velocidad del texto en diálogos', 'dialogueSpeed', [[0.6, 'Lenta'], [1, 'Normal'], [1.8, 'Rápida'], [4, 'Instantánea']]),
            tog('Mostrar traducciones al español', 'showTranslations', 'En diálogos y actividades (puedes alternarlas en cada caso)'),
            tog('Transcripción siempre visible en listening', 'transcriptAlways', 'Alternativa textual completa al audio')] },
          { id: 'game', label: 'Juego', icon: 'compass', render: () => [
            h('div.setting-row', [h('div.lbl', ['Nivel de inglés', h('small', 'LEVEL ' + st().player.englishLevel + ' · cambia la dificultad y las unidades sugeridas')]), h('button.btn.sm', { on: { click: () => P.changeLevel() } }, 'Cambiar')]),
            tog('Modo libre: todas las áreas abiertas', 'freeMode', 'Ideal para usar el juego solo como herramienta de estudio diario', () => { UVM.hud.invalidateMap(); }),
            h('div.setting-row', [h('div.lbl', ['Volver a ver la introducción']), h('button.btn.sm', { on: { click: () => { UVM.ui.closeAllPanels(); UVM.game.intro(true); } } }, 'Reproducir')])] },
          { id: 'content', label: 'Contenido', icon: 'layers', render: (b, sel) => {
            const file = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' }, on: { change: async (e) => { const f = e.target.files[0]; if (!f) return; const r = UVM.content.importPack(await f.text()); if (r.ok) { UVM.ui.toast('Paquete importado: ' + r.units + ' unidades, ' + r.words + ' palabras.', 'ok', 'upload'); sel('content'); } else UVM.ui.panel({ title: 'No se pudo importar', icon: 'x', cls: 'narrow', body: h('ul', r.errors.map((x) => h('li', x))) }); } } });
            return [h('p.muted', 'Agrega unidades oficiales de tu curso (por ejemplo, el vocabulario de tus unidades) mediante un archivo JSON. El contenido incluido es complementario y original; no proviene de Cambridge One.'),
              h('div.row', [h('button.btn.primary', { on: { click: () => file.click() } }, [I('upload', 16), 'Importar unidad (JSON)']), h('button.btn', { on: { click: () => U.download('plantilla-unidad-uvm.json', UVM.content.template()) } }, [I('download', 16), 'Descargar plantilla']), file]),
              h('h4', { style: { marginTop: '18px' } }, 'Paquetes instalados'),
              UVM.content.packs.length ? h('div.list', UVM.content.packs.map((p) => h('div.list-item', [h('div.li-ico', I('layers')), h('div.grow', [h('b', p.name), h('div.tiny.muted', p.units.length + ' unidades · importado ' + (p.imported ? new Date(p.imported).toLocaleDateString() : ''))]), h('button.btn.sm.bad', { on: { click: async () => { if (await UVM.ui.confirm('Quitar paquete', '¿Quitar "' + p.name + '"? Tu progreso con esas palabras se conserva en la partida.', 'Quitar', true)) { UVM.content.removePack(p.name); sel('content'); } } } }, 'Quitar')]))) : h('div.empty', 'No hay paquetes importados.'),
              h('h4', { style: { marginTop: '18px' } }, 'Contenido disponible'),
              h('div.small.muted', UVM.content.units.length + ' unidades · ' + UVM.content.words.length + ' palabras · ' + UVM.content.grammar.length + ' temas de gramática · ' + UVM.content.reading.length + ' lecturas · ' + UVM.content.listening.length + ' audios con transcripción · ' + UVM.content.dialogues.length + ' diálogos')];
          } },
          { id: 'data', label: 'Datos y respaldo', icon: 'download', render: () => {
            const file = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' }, on: { change: async (e) => { const f = e.target.files[0]; if (!f) return; if (!(await UVM.ui.confirm('Importar partida', 'Esto reemplazará tu partida actual por la del archivo. ¿Continuar?', 'Importar'))) return; const r = UVM.store.importJSON(await f.text()); if (r.ok) { UVM.ui.toast('Partida importada correctamente.', 'ok', 'upload'); UVM.ui.closeAllPanels(); UVM.game.resume(); } else UVM.ui.panel({ title: 'Archivo no válido', icon: 'x', cls: 'narrow', body: h('ul', r.errors.map((x) => h('li', x))) }); } } });
            return [h('p.muted', 'El juego guarda automáticamente en este navegador (almacenamiento local + copia en IndexedDB). Exporta respaldos con regularidad para no perder progreso si borras los datos del navegador.'),
              h('div.row', [h('button.btn.primary', { on: { click: () => P.exportSave() } }, [I('download', 16), 'Exportar partida (JSON)']), h('button.btn', { on: { click: () => file.click() } }, [I('upload', 16), 'Importar partida']), file]),
              h('div.sep'),
              h('div.setting-row', [h('div.lbl', ['Borrar partida', h('small', 'Elimina tu progreso de este dispositivo. No se puede deshacer.')]), h('button.btn.sm.bad', { on: { click: async () => { if (await UVM.ui.confirm('Borrar partida', 'Se eliminará todo tu progreso en este dispositivo. Te recomendamos exportar un respaldo antes. ¿Borrar?', 'Borrar todo', true)) { UVM.store.deleteSave(); UVM.ui.closeAllPanels(); UVM.game.toMenu(); } } } }, [I('trash', 14), 'Borrar'])])];
          } }
        ] });
    },

    credits() {
      UVM.ui.panel({ title: 'Créditos', sub: 'UVM English: The Campus Quest · v' + UVM.VERSION, icon: 'info', cls: 'narrow',
        body: () => [
          h('p', 'Videojuego educativo para estudiar inglés con la metodología de ', h('b', 'aula invertida'), '.'),
          h('p.small.muted', 'Contexto académico: Universidad del Valle de México (UVM), Campus Coyoacán · Asignatura: Inglés · Proyecto vinculado a la Evaluación parcial #3 de "Estrategias de aprendizaje y habilidades digitales".'),
          h('p.small.muted', 'Herramientas del ecosistema digital representadas conceptualmente: Cambridge One, gema personalizada de Gemini, juego educativo web, Padlet, Microsoft Teams, Blackboard y Vicuna. El juego no se conecta con ninguna de ellas.'),
          h('p.small.muted', 'Todos los personajes son ficticios y anónimos; los docentes se identifican solo por su función. No se usan nombres reales de personas.'),
          h('p.small.muted', 'Todo el vocabulario, gramática, lecturas, audios y diálogos son contenido complementario original, no material de Cambridge One.'),
          h('p.small.muted', 'Proyecto no oficial: no utiliza el logotipo oficial de UVM. Arte, música y efectos generados por código. Tipografías: Lora y DM Sans (SIL Open Font License 1.1).')
        ] });
    },

    help() {
      const row = (k, d) => h('div.setting-row', [h('div.lbl', d), h('kbd', { style: { padding: '4px 10px', borderRadius: '6px', background: 'var(--slate)', fontWeight: 700 } }, k)]);
      UVM.ui.panel({ title: 'Controles y ayuda', icon: 'keyboard', cls: 'narrow',
        body: () => [row('WASD / Flechas', 'Moverse'), row('Shift', 'Correr'), row('E / Espacio / Enter', 'Interactuar, avanzar diálogo'), row('1 – 4', 'Elegir respuesta'), row('M', 'Mapa'), row('Q', 'Misiones'), row('I', 'Inventario'), row('F', 'Flashcards'), row('P', 'Perfil'), row('C', 'Mi personaje'), row('T', 'Sesión de estudio'), row('Esc', 'Pausa / cerrar'),
          h('p.small.muted', { style: { marginTop: '12px' } }, 'En pantallas táctiles usa el joystick y el botón E. Acércate a las estaciones marcadas con una flecha roja dentro de los edificios para abrir actividades.')] });
    }
  });
})();
