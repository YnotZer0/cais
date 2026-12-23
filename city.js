// Static Row: a neon city after dark that the players switch back on, one circuit at a time. Needs art.js. One global: CITY.
const CITY = (() => {
  const W = 1400, TAU = Math.PI * 2;
  const clamp_ = (v, a, b) => Math.max(a, Math.min(b, v));
  const DISTRICTS = [
    ['Street Grid', 'Signs and windows wake up.'],
    ['Holo Array', 'Something enormous swims back into the sky.'],
    ['Sky Lanes', 'The flying cars take off again.'],
    ['Green Loop', 'Turbines turn and the towers flower.'],
    ['City Heart', 'The skytrain runs and the Light Tree grows.']
  ];
  const st = env => (env.state.city ||= { bits: 0, art: null, paint: '', pet: null, bowl: null, day: -1, fixed: 0, sparks: 0, track: -1, sorted: 0 });
  const bits = env => env.others.reduce((b, p) => b | p[0], st(env).bits);
  const level = env => [0, 1, 2, 3, 4].filter(i => bits(env) >> i & 1).length;
  const on = (env, i) => !!(bits(env) >> i & 1);
  const pickOf = (a, n) => a[((n % a.length) + a.length) % a.length];
  const img = (c, z, alt) => `<img class="px" alt="${alt || ''}" width="${c.width * z}" height="${c.height * z}" src="${c.toDataURL()}">`;
  const card = (env, title, body, btns) => env.modal(`<h2>${title}</h2>${body}<div class="btns">${btns}</div>`);
  const all = (env, s) => env.$('mb').querySelectorAll(s);
  const freq = m => 440 * 2 ** ((m - 69) / 12);
  const GL = {};
  const glow = col => GL[col] || (GL[col] = (() => { const c = cv(96, 96), g = G(c), r = g.createRadialGradient(48, 48, 0, 48, 48, 48), v = rgb(col).join(); r.addColorStop(0, `rgba(${v},.95)`); r.addColorStop(.35, `rgba(${v},.35)`); r.addColorStop(1, `rgba(${v},0)`); g.fillStyle = r; g.fillRect(0, 0, 96, 96); return c; })());

  /* ---------- the skyline ---------- */
  const NEON = ['#ff4fd8', '#3df2ff', '#b8ff4a', '#ffb13b', '#a981ff', '#ff6a5a'];
  function farLayer(w, h, seed, base, tint, lit) {
    const c = cv(w, h), l = cv(w, h), g = G(c), q = G(l);
    for (let x = 0, i = 0; x < w; i++) {
      const bw = 18 + hs(seed, i) * 34 | 0, bh = base + hs(seed + 1, i) * (h - base - 8) | 0, y = h - bh;
      R(g, x, y, bw, bh, tint); R(g, x, y, 2, bh, sh(tint, 1.35));
      if (hs(seed + 2, i) > .6) { R(g, x + bw / 2 | 0, y - 14, 1, 14, tint); R(q, x + bw / 2 | 0, y - 15, 1, 2, '#ff5a6a'); }
      for (let a = y + 4; a < h - 4; a += 5) for (let b = x + 3; b < x + bw - 3; b += 4) if (hs(b, a + seed) > 1 - lit) R(q, b, a, 1, 2, pickOf(['#ffd98a', '#7fe8ff', '#ff8ad0'], hs(a, b) * 9 | 0));
      x += bw + (hs(seed + 3, i) * 4 | 0);
    }
    return { c, l };
  }
  // one tower: a dim shell and a second canvas holding everything that needs power
  function tower(o) {
    const { w, h, col, seed } = o, c = cv(w, h + 34), l = cv(w, h + 34), g = G(c), q = G(l), top = 34, glows = [];
    R(g, 0, top, w, h, col); R(g, 0, top, 3, h, sh(col, 1.5)); R(g, w - 4, top, 4, h, sh(col, .6)); R(g, 0, top, w, 3, sh(col, 1.8));
    for (let y = top + 10; y < top + h - 62; y += 13) {
      R(g, 4, y + 9, w - 8, 1, sh(col, .75));
      for (let x = 7; x < w - 12; x += 11) { R(g, x, y, 8, 7, '#0c0a1f'); R(g, x, y, 8, 1, sh(col, 1.3)); if (hs(x + seed, y) > .42) { const k = pickOf(['#ffd98a', '#8feaff', '#ff9ad6', '#ffd98a'], hs(y, x + seed) * 7 | 0); R(q, x, y, 8, 7, k); R(q, x + 3, y, 1, 7, sh(k, .7)); if (hs(x, y + seed) > .8) { R(q, x + 1, y + 3, 3, 4, sh(k, .45)); R(q, x + 2, y + 1, 2, 2, sh(k, .45)); } } }
    }
    const roof = o.roof || 0;
    if (roof === 0) for (let x = 6; x < w - 20; x += 22) { for (let i = 0; i < 7; i++) R(g, x + i * 2, top - 3 - i, 6, 1, i % 2 ? '#2b4a8a' : '#4a78c8'); R(g, x + 6, top - 3, 2, 3, '#8a94b0'); }
    if (roof === 1) { R(g, w / 2 - 1, 2, 3, top - 2, '#7a7f9c'); R(q, w / 2 - 1, 0, 3, 3, '#ff5a6a'); R(g, w / 2 - 10, 16, 21, 2, '#7a7f9c'); }
    if (roof === 2) { for (let y = 0; y < 14; y++) { const s = Math.sqrt(1 - ((14 - y) / 14) ** 2) * 20 | 0; R(g, w / 2 - s, top - 14 + y, s * 2, 1, '#27506a'); R(q, w / 2 - s, top - 14 + y, s * 2, 1, y % 4 ? '#3fd08a55' : '#c8fff0'); } }
    const shop = top + h - 56;
    R(g, 4, shop, w - 8, 56, sh(col, .55)); R(g, 4, shop, w - 8, 3, sh(col, 1.6));
    const d = o.door ?? (w / 2 | 0) - 10;
    R(g, d, shop + 14, 20, 42, '#101028'); R(q, d, shop + 14, 20, 2, o.neon); R(q, d, shop + 14, 1, 42, o.neon); R(q, d + 19, shop + 14, 1, 42, o.neon); R(q, d + 3, shop + 20, 14, 36, sh(o.neon, .35));
    [[8, d - 12], [d + 24, w - 8]].forEach(([a, b]) => { if (b - a < 12) return; R(g, a, shop + 18, b - a, 26, '#0c0a1f'); R(q, a, shop + 18, b - a, 26, sh(o.neon, .28)); for (let x = a + 3; x < b - 4; x += 9) { R(q, x, shop + 30, 5, 12, sh(o.neon, .7)); R(q, x + 1, shop + 26, 3, 3, '#ffffff'); } R(q, a, shop + 44, b - a, 1, o.neon); });
    if (o.sign) { const sw = o.sign.length * 8 + 9, sx = (w - sw) / 2 | 0, sy = shop - 16; R(g, sx, sy, sw, 16, '#0a0818'); q.clearRect(sx, sy, sw, 16); R(q, sx, sy, sw, 1, o.neon); R(q, sx, sy + 15, sw, 1, o.neon); text(q, o.sign, sx + 5, sy + 3, o.neon, 2); glows.push([w / 2, sy + 8, sw * .7, o.neon]); }
    if (o.vert) { const vx = o.vx ?? w - 13, vy = top + 8; R(g, vx - 3, vy - 3, 12, o.vert.length * 12 + 5, '#0a0818'); q.clearRect(vx - 3, vy - 3, 12, o.vert.length * 12 + 5); [...o.vert].forEach((ch, i) => text(q, ch, vx, vy + i * 12, o.neon2 || o.neon, 2)); glows.push([vx + 3, vy + o.vert.length * 6, 30, o.neon2 || o.neon]); }
    glows.push([d + 10, shop + 40, 34, o.neon]);
    return { c, l, w, h: h + 34, glows };
  }
  const BL_ = 298;
  const DEF = [
    { x: 6, w: 86, h: 168, col: '#2a2352', seed: 1, neon: NEON[3], sign: 'HOME', roof: 1 },
    { x: 98, w: 130, h: 206, col: '#1f2a55', seed: 2, neon: NEON[0], sign: 'NOODLES', vert: 'EAT', door: 56, roof: 0 },
    { x: 234, w: 96, h: 150, col: '#33204f', seed: 3, neon: NEON[2], sign: 'RE:NEW', roof: 2 },
    { x: 336, w: 140, h: 188, col: '#222b4e', seed: 4, neon: NEON[1], sign: 'DEAD WAX', door: 60, vert: 'VINYL', neon2: NEON[4], roof: 0 },
    { x: 482, w: 100, h: 232, col: '#291f4a', seed: 5, neon: NEON[5], sign: 'HELIOS', roof: 1 },
    { x: 588, w: 150, h: 176, col: '#1d2f4c', seed: 6, neon: NEON[4], sign: 'PATCHWORK', door: 66, roof: 0 },
    { x: 744, w: 104, h: 222, col: '#2d2152', seed: 7, neon: NEON[1], sign: 'LOOP', vert: 'LOOP', neon2: NEON[2], roof: 2 },
    { x: 854, w: 120, h: 160, col: '#24264f', seed: 8, neon: NEON[0], sign: 'ATRIUM', roof: 2 },
    { x: 980, w: 110, h: 214, col: '#1f2350', seed: 9, neon: NEON[3], sign: 'ORBIT', vert: 'SKY', neon2: NEON[1], roof: 0 },
    { x: 1096, w: 132, h: 170, col: '#32214c', seed: 10, neon: NEON[2], sign: 'COMMONS', roof: 2 },
    { x: 1234, w: 160, h: 196, col: '#20284d', seed: 11, neon: NEON[4], sign: 'DEPOT', roof: 1 }
  ];
  let cache;
  function world() {
    if (cache) return cache;
    const towers = DEF.map(d => { const q = { ...d, h: d.h * .82 | 0 }; return { ...q, a: tower(q) }; });
    const planter = mk(36, 34, g => { R(g, 2, 22, 32, 11, '#39406a'); R(g, 2, 22, 32, 2, '#6a73a8'); for (let i = 0; i < 46; i++) { const x = 4 + hs(i, 1) * 26 | 0, y = 8 + hs(i, 2) * 14 | 0; R(g, x, y, 4, 3, pickOf(['#2fa86a', '#3fd08a', '#1f7a58'], i)); } for (let i = 0; i < 7; i++) R(g, 6 + hs(i, 3) * 22 | 0, 7 + hs(i, 4) * 12 | 0, 2, 2, pickOf(NEON, i)); });
    const bench = mk(40, 18, g => { R(g, 2, 6, 36, 4, '#7a84b8'); R(g, 2, 2, 36, 2, '#59618f'); R(g, 5, 10, 3, 7, '#39406a'); R(g, 32, 10, 3, 7, '#39406a'); });
    cache = { towers, planter, bench, far: farLayer(900, 190, 41, 50, '#2a1c55', .3), mid: farLayer(1100, 170, 77, 40, '#1d1442', .4) };
    cache.ground = paint(W, HH - GY, (x, y0) => {
      const y = y0 + GY, h = hs(x, y);
      if (y < 340) return y % 12 === 0 || x % 24 === (y / 12 | 0) % 2 * 12 ? '#20203f' : h > .97 ? '#4a4d7c' : '#34365f';
      if (y < 343) return '#5a5f94';
      if (y < 384) return h > .985 ? '#3a3a63' : (y === 362 || y === 363) && x % 34 < 16 ? '#c9b35a' : '#15132b';
      if (y < 387) return '#5a5f94';
      if (y < 472) { const q = (x + (y / 16 | 0) * 16) % 32 === 0 || y % 16 === 0; return q ? '#1c1c3a' : noise(x / 40, y / 24) > .66 ? '#232a55' : h > .98 ? '#41467a' : '#2c2e57'; }
      if (y < 477) return y < 474 ? '#6a70a8' : '#10102a';
      return noise(x / 22, y / 3) > .62 ? '#173058' : '#0d1c3c';
    });
    return cache;
  }

  /* ---------- walking ---------- */
  const SOLID = [[20, 392, 58, 402], [300, 420, 332, 432], [560, 440, 592, 452], [1120, 420, 1152, 432], [826, 388, 878, 396], [952, 392, 1028, 402]];
  const free = (x, y) => x > 12 && x < W - 12 && y >= 304 && y < 468 && !SOLID.some(q => x > q[0] - 5 && x < q[2] + 5 && y > q[1] && y < q[3]);

  /* ---------- people, robots, Doubles, and part-machine pets ---------- */
  const TW = o => figure({ s: '#eab894', h: '#2a2233', p: '#2f2b52', b: '#141028', ...o });
  const augment = (f, fn) => { ['d', 'u', 'l', 'r'].forEach(k => f[k].forEach(c => fn(G(c), k, c))); return f; };
  const figs = {
    Nova: augment(TW({ s: '#cfd8ee', h: '#3df2ff', t: '#e8ecf8', p: '#8a94c8', long: 1, lh: 1 }), (g, d, c) => { if (d !== 'u') R(g, d === 'l' ? 6 : d === 'r' ? 9 : 7, c.height - 22, d === 'd' ? 6 : 4, 2, '#3df2ff'); R(g, 9, c.height - 13, 2, 2, '#3df2ff'); }),
    Kit: augment(TW({ s: '#8a5a3c', h: '#ff4fd8', t: '#2a2f5e', hat: null }), (g, d, c) => { R(g, d === 'l' ? 9 : 5, c.height - 14, 2, 7, '#b8ff4a'); R(g, d === 'l' ? 9 : 5, c.height - 11, 2, 1, '#2a2f5e'); }),
    Sol: augment(TW({ s: '#f0c09a', h: '#d8d3ea', t: '#54406b', scarf: '#3df2ff', long: 1 }), (g, d, c) => { if (d === 'd') R(g, 11, c.height - 21, 2, 2, '#ffb13b'); }),
    Patch: augment(TW({ s: '#b97a52', h: '#2a2233', t: '#b5762f', hat: 'bob', hc: '#2f7a68' }), (g, d, c) => { if (d === 'd') { R(g, 7, c.height - 22, 3, 3, '#ff5a6a'); R(g, 8, c.height - 21, 1, 1, '#fff'); } R(g, d === 'r' ? 6 : 14, c.height - 13, 2, 6, '#9aa4c8'); }),
    Juno: augment(TW({ s: '#eab894', h: '#8c3bd0', t: '#111028', long: 1, lh: 1 }), (g, d, c) => { R(g, 5, c.height - 23, 2, 5, '#3df2ff'); R(g, 13, c.height - 23, 2, 5, '#3df2ff'); R(g, 6, c.height - 26, 8, 1, '#3df2ff'); })
  };
  const bot = (body, eye, trim) => mk(18, 30, g => { R(g, 4, 2, 10, 9, body); R(g, 4, 2, 10, 2, sh(body, 1.3)); R(g, 5, 5, 8, 4, '#101028'); R(g, 6, 6, 2, 2, eye); R(g, 10, 6, 2, 2, eye); R(g, 8, 0, 2, 2, trim); R(g, 3, 12, 12, 11, body); R(g, 6, 15, 6, 4, '#101028'); R(g, 8, 16, 2, 2, trim); R(g, 1, 13, 2, 9, sh(body, .75)); R(g, 15, 13, 2, 9, sh(body, .75)); R(g, 5, 23, 3, 6, sh(body, .7)); R(g, 10, 23, 3, 6, sh(body, .7)); R(g, 4, 28, 4, 2, trim); R(g, 10, 28, 4, 2, trim); });
  const ROBOT = { Vee: bot('#e0a83a', '#3df2ff', '#ff4fd8'), Ohm: bot('#c8d2e8', '#b8ff4a', '#ff6a5a') };
  const FACES = { Vee: ROBOT.Vee, Ohm: ROBOT.Ohm };
  const npcs = [
    { n: 'Vee', x: 180, y: 318, way: [[120, 318], [640, 318]], i: 1, v: .7 }, { n: 'Nova', x: 930, y: 420, d: 'd' }, { n: 'Kit', x: 690, y: 446, d: 'l' },
    { n: 'Sol', x: 1180, y: 428, d: 'd' }
  ];
  const LINES = {
    Vee: ['Delivery unit Vee. I take the long way. It has more puddles.', 'The lanes are dull without power. Junction boxes, pink arrows. You look like fingers that work.', 'My left wheel is from a pram. I am very proud of it.'],
    Nova: ['I’m an android. I water the planters because I like to, which surprised everyone, including me.', 'When the city is fully lit you can see the whale from here. I named her Gigabyte. She has not objected.', 'Everything here gets fixed before it gets replaced. That’s the only rule with a sign.'],
    Kit: ['New arm. Printed from old bottles. Waves better than the last one.', 'Paint the long wall. It’s allowed. It’s the point.', 'The pods stop for anyone. Even Vee. Especially Vee.'],
    Sol: ['I’m a Double. Somebody else’s face, but the Tuesdays are all mine.', 'I collect first times. First rain, first noodle. What was yours today?', 'The other Sol likes mornings. I like this. We send each other postcards.']
  };
  const talked = {};
  const talk = (n, env) => { const l = LINES[n], i = talked[n] ?? env.day % l.length; talked[n] = (i + 1) % l.length; env.say(n, l[i], [['See you']]); };
  const dogArt = (leg) => mk(24, 18, g => { R(g, 4, 6, 13, 7, '#c8d2e8'); R(g, 4, 6, 6, 7, '#b5762f'); R(g, 15, 2, 7, 7, '#c8d2e8'); R(g, 18, 4, 3, 2, '#3df2ff'); R(g, 15, 0, 2, 3, '#b5762f'); R(g, 1, 3, 3, 4, '#ff4fd8'); (leg ? [5, 9, 12, 15] : [6, 7, 13, 14]).forEach((x, i) => R(g, x, 13, 2, 4, i % 2 ? '#8a94b0' : '#b5762f')); });
  const catArt = blink => mk(16, 16, g => { R(g, 4, 7, 8, 7, '#2a2440'); R(g, 3, 2, 8, 6, '#2a2440'); R(g, 3, 0, 2, 3, '#2a2440'); R(g, 9, 0, 2, 3, '#ff4fd8'); if (!blink) { R(g, 5, 4, 2, 2, '#b8ff4a'); R(g, 8, 4, 2, 2, '#3df2ff'); } R(g, 12, 6, 2, 8, '#8a94b0'); R(g, 12, 5, 2, 2, '#3df2ff'); R(g, 6, 10, 3, 2, '#8a94b0'); });
  const DOG_ = [dogArt(0), dogArt(1)], CAT_ = [catArt(0), catArt(1)];
  const dog = { x: 420, y: 420, f: 1, m: 0, follow: 0, tx: 420, ty: 420, wait: 0 };
  const CATS = [[316, 420], [576, 440], [1136, 420]];
  const PETKIND = ['Fox', 'Owl', 'Turtle', 'Rabbit'], PETCOL = ['#ff8a3c', '#3df2ff', '#b8ff4a', '#ff4fd8', '#c8d2e8'], PETBIT = ['Hover jets', 'Spring legs', 'Little wheels'];
  const PA = {};
  const petArt = a => PA[a.join()] ||= mk(20, 22, g => { const [k, c, b] = a, col = PETCOL[c];
    if (k === 0) { R(g, 4, 8, 11, 7, col); R(g, 11, 3, 7, 7, col); R(g, 11, 0, 2, 4, col); R(g, 16, 0, 2, 4, col); R(g, 0, 6, 5, 5, col); R(g, 0, 6, 2, 3, '#fff'); R(g, 13, 8, 5, 2, '#fff'); }
    if (k === 1) { R(g, 5, 3, 10, 13, col); R(g, 3, 8, 2, 6, sh(col, .7)); R(g, 15, 8, 2, 6, sh(col, .7)); R(g, 5, 0, 2, 4, col); R(g, 13, 0, 2, 4, col); R(g, 7, 10, 6, 6, '#fff'); }
    if (k === 2) { for (let y = 0; y < 8; y++) R(g, 4 - (y > 3), 7 + y, 12 + (y > 3) * 2, 1, y % 3 ? col : sh(col, .65)); R(g, 15, 7, 5, 6, sh(col, 1.3)); }
    if (k === 3) { R(g, 6, 8, 9, 8, col); R(g, 9, 4, 7, 7, col); R(g, 9, 0, 2, 5, col); R(g, 13, 0, 2, 5, col); R(g, 4, 11, 3, 3, '#fff'); }
    R(g, k === 1 ? 7 : 13, k === 1 ? 6 : k === 2 ? 9 : 6, 2, 2, '#101028'); if (k === 1) R(g, 11, 6, 2, 2, '#101028'); R(g, 8, 9, 2, 2, '#ffffff');
    if (b === 0) { R(g, 5, 17, 3, 2, '#8a94b0'); R(g, 12, 17, 3, 2, '#8a94b0'); R(g, 5, 19, 3, 3, '#3df2ff'); R(g, 12, 19, 3, 3, '#3df2ff'); }
    if (b === 1) [5, 12].forEach(x => { for (let y = 15; y < 21; y += 2) R(g, x + (y % 4 ? 1 : 0), y, 3, 1, '#c8d2e8'); R(g, x, 21, 4, 1, '#ffb13b'); });
    if (b === 2) [4, 12].forEach(x => { R(g, x, 17, 5, 5, '#2a2440'); R(g, x + 2, 19, 1, 1, '#fff'); }); });
  const trail = [];
  const valid3 = a => Array.isArray(a) && a.length === 3 && [4, 5, 3].every((m, i) => Number.isInteger(a[i]) && a[i] >= 0 && a[i] < m);

  /* ---------- self-driving pods and flying cars ---------- */
  const PROFILE = [[0, 13], [4, 11], [13, 7], [23, 3], [32, 4], [43, 12], [52, 14], [57, 17]];
  const pod = (body, trim) => mk(62, 30, g => {
    for (let x = 0; x <= 57; x++) { const i = PROFILE.findIndex(p => p[0] >= x) || 1, [a, b] = PROFILE[i - 1], [c, d] = PROFILE[i], top = Math.round(b + (d - b) * (x - a) / (c - a)); R(g, x + 2, top, 1, 23 - top, body); if (x > 14 && x < 41 && top < 11) { R(g, x + 2, top + 1, 1, 11 - top, x === 28 ? body : '#14284a'); if (x % 9 === 4) R(g, x + 2, top + 2, 1, 2, '#9fd8ff'); } R(g, x + 2, top, 1, 1, sh(body, 1.25)); }
    R(g, 3, 18, 56, 1, sh(body, .7)); R(g, 55, 17, 4, 2, '#ffffff'); R(g, 2, 14, 3, 2, '#ff3a4a'); R(g, 15, 24, 30, 1, trim); R(g, 31, 14, 3, 1, sh(body, .6));
    [12, 47].forEach(x => { for (let y = -5; y <= 5; y++) { const s = Math.sqrt(30 - y * y) | 0; R(g, x - s, 23 + y, s * 2, 1, '#0a0818'); } R(g, x - 2, 21, 4, 4, '#aab2d0'); R(g, x - 1, 22, 2, 2, '#39406a'); });
  });
  const PODS = [pod('#e8ecf8', '#3df2ff'), pod('#c0303c', '#ffb13b'), pod('#3a4470', '#ff4fd8')];
  const flyer = (body, k) => mk(34, 14, g => { R(g, 4, 5, 26, 6, body); R(g, 10, 2, 12, 4, '#9fe8ff'); R(g, 28, 6, 5, 3, '#fff6c0'); R(g, 1, 6, 4, 3, '#ff4a5a'); R(g, 7, 11, 6, 2, k); R(g, 21, 11, 6, 2, k); });
  const FLYERS = [flyer('#ff8a3c', '#3df2ff'), flyer('#8a5fd0', '#ff4fd8'), flyer('#c8d2e8', '#b8ff4a')];
  const STOPS = [[70, 'Snow Pad end'], [690, 'Patchwork'], [1310, 'Depot']];
  const ROAD = 376;
  let ride = null;
  const passing = [{ x: -100, v: 1.4, k: 0 }, { x: 900, v: -1.1, k: 1 }];
  function hail(env) {
    const me = env.me, here = STOPS.reduce((a, s) => Math.abs(s[0] - me.x) < Math.abs(a[0] - me.x) ? s : a);
    card(env, 'Hail a pod', '<p>No driver. It is very polite about that. Where to?</p>', STOPS.filter(s => s !== here).map(s => `<button data-s="${s[0]}">${s[1]}</button>`).join('') + '<button class="b" data-x>I’ll walk</button>');
    all(env, '[data-s]').forEach(b => b.onclick = () => { env.close(); ride = { phase: 0, x: here[0] - 320, from: here[0], to: +b.dataset.s }; env.hold(true); env.note(660, .2, .05, 0, 'sine'); env.note(990, .3, .05, .18, 'sine'); });
  }
  function drive(dt, me, env) {
    if (!ride) return;
    const k = dt / 16.7, target = ride.phase === 0 ? ride.from : ride.to, d = target - ride.x, v = Math.min(Math.abs(d), Math.max(.8, Math.min(5, Math.abs(d) / 22)) * k);
    ride.x += Math.sign(d) * v; ride.dir = Math.sign(d) || ride.dir;
    if (ride.phase === 1) { me.x = ride.x; me.y = 392; }
    if (Math.abs(target - ride.x) < 1) { if (ride.phase === 0) { ride.phase = 1; env.note(520, .15, .05, 0, 'sine'); } else { me.x = ride.to; me.y = 394; me.d = 'd'; ride = null; env.hold(false); env.toast('“Mind the puddle,” says the pod, and leaves.'); } }
  }

  /* ---------- circuit puzzles ---------- */
  const NODES = [[300, 330], [640, 330], [1000, 330], [240, 436], [760, 446]];
  const DIR = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
  const rot = m => ((m << 1) | (m >> 3)) & 15;
  // some random trees have only two dead ends, so take the next seed until there is room for three lamps
  function make(seed, w, h) { let p, k = 0; do p = grow(seed + 101 * k++, w, h); while (p.sinks.length < 3); return p; }
  function grow(seed, w, h) {
    const n = w * h, sol = Array(n).fill(0), seen = Array(n).fill(false), src = (h >> 1) * w, depth = Array(n).fill(0), stack = [src]; let r = 0; seen[src] = true;
    while (stack.length) { const a = stack[stack.length - 1], x = a % w, y = a / w | 0, nb = DIR.filter(([dx, dy]) => x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < h && !seen[a + dx + dy * w]); if (!nb.length) { stack.pop(); continue; } const [dx, dy, me_, them] = nb[hs(seed, r++) * nb.length | 0], b = a + dx + dy * w; sol[a] |= me_; sol[b] |= them; seen[b] = true; depth[b] = depth[a] + 1; stack.push(b); }
    const leaves = sol.map((m, i) => i).filter(i => i !== src && [1, 2, 4, 8].includes(sol[i])).sort((a, b) => depth[b] - depth[a]), sinks = leaves.slice(0, 3);
    const cur = sol.map((m, i) => { let v = m; for (let t = hs(seed + 5, i) * 4 | 0; t > 0; t--) v = rot(v); return v; });
    const p = { w, h, sol, cur, src, sinks }; if (solved(p)) { let i = sinks[0]; p.cur[i] = rot(p.cur[i]); }
    return p;
  }
  function powered(p) {
    const on_ = new Set([p.src]), q = [p.src];
    while (q.length) { const a = q.pop(), x = a % p.w, y = a / p.w | 0; for (const [dx, dy, me_, them] of DIR) { const nx = x + dx, ny = y + dy, b = nx + ny * p.w; if (nx >= 0 && nx < p.w && ny >= 0 && ny < p.h && p.cur[a] & me_ && p.cur[b] & them && !on_.has(b)) { on_.add(b); q.push(b); } } }
    return on_;
  }
  const solved = p => { const s = powered(p); return p.sinks.every(i => s.has(i)); };
  const SIZE = [[4, 4], [4, 5], [5, 5], [5, 5], [5, 6]];
  let puz = null;
  function circuit(env, i, fault) {
    const key = i + ':' + (fault ? env.day : 'x');
    if (!puz || puz.key !== key) puz = { key, p: make(i * 37 + 11 + (fault ? env.day : 0), ...SIZE[i]) };
    const p = puz.p, S_ = 48, col = NEON[i];
    card(env, fault ? 'Brownout' : DISTRICTS[i][0], `<p>Tap a tile to turn it. Get power from the battery to all three lamps.</p><canvas id="pz" width="${p.w * S_}" height="${p.h * S_}" role="img" aria-label="Circuit puzzle" style="width:100%;max-width:${p.w * 62}px;display:block;margin:0 auto;border-radius:12px;touch-action:manipulation"></canvas><p id="pn" role="status"></p>`, '<button class="b" id="ph">Give me a hint</button><button class="b" data-x>Leave it</button>');
    const c = env.$('pz'), g = G(c);
    const paint_ = () => {
      const lit_ = powered(p); R(g, 0, 0, c.width, c.height, '#0e0b24');
      p.cur.forEach((m, k) => { const x = k % p.w * S_, y = (k / p.w | 0) * S_, live = lit_.has(k), w_ = live ? col : '#49507a'; R(g, x + 2, y + 2, S_ - 4, S_ - 4, live ? '#1d1a46' : '#171436'); DIR.forEach(([dx, dy, bit]) => { if (m & bit) { R(g, x + 20 + Math.min(0, dx) * 20, y + 20 + Math.min(0, dy) * 20, dx ? 28 : 8, dy ? 28 : 8, w_); } }); R(g, x + 17, y + 17, 14, 14, w_);
        if (k === p.src) { R(g, x + 10, y + 12, 28, 24, '#ffd36a'); R(g, x + 38, y + 19, 4, 10, '#ffd36a'); R(g, x + 25, y + 15, 4, 8, '#101028'); R(g, x + 19, y + 23, 10, 3, '#101028'); R(g, x + 19, y + 26, 4, 8, '#101028'); }
        if (p.sinks.includes(k)) { if (live) { g.globalCompositeOperation = 'lighter'; g.drawImage(glow(col), x - 12, y - 12, 72, 72); g.globalCompositeOperation = 'source-over'; } R(g, x + 13, y + 12, 22, 20, live ? '#ffffff' : '#2c2f55'); R(g, x + 17, y + 32, 14, 6, '#8a94b0'); R(g, x + 20, y + 18, 8, 8, live ? col : '#49507a'); }
      });
      env.$('pn').textContent = `${p.sinks.filter(k => lit_.has(k)).length} of 3 lamps lit.`;
    };
    const after = () => { paint_(); env.note(300 + powered(p).size * 30, .08, .04, 0, 'square'); if (!solved(p)) return; c.onclick = null; env.$('ph').disabled = true; [0, 4, 7, 12].forEach((n, k) => env.note(freq(64 + n), .5, .07, k * .12, 'triangle')); setTimeout(() => { if (env.$('pz') !== c) return; env.close(); puz = null; fixed(env, i, fault); }, 750); };
    c.onclick = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * p.w | 0, y = (e.clientY - r.top) / r.height * p.h | 0, k = x + y * p.w; if (k < 0 || k >= p.cur.length) return; p.cur[k] = rot(p.cur[k]); after(); };
    env.$('ph').onclick = () => { // set one tile right, starting near the battery
      const seenS = new Set([p.src]), q = [p.src]; while (q.length) { const a = q.shift(); if (p.cur[a] !== p.sol[a]) { p.cur[a] = p.sol[a]; return after(); } const x = a % p.w, y = a / p.w | 0; for (const [dx, dy, bit] of DIR) { const b = x + dx + (y + dy) * p.w; if (p.sol[a] & bit && !seenS.has(b)) { seenS.add(b); q.push(b); } } } };
    paint_();
  }
  let show = null, whaleShift = 0;
  const whaleAt = t => ((t * .016) % (W + 500)) - 250;
  function fixed(env, i, fault) {
    const s = st(env);
    if (fault) { s.fixed = env.day; s.sparks++; env.save(); env.toast(`Sorted. ${s.sparks} spark${s.sparks > 1 ? 's' : ''} collected.`); return; }
    s.bits |= 1 << i; env.save(); env.pub(); env.log('Powered up ' + DISTRICTS[i][0] + ' in Static Row');
    show = { i, t: performance.now() };
    if (i === 1) whaleShift = env.me.x - whaleAt(performance.now()); // so she swims into view as you watch
    for (let k = 0; k < 12; k++) env.note(freq(52 + [0, 7, 12, 16, 19, 24, 28, 31, 36, 31, 36, 43][k]), 1.4, .05, k * .11, 'sine');
  }
  const nextNode = env => [0, 1, 2, 3, 4].find(i => !on(env, i));
  const faultNode = env => level(env) === 5 && st(env).fixed !== env.day ? (env.day * 3) % 5 : -1;

  /* ---------- the Muse: an art machine whose picture takes over the big billboard ---------- */
  const MOOD = ['Calm', 'Joyful', 'Curious', 'Brave'], THING = ['Jellyfish', 'Fox', 'Moon', 'Heart', 'Rocket', 'Flower'], TONE = ['#3df2ff', '#ff4fd8', '#b8ff4a', '#ffb13b', '#a981ff'];
  const validArt = a => Array.isArray(a) && a.length === 4 && [4, 6, 5, 1000].every((m, i) => Number.isInteger(a[i]) && a[i] >= 0 && a[i] < m);
  function art(g, a, x, y, w, h, t) {
    const [m, o, c, seed] = a, col = TONE[c], cx = x + w / 2, cy = y + h / 2;
    for (let i = 0; i < 26; i++) { const sp = [.3, 1.4, .7, 2][m], px = x + ((hs(seed, i) * w + (m === 3 ? t / 30 * sp : Math.sin(t / 900 * sp + i) * 5)) % w + w) % w, py = y + ((hs(seed + 1, i) * h - (m === 1 ? t / 60 : 0)) % h + h) % h; R(g, px | 0, py | 0, 1 + (i % 7 === 0), 1 + (i % 7 === 0), i % 3 ? col : '#ffffff'); }
    const b = Math.sin(t / 600) * 2;
    if (o === 0) { for (let j = -8; j <= 0; j++) { const s = Math.sqrt(64 - j * j) | 0; R(g, cx - s, cy + j + b, s * 2, 1, col); } for (let k = -6; k <= 6; k += 3) for (let j = 1; j < 13; j++) R(g, cx + k + Math.sin(t / 250 + j / 2 + k) * 2 | 0, cy + j + b, 1, 1, col); }
    if (o === 1) { R(g, cx - 7, cy - 4 + b, 14, 10, col); R(g, cx - 8, cy - 10 + b, 4, 7, col); R(g, cx + 4, cy - 10 + b, 4, 7, col); R(g, cx - 4, cy + 6 + b, 8, 3, '#fff'); R(g, cx - 4, cy - 1 + b, 2, 2, '#101028'); R(g, cx + 2, cy - 1 + b, 2, 2, '#101028'); }
    if (o === 2) { for (let j = -10; j <= 10; j++) { const s = Math.sqrt(100 - j * j) | 0, cut = Math.sqrt(Math.max(0, 100 - j * j)) * .35 | 0; R(g, cx - s, cy + j + b, s + cut, 1, col); } }
    if (o === 3) { const z = 1 + Math.max(0, Math.sin(t / 250)) * .15; for (let j = -9; j <= 10; j++) for (let i = -11; i <= 11; i++) { const u = i / 9 / z, v = -j / 9 / z; if ((u * u + v * v - 1) ** 3 - u * u * v * v * v <= 0) R(g, cx + i, cy + j + b, 1, 1, col); } }
    if (o === 4) { R(g, cx - 4, cy - 8 + b, 8, 15, col); R(g, cx - 2, cy - 11 + b, 4, 3, col); R(g, cx - 2, cy - 4 + b, 4, 4, '#fff'); R(g, cx - 8, cy + 3 + b, 4, 6, col); R(g, cx + 4, cy + 3 + b, 4, 6, col); R(g, cx - 2, cy + 7 + b, 4, 3 + (t / 90 | 0) % 3, '#ffd36a'); }
    if (o === 5) { for (let k = 0; k < 6; k++) { const an = k / 6 * TAU + t / 1800; R(g, cx + Math.cos(an) * 7 - 3 | 0, cy + Math.sin(an) * 7 - 3 + b | 0, 6, 6, col); } R(g, cx - 3, cy - 3 + b, 6, 6, '#fff'); }
  }
  function muse(env, a) {
    const s = st(env); a ||= s.art ? [...s.art] : [0, 0, 0, env.day % 1000];
    card(env, 'The Muse', '<p>The city’s art machine. You choose, it dreams, the big screen shows it.</p><canvas id="mu" width="80" height="48" style="width:100%;image-rendering:pixelated;border-radius:12px;background:#0e0b24" aria-label="Your artwork"></canvas>', `<button class="b" id="m0">Mood: ${MOOD[a[0]]}</button><button class="b" id="m1">${THING[a[1]]}</button><button class="b" id="m2">Colour</button><button class="b" id="m3">Dream again</button><button id="mk">Put it on the big screen</button><button class="b" data-x>Not yet</button>`);
    const c = env.$('mu'), g = G(c); const loop = t => { if (env.$('mu') !== c || !c.offsetParent) return; R(g, 0, 0, 80, 48, '#0e0b24'); art(g, a, 0, 0, 80, 48, t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    env.$('m0').onclick = () => muse(env, [(a[0] + 1) % 4, a[1], a[2], a[3]]); env.$('m1').onclick = () => muse(env, [a[0], (a[1] + 1) % 6, a[2], a[3]]); env.$('m2').onclick = () => muse(env, [a[0], a[1], (a[2] + 1) % 5, a[3]]); env.$('m3').onclick = () => muse(env, [a[0], a[1], a[2], (a[3] + 137) % 1000]);
    env.$('mk').onclick = () => { s.art = [...a]; s.artAt = Date.now(); env.save(); env.pub(); env.close(); env.toast('Look up. That’s yours.'); };
  }

  /* ---------- the long wall ---------- */
  const PW = 24, PH = 12, INK = [null, '#ff4fd8', '#3df2ff', '#b8ff4a', '#ffb13b', '#ffffff'];
  const validPaint = p => typeof p === 'string' && p.length === PW * PH && /^[0-5]+$/.test(p);
  function wall(env, ink = 1) {
    const s = st(env); let px = validPaint(s.paint) ? [...s.paint] : Array(PW * PH).fill('0');
    card(env, 'The long wall', '<p>Paint with light. Drag your finger.</p><canvas id="wl" width="240" height="120" style="width:100%;border-radius:10px;touch-action:none;background:#141030" aria-label="Painting wall"></canvas><div class="sws" style="margin-top:8px">' + INK.map((k, i) => `<button class="swg" style="--c:${k || '#141030'}" data-k="${i}" aria-label="${i ? 'Colour ' + i : 'Rubber'}" aria-pressed="${ink === i}"></button>`).join('') + '</div>', '<button id="wd">Leave it up</button><button class="b" id="wc">Wipe it</button><button class="b" data-x>Back</button>');
    const c = env.$('wl'), g = G(c); let down = false;
    const show_ = () => { R(g, 0, 0, 240, 120, '#141030'); px.forEach((v, i) => +v && R(g, i % PW * 10 + 1, (i / PW | 0) * 10 + 1, 8, 8, INK[+v])); };
    const dot = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * PW | 0, y = (e.clientY - r.top) / r.height * PH | 0; if (x >= 0 && y >= 0 && x < PW && y < PH) { px[x + y * PW] = String(ink); show_(); } };
    c.onpointerdown = e => { down = true; c.setPointerCapture(e.pointerId); dot(e); }; c.onpointermove = e => down && dot(e); c.onpointerup = () => down = false;
    all(env, '[data-k]').forEach(b => b.onclick = () => { ink = +b.dataset.k; all(env, '[data-k]').forEach(q => q.setAttribute('aria-pressed', q === b)); });
    env.$('wc').onclick = () => { px.fill('0'); show_(); };
    env.$('wd').onclick = () => { s.paint = px.join(''); s.paintAt = Date.now(); env.save(); env.pub(); env.close(); env.toast('It glows.'); };
    show_();
  }

  /* ---------- recycling ---------- */
  const ITEMS = [['Bottle', 0], ['Tin can', 1], ['Banana skin', 2], ['Old circuit board', 3], ['Noodle pot (card)', 2], ['Drinks carton', 0], ['Bent fork', 1], ['Tea leaves', 2], ['Dead battery', 3], ['Yoghurt tub', 0], ['Bike chain', 1], ['Broken earbud', 3]];
  const BINS = [['Plastic', '#3df2ff'], ['Metal', '#c8d2e8'], ['Compost', '#b8ff4a'], ['E-waste', '#ffb13b']];
  const BECOMES = ['a new arm for somebody', 'part of a pod door', 'soil for the roof gardens', 'the insides of a street lamp'];
  function sort(env, n = 0, right = 0, seq, note = '') {
    seq ||= [...ITEMS].sort(() => Math.random() - .5).slice(0, 8);
    if (n === 8) { const s = st(env); s.sorted += right; env.save(); card(env, 'The Loop', `<p class="lead">${right} of 8 in the right place.</p><p>The city has re-made ${s.sorted} things with your help.</p>`, '<button id="ag">Another load</button><button class="b" data-x>Done</button>'); env.$('ag').onclick = () => sort(env); return; }
    const [name, bin] = seq[n];
    card(env, 'The Loop', `<p role="status">${note || 'Nothing here is rubbish. It just needs the right door.'}</p><p class="lead" style="text-align:center">${name}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${BINS.map(([b, k], i) => `<button data-b="${i}" style="min-height:56px;border:3px solid ${k};background:#141030;color:#fff;border-radius:12px;font:700 17px Gabarito,sans-serif">${b}</button>`).join('')}</div>`, '<button class="b" data-x>Stop</button>');
    all(env, '[data-b]').forEach(b => b.onclick = () => { const ok = +b.dataset.b === bin; env.note(ok ? 880 : 180, .15, .06, 0, ok ? 'sine' : 'square'); sort(env, n + 1, right + ok, seq, ok ? `Yes. That becomes ${BECOMES[bin]}.` : `${name} goes in ${BINS[bin][0]}.`); });
  }

  /* ---------- noodles, records, and the pet workshop ---------- */
  const BASE = ['Miso broth', 'Chilli broth', 'Ginger broth'], NOOD = ['Ramen', 'Udon', 'Glass noodles'], TOP = ['Roof-garden greens', 'Printed mushroom', 'Jammy egg', 'Sea lettuce'];
  const bowlArt = (a, t = 0) => mk(48, 36, g => { for (let y = 0; y < 14; y++) R(g, 6 + y, 18 + y, 36 - y * 2, 1, y < 2 ? '#3df2ff' : '#e8ecf8'); R(g, 8, 15, 32, 4, ['#e0b060', '#d8502c', '#e8d890'][a[0]]); for (let i = 0; i < 9; i++) R(g, 9 + i * 3, 14 + i % 3, 2, a[1] === 1 ? 3 : 1, a[1] === 2 ? '#d8f4ff' : '#ffe9a0'); if (a[2] === 0) for (let i = 0; i < 5; i++) R(g, 14 + i * 4, 11 + i % 2 * 2, 4, 3, '#3fd08a'); if (a[2] === 1) { R(g, 18, 10, 11, 4, '#b07450'); R(g, 22, 14, 3, 2, '#f0e0c8'); } if (a[2] === 2) { R(g, 19, 11, 11, 7, '#ffffff'); R(g, 22, 13, 5, 3, '#ffb13b'); } if (a[2] === 3) for (let i = 0; i < 6; i++) R(g, 12 + i * 4, 9 + i % 3, 2, 7, '#2f8a78'); });
  function noodles(env, a = [0, 0, 0]) {
    card(env, 'Ohm’s noodle counter', `<div style="text-align:center">${img(bowlArt(a), 5, 'Your bowl')}</div>`, `<button class="b" id="n0">${BASE[a[0]]}</button><button class="b" id="n1">${NOOD[a[1]]}</button><button class="b" id="n2">${TOP[a[2]]}</button><button id="ne">Slurp</button><button class="b" data-x>Not hungry</button>`);
    env.$('n0').onclick = () => noodles(env, [(a[0] + 1) % 3, a[1], a[2]]); env.$('n1').onclick = () => noodles(env, [a[0], (a[1] + 1) % 3, a[2]]); env.$('n2').onclick = () => noodles(env, [a[0], a[1], (a[2] + 1) % 4]);
    env.$('ne').onclick = () => { st(env).bowl = a; env.save(); env.close(); env.say('Ohm', `${BASE[a[0]]}, ${NOOD[a[1]].toLowerCase()}, ${TOP[a[2]].toLowerCase()}. I have logged this as ${pickOf(['bold', 'wise', 'a cry for help, the good kind', 'exactly right'], a[0] + a[1] * 2 + a[2] + env.day)}.`, [['Thank you, Ohm']]); };
  }
  // synth records, written for this street
  const TRACKS = [['Rainlight', .2, [45, 41, 48, 43], [0, 7, 12, 16, 12, 7, 19, 12]], ['Night Tram', .16, [40, 40, 43, 45], [0, 12, 7, 12, 15, 12, 7, 3]], ['Gigabyte’s Song', .3, [48, 52, 45, 50], [12, 16, 19, 23, 19, 16, 12, 7]]];
  function records(env) {
    const s = st(env);
    card(env, 'Dead Wax', `<p>${s.track >= 0 ? `On the speakers: <b>${TRACKS[s.track][0]}</b>.` : 'Pick a record. It follows you down the street.'}</p><div class="btns">${TRACKS.map((t, i) => `<button class="b" data-t="${i}" aria-pressed="${s.track === i}">${t[0]}</button>`).join('')}</div>`, '<button class="b" id="tq">Quiet</button><button data-x>Done</button>');
    all(env, '[data-t]').forEach(b => b.onclick = () => { s.track = +b.dataset.t; env.save(); env.close(); env.toast(`Now playing: ${TRACKS[s.track][0]}.`); });
    env.$('tq').onclick = () => { s.track = -1; env.save(); env.close(); };
  }
  function workshop(env, a) {
    const s = st(env); a ||= s.pet ? [...s.pet] : [0, 0, 0];
    card(env, 'Build a companion', `<div style="text-align:center">${img(petArt(a), 7, 'Your companion')}</div><p>Printed from last week’s bottles. It will follow you round Static Row.</p>`, `<button class="b" id="w0">${PETKIND[a[0]]}</button><button class="b" id="w1">Colour</button><button class="b" id="w2">${PETBIT[a[2]]}</button><button id="wk">Switch it on</button><button class="b" data-x>Not yet</button>`);
    env.$('w0').onclick = () => workshop(env, [(a[0] + 1) % 4, a[1], a[2]]); env.$('w1').onclick = () => workshop(env, [a[0], (a[1] + 1) % 5, a[2]]); env.$('w2').onclick = () => workshop(env, [a[0], a[1], (a[2] + 1) % 3]);
    env.$('wk').onclick = () => { s.pet = [...a]; env.save(); env.pub(); env.close(); trail.length = 0; [0, 4, 7].forEach((n, k) => env.note(freq(76 + n), .2, .05, k * .09, 'square')); env.toast('It blinks, finds you, and decides you’ll do.'); };
  }

  /* ---------- the three interiors ---------- */
  const DOORAT = { c_noodle: [164, 312], c_wax: [406, 312], c_lab: [664, 312] };
  const NAME = { c_noodle: 'In the noodle bar', c_wax: 'In Dead Wax', c_lab: 'In Patchwork' };
  const mkRoom = (paper, floor, items, sp, people) => { const bg = room(12, 10, paper, floor, 0), g = G(bg), th = [], sol = []; items.forEach(([im, x, y, flat]) => { if (flat) return g.drawImage(im, x, y); th.push({ img: im, x, y: y + im.height }); sol.push([x + 3, y + im.height - 14, x + im.width - 3, y + im.height + 1]); }); return { room: 1, w: 12, h: 10, bg, th, sol, sp, L: [], npc: people.map(p => ({ ...p, own: 1 })) }; };
  const counter = mk(96, 28, g => { R(g, 1, 4, 94, 23, '#2c2f62'); R(g, 1, 1, 94, 5, '#8a94c8'); R(g, 1, 7, 94, 2, '#ff4fd8'); for (let x = 8; x < 92; x += 14) R(g, x, 13, 8, 10, '#1c1e44'); });
  const pots = mk(70, 22, g => { R(g, 0, 18, 70, 3, '#8a94c8'); for (let i = 0; i < 5; i++) { R(g, 3 + i * 14, 6, 10, 12, '#c8d2e8'); R(g, 2 + i * 14, 4, 12, 3, '#8a94b0'); R(g, 5 + i * 14, 10, 6, 2, NEON[i]); } });
  const rack = mk(40, 30, g => { R(g, 1, 6, 38, 23, '#3a2a5a'); for (let i = 0; i < 11; i++) { R(g, 3 + i * 3, 2 + i % 3, 3, 16, pickOf(NEON, i)); R(g, 3 + i * 3, 2 + i % 3, 1, 16, '#ffffff55'); } R(g, 1, 16, 38, 13, '#54406b'); R(g, 3, 20, 34, 1, '#8a6aa8'); });
  const deck = mk(44, 30, g => { R(g, 2, 10, 40, 19, '#22254a'); R(g, 2, 10, 40, 2, '#3df2ff'); for (let y = -7; y <= 7; y++) { const s = Math.sqrt(49 - y * y) | 0; R(g, 16 - s, 19 + y, s * 2, 1, y % 3 ? '#0a0818' : '#2a2440'); } R(g, 14, 17, 4, 4, '#ff4fd8'); R(g, 30, 14, 2, 10, '#c8d2e8'); R(g, 34, 22, 5, 4, '#b8ff4a'); });
  const bench_ = mk(60, 30, g => { R(g, 1, 10, 58, 6, '#8a94c8'); R(g, 4, 16, 4, 13, '#39406a'); R(g, 52, 16, 4, 13, '#39406a'); R(g, 8, 3, 12, 7, '#c8d2e8'); R(g, 10, 5, 3, 3, '#3df2ff'); R(g, 28, 6, 8, 4, '#ff8a3c'); R(g, 44, 2, 2, 9, '#ffb13b'); });
  const printer = mk(34, 42, g => { R(g, 2, 2, 30, 39, '#2c2f62'); R(g, 6, 8, 22, 18, '#101028'); R(g, 6, 8, 22, 2, '#b8ff4a'); R(g, 12, 18, 10, 8, '#b8ff4a88'); R(g, 8, 31, 4, 4, '#ff4fd8'); R(g, 16, 31, 4, 4, '#3df2ff'); });
  let rooms_;
  function rooms(env) {
    if (rooms_) return rooms_;
    const out = { x: 96, y: 152, l: 'Back out into the rain', f: () => env.go('city') };
    return rooms_ = {
      c_noodle: mkRoom('#3a1f52', '#3c3f70', [[pots, 14, 26, 1], [counter, 80, 76], [F.plant, 8, 118]], [out, { x: 128, y: 120, l: 'Build a bowl', f: () => noodles(env), far: 40 }, { x: 40, y: 96, l: 'Talk to Ohm', f: () => env.say('Ohm', pickOf(['Welcome. The broth has been on since the last brownout.', 'I cannot taste. Customers report that I am doing well.', 'Bowls go in the Loop after. Everything goes somewhere.'], env.day), [['Good to know']]), far: 30 }], []),
      c_wax: mkRoom('#1f2a52', '#4a3a6a', [[rack, 12, 36], [rack, 58, 36], [deck, 138, 76]], [out, { x: 160, y: 122, l: 'Put a record on', f: () => records(env), far: 36 }, { x: 80, y: 96, l: 'Talk to Juno', f: () => env.say('Juno', pickOf(['Vinyl. Six hundred years old or thereabouts. Still scratches.', 'Gigabyte’s Song is the one the whale likes. Don’t ask how I know.', 'Take a record with you. The whole street can hear it, if it’s your street.'], env.day), [['Nice one']]), far: 34 }], [{ n: 'Juno', x: 112, y: 92 }]),
      c_lab: mkRoom('#1f3a44', '#3c4a6a', [[printer, 150, 22], [bench_, 16, 80], [F.plant, 164, 122]], [out, { x: 48, y: 126, l: 'Build a companion', f: () => workshop(env), far: 36 }, { x: 116, y: 96, l: 'Talk to Patch', f: () => env.say('Patch', pickOf(['Nothing leaves here new. Everything leaves here better.', 'The eye’s for soldering. Also for winking, but mainly soldering.', 'Bolt came in with two legs. Left with four. Very smug about it.'], env.day), [['Cheers']]), far: 34 }], [{ n: 'Patch', x: 126, y: 90 }])
    };
  }
  function decorate(g, id) {
    if (!['c_noodle', 'c_wax', 'c_lab'].includes(id)) return; const t = performance.now(), col = id === 'c_noodle' ? '#ff4fd8' : id === 'c_wax' ? '#3df2ff' : '#b8ff4a';
    for (let x = 4; x < 188; x += 2) R(g, x, 6 + Math.round(Math.sin(x / 30)), 2, 2, (x / 2 - t / 90 | 0) % 14 < 9 ? col : sh(col, .4));
    const sign = id === 'c_noodle' ? 'HOT NOODLES' : id === 'c_wax' ? 'DEAD WAX' : 'PATCHWORK'; R(g, 96 - sign.length * 4 - 4, 11, sign.length * 8 + 7, 14, '#0a0818'); text(g, sign, 96 - sign.length * 4, 13, (t / 700 | 0) % 9 ? col : '#ffffff', 2);
    if (id === 'c_noodle') { g.drawImage(ROBOT.Ohm, 40 - 9, 76 - 30 + (t / 500 | 0) % 2); for (let i = 0; i < 9; i++) R(g, 126 + Math.sin(t / 300 + i) * 4 | 0, 74 - (t / 40 + i * 7) % 24 | 0, 2, 2, '#ffffff55'); }
    if (id === 'c_lab') R(g, 162, 30 + (t / 60 | 0) % 14, 10, 1, '#ffffff');
  }

  /* ---------- what you can do on the street ---------- */
  function spots(env) {
    if (ride) return [];
    const s = [
      { id: 'd:c_noodle', x: 164, y: 308, l: 'Go into the noodle bar' }, { id: 'd:c_wax', x: 406, y: 308, l: 'Go into Dead Wax' }, { id: 'd:c_lab', x: 664, y: 308, l: 'Go into Patchwork' },
      { id: 'pad', x: 40, y: 410, l: 'Call the snowman', far: 28 }, ...STOPS.map(([x]) => ({ id: 'hail', x, y: 340, l: 'Hail a pod', far: 24 })),
      { id: 'muse', x: 852, y: 400, l: 'Use the Muse', far: 30 }, { id: 'wall', x: 990, y: 406, l: 'Paint the long wall', far: 36 }, { id: 'loop', x: 1270, y: 440, l: 'Feed the Loop', far: 30 },
      { id: 'sky', x: 520, y: 456, l: 'Lie back and watch the sky', far: 28 }, { id: 'board', x: 430, y: 402, l: 'Read the city board', far: 26 },
      ...npcs.map(n => ({ id: 'talk:' + n.n, x: n.x, y: n.y + 4, l: 'Talk to ' + n.n, far: 24 })),
      { id: 'dog', x: dog.x, y: dog.y + 3, l: 'Fuss Bolt', far: 22 }, ...CATS.map(([x, y]) => ({ id: 'cat', x, y: y + 16, l: 'Stroke the cybercat', far: 22 }))
    ];
    const n = nextNode(env), f = faultNode(env);
    NODES.forEach(([x, y], i) => { if (i === n || i === f) s.push({ id: 'node:' + i, x, y: y + 6, l: i === f ? 'Mend the brownout' : 'Fix circuit ' + (i + 1), far: 28, pr: -1 }); else s.push({ id: 'box:' + i, x, y: y + 6, l: 'Look at junction box ' + (i + 1), far: 22 }); });
    return s;
  }
  let watching = 0;
  function board(env) {
    const s = st(env), n = nextNode(env);
    card(env, 'Static Row city board', `<h3>Power the city</h3><p>${level(env)} of 5 districts are on. What either of you fixes stays fixed for both.</p><ul style="padding-left:20px">${DISTRICTS.map(([d, w], i) => `<li>${on(env, i) ? '<b>On:</b> ' : i === n ? '<b>Next:</b> ' : ''}<b>${d}.</b> ${w}</li>`).join('')}</ul>${level(env) === 5 ? `<p>All lit. Each day one box browns out. Sparks collected: ${s.sparks}.</p>` : '<p>Follow the pink arrow to the next junction box.</p>'}<h3>Also today</h3><p>${pickOf(['Repair café at Patchwork. Bring anything that squeaks.', 'Roof gardens need compost. The Loop is hungry.', 'The Muse is taking requests. The big screen is yours.', 'Gigabyte was seen near the towers. Look up.', 'Pod 3 has learnt a new joke. Be patient with it.'], env.day)}</p>`, '<button data-x>Close</button>');
  }
  function use(id, env) {
    if (id.startsWith('d:')) env.go(id.slice(2));
    else if (id.startsWith('talk:')) talk(id.slice(5), env);
    else if (id.startsWith('node:')) { const i = +id.slice(5); circuit(env, i, on(env, i)); }
    else if (id.startsWith('box:')) { const i = +id.slice(4); env.say('You', on(env, i) ? `${DISTRICTS[i][0]} is humming nicely.` : `Box ${i + 1} is waiting its turn. Box ${nextNode(env) + 1} comes first.`); }
    else if (id === 'hail') hail(env); else if (id === 'muse') muse(env); else if (id === 'wall') wall(env); else if (id === 'loop') sort(env); else if (id === 'board') board(env);
    else if (id === 'sky') { watching = performance.now() + 9000; env.toast('You lie back on the warm paving. Rain ticks on the awning.'); }
    else if (id === 'pad') env.say('You', 'You whistle the tune. Somewhere far off, something white and round looks up.', [['Fly back to the fayre', () => env.go('fayre')], ['Stay a while']]);
    else if (id === 'dog') { dog.follow = performance.now() + 30000; env.note(660, .08, .06, 0, 'square'); env.note(880, .1, .06, .1, 'square'); env.toast('Bolt’s tail goes like a fan. He’s coming with you.'); }
    else if (id === 'cat') { [0, 1, 2, 3].forEach(k => env.note(70, .12, .06, k * .11, 'sawtooth')); env.toast(pickOf(['It purrs at 60 hertz.', 'Its eyes go from green to heart shapes, or you imagine it.', 'It allows exactly this much.'], env.me.x | 0)); }
  }

  /* ---------- moving things and music ---------- */
  let beat = -1, ball = null, throws = 0;
  // a ball or a stick, both made of light; Bolt doesn't mind which
  function throwBall(me, env) {
    if (ball || ride) return;
    const [vx, vy] = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[me.d] || [1, 0]; let x = me.x, y = me.y;
    for (let n = 8; n <= 130; n += 8) { const nx = me.x + vx * n, ny = me.y + vy * n * .8; if (free(nx, ny)) { x = nx; y = ny; } }
    if (Math.hypot(x - me.x, y - me.y) < 40) for (let n = 8; n <= 130; n += 8) { const nx = me.x - vx * n, ny = me.y - vy * n * .8; if (free(nx, ny)) { x = nx; y = ny; } }
    ball = { x0: me.x, y0: me.y - 20, x1: x, y1: y, x: me.x, y: me.y - 20, z: 0, t: performance.now(), st: 0, stick: throws++ % 2 };
    if (Math.hypot(dog.x - me.x, dog.y - me.y) > 160) { dog.x = me.x - 40; dog.y = me.y; }
    env.note(520, .1, .05, 0, 'triangle'); env.note(780, .14, .05, .08, 'triangle');
  }
  function step(dt, me, env) {
    const k = dt / 16.7, now = performance.now();
    drive(dt, me, env);
    for (const q of npcs) if (q.way) { const p = q.way[q.i], dx = p[0] - q.x; q.m = 0; if (Math.abs(dx) < 3) q.i = (q.i + 1) % q.way.length; else if (Math.hypot(me.x - q.x, me.y - q.y) > 26) { q.x += Math.sign(dx) * q.v * k; q.m = 1; q.d = dx < 0 ? 'l' : 'r'; } }
    // Bolt trots about, or after you
    let tx = dog.tx, ty = dog.ty;
    if (ball) {
      const q = clamp_((now - ball.t) / 800, 0, 1); ball.x = ball.x0 + (ball.x1 - ball.x0) * q; ball.y = ball.y0 + (ball.y1 - ball.y0) * q; ball.z = Math.sin(q * Math.PI) * 46;
      if (ball.st === 0 && q === 1) ball.st = 1;
      if (now - ball.t > 250) { if (ball.st === 2) { tx = me.x; ty = me.y + 3; } else { tx = ball.x1; ty = ball.y1; } }
      const near_ = Math.hypot(tx - dog.x, ty - dog.y);
      if (ball.st === 1 && near_ < 6) { ball.st = 2; env.note(880, .08, .05, 0, 'square'); }
      else if (ball.st === 2 && near_ < 18) { ball = null; const s = st(env); s.fetch = (s.fetch || 0) + 1; env.save(); dog.follow = now + 30000; env.note(660, .08, .06, 0, 'square'); env.note(990, .1, .06, .1, 'square'); env.toast(s.fetch === 1 ? 'Bolt brings it back and beeps. Again?' : `${s.fetch} fetches. His tail is overheating.`); }
    } else if (dog.follow > now) { tx = me.x - 22; ty = me.y + 3; } else if ((dog.wait -= dt) < 0) { dog.wait = 2000 + Math.random() * 3000; dog.tx = 300 + Math.random() * 300; dog.ty = 400 + Math.random() * 56; }
    const dx = tx - dog.x, dy = ty - dog.y, d = Math.hypot(dx, dy); dog.m = d > 4; if (dog.m) { const v = Math.min(d, (ball ? 3.2 : dog.follow > now ? 1.7 : .7) * k); dog.x += dx / d * v; dog.y += dy / d * v; dog.f = dx > 0; }
    const last = trail[trail.length - 1]; if (!last || Math.hypot(me.x - last[0], me.y - last[1]) > 4) { trail.push([me.x, me.y]); if (trail.length > 9) trail.shift(); }
    for (const p of passing) { const stop = Math.abs(me.y - 364) < 24 && (p.v > 0 ? me.x - p.x > 0 && me.x - p.x < 60 : p.x - me.x > 0 && p.x - me.x < 60); if (!stop) p.x += p.v * k; if (p.x > W + 300) p.x = -300; if (p.x < -300) p.x = W + 300; }
    music(env);
  }
  function music(env) {
    const now = performance.now(), s0 = st(env);
    if (s0.track === 3) { // a loop from the Commons: your own, or a friend's newer one
      const all_ = [s0.beat, ...env.others.map(p => p[11])].filter(b => b && b[0]).sort((x, y) => y[0] - x[0])[0], i = now / 210 | 0;
      if (all_ && i !== beat) { beat = i; for (let r = 0; r < 4; r++) if (all_[1] >>> (r * 8 + i % 8) & 1) SHOPS.hit(env, r, i % 8); }
      if (all_) return;
    }
    // the street's own music
    const s = s0, pickd = s.track >= 0 && s.track < 3, tr = TRACKS[pickd ? s.track : 0], quiet = !pickd, i = now / 1000 / tr[1] | 0;
    if (i !== beat) { beat = i; const bar = (i / 8 | 0) % 4, root = tr[2][bar], n = tr[3][i % 8], v = quiet ? .016 : .045, lv = level(env);
      if (quiet ? lv > 0 && i % 2 === 0 : true) env.note(freq(root + 24 + n), tr[1] * 1.6, v * (.5 + lv * .12), 0, 'triangle');
      if (i % 8 === 0) { env.note(freq(root), tr[1] * 8, v * 1.3, 0, 'sine'); env.note(freq(root + 7), tr[1] * 8, v * .6, 0, 'sine'); env.note(freq(root + 16), tr[1] * 7, v * .25, 0, 'sawtooth'); }
      if (!quiet && i % 4 === 0) env.note(55, .12, .09, 0, 'sine'); if (!quiet && i % 4 === 2) env.note(3200, .05, .008, 0, 'square'); }
  }

  /* ---------- drawing ---------- */
  const GLOW_ = [null, '#3df2ff', '#ff4fd8', '#b8ff4a', '#ffb13b', '#ffffff'];
  const validWear = w => Array.isArray(w) && w.length === 2 && w.every(v => Number.isInteger(v) && v >= 0 && v < 6);
  function wear(g, x, y, d, w) {
    if (!validWear(w)) return; x = Math.round(x); y = Math.round(y);
    if (w[0] && d !== 'u') { const k = GLOW_[w[0]]; R(g, d === 'l' ? x - 5 : d === 'r' ? x : x - 4, y - 23, d === 'd' || !d ? 8 : 5, 2, k); R(g, d === 'r' ? x + 3 : x - 3, y - 23, 2, 1, '#ffffff'); }
    if (w[1]) { const k = GLOW_[w[1]]; R(g, x - 6, y - 2, 4, 2, k); R(g, x + 2, y - 2, 4, 2, k); g.globalAlpha = .35; R(g, x - 9, y, 18, 2, k); g.globalAlpha = 1; }
  }
  const HOLO = [
    [163, 92, '#ff4fd8', (g, t) => { for (let y = 0; y < 9; y++) R(g, 6 + y, 17 + y, 24 - y * 2, 1, '#fff'); R(g, 6, 15, 24, 2, '#fff'); for (let i = 0; i < 3; i++) for (let y = 0; y < 9; y++) R(g, 12 + i * 6 + Math.sin(t / 200 + y / 2 + i) * 2 | 0, 4 + y, 2, 1, '#fff'); }],
    [406, 104, '#3df2ff', (g, t) => { for (let y = -13; y <= 13; y++) { const s = Math.sqrt(169 - y * y) | 0; if (y % 3) R(g, 18 - s, 15 + y, s * 2, 1, '#fff'); } g.clearRect(15, 12, 6, 6); const a = t / 300; R(g, 18 + Math.cos(a) * 9 - 2 | 0, 15 + Math.sin(a) * 9 - 2 | 0, 4, 4, '#fff'); }],
    [1035, 70, '#ffb13b', (g, t) => { for (let y = -8; y <= 8; y++) { const s = Math.sqrt(64 - y * y) | 0; R(g, 18 - s, 15 + y, s * 2, 1, '#fff'); } for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = Math.cos(a) * 16, y = Math.sin(a) * 5 + x * .3; if (Math.sin(a) > 0 || Math.abs(x) > 8) R(g, 18 + x | 0, 15 + y | 0, 2, 1, '#fff'); } const b = t / 500; R(g, 18 + Math.cos(b) * 17 - 1 | 0, 15 + Math.sin(b) * 9 - 1 | 0, 3, 3, '#fff'); }],
    [654, 96, '#b8ff4a', (g, t) => { const b = Math.sin(t / 250) * 2 | 0; R(g, 12, 9 + b, 12, 12, '#fff'); R(g, 12, 3 + b, 3, 7, '#fff'); R(g, 21, 3 + b, 3, 7, '#fff'); g.clearRect(15, 13 + b, 2, 2); g.clearRect(20, 13 + b, 2, 2); R(g, 7, 22 + b, 22, 2, '#fff'); }]
  ];
  let hc;
  function holos(X, S2, P, t, amount) {
    hc ||= cv(36, 30); const g = G(hc);
    HOLO.forEach(([x, y, col, fn], i) => {
      const [sx, sy] = S2(x, y + Math.sin(t / 900 + i * 2) * 3); if (sx < -60 * P || sx > X.canvas.width + 60 * P) return;
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 36, 30); fn(g, t); g.globalCompositeOperation = 'source-in'; R(g, 0, 0, 36, 30, col); g.globalCompositeOperation = 'destination-out'; for (let k = (t / 90 | 0) % 3; k < 30; k += 3) R(g, 0, k, 36, 1, '#0008'); g.globalCompositeOperation = 'source-over';
      const wide = Math.abs(Math.cos(t / 1300 + i)) * .5 + .5, w_ = 36 * 1.25 * P * wide, on_ = amount * (hs(i, t / 110 | 0) > .03 ? .9 : .35);
      X.globalCompositeOperation = 'lighter'; X.imageSmoothingEnabled = false; X.globalAlpha = on_; X.drawImage(hc, sx - w_ / 2, sy - 18 * P, w_, 30 * 1.25 * P); X.globalAlpha = on_ * .14; X.fillStyle = col; X.beginPath(); X.moveTo(sx - 2 * P, sy + 40 * P); X.lineTo(sx + 2 * P, sy + 40 * P); X.lineTo(sx + w_ / 2, sy + 16 * P); X.lineTo(sx - w_ / 2, sy + 16 * P); X.fill();
    });
    X.imageSmoothingEnabled = true; X.globalAlpha = 1;
  }
  // the whale is drawn once as a clean silhouette, then rippled column by column as she swims
  let WH;
  function whaleSprite(col) {
    const c = cv(150, 70), g = G(c);
    const shape = () => { g.beginPath(); g.moveTo(146, 33); g.bezierCurveTo(146, 16, 118, 10, 94, 12); g.bezierCurveTo(66, 14, 46, 24, 24, 31); g.lineTo(16, 30); g.bezierCurveTo(12, 20, 6, 15, 1, 14); g.bezierCurveTo(4, 24, 6, 29, 11, 33); g.bezierCurveTo(6, 37, 3, 43, 1, 52); g.bezierCurveTo(9, 49, 14, 43, 18, 37); g.lineTo(26, 37); g.bezierCurveTo(52, 44, 74, 53, 102, 52); g.bezierCurveTo(128, 51, 146, 44, 146, 33); g.closePath(); };
    shape(); const gr = g.createLinearGradient(0, 10, 0, 54); gr.addColorStop(0, col + 'e6'); gr.addColorStop(.6, col + '66'); gr.addColorStop(1, '#ff8ad0aa'); g.fillStyle = gr; g.fill();
    g.strokeStyle = '#e8ffff'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = '#e8ffffaa'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(143 - i * 3, 39 + i * 2.6); g.quadraticCurveTo(115, 42 + i * 3, 74 + i * 7, 44 + i * 1.6); g.stroke(); }
    g.beginPath(); g.moveTo(142, 36); g.quadraticCurveTo(122, 41, 106, 36); g.lineWidth = 2; g.stroke();
    g.beginPath(); g.moveTo(92, 42); g.bezierCurveTo(84, 54, 72, 66, 56, 68); g.bezierCurveTo(64, 58, 70, 48, 76, 40); g.closePath(); g.fillStyle = col + 'cc'; g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.fillRect(114, 29, 6, 6); g.fillStyle = '#0a0818'; g.fillRect(117, 30, 3, 4);
    for (let i = 0; i < 26; i++) { g.fillStyle = '#ffffff'; g.fillRect(34 + hs(i, 71) * 80 | 0, 17 + hs(i, 72) * 18 | 0, 1, 1); }
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#0005'; for (let y = 0; y < 70; y += 4) g.fillRect(0, y, 150, 1); g.globalCompositeOperation = 'source-over';
    return c;
  }
  function whale(X, x, y, z, t, col, alpha) {
    WH ||= whaleSprite(col);
    X.imageSmoothingEnabled = false;
    for (let i = 0; i < 150; i += 2) { const u = 1 - i / 150, wave = Math.sin(t / 520 + i / 34) * u * u * 7; X.globalAlpha = alpha * (hs(i, t / 130 | 0) > .012 ? .92 : .3); X.drawImage(WH, i, 0, 2, 70, x + (i - 75) * z, y + (wave - 35) * z, 2 * z + 1, 70 * z); }
    X.globalAlpha = 1;
  }
  let camY = null;
  // ctx: the game's screen, its low-res buffer and camera, plus a way to add the players to the depth sort
  function render(o, env) {
    const { X, C, WC, t, P, vw, vh, me, dt, still, people } = o, w = world(), g = G(WC), now = performance.now(), L = level(env), showing = show && now - show.t < 5200 ? show : null;
    const tx = clamp_(me.x - vw / 2, 0, Math.max(0, W - vw + 1)); let ty = clamp_(me.y - vh * .8, -80, HH - vh + 1);
    if (showing || now < watching) ty = Math.min(ty, -70);
    if (!o.cam.set) { o.cam.x = tx; o.cam.y = ty; o.cam.set = 1; }
    const e = 1 - Math.pow(.92, dt / 16.7); o.cam.x += (tx - o.cam.x) * e; o.cam.y += (ty - o.cam.y) * e; const cam = o.cam, cx = Math.floor(cam.x), cy = Math.floor(cam.y);
    // power for a district fades in while the camera watches
    const amt = i => !on(env, i) ? 0 : showing && showing.i === i ? clamp_((now - showing.t - 700) / 1800, 0, 1) : 1;
    const a0 = amt(0), a1 = amt(1), a2 = amt(2), a3 = amt(3), a4 = amt(4);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false;
    const sky = g.createLinearGradient(0, -cy, 0, 300 - cy); sky.addColorStop(0, '#07051c'); sky.addColorStop(.55, '#2a1152'); sky.addColorStop(1, L > 2 ? '#d0447e' : '#8a2f6e'); g.fillStyle = sky; g.fillRect(0, 0, vw, vh);
    for (let i = 0; i < 110; i++) { const x = (hs(i, 61) * 1200 - cam.x * .05) % vw, y = hs(i, 62) * 190 - cy; if ((t / 600 + i | 0) % 6) R(g, x < 0 ? x + vw : x | 0, y | 0, 1, 1, '#c8c0ff'); }
    // ringed planet
    { const mx = 250 - cam.x * .08 | 0, my = 62 - cy; for (let j = -17; j <= 17; j++) { const s = Math.sqrt(289 - j * j) | 0; R(g, mx - s, my + j, s * 2, 1, j % 7 === 0 ? '#ffb1d8' : '#ff8ac0'); } for (let i = -28; i <= 28; i++) R(g, mx + i, my + i * .22 | 0, 2, 1, Math.abs(i) < 17 && i < 0 ? '#ff8ac0' : '#ffe0f4'); }
    // somebody's constellation, from Orbit
    { const v = [st(env).cons, ...env.others.map(p => p[10])].filter(SHOPS.validCons).sort((a, b) => b[0] - a[0])[0]; if (v) { const ox = clamp_(330 - cam.x * .25, 2, vw - 128) | 0, oy = 34 - cy; g.save(); SHOPS.constellation(g, v, ox, oy); g.restore(); text(g, SHOPS.consName(v), ox + 12, oy + 66, '#8feaff'); } }
    // aurora
    if (a4) for (let x = 0; x < vw; x += 2) { const q = (x + cam.x * .1) / 46, y = 40 + Math.sin(q + t / 1900) * 18 + Math.sin(q * 2.3 - t / 1300) * 9 - cy; g.globalAlpha = .2 * a4; R(g, x, y | 0, 2, 26, '#3dffb0'); g.globalAlpha = .12 * a4; R(g, x, y - 12 | 0, 2, 14, '#a981ff'); }
    g.globalAlpha = 1;
    for (const [layer, p, y] of [[w.far, .15, 108], [w.mid, .38, 130]]) { const ox = Math.round(-cam.x * p); g.drawImage(layer.c, ox, y - cy); g.globalAlpha = .3 + .7 * a0; g.drawImage(layer.l, ox, y - cy); g.globalAlpha = 1; }
    // the sky lanes: little lights far off, always one or two brave ones
    const lanes = 2 + Math.round(a2 * 16);
    for (let i = 0; i < lanes; i++) { const dir = i % 2 ? 1 : -1, sp = .03 + hs(i, 4) * .06, x = ((hs(i, 5) * (vw + 300) + dir * t * sp) % (vw + 300) + vw + 300) % (vw + 300) - 150, y = 70 + (i * 29 % 120) - cy + Math.sin(t / 900 + i) * 3, small = i % 3 === 0; if (small) { R(g, x, y, 7, 2, '#c8d2e8'); R(g, x + (dir > 0 ? 7 : -2), y, 2, 2, '#fff6a0'); R(g, x + (dir > 0 ? -9 : 9), y + 1, 7, 1, '#ff4fd866'); } else { const f = FLYERS[i % 3]; g.save(); g.translate(x | 0, y | 0); if (dir < 0) g.scale(-1, 1); g.drawImage(f, -17, 0); g.restore(); R(g, x + (dir > 0 ? -34 : 18), y + 7, 16, 1, i % 2 ? '#3df2ff88' : '#ff4fd888'); } }
    g.translate(-cx, -cy);
    // the skytrain, behind the towers, on its rail
    R(g, cx, 150, vw, 3, '#4a4478'); for (let x = cx - cx % 90; x < cx + vw; x += 90) R(g, x, 153, 4, 60, '#2c2756');
    if (a4) { const head = (t * .11) % (W + 700) - 200; for (let c = 0; c < 5; c++) { const x = head - c * 46 | 0; R(g, x, 135, 43, 15, '#e8ecf8'); R(g, x, 146, 43, 2, '#3df2ff'); for (let k = 4; k < 38; k += 9) R(g, x + k, 139, 6, 5, '#ffd98a'); if (!c) R(g, x + 43, 139, 4, 9, '#e8ecf8'); } }
    g.drawImage(w.ground, cx, 0, vw, HH - GY, cx, GY, vw, HH - GY);
    // towers
    const tops = [];
    for (const q of w.towers) {
      if (q.x > cx + vw || q.x + q.w < cx) continue;
      const y = BL_ - q.a.h; g.drawImage(q.a.c, q.x, y);
      const flick = a0 ? 1 : (hs(q.seed, t / 90 | 0) > .12 ? .55 : .18); g.globalAlpha = a0 ? .45 + .55 * a0 : flick * (q.seed % 2 ? 1 : .5); g.drawImage(q.a.l, q.x, y); g.globalAlpha = 1;
      // green loop: vines, blooms and wind turbines
      if (a3) { for (let i = 0; i < 26 * a3; i++) { const vx = q.x + 4 + hs(q.seed, i) * 10 + (i % 2) * (q.w - 22) | 0, vy = y + 36 + hs(q.seed + 1, i) * (q.h - 70) | 0; R(g, vx, vy, 4, 5, i % 3 ? '#2fa86a' : '#3fd08a'); R(g, vx + 1, vy + 5, 1, 5, '#1f7a58'); if (i % 4 === 0) R(g, vx + 1, vy + 1, 2, 2, pickOf(['#ff8ad0', '#ffd36a', '#ffffff'], i)); } }
      if (q.seed % 3 === 1) { const hx = q.x + q.w - 14, hy = y + 2, an = t / (a3 ? 260 : 4000) + q.seed; R(g, hx, hy, 2, 34, '#aab2d0'); for (let b = 0; b < 3; b++) for (let r = 2; r < 17; r++) R(g, hx + Math.cos(an + b * 2.09) * r | 0, hy + Math.sin(an + b * 2.09) * r | 0, 2, 2, '#e8ecf8'); }
      // reflections on the wet road and in the canal
      for (let k = 0; k < 34; k += 2) { g.globalAlpha = (.26 - k / 160) * (.4 + .6 * a0); g.drawImage(q.a.l, 0, q.a.h - 2 - k * 2, q.w, 2, q.x + Math.sin(t / 500 + k) * (1 + k / 14) | 0, 344 + k, q.w, 2); g.drawImage(q.a.l, 0, q.a.h - 2 - k * 3, q.w, 2, q.x + Math.sin(t / 420 + k) * (2 + k / 9) | 0, 480 + k * 1.6 | 0, q.w, 2); }
      g.globalAlpha = 1; tops.push(q);
    }
    // canal life: a solar barge and glowing koi
    { const bx = (t * .02) % (W + 260) - 130 | 0; R(g, bx, 500, 92, 12, '#2c2f62'); R(g, bx + 4, 512, 84, 4, '#171a3c'); R(g, bx, 500, 92, 2, '#3df2ff'); for (let i = 0; i < 5; i++) { R(g, bx + 8 + i * 16, 492, 13, 8, '#2b4a8a'); R(g, bx + 8 + i * 16, 492, 13, 1, '#7fa8ff'); } }
    for (let i = 0; i < 6 + a3 * 10; i++) { const x = ((hs(i, 7) * W + t * .012 * (i % 2 ? 1 : -1)) % W + W) % W, y = 522 + hs(i, 8) * 44 + Math.sin(t / 700 + i) * 4; g.globalAlpha = .8; R(g, x, y, 7, 2, i % 2 ? '#ff8a3c' : '#e8ecf8'); R(g, x + (i % 2 ? -3 : 7), y - 1, 3, 4, i % 2 ? '#ff8a3c' : '#e8ecf8'); g.globalAlpha = 1; }
    const E = [], add = (y, f) => E.push([y, f]);
    // street furniture
    [96, 440, 780, 1120].forEach(x => add(322, () => { R(g, x, 270, 2, 52, '#8a94c8'); R(g, x - 6, 268, 14, 3, a0 ? '#ffffff' : '#5a5f94'); }));
    [[300, 420], [560, 440], [1120, 420]].forEach(([x, y], i) => add(y + 12, () => { g.drawImage(w.planter, x - 2, y - 22); const [cxx, cyy] = CATS[i]; g.drawImage(CAT_[(t / 2600 + i | 0) % 5 === 0 && t % 2600 < 160 ? 1 : 0], cxx - 8, cyy - 16); }));
    [[500, 462], [1190, 462]].forEach(([x, y]) => add(y, () => g.drawImage(w.bench, x, y - 18)));
    // city board
    add(398, () => { R(g, 416, 372, 3, 26, '#8a94b0'); R(g, 442, 372, 3, 26, '#8a94b0'); R(g, 412, 362, 37, 24, '#0a0818'); R(g, 412, 362, 37, 2, '#3df2ff'); for (let i = 0; i < 4; i++) R(g, 416, 368 + i * 4, 10 + (hs(i, t / 1400 | 0) * 20 | 0), 2, i ? '#8feaff' : '#ff4fd8'); });
    // the snow pad
    add(392, () => { for (let i = 0; i < 26; i++) { const an = i / 26 * TAU + t / 1600; R(g, 40 + Math.cos(an) * 22 | 0, 408 + Math.sin(an) * 9 | 0, 2, 2, i % 2 ? '#ffffff' : '#9fd8ff'); } for (let i = 0; i < 7; i++) R(g, 24 + hs(i, 3) * 34, 408 - (t / 40 + i * 9) % 30, 1, 1, '#ffffff'); });
    // Muse kiosk
    add(396, () => { R(g, 838, 360, 28, 36, '#22254a'); R(g, 838, 360, 28, 2, '#a981ff'); R(g, 842, 365, 20, 16, '#0a0818'); art(g, [2, 0, 4, 9], 842, 365, 20, 16, t); R(g, 846, 385, 12, 3, '#b8ff4a'); });
    // the long wall
    { const s = st(env), latest = [[s.paintAt || 0, s.paint], ...env.others.map(p => [p[6], p[7]])].filter(a => validPaint(a[1])).sort((a, b) => b[0] - a[0])[0];
      add(402, () => { R(g, 952, 348, 76, 54, '#39406a'); R(g, 952, 348, 76, 3, '#8a94c8'); R(g, 954, 353, 72, 40, '#141030'); if (latest) for (let i = 0; i < PW * PH; i++) { const v = +latest[1][i]; if (v) R(g, 954 + i % PW * 3, 354 + (i / PW | 0) * 3, 3, 3, INK[v]); } else { text(g, 'PAINT', 970, 362, '#ff4fd8', 2); text(g, 'HERE', 974, 376, '#3df2ff', 2); } }); }
    // the Loop: recycling station
    add(432, () => { R(g, 1248, 396, 56, 36, '#2c3a4a'); R(g, 1248, 396, 56, 3, '#b8ff4a'); BINS.forEach(([, k], i) => { R(g, 1251 + i * 13, 406, 11, 20, '#141a2a'); R(g, 1251 + i * 13, 406, 11, 3, k); }); const an = t / 500; for (let i = 0; i < 3; i++) { const q = an + i * 2.09; R(g, 1275 + Math.cos(q) * 8 | 0, 389 + Math.sin(q) * 5 | 0, 4, 3, '#b8ff4a'); } });
    // pod stops
    STOPS.forEach(([x]) => add(342, () => { R(g, x + 14, 316, 2, 28, '#8a94b0'); R(g, x + 8, 308, 15, 10, '#0a0818'); text(g, 'P', x + 13, 310, '#3df2ff'); }));
    // junction boxes and the pointer to the next job
    { const nx = nextNode(env), f = faultNode(env); NODES.forEach(([x, y], i) => add(y, () => { const lit_ = on(env, i), bad = i === f; R(g, x - 9, y - 26, 18, 26, '#39406a'); R(g, x - 9, y - 26, 18, 2, '#8a94c8'); R(g, x - 6, y - 22, 12, 9, '#0a0818'); text(g, String(i + 1), x - 1, y - 20, lit_ && !bad ? '#b8ff4a' : '#ff6a5a'); R(g, x - 5, y - 9, 10, 3, lit_ && !bad ? NEON[i] : bad && (t / 180 | 0) % 2 ? '#ffd36a' : '#22254a'); if (i === nx || bad) { const b = Math.sin(t / 220) * 3 | 0; for (let k = 0; k < 6; k++) R(g, x - 5 + k, y - 42 + b + k, 11 - k * 2, 1, '#ff4fd8'); R(g, x - 2, y - 50 + b, 5, 8, '#ff4fd8'); if ((t / 90 | 0) % 7 === 0) R(g, x + 8 + hs(i, t | 0) * 6 | 0, y - 24 + hs(t | 0, i) * 16 | 0, 2, 2, '#ffffff'); } })); }
    // people
    npcs.forEach(q => add(q.y, () => { g.fillStyle = '#00000055'; g.fillRect(q.x - 7 | 0, q.y - 2 | 0, 14, 3); if (ROBOT[q.n]) g.drawImage(ROBOT[q.n], q.x - 9 | 0, q.y - 30 + (q.m ? (t / 130 | 0) % 2 : 0) | 0); else { const f = figs[q.n][q.d || 'd'][0]; g.drawImage(f, q.x - 10 | 0, q.y - f.height | 0); } }));
    add(dog.y, () => { g.save(); g.translate(dog.x | 0, dog.y | 0); if (!dog.f) g.scale(-1, 1); g.drawImage(DOG_[dog.m ? (t / 110 | 0) % 2 : 0], -12, -18); g.restore(); });
    // your companion, and your friends'
    add(me.y + .02, () => { if (!ride) wear(g, me.x, me.y, me.d, st(env).wear); });
    const pets = []; if (valid3(st(env).pet)) pets.push([st(env).pet, trail[0] || [me.x - 20, me.y]]);
    people(g, add, q => { const a = q.p.cc?.[8]; if (valid3(a)) pets.push([a, [q.x - 18, q.y + 2]]); add(q.y + .02, () => wear(g, q.x, q.y, q.p.d, q.p.cc?.[9])); });
    if (ball) { const bx = ball.st === 2 ? dog.x + (dog.f ? 10 : -10) : ball.x, by = ball.st === 2 ? dog.y - 9 : ball.y - ball.z; add(ball.st === 2 ? dog.y + .1 : ball.y, () => { if (ball) { if (ball.stick) { R(g, bx - 7, by - 1, 14, 3, '#3df2ff'); R(g, bx - 7, by, 14, 1, '#ffffff'); R(g, bx + 2, by - 4, 3, 3, '#3df2ff'); } else { R(g, bx - 3, by - 2, 6, 4, '#ff4fd8'); R(g, bx - 2, by - 3, 4, 6, '#ff4fd8'); R(g, bx - 1, by - 2, 2, 2, '#ffffff'); } } }); }
    if (!ride) pets.forEach(([a, [x, y]]) => add(y - .1, () => { const float = a[2] === 0 ? 5 + Math.sin(t / 300) * 2 : a[2] === 1 ? Math.abs(Math.sin(t / 220)) * 5 : 0; g.fillStyle = '#00000055'; g.fillRect(x - 6 | 0, y - 2 | 0, 12, 2); g.drawImage(petArt(a), x - 10 | 0, y - 21 - float | 0); }));
    // pods
    const podAt = (x, y, dir, k, own) => add(y, () => { g.save(); g.translate(x | 0, y | 0); if (dir < 0) g.scale(-1, 1); g.drawImage(own || PODS[k], -31, -28); g.restore(); });
    passing.forEach((p, i) => podAt(p.x, i ? 362 : ROAD, Math.sign(p.v), p.k));
    if (ride) podAt(ride.x, ROAD + 2, ride.dir || 1, 0, SHOPS.myPod(env));
    E.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    g.setTransform(1, 0, 0, 1, 0, 0);
    X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; X.imageSmoothingEnabled = false; X.drawImage(WC, -(cam.x - cx) * P, -(cam.y - cy) * P, vw * P, vh * P);
    const S2 = (x, y) => [(x - cam.x) * P, (y - cam.y) * P];
    // neon bloom
    X.imageSmoothingEnabled = true; X.globalCompositeOperation = 'lighter';
    const bloom = (x, y, r, col, a) => { const [sx, sy] = S2(x, y), rr = r * P; if (sx < -rr || sx > C.width + rr) return; X.globalAlpha = a; X.drawImage(glow(col), sx - rr, sy - rr, rr * 2, rr * 2); };
    for (const q of tops) for (const [gx, gy, r, col] of q.a.glows) bloom(q.x + gx, BL_ - q.a.h + gy, r, col, a0 ? .12 + .2 * a0 : (hs(q.seed, t / 90 | 0) > .12 ? .12 : .03));
    [96, 440, 780, 1120].forEach(x => bloom(x + 1, 270, 46, '#9fd8ff', .1 + .28 * a0));
    { const nx = nextNode(env), f = faultNode(env); NODES.forEach(([x, y], i) => { if (i === nx || i === f) bloom(x, y - 30, 30, '#ff4fd8', .4 + .2 * Math.sin(t / 220)); else if (on(env, i)) bloom(x, y - 8, 16, NEON[i], .4); }); }
    bloom(40, 408, 34, '#9fd8ff', .35); passing.forEach((p, i) => bloom(p.x + Math.sign(p.v) * 28, (i ? 362 : ROAD) - 12, 22, '#fff6c0', .35));
    // the Light Tree
    if (a4) { X.globalAlpha = 1; const [bx, by] = S2(690, 432); for (let i = 0; i < 230 * a4; i++) { const h = hs(i, 91), an = hs(i, 92) * TAU + t / 2600, rad = (1 - h) * 40 + 4, x = bx + Math.cos(an) * rad * P, y = by - (30 + h * 130) * P + Math.sin(an) * rad * .25 * P; if (Math.sin(an) > -2) { X.globalAlpha = .5 + .5 * Math.sin(t / 300 + i); X.fillStyle = pickOf(['#3dffb0', '#3df2ff', '#ffffff', '#ff8ad0'], i); X.fillRect(x, y, P * 1.6, P * 1.6); } } for (let y = 0; y < 60; y += 4) { X.globalAlpha = .45 * a4; X.fillStyle = '#c8fff0'; X.fillRect(bx - P * (3 - y / 30), by - y * P, P * (6 - y / 15), P * 3); } bloom(690, 340, 90, '#3dffb0', .22 * a4); }
    // searchlights, then the holograms
    if (a0) { X.globalCompositeOperation = 'lighter'; [[300, -1], [760, 1], [1180, -1]].forEach(([x, d], i) => { const [sx, sy] = S2(x, 180), a = Math.sin(t / 2600 + i * 2) * .5 * d; X.save(); X.translate(sx, sy); X.rotate(a); const gr = X.createLinearGradient(0, 0, 0, -220 * P); gr.addColorStop(0, '#9fb8ff'); gr.addColorStop(1, '#9fb8ff00'); X.globalAlpha = .13 * a0; X.fillStyle = gr; X.beginPath(); X.moveTo(-2 * P, 0); X.lineTo(-20 * P, -220 * P); X.lineTo(20 * P, -220 * P); X.lineTo(2 * P, 0); X.fill(); X.restore(); }); holos(X, S2, P, t, a0); }
    const holoA = a1;
    if (holoA) {
      const wx = ((whaleAt(t) + whaleShift + 250) % (W + 500) + W + 500) % (W + 500) - 250, [sx, sy] = S2(wx, 106 + Math.sin(t / 2400) * 22);
      X.globalAlpha = 1; whale(X, sx, sy, P * 1.1, t, '#3df2ff', holoA); bloom(wx, 106, 100, '#3df2ff', .16 * holoA);
      for (let i = 0; i < 9; i++) { const fx = (hs(i, 51) * W + t * .03 * (1 + i % 3 * .4)) % W, [x, y] = S2(fx, 170 + hs(i, 52) * 80 + Math.sin(t / 600 + i) * 7); X.globalAlpha = .6 * holoA; X.fillStyle = i % 2 ? '#ff8a3c' : '#ff4fd8'; X.fillRect(x, y, 9 * P, 3 * P); X.fillRect(x - 3 * P, y - P + Math.sin(t / 120 + i) * P, 3 * P, 5 * P); X.fillStyle = '#fff'; X.fillRect(x + 7 * P, y + P / 2, P, P); }
    } else { const flick = hs(3, t / 70 | 0) > .93; if (flick) { const [sx, sy] = S2(520, 110); whale(X, sx, sy, P * 1.1, t, '#3df2ff', .16); } }
    // the big holographic billboard: yours, if you have made one
    {
      const s = st(env), latest = [[s.artAt || 0, s.art], ...env.others.map(p => [p[1], p.slice(2, 6)])].filter(a => a[0] && validArt(a[1])).sort((a, b) => b[0] - a[0])[0];
      const a = latest ? latest[1] : [(t / 6000 | 0) % 4, (t / 6000 | 0) % 6, (t / 6000 | 0) % 5, 3], [bx, by] = S2(862, 66), bw = 96, bh = 58;
      const off = o.board || (o.board = cv(bw, bh)), q = G(off); R(q, 0, 0, bw, bh, '#1a0e44'); art(q, a, 0, 0, bw, bh - 10, t); text(q, latest ? 'MADE HERE BY YOU' : 'THE MUSE DREAMS', 17, bh - 8, '#ffffff'); for (let y = (t / 60 | 0) % 4; y < bh; y += 4) R(q, 0, y, bw, 1, '#00000044');
      X.globalCompositeOperation = 'lighter'; X.imageSmoothingEnabled = false; X.globalAlpha = (.55 + .3 * Math.max(a1, latest ? 1 : 0)) * (hs(9, t / 80 | 0) > .04 ? 1 : .4); X.drawImage(off, bx, by, bw * P, bh * P); X.fillStyle = TONE[a[2]]; X.fillRect(bx, by - P, bw * P, P); X.fillRect(bx, by + bh * P, bw * P, P); X.globalAlpha = .1; X.fillRect(bx + 20 * P, by + bh * P, 56 * P, 60 * P); X.imageSmoothingEnabled = true; bloom(910, 95, 70, TONE[a[2]], .18);
    }
    // fireflies and seed drones once the green loop is up
    if (a3) { X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const [x, y] = S2((hs(i, 33) * W + Math.sin(t / 1400 + i) * 30), 330 + hs(i, 34) * 140 + Math.cos(t / 1100 + i * 2) * 14); X.globalAlpha = (.4 + .5 * Math.sin(t / 300 + i)) * a3; X.fillStyle = '#d8ff7a'; X.fillRect(x, y, P, P); } for (let i = 0; i < 4; i++) { const [x, y] = S2((t * .025 + i * 380) % W, 210 + Math.sin(t / 700 + i) * 16); X.globalCompositeOperation = 'source-over'; X.globalAlpha = a3; X.fillStyle = '#e8ecf8'; X.fillRect(x, y, 10 * P, 5 * P); X.fillRect(x - 4 * P, y - 2 * P + (t / 50 % 2) * P, 6 * P, P); X.fillRect(x + 8 * P, y - 2 * P, 6 * P, P); X.fillStyle = '#3fd08a'; X.fillRect(x + 3 * P, y + 5 * P, 4 * P, 3 * P); } }
    // rain
    X.globalCompositeOperation = 'source-over'; X.globalAlpha = .34; X.fillStyle = '#a8d8ff';
    for (let i = 0; i < 90; i++) { const x = ((hs(i, 1) * C.width - (still ? 0 : t * .08 * P) - cam.x * P) % C.width + C.width) % C.width, y = (hs(i, 2) * C.height + (still ? 0 : t * (.16 + hs(i, 3) * .12) * P)) % C.height; X.fillRect(x, y, Math.max(1, P * .4), P * (3 + hs(i, 4) * 3)); }
    X.globalAlpha = 1;
    // the moment a district comes on
    if (showing) { const k = (now - showing.t) / 5200; if (k < .14) { X.globalAlpha = (1 - k / .14) * .7; X.fillStyle = NEON[showing.i]; X.fillRect(0, 0, C.width, C.height); } X.globalAlpha = Math.min(1, k * 6, (1 - k) * 5); const fs = Math.min(C.width / 13, 30 * P * .6); X.textAlign = 'center'; X.fillStyle = '#0a0818cc'; const by = C.height * (showing.i === 4 ? .13 : .72); X.fillRect(0, by, C.width, fs * 3); X.font = `700 ${fs}px Gabarito,sans-serif`; X.fillStyle = NEON[showing.i]; X.fillText(DISTRICTS[showing.i][0].toUpperCase() + ' ONLINE', C.width / 2, by + fs * 1.3); X.font = `400 ${fs * .55}px Gabarito,sans-serif`; X.fillStyle = '#ffffff'; X.fillText(showing.i === 4 ? 'The whole city is awake. You did that.' : DISTRICTS[showing.i][1], C.width / 2, by + fs * 2.3); X.globalAlpha = 1; }
    return S2;
  }

  /* ---------- sharing: [bits, artAt, mood, thing, colour, seed, paintAt, paint, pet] ---------- */
  const emit = env => { const s = st(env), a = validArt(s.art) ? s.art : [0, 0, 0, 0]; return [s.bits, validArt(s.art) ? s.artAt || 0 : 0, ...a, s.paintAt || 0, validPaint(s.paint) ? s.paint : '', valid3(s.pet) ? s.pet : null, validWear(s.wear) ? s.wear : null, SHOPS.validCons(s.cons) ? s.cons : null, s.beat || null]; };
  const read = a => Array.isArray(a) && a.length === 12 && Number.isInteger(a[0]) && a[0] >= 0 && a[0] < 32 && a.slice(1, 7).every(Number.isFinite) && (a[7] === '' || validPaint(a[7])) && (a[8] === null || valid3(a[8])) && (a[9] === null || validWear(a[9])) && (a[10] === null || SHOPS.validCons(a[10])) && (a[11] === null || (Array.isArray(a[11]) && a[11].length === 2 && a[11].every(Number.isFinite))) ? a : null;
  const test = {
    power: env => { const n = nextNode(env); if (n !== undefined) fixed(env, n, false); },
    dark: env => { const s = st(env); s.bits = 0; s.fixed = 0; env.save(); env.pub(); }
  };
  return { W, figs, music, records, sort, pod, wear, throwBall, ball: () => !!ball, FACES, free, spots, use, step, render, rooms, decorate, emit, read, test, DOORAT, NAME, level, state: st, make, solved, reset: () => { ride = null; show = null; watching = 0; ball = null; trail.length = 0; beat = -1; }, riding: () => !!ride };
})();
