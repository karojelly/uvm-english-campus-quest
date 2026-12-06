/* NPCs: anonymous students and role-named teachers with simple daily-life behaviours
   (walk, sit, read, chat, commute between buildings, react to the player). */
(function () {
  'use strict';
  const U = UVM.util, T = UVM.gfx.T;
  const CH = () => UVM.data.characters;

  /* ---------- A* pathfinding on the solid grid ---------- */
  function findPath(map, sx, sy, tx, ty, maxNodes) {
    const w = map.w, h = map.h, S = map.solid;
    sx = Math.floor(sx); sy = Math.floor(sy); tx = Math.floor(tx); ty = Math.floor(ty);
    if (tx < 0 || ty < 0 || tx >= w || ty >= h || S[ty * w + tx]) return null;
    const start = sy * w + sx, goal = ty * w + tx;
    const g = new Map([[start, 0]]), came = new Map(), open = [[Math.abs(sx - tx) + Math.abs(sy - ty), start]], closed = new Set();
    let n = 0;
    while (open.length && n++ < (maxNodes || 2500)) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
      const cur = open.splice(bi, 1)[0][1];
      if (cur === goal) {
        const path = []; let c = cur;
        while (c !== start) { path.push({ x: (c % w) + 0.5, y: Math.floor(c / w) + 0.75 }); c = came.get(c); }
        return path.reverse();
      }
      closed.add(cur);
      const cx = cur % w, cy = Math.floor(cur / w);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) return;
        const ni = ny * w + nx;
        if (S[ni] || closed.has(ni)) return;
        const ng = g.get(cur) + 1;
        if (ng < (g.has(ni) ? g.get(ni) : 1e9)) { g.set(ni, ng); came.set(ni, cur); open.push([ng + Math.abs(nx - tx) + Math.abs(ny - ty), ni]); }
      });
    }
    return null;
  }

  class NPC {
    constructor(o) {
      Object.assign(this, { dir: 'down', frame: 0, anim: 0, pose: 'stand', state: 'idle', timer: U.rand(1, 3), path: null, speed: 2.3, hidden: false, bubble: null, seenPlayer: false }, o);
      this.home = { x: this.x, y: this.y };
    }
    label() { return this.role; }
    update(dt, world) {
      const p = world.player;
      const dp = Math.hypot(p.x - this.x, p.y - this.y);
      if (this.bubble) { this.bubble.t -= dt; if (this.bubble.t <= 0) this.bubble = null; }
      if (this.hidden) { this.timer -= dt; if (this.timer <= 0) this.reappear(world); return; }
      // React to the player when close and not walking
      const busy = this.state === 'walk' || this.behavior === 'seat' || this.behavior === 'chat';
      if (dp < 2.2 && !busy) {
        const dx = p.x - this.x, dy = p.y - this.y;
        if (this.behavior !== 'sit' && this.behavior !== 'study') this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        if (!this.seenPlayer) { this.seenPlayer = true; this.bubble = { txt: '!', t: 1.4 }; }
      } else if (dp > 4) this.seenPlayer = false;
      if (world.target && world.target.npc === this && (UVM.dialogue.active)) return;
      switch (this.behavior) {
        case 'wander': case 'commute': this.walkLogic(dt, world, dp); break;
        case 'chat':
          this.timer -= dt;
          if (this.timer <= 0) { this.timer = U.rand(2.5, 5); if (Math.random() < 0.6) this.bubble = { txt: U.pick(['...', '?', '♪', '!']), t: 1.6 }; }
          break;
        case 'study':
          this.pose = 'read'; this.timer -= dt;
          if (this.timer <= 0) { this.timer = U.rand(5, 10); if (Math.random() < 0.3) this.bubble = { txt: '...', t: 1.2 }; }
          break;
        case 'sit': case 'seat': this.pose = 'sit'; break;
        default: this.pose = 'stand';
      }
    }
    walkLogic(dt, world, dp) {
      if (this.state === 'walk' && this.path && this.path.length) {
        const nx = this.path[0];
        const dx = nx.x - this.x, dy = nx.y - this.y, d = Math.hypot(dx, dy);
        // wait politely if the player is in the way
        if (Math.hypot(world.player.x - nx.x, world.player.y - nx.y) < 0.6) { this.frame = 0; return; }
        const step = this.speed * dt;
        if (d <= step) { this.x = nx.x; this.y = nx.y; this.path.shift(); }
        else { this.x += (dx / d) * step; this.y += (dy / d) * step; this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
        this.anim += dt * 7; this.frame = Math.floor(this.anim) % 4;
        if (!this.path.length) {
          this.state = 'idle'; this.frame = 0; this.timer = U.rand(2, 6);
          if (this.behavior === 'commute' && this.destDoor) { this.hidden = true; this.timer = U.rand(6, 16); this.destDoor = null; }
        }
        return;
      }
      this.frame = 0;
      this.timer -= dt;
      if (this.timer > 0) return;
      const m = world.map;
      let tx, ty;
      if (this.behavior === 'commute' && m.doors && Math.random() < 0.55) {
        const d = U.pick(m.doors); tx = d.x + 0.5 + Math.round(Math.random()); ty = d.y + 1.7; this.destDoor = d;
      } else {
        for (let i = 0; i < 12; i++) {
          const r = this.radius || 5;
          tx = this.home.x + U.rand(-r, r); ty = this.home.y + U.rand(-r, r);
          if (!world.solidAt(Math.floor(tx), Math.floor(ty))) break;
        }
      }
      const path = findPath(m, this.x, this.y, tx, ty, 1800);
      if (path && path.length) { this.path = path; this.state = 'walk'; }
      else this.timer = U.rand(1, 3);
    }
    reappear(world) {
      const m = world.map;
      if (!m.doors) { this.hidden = false; return; }
      const d = U.pick(m.doors);
      this.x = d.x + 0.5 + Math.round(Math.random()); this.y = d.y + 1.8; this.hidden = false; this.state = 'idle'; this.timer = 0.5;
      this.home = { x: this.x, y: this.y + 3 };
    }
    draw(ctx) {
      const sit = this.pose === 'sit';
      UVM.gfx.shadow(ctx, this.x * T, this.y * T - 1, 6, 2.5, 0.32);
      UVM.avatar.draw(ctx, this.app, this.x * T, this.y * T + (sit ? 2 : 0), 1, this.dir, this.frame, this.pose);
    }
    drawOverlay(ctx, world) {
      const S = world.S;
      const sx = world.vw / 2 + (this.x * T - world.cam.x) * S, sy = world.vh / 2 + ((this.y - 1.75) * T - world.cam.y) * S;
      const near = Math.hypot(world.player.x - this.x, world.player.y - this.y) < 2.6;
      if (this.hidden) return;
      if (near || (world.target && world.target.npc === this)) {
        ctx.font = '700 ' + Math.max(10, Math.round(S * 3.3)) + 'px DM Sans, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const txt = this.role, w = ctx.measureText(txt).width + 12;
        ctx.fillStyle = 'rgba(10,10,12,.82)'; roundRect(ctx, sx - w / 2, sy - 30 - S * 2, w, 18, 6); ctx.fill();
        ctx.fillStyle = this.kind === 'teacher' ? '#ff8a9b' : '#e8e6e1'; ctx.fillText(txt, sx, sy - 21 - S * 2);
      }
      if (this.bubble) {
        const by = sy - (near ? 46 : 22) - S * 2;
        ctx.fillStyle = '#f5f3ee'; roundRect(ctx, sx - 13, by - 10, 26, 18, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(sx - 4, by + 8); ctx.lineTo(sx + 2, by + 8); ctx.lineTo(sx - 3, by + 13); ctx.fill();
        ctx.fillStyle = this.bubble.txt === '!' ? '#c4122f' : '#1a1a1f'; ctx.font = '800 13px DM Sans, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(this.bubble.txt, sx, by);
      }
    }
    talk() {
      UVM.game.talkTo(this);
    }
  }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function teacher(id, x, y, extra) {
    const t = CH().teachers.find((q) => q.id === id);
    return new NPC(Object.assign({ id, kind: 'teacher', role: t.role, roleEn: t.roleEn, app: t.app, def: t, x, y, behavior: 'static', speed: 1.8 }, extra || {}));
  }
  let sc = 0;
  function student(seed, x, y, extra) {
    const roles = CH().studentRoles;
    const r = U.seeded('role' + seed);
    const pair = roles[Math.floor(r() * roles.length)];
    const role = (extra && typeof extra.role === 'string') ? extra.role : pair[0];
    return new NPC(Object.assign({ id: 'st-' + seed, kind: 'student', role, roleEn: (extra && extra.roleEn) || pair[1], app: UVM.avatar.random('npc-' + seed), x, y, behavior: 'wander', speed: U.rand(1.8, 2.6), qIndex: U.hash(String(seed)) % 1000 }, extra || {}));
  }

  UVM.npcs = {
    NPC, findPath,
    spawnFor(areaId, map) {
      const out = [];
      const s = UVM.store.state;
      if (areaId === 'campus') {
        const ch = s.world.chapter;
        if (ch <= 1) out.push(teacher('prof-english', 37.4, 38.7, { dir: 'down', behavior: 'static' }));
        else out.push(teacher('prof-english', 35.5, 39.5, { behavior: 'wander', radius: 4 }));
        out.push(teacher('prof-science', 36, 19.8, { behavior: 'wander', radius: 4 }));
        out.push(teacher('prof-tech', 8, 13.6, { behavior: 'wander', radius: 5 }));
        out.push(teacher('prof-literature', 31.5, 25.4, { behavior: 'study', dir: 'down' }));
        // commuters
        [[20, 13], [50, 27], [10, 41], [62, 41], [36, 47], [24, 27], [58, 13]].forEach(([x, y], i) => out.push(student('c' + i, x + 0.5, y + 0.8, { behavior: 'commute', radius: 8 })));
        // bench sitters
        map.benches.slice(0, 6).forEach((b, i) => { if (i % 2 === 0) out.push(student('b' + i, b.x, b.y, { behavior: 'sit', dir: 'down' })); });
        // readers
        out.push(student('r1', 39.5, 25.4, { behavior: 'study', dir: 'down' }));
        out.push(student('r2', 22.5, 28.6, { behavior: 'study', dir: 'down' }));
        // chatting pairs
        [[31, 31.6], [60.5, 29.6], [5.5, 42.9]].forEach(([x, y], i) => {
          out.push(student('pa' + i, x, y, { behavior: 'chat', dir: 'right' }));
          out.push(student('pb' + i, x + 1.1, y, { behavior: 'chat', dir: 'left' }));
        });
        // wanderers in the plaza
        out.push(student('w1', 32, 36.8, { behavior: 'wander', radius: 4 }));
        out.push(student('w2', 40, 33.8, { behavior: 'wander', radius: 4 }));
        out.push(student('x1', 33, 13, { behavior: 'wander', radius: 6, role: 'Estudiante de intercambio', roleEn: 'Exchange student' }));
      } else {
        const I = UVM.areas[areaId].interior;
        (I.npcs || []).forEach((n, i) => {
          const extra = { behavior: n.behavior || 'static', dir: n.dir || 'down', radius: 3 };
          if (n.teacher) out.push(teacher(n.teacher, n.x, n.y, extra));
          else if (n.pair) {
            out.push(student(areaId + 'pa' + i, n.x, n.y, { behavior: 'chat', dir: 'right' }));
            out.push(student(areaId + 'pb' + i, n.x + 1.1, n.y, { behavior: 'chat', dir: 'left' }));
          } else {
            if (typeof n.student === 'string') { extra.role = n.student; if (n.roleEn) extra.roleEn = n.roleEn; }
            if (n.line) extra.line = n.line;
            if (n.behavior === 'seat') { extra.dir = 'up'; }
            if (n.behavior === 'sit') { extra.dir = n.dir || 'down'; }
            out.push(student(n.seed || areaId + i, n.x, n.y, extra));
          }
        });
        // fill free seats with quiet students
        if (map.seats) map.seats.filter((_, i) => i % 3 === 1).slice(0, 3).forEach((seat, i) => {
          if (out.some((o) => Math.abs(o.x - seat.x) < 1 && Math.abs(o.y - seat.y) < 1)) return;
          out.push(student(areaId + 'seat' + i, seat.x, seat.y, { behavior: 'seat', dir: 'up' }));
        });
      }
      return out;
    }
  };
})();
