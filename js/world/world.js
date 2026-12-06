/* World engine: campus + interiors, camera, collisions, interactions, lighting, particles */
(function () {
  'use strict';
  const U = UVM.util, G = UVM.gfx, T = G.T;
  const MW = 72, MH = 54;
  const TILE = { GRASS: 0, PATH: 1, PLAZA: 2, WATER: 3, FLOWER: 4, HEDGE: 5, BUILDING: 6, WALL: 7, STEPS: 8 };
  const FOUNTAIN = { x: 35.5, y: 34.5 };

  /* Lost pages hidden around the campus (exploration collectibles) */
  const PAGES = [
    { id: 'p1', x: 6.5, y: 15.5 }, { id: 'p2', x: 66.5, y: 15.2 }, { id: 'p3', x: 31, y: 20.5 }, { id: 'p4', x: 41.5, y: 47.5 },
    { id: 'p5', x: 1.6, y: 44.5 }, { id: 'p6', x: 70, y: 46.5 }, { id: 'p7', x: 27.5, y: 9 }, { id: 'p8', x: 57.5, y: 22 }
  ];

  const W = (UVM.world = {
    TILE, MW, MH, PAGES,
    canvas: null, ctx: null, dpr: 1, S: 3, vw: 0, vh: 0,
    cam: { x: 0, y: 0 }, areaId: null, map: null,
    player: null, npcs: [], particles: [], time: 0, paused: false, running: false,
    keys: {}, joy: { x: 0, y: 0 }, target: null, lastStep: 0, _maps: {},

    init(canvas) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d');
      window.addEventListener('resize', () => this.resize());
      this.resize();
      UVM.input.bind();
    },
    resize() {
      const r = this.canvas.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.vw = Math.max(1, r.width); this.vh = Math.max(1, r.height);
      this.canvas.width = Math.round(this.vw * this.dpr); this.canvas.height = Math.round(this.vh * this.dpr);
      const tilesWide = this.vw < 700 ? 13 : 22;
      this.S = U.clamp(Math.round(this.vw / (tilesWide * T)), 2, 5);
      if (this.vh / (this.S * T) < 9) this.S = Math.max(2, Math.floor(this.vh / (9 * T)));
    },

    /* ---------------- MAP BUILDING ---------------- */
    buildCampus() {
      if (this._maps.campus) return this._maps.campus;
      const w = MW, h = MH, tiles = new Uint8Array(w * h), solid = new Uint8Array(w * h);
      const set = (x, y, t) => { if (x >= 0 && y >= 0 && x < w && y < h) tiles[y * w + x] = t; };
      const fill = (x, y, ww, hh, t) => { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) set(i, j, t); };
      // avenues & connectors
      [12, 26, 40].forEach((y) => fill(2, y, w - 4, 2, TILE.PATH));
      [13, 27, 44, 57].forEach((x) => fill(x, 12, 2, 30, TILE.PATH));
      fill(35, 11, 2, 42, TILE.PATH); // boulevard to the gate
      fill(2, 12, 2, 30, TILE.PATH); fill(w - 4, 12, 2, 30, TILE.PATH);
      // plaza
      for (let y = 29; y <= 39; y++) for (let x = 28; x <= 43; x++) set(x, y, TILE.PLAZA);
      // fountain water
      for (let y = 32; y <= 37; y++) for (let x = 33; x <= 38; x++) if (Math.hypot(x + 0.5 - FOUNTAIN.x, y + 0.5 - FOUNTAIN.y) < 2.6) set(x, y, TILE.WATER);
      // central garden loop
      fill(30, 16, 12, 1, TILE.PATH); fill(30, 23, 12, 1, TILE.PATH); fill(30, 16, 1, 8, TILE.PATH); fill(41, 16, 1, 8, TILE.PATH);
      fill(32, 18, 3, 4, TILE.FLOWER); fill(37, 18, 3, 4, TILE.FLOWER);
      // flower beds along boulevard
      fill(33, 44, 2, 6, TILE.FLOWER); fill(37, 44, 2, 6, TILE.FLOWER);
      // borders: perimeter wall with gate
      for (let x = 0; x < w; x++) { set(x, 0, TILE.WALL); if (x < 33 || x > 38) set(x, h - 1, TILE.WALL); }
      for (let y = 0; y < h; y++) { set(0, y, TILE.WALL); set(w - 1, y, TILE.WALL); }
      fill(33, h - 1, 6, 1, TILE.PATH);
      // hedges along south lawn
      for (let x = 3; x < 31; x++) if (x % 9 !== 0) set(x, 44, TILE.HEDGE);
      for (let x = 41; x < w - 3; x++) if (x % 9 !== 0) set(x, 44, TILE.HEDGE);
      // buildings
      const buildings = [];
      UVM.areaOrder.forEach((id) => {
        const a = UVM.areas[id], b = a.b;
        fill(b.x, b.y, b.w, b.h, TILE.BUILDING);
        fill(a.door.x, a.door.y + 1, 2, 1, TILE.STEPS);
        // stub path from door to avenue
        for (let y = b.y + b.h + 1; y < b.y + b.h + 3; y++) fill(a.door.x, y, 2, 1, tiles[y * w + a.door.x] === TILE.GRASS ? TILE.PATH : tiles[y * w + a.door.x]);
        buildings.push(Object.assign({ id }, G.building(a)));
      });
      for (let i = 0; i < w * h; i++) { const t = tiles[i]; if (t === TILE.WATER || t === TILE.HEDGE || t === TILE.BUILDING || t === TILE.WALL) solid[i] = 1; }
      for (let y = 30; y <= 39; y++) for (let x = 31; x <= 40; x++) if (Math.hypot(x + 0.5 - FOUNTAIN.x, y + 0.5 - FOUNTAIN.y) < 3.1) solid[y * w + x] = 1; // basin rim
      // doors are not solid (entering triggers)
      const doors = UVM.areaOrder.map((id) => { const a = UVM.areas[id]; solid[a.door.y * w + a.door.x] = 0; solid[a.door.y * w + a.door.x + 1] = 0; return { id, x: a.door.x, y: a.door.y, w: 2 }; });

      // props (deterministic)
      const rnd = U.seeded('uvm-campus-coyoacan');
      const props = [];
      const free = (x, y, ww, hh) => { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) { if (i < 1 || j < 1 || i >= w - 1 || j >= h - 1) return false; const t = tiles[j * w + i]; if (t !== TILE.GRASS || solid[j * w + i]) return false; } return true; };
      const addTree = (x, y, kind) => { if (!free(x - 1, y - 1, 3, 2)) return false; props.push({ type: 'tree', kind, x: x + 0.5, y: y + 1, spr: G.treeSprite(kind, kind + x + ',' + y) }); solid[y * w + x] = 1; return true; };
      // jacarandas in the central garden & boulevard
      [[31, 18], [40, 18], [31, 22], [40, 22], [33, 47], [38, 47], [33, 50], [38, 50]].forEach(([x, y]) => addTree(x, y, 'jacaranda'));
      for (let i = 0; i < 160; i++) {
        const x = 2 + Math.floor(rnd() * (w - 4)), y = 2 + Math.floor(rnd() * (h - 4));
        if (Math.abs(x - 35.5) < 4 && y > 40) continue;
        if (x >= 28 && x <= 43 && y >= 15 && y <= 42) continue;
        const k = rnd();
        addTree(x, y, k < 0.35 ? 'jacaranda' : k < 0.6 ? 'pine' : 'oak');
      }
      // bushes
      for (let i = 0; i < 70; i++) {
        const x = 2 + Math.floor(rnd() * (w - 4)), y = 2 + Math.floor(rnd() * (h - 4));
        if (free(x, y, 1, 1)) { props.push({ type: 'bush', x: x + 0.5, y: y + 0.9, spr: G.bushSprite('b' + i, rnd() < 0.3) }); solid[y * w + x] = 1; }
      }
      // benches along avenues and around the plaza
      const benchSpr = G.benchSprite(false), lampSpr = G.lampSprite();
      const benches = [];
      const addBench = (x, y) => { if (tiles[y * w + x] === TILE.BUILDING) return; props.push({ type: 'bench', x: x + 1, y: y + 1, spr: benchSpr }); solid[y * w + x] = 1; solid[y * w + x + 1] = 1; benches.push({ x: x + 1, y: y + 1.04 }); };
      [[30, 30], [40, 30], [30, 38], [40, 38], [6, 14], [20, 14], [49, 14], [63, 14], [7, 28], [20, 28], [50, 28], [63, 28], [8, 42], [22, 42], [48, 42], [62, 42], [32, 24], [38, 24]].forEach(([x, y]) => addBench(x, y));
      // lamps
      const lamps = [];
      const addLamp = (x, y) => { props.push({ type: 'lamp', x: x + 0.5, y: y + 1, spr: lampSpr }); solid[y * w + x] = 1; lamps.push({ x: x + 0.5, y: y - 1.6 }); };
      [[34, 15], [37, 15], [34, 21], [37, 21], [34, 45], [37, 45], [34, 49], [37, 49], [28, 29], [43, 29], [28, 39], [43, 39], [10, 14], [24, 14], [53, 14], [67, 14], [10, 28], [24, 28], [53, 28], [67, 28], [10, 42], [24, 42], [53, 42], [67, 42]].forEach(([x, y]) => { if (!solid[y * w + x] && tiles[y * w + x] !== TILE.BUILDING) addLamp(x, y); });
      // signs & bike racks
      props.push({ type: 'sign', x: 34, y: 52, spr: G.signSprite('#c4122f'), label: true }); solid[51 * w + 33] = 1;
      props.push({ type: 'bike', x: 41.5, y: 52.8, spr: G.bikeSprite() });
      props.push({ type: 'bike', x: 29.5, y: 52.8, spr: G.bikeSprite() });

      // pre-render ground
      const ground = document.createElement('canvas'); ground.width = w * T; ground.height = h * T;
      const gc = ground.getContext('2d');
      const grnd = U.seeded('ground');
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const t = tiles[y * w + x], px = x * T, py = y * T;
        if (t === TILE.PATH || t === TILE.STEPS) G.path(gc, px, py, x, y, grnd);
        else if (t === TILE.PLAZA) G.plaza(gc, px, py, x, y, FOUNTAIN.x, FOUNTAIN.y);
        else if (t === TILE.WATER) { G.plaza(gc, px, py, x, y, FOUNTAIN.x, FOUNTAIN.y); }
        else if (t === TILE.FLOWER) G.flowerbed(gc, px, py, grnd);
        else if (t === TILE.HEDGE) { G.grass(gc, px, py, grnd); G.hedge(gc, px, py, grnd); }
        else if (t === TILE.WALL) { G.grass(gc, px, py, grnd); G.wall(gc, px, py, y === 0 || y === h - 1); }
        else G.grass(gc, px, py, grnd);
      }
      // fountain basin
      gc.fillStyle = '#6e6a62'; gc.beginPath(); gc.arc(FOUNTAIN.x * T, FOUNTAIN.y * T, 2.75 * T, 0, Math.PI * 2); gc.fill();
      gc.fillStyle = '#a8a196'; gc.beginPath(); gc.arc(FOUNTAIN.x * T, FOUNTAIN.y * T - 2, 2.7 * T, 0, Math.PI * 2); gc.fill();
      gc.fillStyle = '#285470'; gc.beginPath(); gc.arc(FOUNTAIN.x * T, FOUNTAIN.y * T, 2.35 * T, 0, Math.PI * 2); gc.fill();
      gc.fillStyle = '#336a88'; gc.beginPath(); gc.arc(FOUNTAIN.x * T - 4, FOUNTAIN.y * T - 4, 1.7 * T, 0, Math.PI * 2); gc.fill();
      gc.fillStyle = '#a8a196'; gc.beginPath(); gc.arc(FOUNTAIN.x * T, FOUNTAIN.y * T, 0.7 * T, 0, Math.PI * 2); gc.fill();
      gc.fillStyle = '#c4122f'; gc.beginPath(); gc.arc(FOUNTAIN.x * T, FOUNTAIN.y * T - 1, 0.35 * T, 0, Math.PI * 2); gc.fill();
      // petals under jacarandas & shadows
      props.forEach((p) => {
        if (p.type === 'tree') {
          G.shadow(gc, p.x * T + 4, p.y * T - 4, 20, 9, 0.3);
          if (p.kind === 'jacaranda') for (let k = 0; k < 6; k++) G.petals(gc, (p.x - 1.5) * T + grnd() * 2 * T, (p.y - 1.5) * T + grnd() * 2 * T, grnd);
        }
        if (p.type === 'lamp' || p.type === 'bush' || p.type === 'bench') G.shadow(gc, p.x * T + 2, p.y * T - 2, p.type === 'bench' ? 16 : 7, 3, 0.25);
      });
      buildings.forEach((b) => { gc.fillStyle = 'rgba(8,10,8,.3)'; gc.fillRect(b.x + 6, b.base - 2, b.canvas.width, 8); });

      const windows = [].concat(...buildings.map((b) => b.windows));
      const map = { id: 'campus', w, h, tiles, solid, ground, props, buildings, doors, lamps, windows, benches, outdoor: true };
      this._maps.campus = map;
      return map;
    },

    buildInterior(id) {
      if (this._maps[id]) return this._maps[id];
      const area = UVM.areas[id], I = area.interior;
      const w = 24, h = 15, solid = new Uint8Array(w * h);
      const ground = document.createElement('canvas'); ground.width = w * T; ground.height = h * T;
      const gc = ground.getContext('2d');
      const rnd = U.seeded('int-' + id);
      // floor
      for (let y = 3; y < h; y++) for (let x = 0; x < w; x++) G.floor(gc, x * T, y * T, I.floor, I.floorColor, x, y, rnd, I.checker);
      // back wall
      G.R(gc, 0, 0, w * T, 3 * T, I.wall);
      G.R(gc, 0, 3 * T - 10, w * T, 10, U.color.shade(I.wall, -0.18));
      G.R(gc, 0, 3 * T - 11, w * T, 2, I.trim);
      G.R(gc, 0, 0, w * T, 2, U.color.shade(I.wall, -0.3));
      (I.wallDecor || []).forEach((d) => G.wallDecor(gc, d, I.wall, I.trim, I.dark));
      // side & bottom walls
      G.R(gc, 0, 3 * T, 8, (h - 3) * T, U.color.shade(I.wall, -0.45)); G.R(gc, w * T - 8, 3 * T, 8, (h - 3) * T, U.color.shade(I.wall, -0.45));
      G.R(gc, 0, (h - 1) * T + 6, w * T, 10, U.color.shade(I.wall, -0.5));
      // exit doorway
      G.R(gc, 11 * T, (h - 1) * T + 4, 2 * T, 12, '#e9e2cf'); G.R(gc, 11 * T, (h - 1) * T + 4, 2 * T, 2, '#c4122f');
      gc.fillStyle = 'rgba(255,235,190,.16)'; gc.beginPath(); gc.moveTo(11 * T, h * T); gc.lineTo(13 * T, h * T); gc.lineTo(13.8 * T, (h - 2.5) * T); gc.lineTo(10.2 * T, (h - 2.5) * T); gc.fill();
      for (let x = 0; x < w; x++) for (let y = 0; y < 3; y++) solid[y * w + x] = 1;
      for (let y = 0; y < h; y++) { solid[y * w] = 1; solid[y * w + w - 1] = 1; }
      for (let x = 0; x < w; x++) if (x < 11 || x > 12) solid[(h - 1) * w + x] = 1;
      const mark = (x, y, ww, hh) => { for (let j = Math.floor(y); j < Math.ceil(y + hh); j++) for (let i = Math.floor(x); i < Math.ceil(x + ww); i++) if (i >= 0 && j >= 0 && i < w && j < h) solid[j * w + i] = 1; };
      // furniture
      const lamps = [], seats = [];
      (I.furniture || []).forEach((f) => {
        G.furniture(gc, f);
        const fw = f.type === 'studentdesk' || f.type === 'examdesk' ? 2 : f.type === 'booth' || f.type === 'carrel' ? 3 : f.type === 'pcdesk' ? 4 : f.type === 'cafetable' ? 2 : (f.w || 1);
        const fh = f.h || 1;
        if (f.type !== 'rug') mark(f.x, f.y - (f.type === 'shelf' && !f.vertical ? 0 : 0), fw, fh);
        if (f.type === 'lamp') lamps.push({ x: f.x + 0.5, y: f.y - 0.6, r: 3, warm: true });
        if (f.type === 'studentdesk' || f.type === 'examdesk') seats.push({ x: f.x + 1, y: f.y + 1.5, dir: 'up' });
        if (f.type === 'carrel' || f.type === 'pcdesk') seats.push({ x: f.x + 1.5, y: f.y + 1.4, dir: 'up' });
      });
      // stations
      const stations = (I.stations || []).map((s) => { G.station(gc, s); mark(s.x, s.y, s.w || 1, 1); return Object.assign({}, s, { cx: s.x + (s.w || 1) / 2, cy: s.y + 1 }); });
      // light sources: windows on wall
      const windows = [];
      (I.wallDecor || []).forEach((d) => { if (d.type === 'window') windows.push({ x: d.x * T + 4, y: 8, w: (d.w || 2) * T - 8, h: 26, sun: true }); if (d.type === 'screen') windows.push({ x: d.x * T + 2, y: 10, w: (d.w || 3) * T - 4, h: 24, screen: true }); });
      if (!lamps.length) [[5, 5], [12, 5], [19, 5], [5, 11], [19, 11]].forEach(([x, y]) => lamps.push({ x, y, r: 4.5, soft: true }));
      const map = { id, w, h, solid, ground, props: [], buildings: [], stations, lamps, windows, seats, outdoor: false, dark: !!I.dark, interior: true };
      this._maps[id] = map;
      return map;
    },

    /* ---------------- AREA TRANSITIONS ---------------- */
    enter(id, spawn, opts) {
      opts = opts || {};
      const s = UVM.store.state;
      this.areaId = id;
      this.map = id === 'campus' ? this.buildCampus() : this.buildInterior(id);
      if (!this.player) this.player = { x: 35.5, y: 50, dir: 'up', frame: 0, anim: 0, moving: false };
      const p = this.player;
      if (spawn) { p.x = spawn.x; p.y = spawn.y; p.dir = spawn.dir || p.dir; }
      else if (id !== 'campus') { p.x = 12; p.y = 13.5; p.dir = 'up'; }
      s.world.area = id; s.world.x = p.x; s.world.y = p.y; s.world.dir = p.dir;
      this.npcs = UVM.npcs.spawnFor(id, this.map);
      this.particles = [];
      this.cam.x = p.x * T; this.cam.y = p.y * T; this.snapCam = true;
      const area = UVM.areas[id];
      UVM.audio.playMusic(area.music || 'campus');
      UVM.audio.ambient(area.ambient || 'campus');
      if (id !== 'campus') {
        s.world.visited = s.world.visited || [];
        if (!s.world.visited.includes(id)) s.world.visited.push(id);
        UVM.bus.emit('area:enter', { id });
      }
      if (!opts.silent) UVM.hud && UVM.hud.areaTitle(id === 'campus' ? 'UVM Campus Coyoacán' : area.name, id === 'campus' ? 'Main Campus' : area.nameEs);
      UVM.store.markDirty();
      UVM.bus.emit('world:enter', id);
    },
    async goTo(id, spawn) {
      if (this.transitioning) return;
      this.transitioning = true;
      UVM.audio.sfx('door');
      try { await UVM.ui.fade(() => this.enter(id, spawn)); } finally { this.transitioning = false; }
    },
    exitInterior() {
      const a = UVM.areas[this.areaId];
      this.goTo('campus', { x: a.door.x + 1, y: a.door.y + 1.9, dir: 'down' });
    },

    /* ---------------- COLLISION ---------------- */
    solidAt(tx, ty) {
      const m = this.map;
      if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return true;
      return m.solid[ty * m.w + tx] === 1;
    },
    blocked(x, y, ignoreNpc) {
      const hw = 0.28, top = y - 0.32, bot = y - 0.02;
      const pts = [[x - hw, top], [x + hw, top], [x - hw, bot], [x + hw, bot]];
      for (const [px, py] of pts) if (this.solidAt(Math.floor(px), Math.floor(py))) return true;
      if (!ignoreNpc) for (const n of this.npcs) { if (n.hidden || n.ghost || n.behavior === 'wander' || n.behavior === 'commute') continue; if (Math.abs(n.x - x) < 0.55 && Math.abs(n.y - y) < 0.35) return true; }
      return false;
    },

    /* ---------------- UPDATE ---------------- */
    update(dt) {
      this.time += dt;
      const p = this.player; if (!p || !this.map) return;
      const inp = UVM.input;
      let mx = 0, my = 0;
      if (!this.paused && !UVM.dialogue.active && !UVM.dialogue.busy && !UVM.ui.anyPanel() && !UVM.activities.active && !this.cutscene) {
        mx = (inp.down('right') ? 1 : 0) - (inp.down('left') ? 1 : 0) + this.joy.x;
        my = (inp.down('down') ? 1 : 0) - (inp.down('up') ? 1 : 0) + this.joy.y;
      }
      if (this.cutscene && this.cutscene.move) { mx = this.cutscene.move.x; my = this.cutscene.move.y; }
      const len = Math.hypot(mx, my);
      p.moving = len > 0.15;
      if (p.moving) {
        mx /= Math.max(1, len); my /= Math.max(1, len);
        const run = inp.down('run') || len > 0.95 && this.joy.x !== 0 && Math.hypot(this.joy.x, this.joy.y) > 0.92;
        const sp = (run ? 6.4 : 4.1) * dt;
        if (Math.abs(mx) > Math.abs(my)) p.dir = mx > 0 ? 'right' : 'left'; else p.dir = my > 0 ? 'down' : 'up';
        const nx = p.x + mx * sp, ny = p.y + my * sp;
        if (!this.blocked(nx, p.y)) p.x = nx;
        if (!this.blocked(p.x, ny)) p.y = ny;
        p.anim += dt * (run ? 11 : 8);
        p.frame = Math.floor(p.anim) % 4;
        if (this.time - this.lastStep > (run ? 0.24 : 0.34)) { this.lastStep = this.time; UVM.audio.sfx('step', run ? 1.2 : 0.9); }
        this.checkTransitions();
      } else { p.frame = 0; p.anim = 0; }
      // NPCs
      this.npcs.forEach((n) => n.update(dt, this));
      // camera
      const S = this.S, tx = p.x * T, ty = (p.y - 0.6) * T;
      const k = this.snapCam ? 1 : 1 - Math.pow(0.0015, dt);
      this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k;
      this.snapCam = false;
      const halfW = this.vw / 2 / S, halfH = this.vh / 2 / S, mw = this.map.w * T, mh = this.map.h * T;
      this.cam.x = mw < halfW * 2 ? mw / 2 : U.clamp(this.cam.x, halfW, mw - halfW);
      this.cam.y = mh < halfH * 2 ? mh / 2 : U.clamp(this.cam.y, halfH, mh - halfH);
      // particles
      this.updateParticles(dt);
      // interaction target
      this.target = this.findTarget();
      UVM.hud && UVM.hud.updatePrompt(this.target);
      // save position occasionally
      const s = UVM.store.state;
      s.world.x = p.x; s.world.y = p.y; s.world.dir = p.dir;
    },

    checkTransitions() {
      const p = this.player, m = this.map;
      if (m.outdoor) {
        for (const d of m.doors) {
          if (p.y < d.y + 1.15 && p.y > d.y + 0.55 && p.x > d.x + 0.1 && p.x < d.x + d.w - 0.1 && p.dir === 'up') {
            if (!UVM.quests.isUnlocked(d.id)) {
              if (this._lockedMsg !== d.id) { this._lockedMsg = d.id; UVM.audio.sfx('wrong'); UVM.ui.toast(UVM.areas[d.id].name + ': ' + UVM.quests.unlockReason(d.id), 'warn', 'lock'); }
              p.y = d.y + 1.2;
              return;
            }
            this._lockedMsg = null;
            this.goTo(d.id);
            return;
          }
        }
        if (p.y > m.h - 0.6) { p.y = m.h - 0.7; UVM.ui.toast('La salida del campus está cerrada durante la aventura. ¡Tu misión está adentro!', 'info', 'flag'); }
      } else if (p.y > m.h - 0.25 && p.x > 11 && p.x < 13) {
        this.exitInterior();
      }
    },

    findTarget() {
      const p = this.player; if (!p) return null;
      const fx = p.x + (p.dir === 'left' ? -0.7 : p.dir === 'right' ? 0.7 : 0), fy = p.y - 0.3 + (p.dir === 'up' ? -0.7 : p.dir === 'down' ? 0.6 : 0);
      let best = null, bd = 1.35;
      this.npcs.forEach((n) => { if (n.hidden) return; const d = Math.hypot(n.x - fx, n.y - 0.3 - fy); if (d < bd) { bd = d; best = { kind: 'npc', npc: n, x: n.x, y: n.y - 1.9, label: n.label() }; } });
      if (this.map.stations) this.map.stations.forEach((s) => { const d = Math.hypot(s.cx - fx, s.cy - fy); if (d < bd + 0.2) { bd = d; best = { kind: 'station', st: s, x: s.cx, y: s.y - 0.9, label: s.label }; } });
      if (this.map.outdoor) {
        const st = UVM.store.state;
        PAGES.forEach((pg) => { if (st.world.pages.includes(pg.id)) return; const d = Math.hypot(pg.x - fx, pg.y - fy); if (d < bd) { bd = d; best = { kind: 'page', page: pg, x: pg.x, y: pg.y - 1, label: 'Página perdida' }; } });
        this.map.props.forEach((pr) => { if (pr.type !== 'sign') return; const d = Math.hypot(pr.x - fx, pr.y - 0.5 - fy); if (d < bd) { bd = d; best = { kind: 'sign', x: pr.x, y: pr.y - 2, label: 'Mapa del campus' }; } });
        this.map.doors.forEach((d) => { const dd = Math.hypot(d.x + 1 - fx, d.y + 0.9 - fy); if (dd < bd) { bd = dd; best = { kind: 'door', door: d, x: d.x + 1, y: d.y - 0.6, label: (UVM.quests.isUnlocked(d.id) ? 'Entrar: ' : 'Bloqueado: ') + UVM.areas[d.id].name }; } });
      }
      return best;
    },

    interact() {
      const t = this.target;
      if (!t || UVM.dialogue.active || UVM.dialogue.busy || UVM.ui.anyPanel() || UVM.activities.active || this.cutscene) return;
      UVM.audio.sfx('click');
      if (t.kind === 'npc') t.npc.talk();
      else if (t.kind === 'station') UVM.game.openStation(t.st);
      else if (t.kind === 'page') UVM.game.findPage(t.page);
      else if (t.kind === 'sign') UVM.panels.map();
      else if (t.kind === 'door') {
        if (UVM.quests.isUnlocked(t.door.id)) this.goTo(t.door.id);
        else UVM.ui.toast(UVM.areas[t.door.id].name + ': ' + UVM.quests.unlockReason(t.door.id), 'warn', 'lock');
      }
    },

    /* ---------------- PARTICLES ---------------- */
    updateParticles(dt) {
      const set = UVM.store.settings;
      if (!set.particles || set.reduceMotion) { this.particles.length = 0; return; }
      const ps = this.particles, S = this.S;
      const viewW = this.vw / S, viewH = this.vh / S, left = this.cam.x - viewW / 2, top = this.cam.y - viewH / 2;
      const tod = this.timeOfDay();
      if (this.map.outdoor) {
        if (ps.length < 46 && Math.random() < dt * 9) ps.push({ k: 'petal', x: left + Math.random() * viewW, y: top - 10, vx: U.rand(4, 14), vy: U.rand(10, 22), r: Math.random() * 6, life: 9, c: Math.random() < 0.7 ? '#a68ad8' : '#c3aee6' });
        if (Math.random() < dt * 18) { const a = Math.random() * Math.PI * 2; ps.push({ k: 'drop', x: FOUNTAIN.x * T + Math.cos(a) * 4, y: FOUNTAIN.y * T - 8, vx: Math.cos(a) * U.rand(8, 22), vy: -U.rand(30, 46), life: 0.9, g: 90 }); }
        if (tod.night > 0.5 && ps.filter((q) => q.k === 'fly').length < 18 && Math.random() < dt * 3) ps.push({ k: 'fly', x: left + Math.random() * viewW, y: top + Math.random() * viewH, vx: U.rand(-6, 6), vy: U.rand(-4, 4), life: U.rand(4, 9), ph: Math.random() * 6 });
      } else if (ps.length < 26 && Math.random() < dt * 4) {
        ps.push({ k: 'dust', x: Math.random() * this.map.w * T, y: 3 * T + Math.random() * (this.map.h - 4) * T, vx: U.rand(-2, 2), vy: U.rand(-3, -1), life: U.rand(4, 8), ph: Math.random() * 6 });
      }
      for (let i = ps.length - 1; i >= 0; i--) {
        const q = ps[i];
        q.life -= dt;
        if (q.k === 'petal') { q.x += (q.vx + Math.sin(this.time * 2 + q.r) * 10) * dt; q.y += q.vy * dt; q.r += dt * 3; }
        else if (q.k === 'drop') { q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
        else { q.x += (q.vx + Math.sin(this.time + q.ph) * 3) * dt; q.y += (q.vy + Math.cos(this.time * 0.8 + q.ph) * 2) * dt; }
        if (q.life <= 0 || q.y > top + viewH + 20) ps.splice(i, 1);
      }
    },

    /* ---------------- TIME OF DAY ---------------- */
    timeOfDay() {
      const set = UVM.store.settings.timeOfDay || 'auto';
      let hr;
      if (set === 'day') hr = 12; else if (set === 'golden') hr = 18.3; else if (set === 'night') hr = 22;
      else { const d = new Date(); hr = d.getHours() + d.getMinutes() / 60; }
      const night = hr >= 21 || hr < 5.5 ? 1 : hr >= 19.5 ? (hr - 19.5) / 1.5 : hr < 7 ? (7 - hr) / 1.5 : 0;
      const golden = hr >= 17 && hr < 20 ? 1 - Math.abs(hr - 18.4) / 1.6 : hr >= 6 && hr < 8.5 ? 0.6 - Math.abs(hr - 7.2) / 2.2 : 0;
      return { hr, night: U.clamp(night, 0, 1), golden: U.clamp(golden, 0, 1) };
    },

    /* ---------------- RENDER ---------------- */
    render() {
      const ctx = this.ctx, m = this.map; if (!m) return;
      const S = this.S, dpr = this.dpr, z = S * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = m.outdoor ? '#24331f' : '#0c0c0e';
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      const ox = Math.round((this.vw / 2 - this.cam.x * S) * dpr), oy = Math.round((this.vh / 2 - this.cam.y * S) * dpr);
      ctx.setTransform(z, 0, 0, z, ox, oy);
      ctx.drawImage(m.ground, 0, 0);
      const t = this.time;
      // water shimmer
      if (m.outdoor) {
        ctx.fillStyle = 'rgba(180,220,240,.35)';
        for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t * 0.4, r = 18 + Math.sin(t * 2 + i) * 8; ctx.fillRect(Math.round(FOUNTAIN.x * T + Math.cos(a) * r), Math.round(FOUNTAIN.y * T + Math.sin(a) * r * 0.8), 3, 1); }
        // lost pages
        const st = UVM.store.state, pg = UVM.gfx._page || (UVM.gfx._page = G.pageSprite());
        PAGES.forEach((p) => { if (st.world.pages.includes(p.id)) return; const bob = Math.sin(t * 3 + p.x) * 2; ctx.fillStyle = 'rgba(255,230,150,.25)'; ctx.beginPath(); ctx.arc(p.x * T, p.y * T - 6 + bob, 9 + Math.sin(t * 4) * 1.5, 0, Math.PI * 2); ctx.fill(); ctx.drawImage(pg, Math.round(p.x * T - 5), Math.round(p.y * T - 12 + bob)); });
      } else if (m.stations) {
        // station highlights
        m.stations.forEach((s) => { const a = 0.18 + Math.sin(t * 2.5 + s.x) * 0.08; ctx.fillStyle = 'rgba(224,35,63,' + a + ')'; ctx.beginPath(); ctx.ellipse(s.cx * T, (s.y + 1) * T + 2, (s.w || 1) * 9 + 3, 5, 0, 0, Math.PI * 2); ctx.fill(); });
      }
      // drawables sorted by baseline
      const list = [];
      m.props.forEach((p) => list.push({ y: p.y, draw: () => ctx.drawImage(p.spr, Math.round(p.x * T - p.spr.width / 2), Math.round(p.y * T - p.spr.height)) }));
      m.buildings.forEach((b) => list.push({ y: b.base / T - 0.01, draw: () => ctx.drawImage(b.canvas, b.x, b.y) }));
      this.npcs.forEach((n) => { if (!n.hidden) list.push({ y: n.y, draw: () => n.draw(ctx) }); });
      const p = this.player;
      list.push({ y: p.y, draw: () => { G.shadow(ctx, p.x * T, p.y * T - 1, 6, 2.5, 0.35); UVM.avatar.draw(ctx, UVM.store.state.player.appearance, p.x * T, p.y * T, 1, p.dir, p.frame, 'stand'); } });
      list.sort((a, b) => a.y - b.y);
      list.forEach((d) => d.draw());
      // station floating markers
      if (m.stations) m.stations.forEach((s) => { const bob = Math.sin(t * 3 + s.x) * 2; ctx.fillStyle = '#e0233f'; const x = Math.round(s.cx * T), y = Math.round((s.y - 1.2) * T + bob); ctx.fillRect(x - 3, y, 7, 2); ctx.fillRect(x - 2, y + 2, 5, 1); ctx.fillRect(x - 1, y + 3, 3, 1); ctx.fillRect(x, y + 4, 1, 1); });
      // particles
      this.particles.forEach((q) => {
        if (q.k === 'petal') { ctx.fillStyle = q.c; ctx.fillRect(Math.round(q.x), Math.round(q.y), Math.sin(q.r) > 0 ? 2 : 1, 1); }
        else if (q.k === 'drop') { ctx.fillStyle = 'rgba(200,230,250,.8)'; ctx.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); }
        else if (q.k === 'fly') { const a = 0.4 + Math.sin(t * 5 + q.ph) * 0.4; ctx.fillStyle = 'rgba(255,240,150,' + a + ')'; ctx.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); }
        else if (q.k === 'dust') { ctx.fillStyle = 'rgba(255,240,210,' + (0.15 + Math.sin(t + q.ph) * 0.1) + ')'; ctx.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); }
      });
      this.renderLighting(ctx);
      // screen-space overlays
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.renderLabels(ctx);
      this.npcs.forEach((n) => n.drawOverlay && n.drawOverlay(ctx, this));
      // vignette
      const g = ctx.createRadialGradient(this.vw / 2, this.vh / 2, Math.min(this.vw, this.vh) * 0.35, this.vw / 2, this.vh / 2, Math.max(this.vw, this.vh) * 0.75);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, this.vw, this.vh);
    },

    renderLighting(ctx) {
      const m = this.map, tod = this.timeOfDay(), t = this.time;
      const W2 = m.w * T, H2 = m.h * T;
      ctx.save();
      if (m.outdoor) {
        const night = tod.night, gold = tod.golden;
        if (gold > 0) { ctx.fillStyle = 'rgba(255,150,70,' + (0.13 * gold) + ')'; ctx.fillRect(0, 0, W2, H2); }
        if (night > 0) {
          ctx.fillStyle = 'rgba(10,14,38,' + (0.58 * night) + ')'; ctx.fillRect(0, 0, W2, H2);
          ctx.globalCompositeOperation = 'lighter';
          m.lamps.forEach((l) => {
            const fl = 1 + Math.sin(t * 7 + l.x * 3) * 0.03;
            const g = ctx.createRadialGradient(l.x * T, l.y * T, 2, l.x * T, l.y * T + 12, 58 * fl);
            g.addColorStop(0, 'rgba(255,200,120,' + 0.42 * night + ')'); g.addColorStop(1, 'rgba(255,170,90,0)');
            ctx.fillStyle = g; ctx.fillRect(l.x * T - 70, l.y * T - 60, 140, 140);
          });
          ctx.fillStyle = 'rgba(255,196,110,' + 0.55 * night + ')';
          m.windows.forEach((w, i) => { if ((i * 7) % 5 === 0 && !w.door) return; ctx.fillRect(w.x, w.y, w.w, w.h); });
          ctx.globalCompositeOperation = 'source-over';
        }
      } else {
        const dim = m.dark ? 0.32 : 0.12;
        ctx.fillStyle = 'rgba(14,10,8,' + (dim + tod.night * 0.12) + ')'; ctx.fillRect(0, 0, W2, H2);
        ctx.globalCompositeOperation = 'lighter';
        m.windows.forEach((w) => {
          if (w.sun) {
            const a = (1 - tod.night) * 0.07 + 0.015;
            const g = ctx.createLinearGradient(0, w.y + w.h, 0, w.y + w.h + 90);
            g.addColorStop(0, 'rgba(255,236,190,' + a + ')'); g.addColorStop(1, 'rgba(255,236,190,0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(w.x, w.y + w.h); ctx.lineTo(w.x + w.w, w.y + w.h); ctx.lineTo(w.x + w.w + 26, w.y + w.h + 90); ctx.lineTo(w.x + 20, w.y + w.h + 90); ctx.fill();
          } else if (w.screen) { ctx.fillStyle = 'rgba(127,195,255,' + (0.1 + Math.sin(t * 2) * 0.03) + ')'; ctx.fillRect(w.x - 6, w.y - 4, w.w + 12, w.h + 30); }
        });
        m.lamps.forEach((l) => {
          const r = (l.r || 3) * T;
          const g = ctx.createRadialGradient(l.x * T, l.y * T, 2, l.x * T, l.y * T, r);
          g.addColorStop(0, l.soft ? 'rgba(255,220,170,.10)' : 'rgba(255,200,120,.28)'); g.addColorStop(1, 'rgba(255,200,120,0)');
          ctx.fillStyle = g; ctx.fillRect(l.x * T - r, l.y * T - r, r * 2, r * 2);
        });
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.restore();
    },

    renderLabels(ctx) {
      const m = this.map, S = this.S;
      const sx = (wx) => this.vw / 2 + (wx - this.cam.x) * S, sy = (wy) => this.vh / 2 + (wy - this.cam.y) * S;
      if (m.outdoor) {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        m.buildings.forEach((b) => {
          const a = UVM.areas[b.id];
          const x = sx((a.door.x + 1) * T), y = sy((a.door.y + 1) * T - 24 - 9);
          if (x < -200 || x > this.vw + 200 || y < -50 || y > this.vh + 50) return;
          const locked = !UVM.quests.isUnlocked(b.id);
          ctx.font = '700 ' + Math.max(9, Math.round(S * 3.1)) + 'px DM Sans, sans-serif';
          ctx.fillStyle = locked ? 'rgba(180,180,190,.75)' : '#f2efe8';
          ctx.fillText(a.letter + ' · ' + a.name.toUpperCase(), x, y);
          if (locked) { ctx.font = '600 ' + Math.max(9, Math.round(S * 2.6)) + 'px DM Sans, sans-serif'; ctx.fillStyle = 'rgba(255,138,155,.9)'; ctx.fillText('BLOQUEADO', x, y + S * 6); }
        });
        // entrance sign
        const px = sx(34 * T), py = sy(52 * T - 25);
        ctx.font = '800 ' + Math.max(8, Math.round(S * 2.4)) + 'px DM Sans, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText('UVM', px, py);
      }
    }
  });
})();
