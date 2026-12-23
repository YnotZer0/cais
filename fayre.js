// Fayre Lane: a Cotswold village on the night of the winter fayre, by a frozen-edged river. Needs art.js. One global: FAYRE.
const FAYRE = (() => {
  const W = 1152, WIN = '#ffc65e';
  const layer = (w, h, f) => { const c = cv(w, h); f(G(c), w, h); return c; };

  /* ---------- buildings ---------- */
  function cottage(o) {
    const { w, wh = 68, rh = 56, sign, seed = 1 } = o, top = 18, b = shell(w, top + rh + wh), { g } = b, wy = top + rh, h = b.h, st = ['#c99f5c', '#d6b06e', '#e0bf80', '#e9cd95'];
    [w * .16 | 0, o.two ? w * .8 | 0 : 0].forEach(x => { if (!x) return; R(g, x, 6, 11, 44, '#c9a566'); R(g, x, 6, 3, 44, '#e0bf80'); R(g, x + 9, 6, 2, 44, '#9c7a45'); for (let y = 11; y < 48; y += 5) R(g, x, y, 11, 1, '#a88650'); R(g, x - 1, 4, 13, 4, '#f4f7fc'); R(g, x + 2, 1, 3, 3, '#8a5a3a'); R(g, x + 7, 1, 3, 3, '#8a5a3a'); });
    const wall = (x, y) => { const r = Math.floor(y / 6), ww = 9 + hs(r, seed) * 6 | 0, xx = x + hs(r, seed + 4) * 12 | 0, s = Math.floor(xx / ww); return y % 6 === 0 || xx % ww === 0 ? '#b48a4c' : st[Math.max(0, Math.min(3, hs(s, r + seed) * 3.4 + (hs(x, y) - .5) * .5 | 0))]; };
    for (let y = wy; y < h; y++) for (let x = 5; x < w - 5; x++) R(g, x, y, 1, 1, y < wy + 4 ? '#8a6a3c' : x > w - 9 ? '#b48a4c' : wall(x, y));
    for (let y = 0; y < rh; y++) { const inn = Math.round((1 - y / rh) * 12); for (let x = inn; x < w - inn; x++) { const r = Math.floor(y / 5), xx = x + (r & 1) * 4, s = Math.floor(xx / 8); let k = y % 5 === 4 || xx % 8 === 0 ? '#6b5f50' : sh('#97886f', .9 + hs(s, r + seed) * .22); const edge = rh * .62 + noise(x / 9, seed) * 16; if (y < edge) k = y > edge - 3 ? '#c4cfe2' : hs(x, y) > .94 ? '#dfe7f4' : '#f6f9fe'; R(g, x, top + y, 1, 1, k); } }
    for (let x = 6; x < w - 6; x++) if (hs(x, seed + 8) > .6) R(g, x, wy, 1, 2 + hs(x, seed + 9) * 5 | 0, '#e4f0ff');
    function win(x, y, ww, hh) { R(g, x - 3, y - 3, ww + 6, hh + 6, '#f0dcaa'); R(g, x - 4, y - 5, ww + 8, 2, '#b48a4c'); R(g, x, y, ww, hh, '#4c4a5e'); lit(b, x, y, ww, hh, WIN); lit(b, x, y + hh - 4, ww, 4, '#f79c3e'); for (let i = 7; i < ww; i += 7) { R(g, x + i, y, 1, hh, '#f0dcaa'); lit(b, x + i, y, 1, hh, '#b48a4c'); } for (let i = 6; i < hh; i += 6) { R(g, x, y + i, ww, 1, '#6d6a80'); lit(b, x, y + i, ww, 1, '#d9923a'); } R(g, x - 3, y + hh + 2, ww + 6, 3, '#f6f9fe'); b.L.push([x + ww / 2, y + hh + 6, 42, .9]); }
    (o.gables || []).forEach(([gx, gw]) => { const gh = gw * .7 | 0, y0 = wy - gh; for (let y = 0; y < gh + 4; y++) { const half = Math.min(gw / 2, y * gw / 2 / gh) | 0; for (let x = -half; x < half; x++) R(g, gx + x, y0 + y, 1, 1, y < gh && Math.abs(x) > half - 4 ? '#f6f9fe' : wall(gx + x, y)); } win(gx - 6, y0 + gh * .42 | 0, 12, 13); });
    (o.wins || []).forEach(a => win(a[0], wy + a[1], a[2], a[3]));
    if (sign) { const sw = sign.length * 4 + 11, sx = o.sx ?? (w - sw >> 1), sy = wy + (o.sy || 6); R(g, sx, sy, sw, 13, '#1f3a30'); R(g, sx + 1, sy + 1, sw - 2, 11, '#2d5344'); text(g, sign, sx + 6, sy + 4, '#ffe6a3'); lit(b, sx + 1, sy + 1, sw - 2, 1, '#8a7a50'); }
    const dx = o.door, y = h - 40; R(g, dx - 4, y - 5, 24, 45, '#f0dcaa'); R(g, dx, y, 16, 40, o.dc || '#2f5a4c'); R(g, dx, y, 1, 40, '#ffffff44'); for (let i = 4; i < 16; i += 4) R(g, dx + i, y, 1, 40, '#00000033'); R(g, dx + 12, y + 21, 2, 3, '#ffd873');
    for (let a = 0; a < 20; a++) { const q = a / 20 * 6.28; R(g, dx + 7 + Math.cos(q) * 5 | 0, y + 11 + Math.sin(q) * 5 | 0, 2, 2, a % 4 ? '#2f7a3f' : '#d23a2e'); } R(g, dx - 5, h - 2, 26, 2, '#9c8f7c');
    b.L.push([dx + 8, h - 26, 34, .7]); return b;
  }
  const stall = (cols, goods, sign) => mk(64, 68, g => { [4, 56].forEach(x => { R(g, x, 15, 3, 51, '#8a5d40'); R(g, x, 15, 1, 51, '#b98455'); }); R(g, 5, 41, 54, 4, '#c98f58'); R(g, 5, 45, 54, 20, '#8a5d40'); for (let x = 5; x < 59; x += 6) R(g, x, 45, 1, 20, '#6b4532'); goods(g); for (let i = 0; i < 60; i++) { const k = cols[(i / 7 | 0) % 2], y = 5 + Math.abs(i - 30) / 9 | 0; R(g, 2 + i, y, 1, 14 + (i % 7 > 0 && i % 7 < 6 ? 2 : 0), k); R(g, 2 + i, y, 1, 3, '#f6f9fe'); } const w = sign.length * 4 + 7; R(g, 32 - (w >> 1), 49, w, 11, '#fff1d2'); text(g, sign, 36 - (w >> 1), 52, '#7a2f3c'); });
  function bunting(w, sag) { const c = cv(w, sag + 14), e = cv(w, sag + 14), g = G(c), q = G(e), K = ['#d23a2e', '#fff6df', '#2f7a68', '#f2b33a', '#3a5f9c']; for (let x = 0; x < w; x++) { const y = Math.sin(x / w * Math.PI) * sag | 0; R(g, x, y, 1, 1, '#5a4a3a'); if (x % 13 < 9) { const i = x % 13; R(g, x, y + 1, 1, 9 - Math.abs(i - 4) * 2, K[(x / 13 | 0) % 5]); } if (x % 13 === 11) { const k = ['#ffd873', '#ff9c66', '#a8e6c0'][(x / 13 | 0) % 3]; R(g, x, y + 1, 2, 3, k); R(q, x, y + 1, 2, 3, k); } } return { c, em: e }; }
  const TREE = { x: 712, y: 424 };
  const xmas = () => { const c = mk(70, 116, g => { for (let i = 0; i < 96; i++) { const w = (i % 24) * .64 + i * .34; for (let x = -w | 0; x < w; x++) R(g, 35 + x, 10 + i, 1, 1, i % 24 < 4 && hs(x, i) > .3 ? '#eef4fc' : hs(x + 60, i) > .5 ? '#2f6b4a' : '#255a40'); } R(g, 32, 104, 6, 10, '#6b4532'); R(g, 33, 2, 4, 9, '#ffd873'); R(g, 30, 5, 10, 3, '#ffd873'); }), e = cv(70, 116); for (let i = 0; i < 44; i++) { const y = 18 + hs(i, 91) * 84, w = (y - 10) * .36; R(G(e), 35 + (hs(i, 92) - .5) * 2 * w | 0, y | 0, 2, 2, ['#ffd873', '#ff6a5c', '#8ae6ff', '#a8f0a0'][i % 4]); } R(G(e), 33, 2, 4, 9, '#fff0b0'); return { c, e }; };

  /* ---------- the ground: cobbles, the lane, the snowy green, the river ---------- */
  const bank = x => 478 + Math.sin(x / 63) * 4 + (noise(x / 14, 8) - .5) * 6, JETTY = [60, 118, 446, 546];
  const onJetty = (x, y) => x > JETTY[0] && x < JETTY[1] && y > JETTY[2] && y < JETTY[3];
  function ground() {
    return paint(W, HH - GY, (x, y0) => {
      const y = y0 + GY, h = hs(x, y), j = (noise(x / 9, y / 6) - .5) * 12, s = noise(x / 15, y / 8) + h * .16;
      if (x >= JETTY[0] && x < JETTY[1] && y >= JETTY[2] && y < JETTY[3]) return x < JETTY[0] + 3 || x >= JETTY[1] - 3 ? '#5a3f2e' : y % 8 === 0 ? '#5f4632' : y % 8 < 3 && h > .72 ? '#f0f5fd' : hs(y / 8 | 0, 3) > .5 ? '#a9805a' : '#96704e';
      if (y < 340) { const r = Math.floor((y - 288) / 8), xx = x + hs(r, 7) * 20 | 0; return s > .5 ? s > .64 ? '#f6f9fe' : '#d3dff0' : (y - 288) % 8 === 0 || xx % 19 === 0 ? '#8f8272' : hs(xx / 19 | 0, r) > .5 ? '#b5a68e' : '#a99a82'; }
      if (y < 343) return '#8f8272';
      if (y + j * .5 < 374) { const tr = Math.abs(y + j * .2 - 351) < 3 || Math.abs(y + j * .2 - 366) < 3; return tr ? s > .5 ? '#a89a94' : '#8f8078' : s > .52 ? '#e4ebf6' : '#cfd8e8'; }
      const b = bank(x);
      if (y >= b) { const d = y - b; if (d < 3) return '#8a7f86'; if (d < 9 + noise(x / 11, y / 5) * 14) return h > .93 ? '#ffffff' : noise(x / 6, y / 4) > .55 ? '#cfe2f4' : '#b6cfea'; return pickC(['#5f7fb0', '#4a679c', '#3a5288', '#2c3f72'], (d - 12) / 70 + (noise(x / 24, y / 4) - .5) * .5, x, y); }
      if (y > b - 7) return h > .5 ? '#e4ecf8' : '#c6d3e8';
      const n = noise(x / 34, y / 20); if (n > .74) return hs(x >> 1, y >> 1) > .5 ? '#8fa06a' : '#a9b88a';
      return pickC(['#d5e0f1', '#e9f0fa', '#fbfdff', '#fbfdff'], n + (hs(x >> 1, y >> 1) - .5) * .12, x, y);
    });
  }

  let cache;
  function fayreWorld() {
    if (cache) return cache;
    const L = [], th = [], add = (img, x, y, o) => th.push(at(img, x, y, o)), glow = (x, y, r, a = 1) => L.push([x, y, r, a, '#ff9d4a']);
    const B = [
      [14, cottage({ w: 104, seed: 1, door: 44, dc: '#a8332a', wins: [[12, 24, 21, 17], [72, 24, 21, 17]], gables: [[52, 40]] })],
      [126, cottage({ w: 100, seed: 2, rh: 48, door: 68, dc: '#3a5f9c', sign: 'POST OFFICE', sx: 8, wins: [[12, 27, 42, 20]] })],
      [234, cottage({ w: 138, seed: 3, two: 1, door: 100, dc: '#e0a83a', sign: 'GROOVE AND SON', sx: 18, wins: [[14, 27, 70, 22]], gables: [[34, 36], [100, 36]] })],
      [382, cottage({ w: 170, wh: 90, rh: 60, seed: 4, two: 1, door: 77, dc: '#4a3a2a', sign: 'THE WOOLPACK', sy: 27, wins: [[16, 8, 21, 14], [132, 8, 21, 14], [14, 50, 46, 22], [110, 50, 46, 22]], gables: [[85, 46]] })],
      [562, cottage({ w: 104, seed: 5, door: 44, dc: '#54406b', wins: [[12, 24, 21, 17], [72, 24, 21, 17]], gables: [[28, 34]] })],
      [676, cottage({ w: 116, seed: 6, rh: 62, door: 80, dc: '#4a5f45', wins: [[14, 24, 42, 18]], gables: [[36, 42]] })],
      [806, cottage({ w: 108, seed: 7, door: 18, dc: '#2f7a68', sign: 'BAKERY', sx: 46, wins: [[46, 27, 44, 20]], gables: [[72, 40]] })],
      [924, cottage({ w: 100, seed: 8, rh: 50, door: 42, dc: '#a8332a', wins: [[10, 24, 21, 17], [70, 24, 21, 17]] })],
      [1034, cottage({ w: 104, seed: 9, two: 1, door: 44, dc: '#3a5f9c', wins: [[12, 24, 21, 17], [72, 24, 21, 17]], gables: [[52, 40]] })]
    ];
    B.forEach(([x, b]) => { th.push({ img: b.c, em: b.em, x, y: BL, bld: 1 }); b.L.forEach(l => glow(x + l[0], BL - b.h + l[1], l[2], l[3])); });
    const lamp = pole('#2f3a3a', '#ffe9a0'); [120, 378, 556, 800, 1028].forEach(x => { add(lamp, x, 344, { thin: 1 }); glow(x, 292, 84); });
    add(boardArt('#6b4a30', '#f0f4fb', '#c98b4a'), 262, 338, { solid: 1 });
    const coco = stall(['#d23a2e', '#fff6df'], g => { for (let i = 0; i < 4; i++) { R(g, 11 + i * 12, 34, 7, 7, '#8a5a34'); R(g, 12 + i * 12, 34, 3, 2, '#b98455'); R(g, 13 + i * 12, 41, 3, 4, '#6b4532'); } }, 'COCONUTS'),
      orn = stall(['#2f7a68', '#fff6df'], g => { [['#d23a2e', 10], ['#f2b33a', 20], ['#3a5f9c', 30], ['#a85c9c', 40], ['#8ae6d6', 49]].forEach(([k, x]) => { R(g, x + 2, 26, 1, 8, '#6b4532'); R(g, x, 34, 6, 6, k); R(g, x + 1, 35, 2, 2, '#ffffff'); }); }, 'BAUBLES'),
      nut = stall(['#f2b33a', '#7a2f3c'], g => { R(g, 16, 31, 30, 10, '#33303f'); R(g, 14, 30, 34, 2, '#55516a'); for (let i = 0; i < 9; i++) R(g, 19 + i * 3, 32 + i % 2, 2, 2, '#d98a3a'); }, 'CHESTNUTS');
    [[coco, 292], [orn, 440], [nut, 588]].forEach(([s, x]) => { add(s, x, 452, { solid: 1 }); glow(x, 430, 66, 1); });
    const xm = xmas(); th.push(at(xm.c, TREE.x, TREE.y, { em: xm.e, solid: 1, bld: 1 })); glow(TREE.x, 376, 92);
    [[64, 184], [250, 236], [492, 214], [712, 196], [910, 210]].forEach(([x, w]) => { const q = bunting(w, 14); th.push({ img: q.c, em: q.em, x, y: BL + .5, up: 112, air: 1, bld: 1 }); });
    const snowTree = i => tree(i * 9 + 2, ['#ffffff', '#e4edf8', '#8fa88a', '#4f6b58'], 18, 22, 14);
    [[28, 420], [164, 452], [846, 456], [960, 388], [1124, 440], [1096, 352]].forEach(([x, y], i) => add(snowTree(i), x, y, { solid: 1 }));
    const be = bench('#a87848', '#3a4040'); [[370, 466], [676, 466]].forEach(([x, y]) => add(be, x, y, { thin: 1 }));
    add(mk(30, 40, g => { const ball = (cx, cy, r) => { for (let y = -r; y <= r; y++) { const q = Math.sqrt(r * r - y * y) | 0; R(g, cx - q, cy + y, q * 2, 1, y > r * .5 ? '#cfd8e8' : '#ffffff'); } }; ball(15, 29, 10); ball(15, 14, 7); R(g, 8, 6, 14, 2, '#2a2430'); R(g, 11, 1, 8, 6, '#2a2430'); R(g, 9, 19, 12, 3, '#c0392b'); R(g, 12, 12, 2, 2, '#2a2430'); R(g, 17, 12, 2, 2, '#2a2430'); R(g, 15, 15, 5, 2, '#f0913a'); R(g, 15, 27, 2, 2, '#2a2430'); R(g, 15, 32, 2, 2, '#2a2430'); }), 524, 462, { solid: 1 });
    // the goose pen, at the far end of the green
    const rail = mk(78, 22, g => { for (let x = 2; x < 76; x += 12) { R(g, x, 3, 4, 18, '#8a5d40'); R(g, x, 2, 4, 3, '#f6f9fe'); } R(g, 2, 8, 74, 3, '#a87848'); R(g, 2, 15, 74, 3, '#a87848'); });
    add(rail, 1060, 396, { solid: 1 });
    add(mk(22, 16, g => { R(g, 2, 6, 18, 9, '#d9ae5a'); for (let i = 0; i < 40; i++) R(g, 2 + hs(i, 4) * 18, 4 + hs(i, 5) * 10, 3, 1, '#f0d28a'); }), 1084, 412, { flat: 0, thin: 1 });
    // the river's far details and the hills behind the houses
    const far = layer(760, 120, (g, w) => { for (let x = 0; x < w; x++) { const a = 34 + Math.sin(x / 80) * 20 + noise(x / 30, 1) * 14; for (let y = a | 0; y < 120; y++) R(g, x, y, 1, 1, pickC(['#c9d6ee', '#a9bcdf', '#8fa3cc'], (y - a) / 80, x, y)); if (x % 31 < 2) R(g, x, a - 5, 2, 6, '#6d7fa8'); } });
    const mid = layer(900, 150, (g, w) => { for (let x = 0; x < w; x++) { const a = 96 + Math.sin(x / 60 + 2) * 10; for (let y = a | 0; y < 150; y++) R(g, x, y, 1, 1, pickC(['#eef3fc', '#d3dff0', '#b4c4e2'], (y - a) / 50, x, y)); }
      const c = 236; R(g, c, 34, 30, 76, '#b79b68'); R(g, c, 34, 5, 76, '#d2b884'); R(g, c + 25, 34, 5, 76, '#8a7044'); for (let i = 0; i < 30; i++) R(g, c + 15 - i / 2.4, 4 + i, i / 1.2, 1, i % 5 ? '#62607a' : '#8f8ca6'); R(g, c + 10, 48, 10, 10, '#fff6df'); R(g, c + 15, 50, 1, 4, '#33203a'); R(g, c + 15, 53, 3, 1, '#33203a'); R(g, c + 30, 78, 62, 34, '#c0a472'); for (let i = 0; i < 16; i++) R(g, c + 28 + i, 78 - i, 66 - i * 2, 1, '#f6f9fe'); [44, 60, 76].forEach(x => R(g, c + x, 86, 5, 12, '#ffd873'));
      for (let i = 0; i < 30; i++) { const x = hs(i, 71) * w | 0, y = 104 + hs(i, 72) * 18; if (x > 200 && x < 340) continue; R(g, x, y - 30, 2, 30, '#5a4a62'); for (let k = 0; k < 7; k++) { const q = y - 30 + k * 3; for (let t = 0; t < 11 - k; t++) { R(g, x - t, q - t * .7, 1, 1, '#6d5c76'); R(g, x + 1 + t, q - t * .7 + 2, 1, 1, '#5a4a62'); } } } });
    th.forEach(t => { if (t.em) t.mask = tint(t.em, '#fff'); });
    return cache = { th, L, boats: [], ground: ground(), sky: [{ img: far, p: .12, y: 172 }, { img: mid, p: .3, y: 168 }], x0: 0, w: W };
  }

  /* ---------- walking ---------- */
  const solids = () => fayreWorld().th.filter(t => t.solid).map(t => [t.x + 5, t.y - 12, t.x + t.img.width - 5, t.y + 2]);
  let SOL;
  function free(x, y) {
    SOL ||= solids(); const land = (x, y) => x > 10 && x < W - 10 && y >= 304 && (y < bank(x) - 6 || (x > JETTY[0] + 4 && x < JETTY[1] - 4 && y < JETTY[3] - 4));
    return land(x, y) && land(x - 5, y) && land(x + 5, y) && !SOL.some(q => x > q[0] - 5 && x < q[2] + 5 && y > q[1] && y < q[3]);
  }

  /* ---------- people and the goose ---------- */
  const TW = o => figure({ s: '#eab894', h: '#2a2233', p: '#4a4456', b: '#4a3326', ...o });
  const figs = {
    Joan: TW({ h: '#d9d3dc', t: '#7a3f5c', long: 1, scarf: '#f2b33a', lh: 1 }),
    Tom: TW({ s: '#8a5a3c', t: '#5d7049', p: '#5a4636', hat: 'flat', hc: '#8a7a5a', beard: 1 }),
    Priya: TW({ s: '#b97a52', t: '#3a5f9c', long: 1, lh: 1, hat: 'bob', hc: '#d23a2e', scarf: '#fff1d2' }),
    Alf: TW({ s: '#f0c09a', h: '#a8552c', t: '#b5762f', hat: 'bob', hc: '#2f7a68', scarf: '#d23a2e' })
  };
  const npcs = [{ n: 'Joan', x: 1004, y: 420, d: 'r' }, { n: 'Tom', x: 338, y: 450, d: 'd' }, { n: 'Priya', x: 638, y: 450, d: 'd' }, { n: 'Alf', x: 200, y: 392, d: 'r', way: [[180, 392], [900, 392]], i: 1, v: .4 }];
  const LINES = {
    Joan: ['Mrs Pym has gone walking again. She hides somewhere new every day. Approach politely.', 'Forty winters I’ve run this fayre. Nobody has ever won the big marrow. It’s wood.', 'Hang something on the tree. It looks thin if it’s only mine.'],
    Tom: ['They’re glued on, the coconuts. Don’t tell anyone I said.', 'Throw from the shoulder. Or close your eyes. Works about the same.', 'Built this stall out of an old door. You can still see the letterbox.'],
    Priya: ['Cross on the flat side first, or they go off like a cap gun.', 'My gran roasted these on a shovel. I’ve gone up in the world. I’ve got a pan.', 'Ever made one? Shake, listen, shake. Your ears do the work.'],
    Alf: ['Is that boat yours? You built it? Properly built it?', 'I’m looking for the carol singers. I am the carol singers. Just early.', 'River’s frozen at the edges. The ducks are furious about it.']
  };
  const talked = {};
  const GOOSE = spr(['.....www....', '....wwewo...', '....wwwoo...', '.....ww.....', '.....ww.....', 'w...wwwgg...', 'wwwwwwwwgg..', '.wwwgggwwg..', '..wwwwwwg...', '....o..o....', '...oo.oo....'], { w: '#ffffff', g: '#c3ccd6', e: '#2a1c2b', o: '#f0913a' });
  const HIDES = [[[70, 372], 'by the red door at the far end'], [[548, 468], 'behind the snowman'], [[800, 462], 'along the river bank'], [[250, 350], 'outside the record shop'], [[748, 436], 'under the big tree'], [[404, 456], 'by the bench, looking innocent']];
  const PEN = { x: 1060, y: 420 };
  const goose = { x: 0, y: 0, f: 1, follow: false, m: 0, day: -1 };
  const st = env => (env.state.fayre ||= { goose: 0, baubles: [] });
  function placeGoose(env) { const home = st(env).goose === env.day; if (goose.day === env.day && (!home || goose.atPen)) return; goose.day = env.day; goose.atPen = home; goose.follow = false; const p = home ? [PEN.x, PEN.y - 6] : HIDES[env.day % HIDES.length][0]; goose.x = p[0]; goose.y = p[1]; }
  function step(dt, me, env) {
    placeGoose(env); const k = dt / 16.7;
    for (const q of npcs) if (q.way) { const p = q.way[q.i], dx = p[0] - q.x, dy = p[1] - q.y, d = Math.hypot(dx, dy); q.m = 0; if (d < 3) q.i = (q.i + 1) % q.way.length; else if (Math.hypot(me.x - q.x, me.y - q.y) > 24) { q.x += dx / d * q.v * k; q.y += dy / d * q.v * k; q.m = 1; q.d = dx < 0 ? 'l' : 'r'; } }
    goose.m = 0; if (!goose.follow) return;
    const dx = me.x - goose.x, dy = me.y - goose.y, d = Math.hypot(dx, dy); if (d > 26) { const v = Math.min(d - 24, 1.9 * k); goose.x += dx / d * v; goose.y += dy / d * v; goose.f = dx > 0 ? 1 : 0; goose.m = 1; }
    if (Math.hypot(goose.x - PEN.x, goose.y - PEN.y) < 70) { goose.follow = false; st(env).goose = env.day; goose.atPen = true; goose.x = PEN.x; goose.y = PEN.y - 6; env.save(); env.say('Joan', 'There she is. She was first prize once. She’s retired now. Thank you, love.', [['You’re welcome']]); }
  }

  /* ---------- baubles ---------- */
  const COL = [['#d23a2e', 'Holly red'], ['#f2b33a', 'Lantern gold'], ['#2f7a68', 'Fir green'], ['#3a5f9c', 'Dusk blue'], ['#a85c9c', 'Plum'], ['#f4f6fb', 'Snow']];
  const PAT = ['One band', 'Two bands', 'Spots', 'Zigzag'], BNAME = ['Robin', 'First Frost', 'Conker', 'Night Train', 'Little Moon', 'Jam Jar', 'Goose Egg', 'Last Carol'];
  const valid = d => Array.isArray(d) && d.length === 4 && [COL.length, COL.length, PAT.length, BNAME.length].every((m, i) => Number.isInteger(d[i]) && d[i] >= 0 && d[i] < m);
  const ART = {};
  function baubleArt(d) {
    return ART[d.join()] ||= mk(18, 22, g => { const [a, b, p] = d, base = COL[a][0], trim = COL[b][0]; R(g, 7, 1, 4, 4, '#c9a24f'); for (let y = -7; y <= 7; y++) { const q = Math.round(Math.sqrt(56 - y * y)); for (let x = -q; x < q; x++) { const on = p === 0 ? Math.abs(y) < 2 : p === 1 ? Math.abs(Math.abs(y) - 3) < 1.5 : p === 2 ? (x + 20) % 4 < 2 && (y + 20) % 4 < 2 : Math.abs(y - (Math.abs((x + 20) % 6 - 3) - 1)) < 1.5; const c = on ? trim : base; R(g, 9 + x, 12 + y, 1, 1, sh(c, x < -3 ? 1.15 : x > 3 ? .78 : 1)); } } R(g, 5, 8, 2, 2, '#ffffff'); });
  }
  const HANG = [[-10, 46], [9, 58], [-4, 72], [16, 84], [-19, 88], [3, 96], [-12, 62], [8, 36], [-24, 100], [22, 100], [2, 52], [-2, 28]];
  const hung = env => [...st(env).baubles, ...(env.shared || [])].filter(valid).slice(0, 12);
  const img = (c, z, label) => `<img class="px" alt="${label || ''}" width="${c.width * z}" height="${c.height * z}" src="${c.toDataURL()}">`;
  const swatches = (key, sel, label, env) => `<div role="group" aria-label="${label}" style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-bottom:10px">${COL.map(([c, n], i) => `<button data-${key}="${i}" aria-label="${n}" aria-pressed="${sel === i}" style="min-height:44px;padding:0;background:${c};border:${sel === i ? '4px solid #132a5e' : '2px solid #132a5e33'}"></button>`).join('')}</div>`;
  function make(env, d = [0, 1, 0, env.day % BNAME.length]) {
    env.modal(`<h2>Paint a bauble</h2><div class="mid" style="text-align:center">${img(baubleArt(d), 6, 'Your bauble')}<p><b>${BNAME[d[3]]}</b></p></div>${swatches('a', d[0], 'Main colour', env)}${swatches('b', d[1], 'Second colour', env)}<div class="btns"><button class="b" id="fp">${PAT[d[2]]}</button><button class="b" id="fn">Another name</button></div><div class="btns"><button id="fh">Hang it on the tree</button><button class="b" data-x>Put it down</button></div>`);
    const re = () => make(env, d); for (const [k, i] of [['a', 0], ['b', 1]]) for (let n = 0; n < COL.length; n++) { const b = env.$('mb').querySelector(`[data-${k}="${n}"]`); b.onclick = () => { d[i] = n; re(); }; }
    env.$('fp').onclick = () => { d[2] = (d[2] + 1) % PAT.length; re(); }; env.$('fn').onclick = () => { d[3] = (d[3] + 1) % BNAME.length; re(); };
    env.$('fh').onclick = () => { const s = st(env); s.baubles = [...s.baubles, [...d]].slice(-6); env.save(); env.onMake && env.onMake([...d]); env.close(); env.toast(`${BNAME[d[3]]} is on the tree.`); };
  }
  function tree_(env) {
    const l = hung(env);
    env.modal(`<h2>The big tree</h2>${l.length ? `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">${l.map(d => `<figure style="margin:0;text-align:center;width:84px">${img(baubleArt(d), 3, '')}<figcaption style="font-size:14px">${BNAME[d[3]]}</figcaption></figure>`).join('')}</div>` : '<p>Nothing of yours on it yet. There’s a bauble stall by the Woolpack.</p>'}<div class="btns"><button data-x>Step back</button></div>`);
  }

  /* ---------- coconuts and chestnuts ---------- */
  let run = 0;
  function coconut(env, msg = 'Press Throw when the ball is over the coconut.') {
    env.modal(`<h2>Coconut shy</h2><p role="status">${msg}</p><canvas id="cs" width="96" height="44" aria-hidden="true" style="width:100%;image-rendering:pixelated;border-radius:14px;background:#2c3f72"></canvas><div class="btns"><button id="th">Throw</button><button class="b" data-x>Walk away</button></div>`);
    const c = env.$('cs'), g = G(c), me = ++run, still = matchMedia('(prefers-reduced-motion:reduce)').matches; let x = 8, fall = 0, hit = 0, done = false;
    const draw = t => {
      if (me !== run || env.$('cs') !== c || !c.offsetParent) return; if (!done) x = 48 + Math.sin(t / (still ? 1100 : 620)) * 38;
      g.clearRect(0, 0, 96, 44); R(g, 0, 36, 96, 8, '#e9f0fa'); R(g, 46, 22, 4, 16, '#8a5d40'); const cy = 16 + fall; if (hit) fall = Math.min(14, fall + .8);
      R(g, 44, cy, 8, 7, '#8a5a34'); R(g, 45, cy - 1, 6, 1, '#8a5a34'); R(g, 45, cy + 1, 3, 2, '#b98455'); R(g, Math.round(x) - 2, done ? 14 : 3, 4, 4, '#ff6b4a'); if (!done) R(g, Math.round(x), 9, 1, 3, '#ffffff66'); requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    env.$('th').onclick = () => { if (done) return coconut(env); done = true; const off = Math.abs(x - 48); hit = off < 7; const p = env.$('mb').querySelector('[role=status]'); p.textContent = hit ? 'Crack. It rocks, it thinks about it, it falls. A small cheer.' : off < 18 ? 'You clip it. It does not move. Tom looks at his shoes.' : 'That was someone’s hat.'; env.$('th').textContent = 'Another go'; };
  }
  function chestnuts(env, n = 0) {
    const pan = k => mk(70, 30, g => { R(g, 6, 14, 46, 8, '#33303f'); R(g, 4, 12, 50, 3, '#55516a'); R(g, 52, 13, 16, 3, '#8a5d40'); for (let i = 0; i < 9; i++) { const x = 9 + i * 5, up = k && hs(i, k) > .6 ? 5 : 0, open = i < k * 2; R(g, x, 9 - up, 4, 4, '#8a4a22'); R(g, x + 1, 8 - up, 2, 1, '#8a4a22'); if (open) R(g, x + 1, 9 - up, 2, 3, '#f7d98a'); } for (let i = 0; i < 12; i++) R(g, 12 + i * 3, 24 + i % 2, 2, 4 - i % 3, i % 2 ? '#ff9a3c' : '#ffd36a'); });
    if (n === 4 && env.coals) env.coals();
    const say = ['Cold pan, hot coals. Give it a shake.', 'They skitter about. Something hisses.', 'Smells like a proper winter.', 'Pop! That one meant it.', 'Skins split. They’re ready.'];
    env.modal(`<h2>Roast some chestnuts</h2><div style="text-align:center">${img(pan(n), 4, 'A pan of chestnuts')}</div><p role="status">${say[n]}</p><div class="btns">${n < 4 ? '<button id="sk">Shake the pan</button>' : '<button id="eat">Eat one</button>'}<button class="b" data-x>Leave them with Priya</button></div>`);
    if (env.$('sk')) env.$('sk').onclick = () => chestnuts(env, n + 1); if (env.$('eat')) env.$('eat').onclick = () => { env.close(); env.say('You', 'Too hot, then perfect, then gone.'); };
  }

  /* ---------- the board, which changes with the day ---------- */
  const TODAY = ['Brass band practising by the Woolpack. Three tunes, one of them finished.', 'Lantern walk tonight. Bring a jam jar.', 'Marrow judging. The marrow remains wooden.', 'Carol singers wanted. Any voice. Truly any.', 'Snowman competition. No entry fee, no winner, lots of carrots.', 'Mulled apple at the bakery while the pan lasts.', 'Story hour by the big tree. Today: the goose who ran the post office.'];
  const board = env => env.modal(`<h2>Fayre notice board</h2>${env.village()}<p><b>Today</b><br>${TODAY[env.day % TODAY.length]}</p><p><b>Missing goose</b><br>${st(env).goose === env.day ? 'Found. Thank you, whoever you are.' : `Mrs Pym, white, furious. Last seen ${HIDES[env.day % HIDES.length][1]}.`}</p><div class="btns"><button data-x>Close</button></div>`);

  /* ---------- what you can do here ---------- */
  function spots(env) {
    placeGoose(env);
    const s = [{ id: 'home', x: 89, y: 532, l: 'Sail home to the harbour', far: 30 }, { id: 'coconut', x: 292, y: 462, l: 'Try the coconut shy' }, { id: 'bauble', x: 440, y: 462, l: 'Paint a bauble' }, { id: 'nuts', x: 588, y: 462, l: 'Roast chestnuts' }, { id: 'tree', x: 712, y: 436, l: 'Look at the big tree' }, { id: 'board', x: 262, y: 348, l: 'Read the notice board' },
      { id: 'sit', x: 370, y: 470, l: 'Sit for a bit' }, { id: 'sit', x: 676, y: 470, l: 'Sit for a bit' }, ...npcs.map(n => ({ id: 'talk:' + n.n, x: n.x, y: n.y + 4, l: 'Talk to ' + n.n, far: 24 }))];
    if (!goose.follow && !goose.atPen) s.push({ id: 'goose', x: goose.x, y: goose.y + 4, l: 'Say hello to the goose, politely', far: 22 });
    return s;
  }
  function use(id, env) {
    if (id === 'coconut') coconut(env); else if (id === 'bauble') make(env); else if (id === 'nuts') chestnuts(env); else if (id === 'tree') tree_(env); else if (id === 'board') board(env);
    else if (id === 'sit') env.say('You', 'Snow settles on your hat. Nobody needs you for a minute.');
    else if (id === 'goose') env.say('Mrs Pym', 'Mrs Pym hisses, then looks at you as if following was her own idea.', [['This way, then', () => { goose.follow = true; env.toast('Walk her to Joan’s pen at the far right.'); }], ['Leave her be']]);
    else if (id.startsWith('talk:')) { const n = id.slice(5), l = LINES[n]; if (!l) return; const i = talked[n] ?? env.day % l.length; talked[n] = (i + 1) % l.length; env.say(n, l[i], [['Bye for now']]); }
    else if (id === 'home') env.sailHome();
  }

  /* ---------- drawing what moves ---------- */
  const person = (g, f, x, y, d, mv, t) => { const s = f[d || 'd'][mv ? (t / 120 | 0) % 4 : 0]; g.drawImage(s, Math.round(x - 10), Math.round(y - s.height)); };
  const shadow = (g, x, y, w) => { g.fillStyle = '#2c3f7240'; g.fillRect(Math.round(x - w / 2), Math.round(y - 2), w, 3); };
  // world-space: call with the engine's depth-sorted add(y, fn)
  function draw(add, g, t, env) {
    placeGoose(env);
    hung(env).forEach((d, i) => add(TREE.y + .1, () => { const [dx, dy] = HANG[i]; g.drawImage(baubleArt(d), TREE.x + dx - 5, TREE.y - 116 + dy - 6, 9, 11); }));
    npcs.forEach(q => add(q.y, () => { shadow(g, q.x, q.y, 14); person(g, figs[q.n], q.x, q.y, q.d, q.m, t); }));
    add(goose.y, () => { shadow(g, goose.x, goose.y, 10); const x = Math.round(goose.x), y = Math.round(goose.y - GOOSE.height + (goose.m ? (t / 110 | 0) % 2 : 0)); g.save(); g.translate(x, y); if (!goose.f) g.scale(-1, 1); g.drawImage(GOOSE, -7, 0); g.restore(); });
  }
  // screen-space snow: cam is the world x of the left edge, P the pixel size
  function snow(X, width, height, t, cam, P, still) {
    X.fillStyle = '#ffffff'; for (let i = 0; i < 130; i++) { const v = .5 + hs(i, 3), z = Math.max(1, Math.round(P * (v > 1 ? 1.6 : 1) * .6)), tt = still ? 0 : t; const x = ((hs(i, 1) * width + Math.sin(tt / 900 * v + i) * 14 * P / 2 - cam * P * v * .4) % width + width) % width, y = (hs(i, 2) * height + tt * .03 * v * P) % height; X.globalAlpha = .45 + .45 * hs(i, 4); X.fillRect(x, y, z, z); } X.globalAlpha = 1;
  }

  return {
    world: fayreWorld, free, spots, use, step, draw, snow, figs, npcs, goose, baubleArt, valid,
    sky: { top: '#33427c', bot: '#e8c3c6', amb: '#c3c2ee', night: .72 },
    moor: { x: 204, y: 532 }, start: { x: 89, y: 486 }, width: W, faces: n => figs[n] || null, gooseArt: GOOSE
  };
})();
