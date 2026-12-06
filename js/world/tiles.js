/* Procedural pixel-art painters: ground, vegetation, props, buildings and furniture.
   All art is generated in code (no external assets). 1 tile = 16 px. */
(function () {
  'use strict';
  const U = UVM.util, shade = U.color.shade;
  const T = 16;
  const R = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  const G = (UVM.gfx = { T, R });

  /* ---------------- GROUND ---------------- */
  G.grass = (ctx, x, y, rnd) => {
    const base = ['#3d5932', '#41603a', '#3a5530'][Math.floor(rnd() * 3)];
    R(ctx, x, y, T, T, base);
    for (let i = 0; i < 7; i++) R(ctx, x + Math.floor(rnd() * 15), y + Math.floor(rnd() * 15), 1, 2, rnd() < 0.5 ? '#4f7342' : '#344d2b');
    if (rnd() < 0.08) { const fx = x + 3 + Math.floor(rnd() * 10), fy = y + 3 + Math.floor(rnd() * 10); R(ctx, fx, fy, 2, 2, rnd() < 0.5 ? '#d9d4e8' : '#e0c35a'); }
  };
  G.petals = (ctx, x, y, rnd) => {
    for (let i = 0; i < 5; i++) R(ctx, x + Math.floor(rnd() * 15), y + Math.floor(rnd() * 15), 2, 1, rnd() < 0.5 ? '#8f6fc4' : '#a88ad6');
  };
  G.path = (ctx, x, y, tx, ty, rnd) => {
    R(ctx, x, y, T, T, '#8f897f');
    const off = (ty % 2) * 4;
    for (let r = 0; r < 2; r++) for (let c = -1; c < 2; c++) {
      const px = x + c * 8 + (r ? off : 0) + 1, py = y + r * 8 + 1;
      const col = ['#a49e93', '#9b958a', '#aaa498'][Math.floor(rnd() * 3)];
      R(ctx, Math.max(x, px), py, Math.min(7, x + T - Math.max(x, px)), 7, col);
    }
    if (rnd() < 0.15) R(ctx, x + Math.floor(rnd() * 14), y + Math.floor(rnd() * 14), 2, 1, '#7b766c');
  };
  G.plaza = (ctx, x, y, tx, ty, cx, cy) => {
    const d = Math.hypot(tx + 0.5 - cx, ty + 0.5 - cy);
    const ring = Math.abs(d - 5.2) < 0.5;
    R(ctx, x, y, T, T, ring ? '#7e2630' : ((tx + ty) % 2 ? '#b9b1a3' : '#b2aa9b'));
    R(ctx, x, y, T, 1, ring ? '#64202a' : '#a59d8f'); R(ctx, x, y, 1, T, ring ? '#64202a' : '#a59d8f');
    if (ring) R(ctx, x + 6, y + 6, 4, 4, '#a8343f');
    if (!ring && (tx + ty) % 4 === 0) R(ctx, x + 7, y + 7, 2, 2, '#c9c1b3');
  };
  G.water = (ctx, x, y) => { R(ctx, x, y, T, T, '#2e5a74'); R(ctx, x + 2, y + 4, 5, 1, '#4b7f9a'); R(ctx, x + 9, y + 11, 4, 1, '#4b7f9a'); };
  G.flowerbed = (ctx, x, y, rnd) => {
    R(ctx, x, y, T, T, '#4a3526');
    for (let i = 0; i < 9; i++) {
      const fx = x + 1 + Math.floor(rnd() * 13), fy = y + 1 + Math.floor(rnd() * 13);
      R(ctx, fx, fy + 1, 1, 2, '#3f6036');
      R(ctx, fx - 1, fy, 3, 1, ['#c4122f', '#f2efe8', '#e0233f', '#d9b26b'][Math.floor(rnd() * 4)]);
    }
    R(ctx, x, y, T, 1, '#6e5a46'); R(ctx, x, y + 15, T, 1, '#2e2118');
  };
  G.hedge = (ctx, x, y, rnd) => {
    R(ctx, x, y, T, T, '#2c4727'); R(ctx, x, y, T, 5, '#3a5c32'); R(ctx, x, y + 14, T, 2, '#1e331b');
    for (let i = 0; i < 6; i++) R(ctx, x + Math.floor(rnd() * 14), y + Math.floor(rnd() * 8), 2, 2, '#4a7040');
  };
  G.wall = (ctx, x, y, top) => {
    R(ctx, x, y, T, T, '#5a5550'); R(ctx, x, y, T, 3, '#6e6862');
    R(ctx, x, y + 8, T, 1, '#4a4642'); R(ctx, x + 7, y + 3, 1, 5, '#4a4642'); R(ctx, x + 3, y + 9, 1, 7, '#4a4642'); R(ctx, x + 12, y + 9, 1, 7, '#4a4642');
    if (top) { R(ctx, x + 2, y - 8, 2, 8, '#1a1a1f'); R(ctx, x + 10, y - 8, 2, 8, '#1a1a1f'); R(ctx, x, y - 6, T, 2, '#1a1a1f'); R(ctx, x + 2, y - 10, 2, 2, '#c4122f'); R(ctx, x + 10, y - 10, 2, 2, '#c4122f'); }
  };
  G.steps = (ctx, x, y, w) => { R(ctx, x, y, w, 5, '#c9c3b8'); R(ctx, x, y + 5, w, 5, '#b3ada1'); R(ctx, x, y + 10, w, 6, '#a39d91'); R(ctx, x, y + 4, w, 1, '#8f897f'); R(ctx, x, y + 9, w, 1, '#8f897f'); };
  G.shadow = (ctx, cx, cy, rx, ry, a) => { ctx.fillStyle = 'rgba(10,14,8,' + (a || 0.28) + ')'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };

  /* ---------------- VEGETATION & PROPS (sprites) ---------------- */
  const sprite = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  G.treeSprite = (kind, seed) => {
    const rnd = U.seeded(seed || kind);
    const pal = kind === 'jacaranda' ? ['#4e3780', '#6a4ea3', '#8668c0', '#a68ad8', '#c3aee6'] : kind === 'pine' ? ['#1f3a28', '#2a4d33', '#36603f', '#467550', '#5a8a62'] : ['#24442a', '#2f5734', '#3c6c40', '#4d8250', '#64995e'];
    return sprite(48, 64, (ctx) => {
      // trunk
      R(ctx, 21, 40, 6, 20, '#4a3424'); R(ctx, 21, 40, 2, 20, '#5e4430'); R(ctx, 25, 40, 2, 20, '#3a281b');
      R(ctx, 18, 56, 12, 4, '#3a281b');
      if (kind === 'pine') {
        for (let i = 0; i < 4; i++) { const w = 40 - i * 8, y = 34 - i * 9; R(ctx, 24 - w / 2, y, w, 10, pal[1 + (i % 2)]); R(ctx, 24 - w / 2, y + 8, w, 2, pal[0]); R(ctx, 24 - w / 2 + 3, y, w / 3, 3, pal[3]); }
        return;
      }
      const blobs = [[24, 26, 20], [14, 30, 12], [34, 30, 12], [24, 14, 13], [16, 18, 10], [32, 18, 10]];
      blobs.forEach(([x, y, r]) => { ctx.fillStyle = pal[1]; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); });
      blobs.forEach(([x, y, r]) => { ctx.fillStyle = pal[2]; ctx.beginPath(); ctx.arc(x - 2, y - 3, r * 0.75, 0, Math.PI * 2); ctx.fill(); });
      for (let i = 0; i < 70; i++) {
        const a = rnd() * Math.PI * 2, d = rnd() * 19, x = 24 + Math.cos(a) * d, y = 24 + Math.sin(a) * d * 0.9;
        R(ctx, x, y, 2, 2, pal[2 + Math.floor(rnd() * 3)]);
      }
      // bottom shade
      ctx.globalCompositeOperation = 'source-atop';
      R(ctx, 0, 34, 48, 14, 'rgba(20,10,30,0.28)');
      ctx.globalCompositeOperation = 'source-over';
      // pixelate edges (hard alpha)
      const img = ctx.getImageData(0, 0, 48, 64), d = img.data;
      for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 120 ? 255 : 0;
      ctx.putImageData(img, 0, 0);
    });
  };
  G.bushSprite = (seed, flowers) => sprite(18, 16, (ctx) => {
    const rnd = U.seeded(seed);
    ctx.fillStyle = '#2c4a2a'; ctx.beginPath(); ctx.ellipse(9, 9, 8, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3c6438'; ctx.beginPath(); ctx.ellipse(8, 7, 6, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 10; i++) R(ctx, 3 + rnd() * 12, 3 + rnd() * 9, 1, 1, flowers ? (rnd() < 0.5 ? '#c4122f' : '#f2efe8') : '#4f7a46');
    const img = ctx.getImageData(0, 0, 18, 16), d = img.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 120 ? 255 : 0; ctx.putImageData(img, 0, 0);
  });
  G.benchSprite = (vertical) => vertical ? sprite(16, 32, (ctx) => {
    R(ctx, 3, 2, 10, 28, '#6e4a2c'); for (let i = 0; i < 4; i++) R(ctx, 3, 3 + i * 7, 10, 1, '#4a301c');
    R(ctx, 3, 2, 2, 28, '#8a6040'); R(ctx, 2, 4, 1, 4, '#1a1a1f'); R(ctx, 2, 24, 1, 4, '#1a1a1f'); R(ctx, 13, 4, 1, 4, '#1a1a1f'); R(ctx, 13, 24, 1, 4, '#1a1a1f');
  }) : sprite(32, 20, (ctx) => {
    R(ctx, 2, 2, 28, 5, '#6e4a2c'); R(ctx, 2, 2, 28, 1, '#8a6040'); R(ctx, 2, 9, 28, 6, '#7a5232'); R(ctx, 2, 9, 28, 1, '#946a46');
    R(ctx, 2, 14, 28, 1, '#4a301c'); R(ctx, 4, 7, 2, 2, '#1a1a1f'); R(ctx, 26, 7, 2, 2, '#1a1a1f'); R(ctx, 4, 15, 2, 4, '#1a1a1f'); R(ctx, 26, 15, 2, 4, '#1a1a1f');
  });
  G.lampSprite = () => sprite(12, 44, (ctx) => {
    R(ctx, 5, 10, 2, 32, '#1f1f24'); R(ctx, 5, 10, 1, 32, '#3a3a44'); R(ctx, 3, 40, 6, 4, '#1a1a1f');
    R(ctx, 2, 2, 8, 9, '#1a1a1f'); R(ctx, 3, 4, 6, 5, '#f4d9a0'); R(ctx, 3, 4, 6, 1, '#fff2cc'); R(ctx, 4, 0, 4, 2, '#1a1a1f'); R(ctx, 2, 10, 8, 1, '#c4122f');
  });
  G.signSprite = (color) => sprite(28, 30, (ctx) => {
    R(ctx, 12, 14, 4, 16, '#2c2c34'); R(ctx, 1, 1, 26, 15, '#17171b'); R(ctx, 2, 2, 24, 13, color || '#c4122f'); R(ctx, 2, 2, 24, 2, shade(color || '#c4122f', 0.2)); R(ctx, 4, 7, 20, 1, 'rgba(255,255,255,.6)'); R(ctx, 4, 10, 14, 1, 'rgba(255,255,255,.4)');
  });
  G.bikeSprite = () => sprite(32, 16, (ctx) => {
    R(ctx, 0, 11, 32, 2, '#3a3a44');
    for (let i = 0; i < 3; i++) { const x = 3 + i * 10; ctx.strokeStyle = '#1a1a1f'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + 2, 8, 3, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 7, 8, 3, 0, Math.PI * 2); ctx.stroke(); R(ctx, x + 2, 5, 5, 1, ['#c4122f', '#1f5a8a', '#2f6b4f'][i]); }
  });
  G.pageSprite = () => sprite(10, 12, (ctx) => { R(ctx, 1, 1, 8, 10, '#f4efe2'); R(ctx, 1, 1, 8, 1, '#fff'); R(ctx, 2, 4, 6, 1, '#8d8677'); R(ctx, 2, 6, 5, 1, '#8d8677'); R(ctx, 2, 8, 6, 1, '#8d8677'); R(ctx, 7, 1, 2, 2, '#d8cfb8'); });

  /* ---------------- BUILDINGS ---------------- */
  G.building = (area) => {
    const b = area.b, st = area.style || {};
    const W = b.w * T, H = b.h * T + T; // one extra tile of roof overhang above the footprint
    const windows = [];
    const c = sprite(W, H, (ctx) => {
      const roofH = Math.round(H * 0.38), wallY = roofH, wallH = H - roofH;
      const wall = st.wall || '#e9e6df', roof = st.roof || '#2c2c34', acc = st.accent || '#c4122f';
      // roof
      R(ctx, 0, 6, W, roofH - 6, roof);
      R(ctx, 0, 6, W, 2, shade(roof, 0.25));
      for (let y = 10; y < roofH - 2; y += 4) R(ctx, 2, y, W - 4, 1, shade(roof, -0.25));
      R(ctx, 0, roofH - 4, W, 4, shade(roof, -0.35));
      if (st.arena) { R(ctx, W / 2 - 18, 0, 36, 10, roof); R(ctx, W / 2 - 18, 0, 36, 2, acc); }
      // roof units / skylights
      if (st.glass) { R(ctx, 8, 12, W - 16, 6, '#3a5466'); R(ctx, 8, 12, W - 16, 1, '#7fa3b8'); }
      else { R(ctx, W - 22, 10, 12, 8, shade(roof, 0.12)); R(ctx, W - 22, 10, 12, 1, shade(roof, 0.3)); }
      // accent band
      R(ctx, 0, wallY, W, 3, acc); R(ctx, 0, wallY + 3, W, 1, shade(acc, -0.35));
      // wall
      R(ctx, 0, wallY + 4, W, wallH - 4, wall);
      if (st.brick) {
        for (let y = wallY + 4; y < H; y += 4) { R(ctx, 0, y, W, 1, shade(wall, -0.22)); for (let x = (y / 4) % 2 ? 0 : 4; x < W; x += 8) R(ctx, x, y, 1, 4, shade(wall, -0.18)); }
      } else if (st.glass) {
        R(ctx, 0, wallY + 4, W, wallH - 4, shade(wall, -0.05));
      } else {
        for (let y = wallY + 10; y < H - 4; y += 10) R(ctx, 0, y, W, 1, shade(wall, -0.06));
      }
      R(ctx, 0, wallY + 4, 2, wallH - 4, shade(wall, 0.12)); R(ctx, W - 3, wallY + 4, 3, wallH - 4, shade(wall, -0.2));
      R(ctx, 0, H - 3, W, 3, shade(wall, -0.35)); // base
      // windows
      const floors = st.floors || 2;
      const winW = 10, winH = st.glass ? 14 : 11;
      const rowsY = [];
      const usable = wallH - 22;
      for (let f = 0; f < floors; f++) rowsY.push(wallY + 8 + Math.round((usable / floors) * f));
      const doorX = (area.door.x - b.x) * T, doorW = area.door.w * T;
      rowsY.forEach((wy, fi) => {
        for (let x = 6; x < W - winW - 4; x += winW + 6) {
          const isGround = fi === floors - 1;
          if (isGround && x + winW > doorX - 4 && x < doorX + doorW + 4) continue;
          R(ctx, x - 1, wy - 1, winW + 2, winH + 2, shade(wall, -0.4));
          R(ctx, x, wy, winW, winH, st.glass ? '#2d4a5c' : '#30404c');
          R(ctx, x, wy, winW, 2, '#5a7a8c'); R(ctx, x + 1, wy + 3, 2, winH - 5, 'rgba(255,255,255,.14)');
          R(ctx, x + winW / 2, wy, 1, winH, shade(wall, -0.3));
          R(ctx, x - 1, wy + winH + 1, winW + 2, 1, shade(wall, 0.2));
          windows.push({ x: b.x * T + x, y: (b.y - 1) * T + wy, w: winW, h: winH });
        }
      });
      if (st.columns) for (let x = 4; x < W - 6; x += 22) { if (x + 6 > doorX - 2 && x < doorX + doorW + 2) continue; R(ctx, x, wallY + 5, 5, wallH - 8, '#f4f1ea'); R(ctx, x + 4, wallY + 5, 1, wallH - 8, '#cfcac0'); R(ctx, x - 1, wallY + 4, 7, 2, '#fff'); }
      // door
      const dY = H - 24;
      R(ctx, doorX - 3, dY - 4, doorW + 6, 28, shade(wall, -0.45));
      R(ctx, doorX, dY, doorW, 24, '#1d2328');
      R(ctx, doorX + 1, dY + 1, doorW / 2 - 2, 22, '#2e3e48'); R(ctx, doorX + doorW / 2 + 1, dY + 1, doorW / 2 - 2, 22, '#2e3e48');
      R(ctx, doorX + 2, dY + 2, 3, 18, 'rgba(255,255,255,.12)'); R(ctx, doorX + doorW / 2 - 3, dY + 11, 1, 3, '#d9b26b'); R(ctx, doorX + doorW / 2 + 2, dY + 11, 1, 3, '#d9b26b');
      windows.push({ x: b.x * T + doorX, y: (b.y - 1) * T + dY, w: doorW, h: 24, door: true });
      // sign plate above door
      R(ctx, doorX - 8, dY - 13, doorW + 16, 8, '#141417'); R(ctx, doorX - 8, dY - 13, doorW + 16, 1, acc); R(ctx, doorX - 7, dY - 6, doorW + 14, 1, shade(acc, -0.3));
      if (st.awning) {
        for (let i = 0; i < doorW + 16; i += 4) R(ctx, doorX - 8 + i, dY - 4, 4, 6, (i / 4) % 2 ? '#f2efe8' : acc);
        R(ctx, doorX - 8, dY + 2, doorW + 16, 1, 'rgba(0,0,0,.35)');
      }
      if (st.arena) { R(ctx, 0, wallY + 8, W, 1, acc); R(ctx, 0, H - 6, W, 1, acc); }
    });
    return { canvas: c, windows, x: b.x * T, y: (b.y - 1) * T, base: (b.y + b.h) * T };
  };

  /* ---------------- INTERIOR ---------------- */
  G.floor = (ctx, x, y, type, color, tx, ty, rnd, checker) => {
    if (type === 'wood') {
      R(ctx, x, y, T, T, color);
      for (let i = 0; i < 4; i++) R(ctx, x, y + i * 4 + 3, T, 1, shade(color, -0.25));
      R(ctx, x + ((ty * 5 + tx * 3) % 12), y, 1, 4, shade(color, -0.3)); R(ctx, x + ((ty * 7 + tx * 11) % 14), y + 8, 1, 4, shade(color, -0.3));
      if (rnd() < 0.3) R(ctx, x + Math.floor(rnd() * 12), y + Math.floor(rnd() * 4) * 4 + 1, 3, 1, shade(color, 0.12));
    } else if (type === 'tile') {
      const c2 = checker && (tx + ty) % 2 ? shade(color, -0.12) : color;
      R(ctx, x, y, T, T, c2); R(ctx, x, y, T, 1, shade(color, -0.2)); R(ctx, x, y, 1, T, shade(color, -0.2)); R(ctx, x + 2, y + 2, 4, 1, shade(color, 0.15));
    } else if (type === 'marble') {
      R(ctx, x, y, T, T, (tx + ty) % 2 ? color : shade(color, -0.08));
      R(ctx, x + Math.floor(rnd() * 8), y + Math.floor(rnd() * 12), 6, 1, shade(color, -0.15));
      R(ctx, x, y, T, 1, shade(color, 0.1));
    } else { // carpet
      R(ctx, x, y, T, T, color);
      for (let i = 0; i < 6; i++) R(ctx, x + Math.floor(rnd() * 15), y + Math.floor(rnd() * 15), 1, 1, shade(color, rnd() < 0.5 ? 0.1 : -0.1));
    }
  };

  G.wallDecor = (ctx, d, wallColor, trim, dark) => {
    const x = d.x * T;
    switch (d.type) {
      case 'window': { const w = (d.w || 2) * T - 4; R(ctx, x + 2, 6, w, 30, '#1f2a33'); R(ctx, x + 4, 8, w - 4, 26, '#8fb3c9'); R(ctx, x + 4, 8, w - 4, 10, '#b9d4e3'); for (let i = 1; i < (d.w || 2); i++) R(ctx, x + 2 + i * T - 1, 6, 2, 30, '#1f2a33'); R(ctx, x + 2, 20, w, 2, '#1f2a33'); R(ctx, x, 36, w + 4, 3, shade(wallColor, -0.3)); break; }
      case 'board': { const w = (d.w || 3) * T; R(ctx, x, 8, w, 30, '#5a4630'); R(ctx, x + 2, 10, w - 4, 26, d.label && /MAP/.test(d.label) ? '#e8e2d2' : '#2b3a33'); if (d.label && /MAP/.test(d.label)) { R(ctx, x + 6, 14, 10, 6, '#c4122f'); R(ctx, x + 20, 16, 14, 8, '#8d8677'); R(ctx, x + 10, 24, 20, 6, '#1f5a8a'); R(ctx, x + 38, 12, 12, 12, '#2f6b4f'); } else { R(ctx, x + 6, 15, w - 20, 1, 'rgba(255,255,255,.5)'); R(ctx, x + 6, 20, w - 30, 1, 'rgba(255,255,255,.4)'); R(ctx, x + 6, 25, w - 26, 1, 'rgba(255,255,255,.4)'); } break; }
      case 'screen': { const w = (d.w || 3) * T; R(ctx, x, 8, w, 28, '#0c0c0e'); R(ctx, x + 2, 10, w - 4, 24, '#13212c'); R(ctx, x + 6, 14, w - 12, 3, '#7fc3ff'); R(ctx, x + 6, 20, (w - 12) * 0.6, 2, '#3f6c8a'); R(ctx, x + 6, 25, (w - 12) * 0.8, 2, '#3f6c8a'); break; }
      case 'banner': R(ctx, x + 4, 2, 10, 32, trim); R(ctx, x + 4, 34, 5, 4, trim); R(ctx, x + 9, 34, 5, 4, trim); R(ctx, x + 6, 10, 6, 6, '#f2efe8'); R(ctx, x + 3, 2, 12, 2, '#d9b26b'); break;
      case 'clock': R(ctx, x + 3, 10, 12, 12, '#1a1a1f'); R(ctx, x + 4, 11, 10, 10, '#f2efe8'); R(ctx, x + 8, 13, 1, 4, '#1a1a1f'); R(ctx, x + 8, 16, 4, 1, '#c4122f'); break;
      case 'poster': R(ctx, x + 2, 8, 14, 20, '#f2efe8'); R(ctx, x + 3, 9, 12, 9, trim); R(ctx, x + 4, 20, 10, 1, '#555'); R(ctx, x + 4, 23, 7, 1, '#555'); break;
      case 'painting': R(ctx, x, 8, 28, 22, '#8a6a3a'); R(ctx, x + 2, 10, 24, 18, '#3a4a5a'); R(ctx, x + 2, 20, 24, 8, '#4a5a3a'); R(ctx, x + 16, 13, 6, 6, '#e0c35a'); break;
      case 'bookwall': { const cols = ['#8a0c21', '#2c3e57', '#2f6b4f', '#c9a15b', '#5a2a4a', '#3a3a44', '#7a4b2a', '#e8e6e1']; R(ctx, x, 2, 3 * T - 2, 44, '#3a2418'); for (let s = 0; s < 3; s++) { const sy = 4 + s * 14; R(ctx, x, sy + 12, 3 * T - 2, 2, '#2a180f'); for (let bx = x + 2; bx < x + 3 * T - 6; bx += 3 + ((bx * 7) % 3)) { const h = 9 + ((bx * 13 + s) % 3); R(ctx, bx, sy + 12 - h, 3, h, cols[(bx + s * 3) % cols.length]); } } break; }
      case 'acoustic': for (let i = 0; i < (d.w || 22); i++) { R(ctx, x + i * T + 1, 6, T - 2, 34, (i % 2) ? '#22314a' : '#26385a'); for (let k = 0; k < 5; k++) R(ctx, x + i * T + 4, 10 + k * 6, T - 8, 2, '#1a2638'); } break;
      case 'menu': { const w = (d.w || 4) * T; R(ctx, x, 6, w, 30, '#1a1a1f'); for (let i = 0; i < 5; i++) { R(ctx, x + 6, 12 + i * 5, w * 0.5, 2, '#f2efe8'); R(ctx, x + w - 16, 12 + i * 5, 8, 2, '#d9b26b'); } break; }
      default: break;
    }
  };

  G.furniture = (ctx, f) => {
    const x = f.x * T, y = f.y * T, w = (f.w || 1) * T, h = (f.h || 1) * T;
    const wood = '#6e4a2c', woodL = '#8a6040', woodD = '#4a301c';
    switch (f.type) {
      case 'desk': R(ctx, x, y - 6, w, h + 2, woodD); R(ctx, x, y - 8, w, 8, woodL); R(ctx, x, y - 8, w, 1, '#a07a52'); R(ctx, x + 2, y, 2, h - 2, woodD); R(ctx, x + w - 4, y, 2, h - 2, woodD); if (f.teacher) { R(ctx, x + 6, y - 12, 10, 5, '#f4efe2'); R(ctx, x + w - 16, y - 13, 8, 6, '#1a1a1f'); R(ctx, x + w - 15, y - 12, 6, 4, '#7fc3ff'); } break;
      case 'studentdesk': R(ctx, x, y - 4, 2 * T, 8, woodL); R(ctx, x, y - 4, 2 * T, 1, '#a07a52'); R(ctx, x, y + 4, 2 * T, 2, woodD); R(ctx, x + 2, y + 6, 2, 6, '#2c2c34'); R(ctx, x + 2 * T - 4, y + 6, 2, 6, '#2c2c34'); R(ctx, x + 6, y - 2, 8, 4, '#f4efe2'); R(ctx, x + 10, y + 14, 12, 6, '#3a3a44'); R(ctx, x + 10, y + 12, 12, 2, '#4a4a55'); break;
      case 'chair': R(ctx, x + 3, y, 10, 10, '#3a3a44'); R(ctx, x + 3, y - 4, 10, 4, '#4a4a55'); break;
      case 'table': case 'readtable': R(ctx, x, y - 6, w, h + 2, woodD); R(ctx, x, y - 8, w, h, f.type === 'readtable' ? '#5a3a22' : woodL); R(ctx, x, y - 8, w, 1, '#a07a52'); R(ctx, x + 4, y - 4, 10, 6, '#f4efe2'); R(ctx, x + w - 16, y - 3, 8, 5, '#c4122f'); break;
      case 'counter': R(ctx, x, y - 10, w, h + 6, f.food ? '#7a5232' : '#2c2c34'); R(ctx, x, y - 12, w, 6, f.food ? '#d8cfb8' : '#e8e6e1'); R(ctx, x, y - 12, w, 1, '#fff'); if (f.food) for (let i = 0; i < f.w; i++) { R(ctx, x + i * T + 3, y - 16, 10, 5, ['#d98a3a', '#c4122f', '#e0c35a', '#5a7a3a'][i % 4]); } R(ctx, x, y + h - 4, w, 2, 'rgba(0,0,0,.3)'); break;
      case 'shelf': if (f.vertical) { R(ctx, x, y - 8, T, h + 8, '#3a2418'); for (let i = 0; i < f.h * 2; i++) R(ctx, x + 2, y - 6 + i * 8, T - 4, 6, ['#8a0c21', '#2c3e57', '#2f6b4f', '#c9a15b'][i % 4]); } else { R(ctx, x, y - 16, w, h + 14, '#3a2418'); for (let s = 0; s < 2; s++) for (let bx = x + 2; bx < x + w - 3; bx += 3) R(ctx, bx, y - 14 + s * 11, 2, 9, ['#8a0c21', '#2c3e57', '#2f6b4f', '#c9a15b', '#5a2a4a', '#e8e6e1'][(bx + s) % 6]); R(ctx, x, y - 4 + 2, w, 2, '#2a180f'); } break;
      case 'sofa': R(ctx, x, y - 4, w, 14, '#6a1020'); R(ctx, x, y - 8, w, 6, '#8a1a2a'); R(ctx, x - 2, y - 6, 4, 14, '#5a0c1a'); R(ctx, x + w - 2, y - 6, 4, 14, '#5a0c1a'); R(ctx, x + 2, y, w - 4, 2, '#7a1424'); break;
      case 'plant': R(ctx, x + 4, y + 4, 8, 8, '#7a4b2a'); R(ctx, x + 4, y + 4, 8, 2, '#946a46'); ctx.fillStyle = '#2f6b3f'; ctx.beginPath(); ctx.ellipse(x + 8, y - 2, 8, 9, 0, 0, Math.PI * 2); ctx.fill(); R(ctx, x + 4, y - 6, 3, 3, '#4f8a55'); R(ctx, x + 10, y - 2, 3, 3, '#4f8a55'); break;
      case 'rug': R(ctx, x, y, w, h, f.color || '#5a1a24'); R(ctx, x + 3, y + 3, w - 6, h - 6, 'rgba(255,255,255,.04)'); ctx.strokeStyle = 'rgba(217,178,107,.5)'; ctx.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9); break;
      case 'labbench': R(ctx, x, y - 6, w, h + 4, '#d8dde0'); R(ctx, x, y - 8, w, 4, '#f2f5f6'); R(ctx, x, y + h - 2, w, 2, '#9aa3a8'); for (let i = 0; i < f.w; i += 2) { R(ctx, x + i * T + 4, y - 18, 14, 10, '#1a1a1f'); R(ctx, x + i * T + 5, y - 17, 12, 8, '#7fc3ff'); R(ctx, x + i * T + 10, y - 8, 2, 2, '#1a1a1f'); } break;
      case 'lamp': R(ctx, x + 6, y - 10, 2, 10, '#c9a15b'); R(ctx, x + 2, y - 14, 10, 5, '#2f6b4f'); R(ctx, x + 3, y - 9, 8, 1, '#f4d9a0'); break;
      case 'coffeetable': R(ctx, x, y - 2, w, 10, woodD); R(ctx, x, y - 4, w, 8, woodL); R(ctx, x + 6, y - 6, 5, 4, '#f2efe8'); break;
      case 'roundtable': ctx.fillStyle = woodD; ctx.beginPath(); ctx.ellipse(x + 8, y + 6, 12, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = woodL; ctx.beginPath(); ctx.ellipse(x + 8, y + 4, 12, 7, 0, 0, Math.PI * 2); ctx.fill(); R(ctx, x + 4, y + 1, 4, 3, '#f2efe8'); break;
      case 'cafetable': ctx.fillStyle = '#2c2c34'; ctx.beginPath(); ctx.ellipse(x + 16, y + 6, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.ellipse(x + 16, y + 4, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); R(ctx, x + 10, y + 1, 5, 4, '#c4122f'); R(ctx, x + 18, y + 2, 4, 3, '#7a4b2a'); break;
      case 'booth': R(ctx, x, y - 14, 3 * T, 4, '#1a2638'); R(ctx, x, y - 14, 3, h + 18, '#1a2638'); R(ctx, x + 3 * T - 3, y - 14, 3, h + 18, '#1a2638'); R(ctx, x + 3, y - 10, 3 * T - 6, 10, '#2c3e57'); R(ctx, x + 12, y - 9, 24, 7, '#0c0c0e'); R(ctx, x + 13, y - 8, 22, 5, '#1f5a8a'); R(ctx, x + 6, y - 6, 5, 5, '#c4122f'); break;
      case 'podium': R(ctx, x, y - 12, w, h + 8, '#1a1a1f'); R(ctx, x, y - 14, w, 4, '#3a3a44'); R(ctx, x + w / 2 - 6, y - 6, 12, 6, '#c4122f'); break;
      case 'examdesk': R(ctx, x, y - 4, 2 * T, 7, '#3a3a44'); R(ctx, x, y - 4, 2 * T, 1, '#5a5a66'); R(ctx, x + 6, y - 3, 10, 5, '#f4efe2'); R(ctx, x + 2, y + 3, 2, 7, '#1a1a1f'); R(ctx, x + 2 * T - 4, y + 3, 2, 7, '#1a1a1f'); break;
      case 'carrel': R(ctx, x, y - 16, 3 * T, 6, '#5a3a22'); R(ctx, x, y - 16, 3, 22, '#5a3a22'); R(ctx, x + 3 * T - 3, y - 16, 3, 22, '#5a3a22'); R(ctx, x + 3, y - 10, 3 * T - 6, 10, '#8a6040'); R(ctx, x + 8, y - 8, 10, 6, '#f4efe2'); R(ctx, x + 30, y - 14, 2, 6, '#c9a15b'); R(ctx, x + 27, y - 16, 8, 3, '#2f6b4f'); break;
      case 'pcdesk': R(ctx, x, y - 4, 4 * T, 8, '#d8dde0'); R(ctx, x, y - 4, 4 * T, 1, '#fff'); for (let i = 0; i < 2; i++) { R(ctx, x + 4 + i * 2 * T, y - 18, 22, 14, '#1a1a1f'); R(ctx, x + 5 + i * 2 * T, y - 17, 20, 11, '#13212c'); R(ctx, x + 7 + i * 2 * T, y - 15, 12, 2, '#7fc3ff'); R(ctx, x + 7 + i * 2 * T, y - 11, 8, 1, '#3f6c8a'); R(ctx, x + 6 + i * 2 * T, y + 1, 14, 2, '#2c2c34'); } R(ctx, x, y + 4, 4 * T, 2, '#9aa3a8'); break;
      case 'beanbag': ctx.fillStyle = '#8a0c21'; ctx.beginPath(); ctx.ellipse(x + 8, y + 8, 9, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#c4122f'; ctx.beginPath(); ctx.ellipse(x + 7, y + 6, 7, 5, 0, 0, Math.PI * 2); ctx.fill(); break;
      case 'arcade': R(ctx, x, y - 18, T, 30, '#1a1a1f'); R(ctx, x + 2, y - 15, T - 4, 10, '#c4122f'); R(ctx, x + 3, y - 14, T - 6, 8, '#2c1a30'); R(ctx, x + 3, y - 2, 4, 2, '#d9b26b'); R(ctx, x + 9, y - 2, 3, 3, '#7fc3ff'); break;
      default: R(ctx, x, y, w, h, woodL);
    }
  };

  G.station = (ctx, s, t) => {
    // subtle animated marker is drawn in world.js; here the static object
    const x = s.x * T, y = s.y * T, w = (s.w || 1) * T;
    switch (s.kind) {
      case 'terminal': case 'pc': R(ctx, x + 2, y - 10, w - 4, 20, '#1a1a1f'); R(ctx, x + 4, y - 8, w - 8, 12, '#13212c'); R(ctx, x + 6, y - 6, w - 12, 2, '#e0233f'); R(ctx, x + 6, y - 2, (w - 12) * 0.6, 1, '#7fc3ff'); R(ctx, x + w / 2 - 3, y + 10, 6, 4, '#2c2c34'); R(ctx, x, y + 13, w, 3, '#3a3a44'); break;
      case 'board': case 'notice': R(ctx, x, y - 14, w, 22, '#5a4630'); R(ctx, x + 2, y - 12, w - 4, 18, s.kind === 'notice' ? '#c9b48a' : '#e8e2d2'); R(ctx, x + 4, y - 10, 8, 6, '#f2efe8'); R(ctx, x + 14, y - 9, 10, 7, '#ffe08a'); R(ctx, x + 5, y - 2, 12, 6, '#a8d8c0'); R(ctx, x + 7, y - 10, 2, 2, '#c4122f'); R(ctx, x + 18, y - 9, 2, 2, '#c4122f'); R(ctx, x + w / 2 - 1, y + 8, 2, 8, '#3a2418'); break;
      case 'easel': R(ctx, x + 4, y - 12, w - 8, 18, '#f2efe8'); R(ctx, x + 6, y - 9, w - 12, 2, '#c4122f'); R(ctx, x + 6, y - 5, w - 16, 2, '#2c3e57'); R(ctx, x + 6, y - 1, w - 14, 2, '#2c3e57'); R(ctx, x + 6, y + 6, 2, 10, '#5a3a22'); R(ctx, x + w - 8, y + 6, 2, 10, '#5a3a22'); break;
      case 'portal': ctx.fillStyle = 'rgba(224,35,63,.25)'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + 8, w / 2 + 4, 8, 0, 0, Math.PI * 2); ctx.fill(); R(ctx, x + 2, y - 16, 3, 30, '#d9b26b'); R(ctx, x + w - 5, y - 16, 3, 30, '#d9b26b'); R(ctx, x + 2, y - 18, w - 4, 4, '#d9b26b'); R(ctx, x + 5, y - 14, w - 10, 26, '#3a0c16'); break;
      case 'shelf': R(ctx, x, y - 14, w, 26, '#3a2418'); for (let bx = x + 2; bx < x + w - 2; bx += 3) R(ctx, bx, y - 12, 2, 10, ['#8a0c21', '#d9b26b', '#2c3e57', '#2f6b4f'][(bx / 3) % 4 | 0]); R(ctx, x + 4, y + 1, w - 8, 6, '#f4efe2'); break;
      case 'desk': R(ctx, x, y - 6, w, 14, '#4a301c'); R(ctx, x, y - 8, w, 6, '#8a6040'); R(ctx, x + 4, y - 12, 10, 5, '#f4efe2'); R(ctx, x + w - 8, y - 14, 3, 8, '#c4122f'); break;
      case 'stage': R(ctx, x - 8, y - 4, w + 16, 16, '#3a1018'); R(ctx, x - 8, y - 6, w + 16, 3, '#d9b26b'); R(ctx, x + w / 2 - 2, y - 16, 4, 14, '#1a1a1f'); R(ctx, x + w / 2 - 4, y - 20, 8, 5, '#3a3a44'); break;
      case 'caseboard': R(ctx, x - 6, y - 16, w + 12, 24, '#3a2418'); R(ctx, x - 4, y - 14, w + 8, 20, '#b89a6a'); R(ctx, x - 2, y - 12, 8, 8, '#f2efe8'); R(ctx, x + 10, y - 10, 9, 7, '#f2efe8'); R(ctx, x + 22, y - 13, 7, 9, '#f2efe8'); ctx.strokeStyle = '#c4122f'; ctx.beginPath(); ctx.moveTo(x + 2, y - 8); ctx.lineTo(x + 14, y - 6); ctx.lineTo(x + 25, y - 9); ctx.stroke(); break;
      case 'booth': break; // drawn by furniture
      case 'counter': R(ctx, x + 2, y - 4, w - 4, 4, '#d9b26b'); break;
      case 'carrel': break;
      case 'arcade': break;
      case 'podium': break;
      default: R(ctx, x, y, w, T, '#c4122f');
    }
  };
})();
