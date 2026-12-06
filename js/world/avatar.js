/* Modular layered pixel-art characters.
   Every character (player, teachers, students) is composed at runtime from layers:
   body/skin → face → eyes → bottoms → top → bag → hair → accessory, then outlined.
   Directions: down, up, left, right · Walk frames 0-3 · Poses: stand, wave, cheer, read, sit */
(function () {
  'use strict';
  const U = UVM.util, shade = U.color.shade;
  const W = 16, H = 24, PAD = 1;

  const SKINS = ['#f7dcc8', '#efc6a6', '#e0ac85', '#c98d62', '#ad7148', '#8d5735', '#6e4127', '#4c2b1a'];
  const HAIR_COLORS = ['#141012', '#2b1d16', '#4a2f1f', '#7a4b2a', '#a8703c', '#d6a25b', '#e8d3a2', '#9a9aa3', '#e6e6ea', '#8a1328', '#c4122f', '#3c2a5e', '#1f4d6b', '#2f6b4f'];
  const CLOTH = ['#c4122f', '#8a0c21', '#1a1a1f', '#2c2c34', '#4a4a55', '#8d8d99', '#e8e6e1', '#f5f3ee', '#2c3e57', '#1f5a8a', '#2f6b4f', '#5a7a3a', '#c9a15b', '#7a4b2a', '#5a2a4a', '#d98a3a', '#3a2f5e', '#b8c4cc'];
  const EYE_COLORS = ['#3b2a20', '#1a1210', '#4a6b3a', '#2f5a8a', '#6b4a2a', '#5a5a66'];

  const OPTIONS = {
    body: { label: 'Presentación visual', items: [{ id: 'a', label: 'Silueta A' }, { id: 'b', label: 'Silueta B' }, { id: 'c', label: 'Silueta C' }] },
    face: { label: 'Tipo de rostro', items: [{ id: 'round', label: 'Redondo' }, { id: 'oval', label: 'Ovalado' }, { id: 'square', label: 'Cuadrado' }, { id: 'heart', label: 'Corazón' }] },
    eyes: { label: 'Ojos', items: [{ id: 'round', label: 'Redondos' }, { id: 'wide', label: 'Grandes' }, { id: 'narrow', label: 'Rasgados' }, { id: 'sleepy', label: 'Serenos' }, { id: 'lashes', label: 'Pestañas' }] },
    hair: { label: 'Cabello', items: [
      { id: 'short', label: 'Corto' }, { id: 'buzz', label: 'Rapado' }, { id: 'wavy', label: 'Ondulado' }, { id: 'curly', label: 'Rizado' },
      { id: 'long', label: 'Largo' }, { id: 'ponytail', label: 'Coleta' }, { id: 'bun', label: 'Chongo' }, { id: 'bob', label: 'Bob' },
      { id: 'afro', label: 'Afro' }, { id: 'braids', label: 'Trenzas' }, { id: 'bald', label: 'Sin cabello' },
      { id: 'undercut', label: 'Undercut', price: 90 }, { id: 'mohawk', label: 'Cresta', price: 140 }] },
    top: { label: 'Prenda superior', items: [
      { id: 'tee', label: 'Playera' }, { id: 'hoodie', label: 'Sudadera' }, { id: 'sweater', label: 'Suéter' }, { id: 'shirt', label: 'Camisa' },
      { id: 'blazer', label: 'Blazer' }, { id: 'turtleneck', label: 'Cuello alto' }, { id: 'dress', label: 'Vestido' },
      { id: 'cardigan', label: 'Cárdigan', price: 110 }, { id: 'varsity', label: 'Chamarra varsity', price: 160 }, { id: 'campus', label: 'Jersey Campus Quest', price: 220 }] },
    bottom: { label: 'Prenda inferior', items: [{ id: 'jeans', label: 'Jeans' }, { id: 'slacks', label: 'Pantalón' }, { id: 'joggers', label: 'Pants' }, { id: 'shorts', label: 'Shorts' }, { id: 'skirt', label: 'Falda' }, { id: 'pleated', label: 'Falda tableada', price: 100 }] },
    acc: { label: 'Accesorio', items: [
      { id: 'none', label: 'Ninguno' }, { id: 'glasses', label: 'Lentes' }, { id: 'round', label: 'Lentes redondos' }, { id: 'cap', label: 'Gorra' },
      { id: 'beanie', label: 'Gorro' }, { id: 'earrings', label: 'Aretes' }, { id: 'lanyard', label: 'Credencial' },
      { id: 'headphones', label: 'Audífonos', price: 120 }, { id: 'sunglasses', label: 'Lentes de sol', price: 90 }, { id: 'beret', label: 'Boina', price: 130 }, { id: 'scarf', label: 'Bufanda', price: 110 }] },
    bag: { label: 'Mochila', items: [{ id: 'none', label: 'Sin mochila' }, { id: 'classic', label: 'Mochila' }, { id: 'tote', label: 'Tote bag' }, { id: 'books', label: 'Libros' }, { id: 'messenger', label: 'Bandolera', price: 80 }] }
  };

  /* ---------- Low level pixel painter ---------- */
  function painter(ctx) {
    return {
      r(x, y, w, h, c) { if (!c) return; ctx.fillStyle = c; ctx.fillRect(PAD + x, PAD + y, w, h); },
      p(x, y, c) { if (!c) return; ctx.fillStyle = c; ctx.fillRect(PAD + x, PAD + y, 1, 1); },
      clear(x, y, w, h) { ctx.clearRect(PAD + x, PAD + y, w || 1, h || 1); }
    };
  }

  /* ---------- Composition ---------- */
  function compose(app, dir, frame, pose) {
    const cv = document.createElement('canvas');
    cv.width = W + PAD * 2; cv.height = H + PAD * 2;
    const ctx = cv.getContext('2d');
    const P = painter(ctx);
    const side = dir === 'left' || dir === 'right';
    const skin = SKINS[U.clamp(app.skin | 0, 0, SKINS.length - 1)];
    const C = {
      skin, skinD: shade(skin, -0.16), skinL: shade(skin, 0.12),
      hair: app.hairColor, hairD: shade(app.hairColor, -0.3), hairL: shade(app.hairColor, 0.22),
      top: app.topColor, topD: shade(app.topColor, -0.28), topL: shade(app.topColor, 0.18),
      bot: app.bottomColor, botD: shade(app.bottomColor, -0.3), botL: shade(app.bottomColor, 0.15),
      shoe: app.shoes || '#1d1d1f', acc: app.accColor || '#1d1d1f', bag: app.bagColor || '#26262b', bagD: shade(app.bagColor || '#26262b', -0.3),
      eye: app.eyeColor || '#2a1d16'
    };
    const walk = pose === 'stand' || !pose ? frame % 4 : 0;
    const bob = (walk === 1 || walk === 3) ? 1 : 0;
    ctx.save();
    ctx.translate(0, bob);
    if (side) drawSide(P, app, C, walk, pose);
    else if (dir === 'up') drawBack(P, app, C, walk, pose);
    else drawFront(P, app, C, walk, pose);
    ctx.restore();
    outline(ctx, cv.width, cv.height);
    if (dir === 'right') {
      const f = document.createElement('canvas'); f.width = cv.width; f.height = cv.height;
      const fc = f.getContext('2d'); fc.translate(f.width, 0); fc.scale(-1, 1); fc.drawImage(cv, 0, 0);
      return f;
    }
    return cv;
  }

  function outline(ctx, w, h) {
    const img = ctx.getImageData(0, 0, w, h), d = img.data;
    const out = ctx.createImageData(w, h), o = out.data;
    const a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : d[(y * w + x) * 4 + 3];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] > 10) { o[i] = d[i]; o[i + 1] = d[i + 1]; o[i + 2] = d[i + 2]; o[i + 3] = d[i + 3]; continue; }
      if (a(x - 1, y) > 10 || a(x + 1, y) > 10 || a(x, y - 1) > 10 || a(x, y + 1) > 10) { o[i] = 16; o[i + 1] = 12; o[i + 2] = 16; o[i + 3] = 225; }
    }
    ctx.putImageData(out, 0, 0);
  }

  /* ---------- FRONT ---------- */
  function drawFront(P, app, C, walk, pose) {
    const body = app.body || 'a';
    // back hair layer (long styles fall behind the body)
    hairBackFront(P, app.hair, C);
    // legs & bottoms
    drawLegsFront(P, app, C, walk, pose);
    // torso
    torsoFront(P, app, C, body, pose);
    // head
    headFront(P, app, C);
    // bag straps / held items
    bagFront(P, app, C, pose);
    // arms (after torso)
    armsFront(P, app, C, body, walk, pose);
    hairFront(P, app.hair, C);
    accFront(P, app, C);
  }

  function headFront(P, app, C) {
    const f = app.face || 'round';
    const cut = { round: [[4, 2], [11, 2], [4, 9], [11, 9]], oval: [[4, 2], [11, 2], [4, 8], [11, 8], [4, 9], [11, 9], [5, 9], [10, 9]], square: [[4, 2], [11, 2]], heart: [[4, 2], [11, 2], [4, 8], [11, 8], [4, 9], [5, 9], [10, 9], [11, 9]] }[f] || [];
    const cutSet = new Set(cut.map(([x, y]) => x + ',' + y));
    for (let y = 2; y <= 9; y++) for (let x = 4; x <= 11; x++) {
      if (cutSet.has(x + ',' + y)) continue;
      const edge = x === 11 || y === 9 || cutSet.has(x + ',' + (y + 1)) || cutSet.has((x + 1) + ',' + y);
      P.p(x, y, edge && y > 2 ? C.skinD : C.skin);
    }
    P.p(3, 6, C.skinD); P.p(12, 6, C.skinD); // ears
    P.r(7, 10, 2, 1, C.skinD); // neck
    // brows
    P.r(5, 5, 2, 1, C.hairD); P.r(9, 5, 2, 1, C.hairD);
    // eyes
    const e = app.eyes || 'round';
    if (e === 'round' || e === 'lashes') { P.r(6, 6, 1, 2, C.eye); P.r(9, 6, 1, 2, C.eye); P.p(5, 6, '#fff'); P.p(10, 6, '#fff'); if (e === 'lashes') { P.p(5, 5, '#141012'); P.p(10, 5, '#141012'); } }
    else if (e === 'wide') { P.r(5, 6, 2, 2, '#fff'); P.r(9, 6, 2, 2, '#fff'); P.r(6, 6, 1, 2, C.eye); P.r(9, 6, 1, 2, C.eye); }
    else if (e === 'narrow') { P.r(5, 7, 2, 1, C.eye); P.r(9, 7, 2, 1, C.eye); }
    else if (e === 'sleepy') { P.r(5, 6, 2, 1, C.skinD); P.r(9, 6, 2, 1, C.skinD); P.r(5, 7, 2, 1, C.eye); P.r(9, 7, 2, 1, C.eye); }
    // mouth & cheeks
    P.r(7, 8, 2, 1, shade(C.skin, -0.32));
    P.p(5, 8, shade(C.skin, -0.06)); P.p(10, 8, shade(C.skin, -0.06));
  }

  function torsoFront(P, app, C, body, pose) {
    const t = app.top;
    const color = t === 'campus' ? '#c4122f' : C.top, d = t === 'campus' ? '#8a0c21' : C.topD, l = t === 'campus' ? '#e0233f' : C.topL;
    // silhouette
    if (body === 'a') P.r(4, 10, 8, 7, color);
    else if (body === 'b') { P.r(5, 10, 6, 1, color); P.r(4, 11, 8, 3, color); P.r(5, 14, 6, 2, color); P.r(4, 16, 8, 1, color); }
    else { P.r(5, 10, 6, 7, color); }
    // shading
    const x1 = body === 'c' ? 10 : 11;
    P.r(x1, 11, 1, 6, d); P.r(body === 'c' ? 5 : 4, 16, body === 'c' ? 6 : 8, 1, d);
    P.r(body === 'c' ? 5 : 4, 11, 1, 3, l);
    // style details
    if (t === 'tee') { P.r(7, 10, 2, 1, C.skin); }
    else if (t === 'hoodie') { P.r(5, 10, 6, 1, d); P.p(7, 11, '#eee'); P.p(8, 11, '#eee'); P.p(7, 12, '#ddd'); P.p(8, 13, '#ddd'); P.r(6, 14, 4, 2, d); }
    else if (t === 'sweater') { P.r(6, 10, 4, 1, d); P.r(body === 'c' ? 5 : 4, 16, body === 'c' ? 6 : 8, 1, l); P.r(7, 12, 2, 2, l); }
    else if (t === 'shirt') { P.p(6, 10, '#f2f2f2'); P.p(9, 10, '#f2f2f2'); P.r(7, 10, 2, 1, C.skin); P.p(8, 12, d); P.p(8, 14, d); }
    else if (t === 'blazer') { P.r(7, 10, 2, 5, '#f2f0ea'); P.r(7, 11, 2, 4, '#c4122f'); P.p(7, 11, '#8a0c21'); P.p(6, 11, l); P.p(9, 11, l); P.p(6, 12, l); P.p(9, 12, l); P.p(5, 15, l); }
    else if (t === 'turtleneck') { P.r(6, 9, 4, 2, color); P.r(6, 9, 4, 1, d); }
    else if (t === 'cardigan') { P.r(7, 10, 2, 7, '#f2f0ea'); P.p(6, 12, l); P.p(6, 14, l); P.p(9, 12, '#d9b26b'); P.p(9, 14, '#d9b26b'); }
    else if (t === 'varsity') { P.r(7, 10, 2, 1, '#f2f0ea'); P.r(4, 16, 8, 1, '#f2f0ea'); P.r(5, 12, 2, 2, '#f2f0ea'); P.p(5, 12, color); }
    else if (t === 'campus') { P.r(7, 10, 2, 1, '#f2f0ea'); P.r(6, 12, 4, 1, '#ffffff'); P.r(6, 14, 4, 1, '#ffffff'); P.r(4, 16, 8, 1, '#1a1a1f'); }
    else if (t === 'dress') { P.r(7, 10, 2, 1, C.skin); P.r(6, 15, 4, 1, d); }
  }

  function armsFront(P, app, C, body, walk, pose) {
    const t = app.top, short = t === 'tee' || t === 'dress';
    const sleeve = t === 'campus' ? '#c4122f' : t === 'varsity' ? '#f2f0ea' : C.top;
    const sleeveD = shade(sleeve, -0.25);
    const lx = body === 'c' ? 4 : 3, rx = body === 'c' ? 11 : 12;
    const sw = walk === 1 ? 1 : walk === 3 ? -1 : 0;
    const arm = (x, dy, raised) => {
      if (raised) {
        P.r(x, 5, 1, 6, short ? C.skin : sleeve); P.r(x, 3, 1, 2, C.skin); if (!short) P.r(x, 9, 1, 2, sleeveD);
        return;
      }
      if (short) { P.r(x, 10 + dy, 1, 2, sleeve); P.r(x, 12 + dy, 1, 4, C.skin); }
      else { P.r(x, 10 + dy, 1, 6, sleeve); P.p(x, 15 + dy, sleeveD); P.r(x, 16 + dy, 1, 1, C.skin); }
    };
    if (pose === 'read') {
      // forearms forward holding a book
      P.r(lx, 10, 1, 3, short ? C.skin : sleeve); P.r(rx, 10, 1, 3, short ? C.skin : sleeve);
      P.r(4, 12, 8, 4, '#f4efe2'); P.r(7, 12, 2, 4, '#d8cfb8'); P.r(4, 15, 8, 1, '#7a1020');
      P.p(4, 13, C.skin); P.p(11, 13, C.skin);
      return;
    }
    arm(lx, sw, pose === 'cheer');
    arm(rx, -sw, pose === 'cheer' || pose === 'wave');
    if (pose === 'wave') { P.p(rx + 1, 3, C.skin); }
  }

  function drawLegsFront(P, app, C, walk, pose) {
    const b = app.bottom, t = app.top;
    const sit = pose === 'sit';
    const ll = walk === 1 ? 1 : 0, rl = walk === 3 ? 1 : 0; // lifted legs are 1px shorter
    if (t === 'dress' || b === 'skirt' || b === 'pleated') {
      const sc = t === 'dress' ? C.top : C.bot, sd = shade(sc, -0.28);
      P.r(4, 16, 8, 2, sc); P.r(3, 18, 10, sit ? 1 : 2, sc); P.r(3, sit ? 18 : 19, 10, 1, sd);
      if (b === 'pleated' && t !== 'dress') { P.p(5, 18, sd); P.p(7, 18, sd); P.p(9, 18, sd); P.p(11, 18, sd); }
      if (sit) { P.r(5, 19, 2, 1, C.skin); P.r(9, 19, 2, 1, C.skin); P.r(5, 20, 2, 1, C.shoe); P.r(9, 20, 2, 1, C.shoe); return; }
      P.r(5, 20, 2, 2 - ll, C.skin); P.r(9, 20, 2, 2 - rl, C.skin);
      P.r(5 - (ll ? 0 : 0), 22 - ll, 3, 1, C.shoe); P.r(8, 22 - rl, 3, 1, C.shoe);
      return;
    }
    if (sit) {
      P.r(5, 17, 6, 2, C.bot); P.r(5, 19, 2, 1, b === 'shorts' ? C.skin : C.botD); P.r(9, 19, 2, 1, b === 'shorts' ? C.skin : C.botD);
      P.r(5, 20, 2, 1, C.shoe); P.r(9, 20, 2, 1, C.shoe);
      return;
    }
    const legH = 5;
    const leg = (x, lift) => {
      if (b === 'shorts') { P.r(x, 17, 3, 2, C.bot); P.r(x, 19, 3, 3 - lift, C.skin); P.p(x + 2, 19, C.skinD); }
      else { P.r(x, 17, 3, legH - lift, C.bot); P.r(x + 2, 17, 1, legH - lift, C.botD); }
      if (b === 'jeans') { P.p(x, 18, C.botL); P.p(x + 1, 20 - lift, C.botL); }
      if (b === 'joggers') P.r(x, 21 - lift, 3, 1, C.botD);
      P.r(x, 22 - lift, 3, 1, C.shoe);
    };
    P.r(4, 17, 8, 1, C.bot); // waistband
    if (b === 'slacks' || b === 'jeans') P.r(4, 17, 8, 1, C.botD);
    leg(5, ll); leg(8, rl);
  }

  function bagFront(P, app, C, pose) {
    const b = app.bag;
    if (b === 'classic') { P.r(5, 10, 1, 6, C.bagD); P.r(10, 10, 1, 6, C.bagD); P.p(5, 13, C.bag); P.p(10, 13, C.bag); }
    else if (b === 'messenger') { for (let i = 0; i < 6; i++) P.p(10 - i, 10 + i, C.bagD); P.r(2, 15, 3, 3, C.bag); P.r(2, 15, 3, 1, C.bagD); }
    else if (b === 'tote') { P.r(10, 10, 1, 4, C.bagD); if (pose !== 'cheer' && pose !== 'wave') { P.r(12, 14, 3, 4, C.bag); P.r(12, 14, 3, 1, C.bagD); } }
    else if (b === 'books' && pose !== 'read' && pose !== 'cheer' && pose !== 'wave') { P.r(12, 13, 3, 1, '#c4122f'); P.r(12, 14, 3, 1, '#1f5a8a'); P.r(12, 15, 3, 1, '#d9b26b'); }
  }

  function hairBackFront(P, h, C) {
    if (h === 'long' || h === 'braids') { P.r(3, 5, 10, 10, C.hairD); }
    if (h === 'wavy') P.r(3, 5, 10, 5, C.hairD);
    if (h === 'afro') P.r(2, 4, 12, 6, C.hairD);
  }

  function hairFront(P, h, C) {
    const c = C.hair, d = C.hairD, l = C.hairL;
    switch (h) {
      case 'short': P.r(4, 1, 8, 3, c); P.r(5, 0, 6, 1, c); P.r(4, 4, 1, 2, c); P.r(11, 4, 1, 2, c); P.r(5, 4, 3, 1, c); P.p(6, 1, l); P.p(7, 1, l); break;
      case 'buzz': P.r(4, 1, 8, 2, d); P.p(4, 3, d); P.p(11, 3, d); P.p(6, 1, c); break;
      case 'wavy': P.r(4, 1, 8, 3, c); P.r(5, 0, 6, 1, c); P.r(3, 3, 2, 6, c); P.r(11, 3, 2, 6, c); P.r(5, 4, 2, 1, c); P.r(9, 4, 2, 1, c); P.p(3, 9, d); P.p(12, 9, d); P.p(6, 1, l); break;
      case 'curly': P.r(3, 0, 10, 4, c); P.r(3, 4, 2, 4, c); P.r(11, 4, 2, 4, c); [[3, 0], [12, 0], [5, 4], [8, 4], [10, 4]].forEach(([x, y]) => P.p(x, y, d)); P.p(4, 1, l); P.p(7, 0, l); P.p(10, 1, l); P.p(6, 2, d); P.p(9, 2, d); P.r(5, 4, 1, 1, c); P.r(7, 4, 1, 1, c); P.r(9, 4, 1, 1, c); break;
      case 'long': P.r(4, 1, 8, 3, c); P.r(5, 0, 6, 1, c); P.r(3, 3, 2, 12, c); P.r(11, 3, 2, 12, c); P.r(5, 4, 4, 1, c); P.p(3, 14, d); P.p(12, 14, d); P.p(6, 1, l); P.p(3, 6, l); break;
      case 'ponytail': P.r(4, 1, 8, 3, c); P.r(5, 0, 6, 1, c); P.r(4, 4, 1, 2, c); P.r(11, 4, 1, 2, c); P.r(5, 4, 2, 1, c); P.r(9, 4, 2, 1, c); P.p(12, 2, d); P.p(6, 1, l); break;
      case 'bun': P.r(6, 0, 4, 1, c); P.r(4, 1, 8, 3, c); P.p(5, 0, null); P.r(4, 4, 1, 2, c); P.r(11, 4, 1, 2, c); P.r(5, 4, 1, 1, c); P.p(7, 0, l); P.p(6, 2, l); break;
      case 'bob': P.r(4, 1, 8, 4, c); P.r(5, 0, 6, 1, c); P.r(3, 3, 2, 6, c); P.r(11, 3, 2, 6, c); P.r(3, 8, 2, 1, d); P.r(11, 8, 2, 1, d); P.p(6, 1, l); P.p(7, 4, d); break;
      case 'afro': P.r(3, 0, 10, 4, c); P.r(2, 1, 12, 3, c); P.r(2, 4, 2, 5, c); P.r(12, 4, 2, 5, c); P.p(4, 1, l); P.p(8, 0, l); P.p(11, 2, l); P.p(6, 2, d); P.p(10, 1, d); break;
      case 'braids': P.r(4, 1, 8, 3, c); P.r(5, 0, 6, 1, c); P.p(7, 1, d); P.p(8, 1, d); P.r(3, 4, 1, 12, c); P.r(12, 4, 1, 12, c); for (let y = 5; y < 16; y += 2) { P.p(3, y, d); P.p(12, y, d); } P.r(5, 4, 1, 1, c); P.r(10, 4, 1, 1, c); break;
      case 'undercut': P.r(5, 0, 7, 3, c); P.r(4, 1, 1, 2, c); P.r(8, 3, 4, 1, c); P.p(4, 3, C.skinD); P.p(4, 4, C.skinD); P.p(11, 4, C.skinD); P.p(9, 0, l); P.p(10, 1, l); break;
      case 'mohawk': P.r(7, 0, 2, 3, c); P.r(6, 1, 4, 1, c); P.p(7, 0, l); P.r(4, 2, 2, 2, C.skinD); P.r(10, 2, 2, 2, C.skinD); break;
      case 'bald': P.p(6, 2, C.skinL); P.p(7, 2, C.skinL); break;
      default: P.r(4, 1, 8, 3, c); break;
    }
  }

  function accFront(P, app, C) {
    const a = app.acc, c = C.acc;
    switch (a) {
      case 'glasses': P.r(5, 5, 2, 1, c); P.r(9, 5, 2, 1, c); P.p(4, 6, c); P.r(7, 6, 2, 1, c); P.p(11, 6, c); break;
      case 'round': P.r(5, 5, 2, 1, '#c9a15b'); P.r(9, 5, 2, 1, '#c9a15b'); P.p(4, 6, '#c9a15b'); P.p(7, 6, '#c9a15b'); P.p(8, 6, '#c9a15b'); P.p(11, 6, '#c9a15b'); P.p(4, 7, '#c9a15b'); P.p(11, 7, '#c9a15b'); break;
      case 'sunglasses': P.r(5, 6, 2, 2, '#111'); P.r(9, 6, 2, 2, '#111'); P.r(4, 6, 8, 1, '#111'); P.p(5, 6, '#555'); P.p(9, 6, '#555'); break;
      case 'cap': P.r(4, 0, 8, 3, c); P.r(3, 3, 9, 1, shade(c, -0.3)); P.p(7, 1, shade(c, 0.3)); break;
      case 'beanie': P.r(4, 0, 8, 3, c); P.r(4, 3, 8, 1, shade(c, -0.25)); P.p(5, 1, shade(c, 0.2)); P.p(8, 1, shade(c, 0.2)); break;
      case 'beret': P.r(3, 1, 8, 2, c); P.r(4, 0, 6, 1, c); P.p(9, 0, shade(c, -0.3)); P.r(3, 2, 8, 1, shade(c, -0.25)); break;
      case 'headphones': P.r(4, 0, 8, 1, c); P.p(3, 1, c); P.p(12, 1, c); P.r(3, 2, 1, 3, c); P.r(12, 2, 1, 3, c); P.r(2, 5, 2, 3, c); P.r(12, 5, 2, 3, c); P.p(2, 6, '#c4122f'); P.p(13, 6, '#c4122f'); break;
      case 'earrings': P.p(3, 8, '#e3c16f'); P.p(12, 8, '#e3c16f'); break;
      case 'scarf': P.r(5, 10, 6, 2, c); P.r(9, 12, 2, 3, c); P.p(9, 14, shade(c, -0.3)); P.r(5, 11, 6, 1, shade(c, -0.2)); break;
      case 'lanyard': P.p(6, 11, c); P.p(6, 12, c); P.p(9, 11, c); P.p(9, 12, c); P.p(7, 13, c); P.p(8, 13, c); P.r(7, 14, 2, 2, '#f5f3ee'); P.r(7, 14, 2, 1, '#c4122f'); break;
      default: break;
    }
  }

  /* ---------- BACK ---------- */
  function drawBack(P, app, C, walk, pose) {
    drawLegsFront(P, app, C, walk, pose === 'sit' ? 'sit' : 'stand');
    const body = app.body || 'a';
    torsoFront(P, Object.assign({}, app, { top: app.top === 'blazer' || app.top === 'cardigan' || app.top === 'shirt' ? 'back' : app.top === 'campus' ? 'campus' : 'back' }), C, body, pose);
    if (app.top === 'hoodie') { P.r(5, 10, 6, 2, C.topD); }
    if (app.top === 'campus') { P.r(6, 11, 4, 3, '#ffffff'); P.r(7, 12, 2, 1, '#c4122f'); }
    if (app.top === 'varsity') { P.r(5, 11, 6, 2, '#f2f0ea'); }
    // head (back)
    P.r(4, 2, 8, 8, C.skin); P.clear(4, 2); P.clear(11, 2);
    P.p(3, 6, C.skinD); P.p(12, 6, C.skinD);
    P.r(7, 10, 2, 1, C.skinD);
    armsFront(P, app, C, body, walk, pose === 'read' ? 'stand' : pose);
    // bag on the back
    if (app.bag === 'classic') { P.r(5, 11, 6, 6, C.bag); P.r(5, 11, 6, 1, C.bagD); P.r(6, 14, 4, 2, C.bagD); P.p(7, 12, shade(C.bag, 0.25)); }
    else if (app.bag === 'messenger') { for (let i = 0; i < 6; i++) P.p(5 + i, 10 + i, C.bagD); P.r(11, 15, 3, 3, C.bag); }
    else if (app.bag === 'tote') { P.r(5, 10, 1, 4, C.bagD); P.r(1, 14, 3, 4, C.bag); }
    // hair (back)
    const h = app.hair, c = C.hair, d = C.hairD, l = C.hairL;
    const top = () => { P.r(4, 1, 8, 7, c); P.r(5, 0, 6, 1, c); P.p(6, 2, l); P.p(9, 3, l); };
    switch (h) {
      case 'bald': P.p(7, 3, C.skinL); break;
      case 'buzz': P.r(4, 1, 8, 6, d); P.p(7, 2, c); break;
      case 'short': top(); P.r(5, 8, 6, 1, d); break;
      case 'wavy': top(); P.r(3, 3, 10, 6, c); P.r(4, 9, 8, 1, d); break;
      case 'curly': P.r(3, 0, 10, 8, c); P.r(4, 8, 8, 1, d); [[4, 2], [8, 1], [10, 4], [6, 5], [9, 7]].forEach(([x, y]) => P.p(x, y, d)); break;
      case 'long': top(); P.r(3, 3, 10, 12, c); P.r(4, 14, 8, 1, d); P.p(7, 9, d); P.p(8, 11, d); break;
      case 'ponytail': top(); P.r(7, 8, 2, 6, c); P.p(7, 8, '#c4122f'); P.p(8, 8, '#c4122f'); P.p(8, 13, d); break;
      case 'bun': top(); P.r(6, 0, 4, 2, d); P.p(7, 0, c); break;
      case 'bob': top(); P.r(3, 3, 10, 6, c); P.r(3, 8, 10, 1, d); break;
      case 'afro': P.r(2, 0, 12, 9, c); P.r(3, 9, 10, 1, d); P.p(5, 2, l); P.p(10, 3, l); break;
      case 'braids': top(); P.r(4, 8, 2, 8, c); P.r(10, 8, 2, 8, c); for (let y = 9; y < 16; y += 2) { P.p(4, y, d); P.p(11, y, d); } break;
      case 'undercut': P.r(5, 0, 7, 4, c); P.r(4, 4, 8, 3, C.skinD); break;
      case 'mohawk': P.r(7, 0, 2, 8, c); P.r(4, 2, 3, 5, C.skinD); P.r(9, 2, 3, 5, C.skinD); break;
      default: top();
    }
    const a = app.acc, ac = C.acc;
    if (a === 'cap') { P.r(4, 0, 8, 3, ac); P.r(6, 3, 4, 1, shade(ac, -0.3)); }
    if (a === 'beanie') { P.r(4, 0, 8, 4, ac); P.r(4, 3, 8, 1, shade(ac, -0.25)); }
    if (a === 'beret') { P.r(3, 1, 8, 2, ac); P.r(4, 0, 6, 1, ac); }
    if (a === 'headphones') { P.r(4, 0, 8, 1, ac); P.r(3, 1, 1, 4, ac); P.r(12, 1, 1, 4, ac); P.r(2, 5, 2, 3, ac); P.r(12, 5, 2, 3, ac); }
    if (a === 'scarf') P.r(5, 10, 6, 1, ac);
  }

  /* ---------- SIDE (facing left) ---------- */
  function drawSide(P, app, C, walk, pose) {
    const b = app.bottom, t = app.top;
    const sit = pose === 'sit';
    const skirt = t === 'dress' || b === 'skirt' || b === 'pleated';
    // back long hair
    if (['long', 'braids', 'wavy', 'bob'].includes(app.hair)) P.r(8, 4, 3, app.hair === 'long' || app.hair === 'braids' ? 10 : 5, C.hairD);
    if (app.hair === 'afro') P.r(5, 0, 7, 9, C.hairD);
    // back bag
    if (app.bag === 'classic') { P.r(10, 11, 2, 6, C.bag); P.r(10, 11, 2, 1, C.bagD); P.r(11, 13, 1, 3, C.bagD); }
    // legs
    const sc = t === 'dress' ? C.top : C.bot;
    if (sit) {
      P.r(5, 17, 4, 2, skirt ? sc : C.bot); P.r(4, 19, 2, 1, b === 'shorts' || skirt ? C.skin : C.botD); P.r(3, 20, 3, 1, C.shoe);
    } else {
      const fw = walk === 1 ? -1 : walk === 3 ? 1 : 0; // front leg offset
      const legc = b === 'shorts' || skirt ? C.skin : C.bot, legd = b === 'shorts' || skirt ? C.skinD : C.botD;
      // back leg
      P.r(7 - fw, 17, 2, 5, legd); P.r(6 - fw, 22, 3, 1, shade(C.shoe, 0.1));
      // front leg
      P.r(6 + fw, 17, 2, 5, legc); P.r(5 + fw, 22, 3, 1, C.shoe);
      if (b === 'shorts') { P.r(6, 17, 3, 2, C.bot); }
      if (skirt) { P.r(5, 16, 5, 3, sc); P.r(4, 18, 6, 1, shade(sc, -0.25)); }
      else P.r(6, 17, 3, 1, C.bot);
    }
    // torso
    const tc = t === 'campus' ? '#c4122f' : C.top;
    P.r(6, 10, 4, 7, tc); P.r(9, 11, 1, 6, shade(tc, -0.25)); P.r(6, 16, 4, 1, shade(tc, -0.25));
    if (t === 'blazer') { P.r(6, 10, 1, 4, '#f2f0ea'); P.p(6, 11, '#c4122f'); }
    if (t === 'hoodie') P.r(8, 10, 2, 2, shade(tc, -0.25));
    if (t === 'varsity') P.r(6, 16, 4, 1, '#f2f0ea');
    // head
    P.r(5, 2, 6, 8, C.skin); P.clear(5, 2); P.clear(10, 2); P.clear(5, 9);
    P.p(4, 6, C.skin); P.p(4, 7, C.skin); // nose
    P.r(10, 3, 1, 6, C.skinD);
    P.r(7, 10, 2, 1, C.skinD);
    P.p(8, 6, C.skinD); // ear
    // eye
    const e = app.eyes || 'round';
    if (e === 'narrow' || e === 'sleepy') P.p(5, 7, C.eye); else { P.r(5, 6, 1, 2, C.eye); if (e === 'wide') P.p(6, 6, '#fff'); }
    P.r(5, 5, 2, 1, C.hairD);
    P.p(5, 8, shade(C.skin, -0.3));
    // arm
    const short = t === 'tee' || t === 'dress';
    const sleeve = t === 'varsity' ? '#f2f0ea' : tc;
    const sw = walk === 1 ? 1 : walk === 3 ? -1 : 0;
    if (pose === 'read') { P.r(4, 12, 3, 3, '#f4efe2'); P.r(4, 14, 3, 1, '#7a1020'); P.r(6, 11, 2, 2, short ? C.skin : sleeve); }
    else if (pose === 'wave' || pose === 'cheer') { P.r(7, 4, 1, 7, short ? C.skin : sleeve); P.r(7, 3, 1, 1, C.skin); }
    else { P.r(7 + sw, 11, 2, short ? 2 : 5, sleeve); if (short) P.r(7 + sw, 13, 2, 3, C.skin); P.r(7 + sw, 16, 2, 1, C.skin); }
    // bag front items
    if (app.bag === 'messenger') { P.r(9, 15, 2, 3, C.bag); P.p(8, 11, C.bagD); P.p(9, 12, C.bagD); }
    if (app.bag === 'tote') P.r(8, 14, 3, 4, C.bag);
    // hair
    const h = app.hair, c = C.hair, d = C.hairD, l = C.hairL;
    const top = (len) => { P.r(5, 1, 6, 3, c); P.r(6, 0, 4, 1, c); P.r(8, 3, 3, len, c); P.p(5, 4, c); P.p(7, 1, l); };
    switch (h) {
      case 'bald': P.p(7, 2, C.skinL); break;
      case 'buzz': P.r(5, 1, 6, 2, d); P.r(9, 3, 2, 3, d); break;
      case 'short': top(4); break;
      case 'wavy': top(6); P.r(9, 4, 3, 6, c); P.p(11, 9, d); break;
      case 'curly': P.r(4, 0, 8, 4, c); P.r(8, 4, 4, 4, c); P.p(5, 0, d); P.p(10, 2, d); P.p(6, 1, l); break;
      case 'long': top(5); P.r(9, 4, 3, 11, c); P.p(10, 14, d); break;
      case 'ponytail': top(4); P.r(11, 3, 2, 6, c); P.p(11, 3, '#c4122f'); P.p(12, 8, d); break;
      case 'bun': top(4); P.r(9, 0, 3, 2, d); break;
      case 'bob': top(5); P.r(8, 3, 4, 6, c); P.p(11, 8, d); break;
      case 'afro': P.r(4, 0, 8, 5, c); P.r(7, 5, 5, 4, c); P.p(6, 1, l); break;
      case 'braids': top(5); P.r(9, 7, 2, 9, c); for (let y = 8; y < 16; y += 2) P.p(9, y, d); break;
      case 'undercut': P.r(4, 0, 7, 3, c); P.p(4, 3, c); P.r(8, 3, 3, 3, C.skinD); P.p(5, 0, l); break;
      case 'mohawk': P.r(6, 0, 4, 2, c); P.r(8, 2, 3, 3, C.skinD); break;
      default: top(4);
    }
    const a = app.acc, ac = C.acc;
    if (a === 'glasses' || a === 'round') { P.r(4, 6, 3, 1, a === 'round' ? '#c9a15b' : ac); P.r(7, 6, 2, 1, a === 'round' ? '#c9a15b' : ac); }
    if (a === 'sunglasses') { P.r(4, 6, 3, 2, '#111'); P.r(7, 6, 2, 1, '#111'); }
    if (a === 'cap') { P.r(5, 0, 6, 3, ac); P.r(3, 3, 4, 1, shade(ac, -0.3)); }
    if (a === 'beanie') { P.r(5, 0, 6, 4, ac); P.r(5, 3, 6, 1, shade(ac, -0.25)); }
    if (a === 'beret') { P.r(4, 1, 7, 2, ac); P.r(5, 0, 5, 1, ac); }
    if (a === 'headphones') { P.r(6, 0, 4, 1, ac); P.r(7, 5, 3, 3, ac); P.p(8, 6, '#c4122f'); }
    if (a === 'earrings') P.p(8, 8, '#e3c16f');
    if (a === 'scarf') { P.r(6, 10, 4, 2, ac); P.r(5, 12, 2, 3, ac); }
    if (a === 'lanyard') { P.p(6, 11, ac); P.r(5, 13, 2, 2, '#f5f3ee'); }
  }

  /* ---------- Public API with cache ---------- */
  const cache = new Map();
  const A = (UVM.avatar = {
    OPTIONS, SKINS, HAIR_COLORS, CLOTH, EYE_COLORS, W, H, PAD,
    key(app) { return [app.body, app.skin, app.face, app.eyes, app.eyeColor, app.hair, app.hairColor, app.top, app.topColor, app.bottom, app.bottomColor, app.shoes, app.acc, app.accColor, app.bag, app.bagColor].join('|'); },
    sprite(app, dir, frame, pose) {
      const k = this.key(app) + '#' + (dir || 'down') + (frame || 0) + (pose || 'stand');
      let c = cache.get(k);
      if (!c) {
        c = compose(app, dir || 'down', frame || 0, pose || 'stand');
        cache.set(k, c);
        if (cache.size > 900) { const first = cache.keys().next().value; cache.delete(first); }
      }
      return c;
    },
    /* draw anchored at feet (x = center, y = bottom) */
    draw(ctx, app, x, y, scale, dir, frame, pose) {
      const s = this.sprite(app, dir, frame, pose);
      ctx.drawImage(s, Math.round(x - (s.width * scale) / 2), Math.round(y - (s.height - PAD) * scale), s.width * scale, s.height * scale);
    },
    /* Render into a standalone canvas at integer scale (for HUD, dialogue, menus) */
    canvas(app, scale, dir, frame, pose) {
      const s = this.sprite(app, dir || 'down', frame || 0, pose || 'stand');
      const c = document.createElement('canvas');
      c.width = s.width * scale; c.height = s.height * scale;
      const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(s, 0, 0, c.width, c.height);
      return c;
    },
    /* Option preview tile: head crop for head-related categories */
    thumb(app, cat, scale) {
      scale = scale || 3;
      const s = this.sprite(app, 'down', 0, 'stand');
      const c = document.createElement('canvas');
      const head = ['hair', 'face', 'eyes', 'acc', 'skin', 'hairColor', 'eyeColor'].includes(cat);
      const sx = head ? 1 : 0, sy = head ? 0 : 0, sw = head ? 16 : 18, sh = head ? 16 : 26;
      c.width = 16 * scale; c.height = 16 * scale;
      const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
      if (head) ctx.drawImage(s, sx, sy, sw, sh, 0, 0, c.width, c.height);
      else { const k = c.height / sh; ctx.drawImage(s, 0, 0, sw, sh, (c.width - sw * k) / 2, 0, sw * k, sh * k); }
      return c;
    },
    isLocked(cat, id) {
      const opt = (OPTIONS[cat] && OPTIONS[cat].items || []).find((i) => i.id === id);
      if (!opt || !opt.price) return false;
      const s = UVM.store.state;
      return !(s && s.inventory.owned.includes(cat + ':' + id));
    },
    /* Deterministic random appearance for NPCs */
    random(seed, overrides) {
      const r = U.seeded(seed);
      const pick = (arr) => arr[Math.floor(r() * arr.length)];
      const free = (cat) => OPTIONS[cat].items.filter((i) => !i.price || r() < 0.25).map((i) => i.id);
      const app = {
        body: pick(['a', 'b', 'c']), skin: Math.floor(r() * SKINS.length), face: pick(free('face')), eyes: pick(free('eyes')), eyeColor: pick(EYE_COLORS),
        hair: pick(free('hair')), hairColor: pick(HAIR_COLORS.slice(0, 9).concat(r() < 0.15 ? HAIR_COLORS.slice(9) : [])),
        top: pick(free('top')), topColor: pick(CLOTH), bottom: pick(free('bottom')), bottomColor: pick(['#2c3e57', '#1a1a1f', '#4a4a55', '#2c2c34', '#5a7a3a', '#7a4b2a', '#b8c4cc', '#1f5a8a']),
        shoes: pick(['#1d1d1f', '#f5f3ee', '#7a4b2a', '#c4122f', '#2c2c34']), acc: r() < 0.55 ? 'none' : pick(free('acc')), accColor: pick(CLOTH),
        bag: pick(['classic', 'classic', 'none', 'tote', 'books', 'messenger']), bagColor: pick(['#26262b', '#2c3e57', '#8a0c21', '#5a7a3a', '#7a4b2a', '#c9a15b'])
      };
      return Object.assign(app, overrides || {});
    },
    clearCache() { cache.clear(); }
  });
})();
