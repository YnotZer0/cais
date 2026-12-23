// Shared pixel-art toolkit: noise, lettering, people, robots and furniture. Everything is drawn by code.
const T = 16, W = 128, H = 36, GY = 288, WW = W * T, HH = H * T, BL = 298;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const G = c => c.getContext('2d');
const hs = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const noise = (x, y) => {
  const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (hs(a, b) * (1 - u) + hs(a + 1, b) * u) * (1 - v) + (hs(a, b + 1) * (1 - u) + hs(a + 1, b + 1) * u) * v;
};
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const sh = (c, f) => '#' + rgb(c).map(v => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0')).join('');
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const DARK = '#33203a';

function outline(c, col = DARK) {
  const g = G(c), d = g.getImageData(0, 0, c.width, c.height), a = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && d.data[(y * c.width + x) * 4 + 3] > 0, p = [];
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) p.push([x, y]);
  p.forEach(([x, y]) => R(g, x, y, 1, 1, col)); return c;
}
function spr(rows, pal, line = true) {
  const c = cv(rows[0].length + 2, rows.length + 2), g = G(c);
  rows.forEach((r, y) => [...r].forEach((k, x) => pal[k] && R(g, x + 1, y + 1, 1, 1, pal[k])));
  return line ? outline(c) : c;
}

// 3x5 lettering for shop signs
const FONT = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 8: '111101111101111', '&': '010101010101011', 7: '111001010010010', 9: '111101111001111', '-': '000000111000000' };
function text(g, s, x, y, c, z = 1) { for (const k of s) { const f = FONT[k]; if (f) for (let i = 0; i < 15; i++) if (f[i] === '1') R(g, x + i % 3 * z, y + (i / 3 | 0) * z, z, z, c); x += 4 * z; } }

const LEAF = spr(['.....r.....', '..r.rrr.r..', '..rrroorr..', 'r.rroorrr.r', 'rrrooorrrrr', '.rroorrorr.', '..roorooo..', '.rrrroorrr.', 'rr..ror..rr', '.....b.....', '.....b.....'], { r: '#d4542c', o: '#f29a3a', b: '#6b3f2a' });
const DISC = spr(['....kkkk....', '..kkkkkkkk..', '.kkgkkkkkkk.', '.kgkkkkkkkk.', 'kkkkkrrkkkkk', 'kkkkrwwrkkkk', 'kkkkrwwrkkkk', 'kkkkkrrkkkkk', '.kkkkkkkkgk.', '.kkkkkkkgkk.', '..kkkkkkkk..', '....kkkk....'], { k: '#2a2233', g: '#5d5270', r: '#d4452f', w: '#ffe9bd' });
const NOTE = spr(['wwwwwwwwww', 'wllllllllw', 'wwwwwwwwww', 'wlllllllww', 'wwwwwwwwww', 'wllllllllw', 'wwwwwwwwww', 'wllllwwwww', 'wwwwwwwwww'], { w: '#fff6df', l: '#a98a6a' });
function tree(seed, cols, rx = 21, ry = 19, trunk = 17) {
  const w = rx * 2 + 12, h = ry * 2 + trunk + 8, c = cv(w, h), g = G(c), cx = w / 2, cy = ry + 5, b = [];
  R(g, cx - 4, h - trunk - 6, 8, trunk + 4, '#6b4532'); R(g, cx - 4, h - trunk - 6, 2, trunk + 4, '#8a5d40'); R(g, cx + 2, h - trunk - 6, 2, trunk + 4, '#4d3027');
  R(g, cx - 6, h - 4, 12, 2, '#6b4532');
  for (let i = 0; i < 26; i++) { const a = hs(seed, i) * 6.28, r = Math.sqrt(hs(seed + 9, i)); b.push([cx + Math.cos(a) * r * (rx - 7), cy + Math.sin(a) * r * (ry - 6), 6 + hs(seed + 3, i) * 4]); }
  b.sort((p, q) => q[1] - p[1]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let k = -1; for (let i = b.length - 1; i >= 0; i--) { const dx = (x - b[i][0]) / b[i][2], dy = (y - b[i][1]) / b[i][2]; if (dx * dx + dy * dy < 1) { k = -dx * .45 - dy * .65 - (y - cy) / ry * .45 + (hs(x + seed * 7, y) - .5) * .5; break; } }
    if (k > -1 || b.some(q => (x - q[0]) ** 2 + (y - q[1]) ** 2 < q[2] ** 2)) R(g, x, y, 1, 1, cols[k > .55 ? 0 : k > .1 ? 1 : k > -.42 ? 2 : 3]);
  }
  return outline(c, sh(cols[3], .6));
}
const AUT = [['#ffcf5c', '#f0a53a', '#d87c2c', '#a85426'], ['#f79a5a', '#de6433', '#b9452a', '#862f28'], ['#c3c65c', '#97a745', '#6e8439', '#4c6231'], ['#6fa287', '#4b8270', '#36685e', '#274d4a']];
const mk = (w, h, f, line = true) => { const c = cv(w, h); f(G(c)); return line ? outline(c) : c; };
const F = {
  bed: mk(36, 44, g => { R(g, 2, 2, 32, 40, '#8a5d40'); R(g, 2, 2, 32, 8, '#a56b3c'); R(g, 4, 10, 28, 30, '#fff1d2'); R(g, 7, 11, 22, 8, '#ffffff'); R(g, 7, 17, 22, 2, '#d9cdb8'); R(g, 4, 21, 28, 19, '#2f7f79'); R(g, 4, 21, 28, 3, '#58a89c'); for (let y = 26; y < 40; y += 5) for (let x = 5 + (y % 2) * 3; x < 31; x += 6) R(g, x, y, 3, 2, '#ffc145'); }),
  deck: mk(34, 30, g => { R(g, 2, 13, 30, 15, '#8a5d40'); R(g, 2, 13, 30, 2, '#b07440'); R(g, 4, 17, 12, 9, '#5a3a2a'); R(g, 18, 17, 12, 9, '#5a3a2a'); for (let x = 0; x < 10; x += 2) { R(g, 5 + x, 18, 1, 8, ['#d4452f', '#ffc145', '#2f7f79', '#f2efe0', '#8a5a9c'][x / 2]); R(g, 19 + x, 18, 1, 8, ['#f2efe0', '#2f7f79', '#e08a3c', '#d4452f', '#5d8ac0'][x / 2]); } R(g, 5, 5, 24, 9, '#d9663c'); R(g, 5, 5, 24, 2, '#f08a58'); R(g, 9, 6, 13, 6, '#2a2233'); R(g, 7, 7, 17, 4, '#2a2233'); R(g, 14, 8, 3, 2, '#ffc145'); R(g, 25, 5, 1, 6, '#fff1d2'); }),
  shelf: mk(34, 44, g => { R(g, 1, 1, 32, 42, '#8a5d40'); [3, 16, 29].forEach((y, r) => { R(g, 3, y, 28, 11, '#5a3a2a'); for (let x = 0; x < 26; x += 3) { const k = ['#d4452f', '#2f7f79', '#ffc145', '#8a5a9c', '#f2efe0', '#5d8ac0'][(x / 3 * 5 + r * 2) % 6], t = 7 + (x * 7 + r) % 4; R(g, 4 + x, y + 11 - t, 2, t, k); } }); }),
  lamp: mk(16, 36, g => { R(g, 7, 12, 2, 20, '#5a3a2a'); R(g, 4, 31, 8, 3, '#5a3a2a'); R(g, 3, 4, 10, 9, '#ffd98a'); R(g, 5, 2, 6, 2, '#ffd98a'); R(g, 3, 11, 10, 2, '#e0a24a'); }),
  plant: mk(20, 28, g => { R(g, 5, 18, 10, 8, '#c5593c'); R(g, 4, 17, 12, 3, '#e07a55'); [[9, 2, 3, 15], [3, 6, 3, 9], [14, 5, 3, 10], [6, 4, 3, 12], [12, 8, 3, 9], [1, 9, 4, 3], [15, 9, 4, 3]].forEach(([x, y, w, h], i) => R(g, x, y, w, h, i % 2 ? '#4b8270' : '#6aa56a')); }),
  counter: (w, col = '#8a5d40') => mk(w, 28, g => { R(g, 1, 4, w - 2, 23, col); R(g, 1, 1, w - 2, 6, sh(col, 1.35)); R(g, 1, 6, w - 2, 2, sh(col, .7)); for (let x = 5; x < w - 12; x += 16) R(g, x, 11, 12, 12, sh(col, .85)); }),
  crate: s => mk(30, 26, g => { R(g, 1, 8, 28, 17, '#a56b3c'); [12, 18].forEach(y => R(g, 1, y, 28, 1, '#7d4c2c')); R(g, 1, 8, 28, 2, '#c98b4a'); for (let i = 0; i < 6; i++) R(g, 3 + i * 4, 2 + (i + s) % 3, 5, 7, ['#d4452f', '#2f7f79', '#ffc145', '#8a5a9c', '#f2efe0', '#5d8ac0', '#e08a3c'][(i * 3 + s) % 7]); }),
  table: mk(28, 24, g => { R(g, 3, 3, 22, 10, '#b07440'); R(g, 1, 5, 26, 6, '#b07440'); R(g, 3, 3, 22, 2, '#d99a5c'); R(g, 12, 13, 4, 8, '#6b4532'); R(g, 8, 20, 12, 2, '#6b4532'); R(g, 6, 2, 5, 6, '#f2b33a'); R(g, 6, 1, 5, 2, '#fff6df'); R(g, 17, 4, 5, 5, '#f2b33a'); R(g, 17, 3, 5, 2, '#fff6df'); }),
  bottles: mk(76, 26, g => { R(g, 1, 11, 74, 2, '#6b4532'); R(g, 1, 23, 74, 2, '#6b4532'); for (let i = 0; i < 14; i++) [2, 14].forEach((y, r) => { const k = ['#4b8270', '#b8382a', '#e0a24a', '#5d8ac0', '#c3c65c'][(i * 3 + r) % 5]; R(g, 3 + i * 5, y + 3, 3, 6, k); R(g, 4 + i * 5, y + 1, 1, 2, k); }); }, false),
  fire: mk(36, 40, g => { R(g, 1, 6, 34, 33, '#8f8a9e'); R(g, 0, 3, 36, 5, '#b07440'); for (let y = 10; y < 38; y += 6) R(g, 1, y, 34, 1, '#6d6880'); R(g, 7, 15, 22, 24, '#2a1c2b'); R(g, 10, 34, 16, 3, '#6b4532'); }),
  frame: (img, k = '#c98b4a') => mk(30, 30, g => { R(g, 1, 1, 28, 28, k); R(g, 1, 1, 28, 2, sh(k, 1.3)); R(g, 4, 4, 22, 22, '#fff6df'); img && g.drawImage(img, 0, 0, img.width, img.height, 5, 5, 20, 20); }),
  poster: (a, b, s) => mk(20, 28, g => { R(g, 1, 1, 18, 26, a); R(g, 4, 5, 12, 12, b); R(g, 6, 7, 8, 8, a); R(g, 8, 9, 4, 4, b); text(g, s, 3, 20, '#fff6df'); }),
  rug: (a, b, c, w = 72, h = 38) => mk(w, h, g => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x - w / 2 + .5) / (w / 2), (y - h / 2 + .5) / (h / 2)); if (d < 1) R(g, x, y, 1, 1, d > .86 ? a : d > .74 ? b : d > .42 ? c : d > .34 ? b : a); } }, false),
  window: mk(34, 28, g => { R(g, 1, 1, 32, 25, '#fff1d2'); R(g, 3, 3, 28, 20, '#8cc4d0'); R(g, 3, 15, 28, 8, '#7b8d43'); R(g, 5, 9, 9, 9, '#de6433'); R(g, 20, 11, 7, 7, '#f0a53a'); R(g, 16, 3, 2, 20, '#fff1d2'); R(g, 3, 12, 28, 1, '#fff1d2'); R(g, 0, 24, 34, 3, '#c9a184'); })
};

// Rooms: a tall back wall, then floorboards
const WL = 60;
function room(w, h, paper, floor, stripe) {
  const c = cv(w * T, h * T), g = G(c);
  for (let x = 0; x < c.width; x++) for (let y = 0; y < WL; y++) R(g, x, y, 1, 1, stripe ? ((x >> 3) & 1 ? sh(paper, .9) : paper) : y % 12 === 0 ? sh(paper, .9) : paper);
  for (let x = 0; x < c.width; x++) for (let y = WL - 18; y < WL; y++) R(g, x, y, 1, 1, y === WL - 18 ? sh(floor, 1.5) : x % 12 === 0 ? sh(floor, .7) : sh(floor, 1.12));
  R(g, 0, 0, c.width, 4, sh(paper, .5));
  for (let y = WL; y < c.height; y++) for (let x = 0; x < c.width; x++) { const r = Math.floor(Math.sqrt((y - WL) * 7)), e = Math.floor(Math.sqrt((y - WL + 1) * 7)) !== r, xx = x + hs(r, 5) * 70 | 0, s = Math.floor(xx / 52); R(g, x, y, 1, 1, e || xx % 52 === 0 ? sh(floor, .72) : sh(floor, .92 + hs(s, r) * .14)); }
  R(g, 0, WL, c.width, 3, sh(floor, .5)); const m = c.width >> 1; R(g, m - 14, c.height - 6, 28, 6, sh(floor, 1.5)); R(g, m - 12, c.height - 5, 24, 4, sh(floor, 1.8)); return c;
}
F.pc = mk(50, 44, g => { R(g, 1, 26, 48, 4, '#b07440'); R(g, 1, 30, 48, 2, '#7d4c2c'); R(g, 3, 32, 4, 11, '#8a5d40'); R(g, 43, 32, 4, 11, '#8a5d40'); R(g, 32, 31, 11, 12, '#d8cfae'); R(g, 34, 33, 7, 2, '#8f886e'); R(g, 34, 36, 7, 1, '#8f886e'); R(g, 38, 40, 2, 1, '#4fbf5a');
  R(g, 9, 3, 24, 20, '#e2d9b8'); R(g, 31, 3, 2, 20, '#b8ae8c'); R(g, 9, 21, 24, 2, '#b8ae8c'); R(g, 12, 6, 18, 13, '#1d3a5c'); R(g, 13, 7, 16, 3, '#5aa9d6'); R(g, 13, 11, 10, 1, '#cfe9f5'); R(g, 13, 13, 13, 1, '#cfe9f5'); R(g, 13, 15, 8, 1, '#cfe9f5'); R(g, 27, 20, 2, 1, '#4fbf5a'); R(g, 15, 23, 12, 3, '#b8ae8c'); R(g, 10, 27, 20, 3, '#efe7c9'); for (let i = 0; i < 9; i++) R(g, 11 + i * 2, 28, 1, 1, '#a39a7a'); R(g, 34, 27, 4, 3, '#efe7c9'); });

// Tall, adventure-game people: 20 x 38, no heavy outline
function figure(o) {
  const { h, s, t, p } = o, b = o.b || '#33232a', S2 = sh(s, .8), T2 = sh(t, .72), T3 = sh(t, 1.2), P2 = sh(p, .72);
  const hat = (g, side) => { const k = o.hc || '#b8382a';
    if (o.hat === 'bob') { R(g, 6, 1, 8, 4, k); R(g, 6, 4, 8, 1, '#fff1d2'); R(g, 9, -1 + 1, 2, 2, '#fff1d2'); } if (o.hat === 'flat') { R(g, 6, 1, 8, 3, k); R(g, side ? 7 : 5, 3, side ? 9 : 10, 1, sh(k, .7)); }
    if (o.hat === 'straw') { R(g, 7, 0, 6, 3, '#f0d28a'); R(g, 7, 2, 6, 1, k); R(g, 3, 3, 14, 1, '#f0d28a'); R(g, 3, 4, 14, 1, '#c9a45c'); } if (o.hat === 'hood') { R(g, 6, 0, 8, 3, T2); R(g, 5, 2, 2, 9, T2); if (!side) R(g, 13, 2, 2, 9, T2); } if (o.hat === 'mohawk') { R(g, 9, 0, 3, 4, k); R(g, 10, 0, 1, 4, sh(k, 1.3)); } };
  const leg = (g, x, dx, c, up = 0) => { for (let i = 0; i < 11 - up; i++) R(g, x + Math.round(dx * i / 10), 24 + i, 3, 1, c); const e = x + Math.round(dx); R(g, e - (dx < 0 ? 1 : 0), 35 - up, 4, 2, b); };
  const body = (g, side) => { const x = side ? 7 : 5, w = side ? 7 : 10; R(g, x, 12, w, 12, t); R(g, x, 12, 1, 12, T3); R(g, x + w - 2, 12, 2, 12, T2); if (o.long) { R(g, x, 24, w, 5, t); R(g, x + w - 2, 24, 2, 5, T2); } if (o.stripe) for (let y = 14; y < 24; y += 3) R(g, x, y, w, 1, o.stripe); if (o.line) { R(g, x, 17, w, 1, o.line); if (!side) R(g, 9, 12, 1, 12, o.line); } if (o.apron) { R(g, x + 1, 16, w - 2, 11, '#f4ead2'); } };
  const mkf = f => { const c = cv(20, 38); f(G(c)); return c; };
  const front = (i, back) => mkf(g => { const l = i === 1 ? 2 : 0, r = i === 3 ? 2 : 0; leg(g, 6, 0, p, l); leg(g, 11, 0, P2, r); body(g, 0); R(g, 3, 13, 2, 9 - r, T3); R(g, 15, 13, 2, 9 - l, T2); R(g, 3, 22 - r, 2, 2, s); R(g, 15, 22 - l, 2, 2, S2);
    R(g, 9, 10, 2, 2, S2); if (o.scarf) { R(g, 6, 10, 8, 3, o.scarf); if (!back) R(g, 11, 13, 2, 5, sh(o.scarf, .85)); }
    R(g, 7, 3, 6, 7, back ? h : s); if (!back) { R(g, 12, 4, 1, 6, S2); R(g, 8, 6, 1, 2, '#2a1c2b'); R(g, 11, 6, 1, 2, '#2a1c2b'); if (o.beard) { R(g, 7, 8, 6, 3, h); R(g, 9, 8, 2, 1, S2); } if (o.visor) R(g, 7, 6, 6, 2, o.visor); }
    R(g, 6, 1, 8, 3, h); R(g, 7, 0, 5, 1, h); R(g, 7, 1, 3, 1, sh(h, 1.35)); R(g, 6, 3, 1, o.lh ? 10 : 4, h); R(g, 13, 3, 1, o.lh ? 10 : 4, sh(h, .8)); if (back && o.lh) R(g, 6, 3, 8, 10, h); hat(g, 0); });
  const side = i => mkf(g => { const d = [0, 4, 1, -4][i]; leg(g, 9, -d, P2); leg(g, 9, d, p); const arm = (dx, c, k) => { for (let j = 0; j < 9; j++) R(g, 9 + Math.round(dx * j / 9), 13 + j, 3, 1, c); R(g, 9 + dx, 22, 2, 2, k); }; arm(d, sh(t, .6), S2); body(g, 1); arm(-d, T2, s);
    R(g, 9, 10, 3, 2, S2); if (o.scarf) { R(g, 7, 10, 7, 3, o.scarf); R(g, 5, 11, 3, 5, sh(o.scarf, .85)); } R(g, 8, 3, 6, 7, s); R(g, 14, 6, 1, 2, s); R(g, 12, 6, 1, 2, '#2a1c2b'); if (o.beard) R(g, 9, 8, 5, 3, h); if (o.visor) R(g, 9, 6, 6, 2, o.visor); R(g, 6, 1, 8, 3, h); R(g, 7, 0, 5, 1, h); R(g, 6, 3, 3, o.lh ? 11 : 5, h); R(g, 8, 1, 3, 1, sh(h, 1.35)); hat(g, 1); });
  const flip = c => { const d = cv(c.width, c.height), g = G(d); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return d; };
  const r = [0, 1, 2, 3].map(side); return { d: [0, 1, 2, 3].map(i => front(i)), u: [0, 1, 2, 3].map(i => front(i, 1)), r, l: r.map(flip) };
}
// Robots that keep a job warm until a person wants it
function robot(o) {
  const m = o.m || '#aeb6bd', m2 = sh(m, .7), m3 = sh(m, 1.2), e = o.eye || '#7ff5e4';
  const f = (i, back) => { const c = cv(20, 38), g = G(c), y = i & 1; R(g, 8, 27, 4, 6, m2); R(g, 6, 33, 8, 4, '#33303f'); R(g, 7, 32, 6, 1, '#55516a'); R(g, 8 + (i % 2), 34, 2, 2, '#77738c');
    R(g, 4, 14 + y, 12, 13, m); R(g, 4, 14 + y, 2, 13, m3); R(g, 13, 14 + y, 3, 13, m2); if (o.stripe) for (let k = 16; k < 27; k += 3) R(g, 4, k + y, 12, 1, o.stripe); if (o.vest) { R(g, 4, 14 + y, 12, 13, o.vest); R(g, 8, 14 + y, 4, 5, '#fff1d2'); R(g, 9, 15 + y, 2, 6, o.tie || '#b8382a'); R(g, 13, 14 + y, 3, 13, sh(o.vest, .75)); } if (o.apron) R(g, 5, 19 + y, 10, 10, '#f4ead2');
    R(g, 1, 15 + y, 3, 4, m3); R(g, 2, 19 + y, 2, 5, m2); R(g, 1, 24 + y, 3, 2, m); R(g, 16, 15 + y, 3, 4, m2); R(g, 16, 19 + y, 2, 5, m2); R(g, 16, 24 + y, 3, 2, m2); R(g, 8, 12 + y, 4, 2, '#55516a');
    R(g, 4, 3 + y, 12, 9, m); R(g, 4, 3 + y, 12, 1, m3); R(g, 14, 3 + y, 2, 9, m2); if (!back) { R(g, 6, 5 + y, 8, 5, '#1c1830'); R(g, 7, 6 + y, 2, 2, e); R(g, 11, 6 + y, 2, 2, e); R(g, 8, 9 + y, 4, 1, sh(e, .7)); }
    if (o.hat === 'flat') { R(g, 4, 1 + y, 12, 3, o.hc); R(g, 3, 3 + y, 14, 1, sh(o.hc, .7)); } else if (o.hat === 'straw') { R(g, 6, y, 8, 3, '#f0d28a'); R(g, 6, 2 + y, 8, 1, o.hc); R(g, 2, 3 + y, 16, 1, '#e0bf70'); } else { R(g, 9, y, 1, 3, m2); R(g, 8, y, 3, 1, e); } return c; };
  const d = [0, 1, 0, 1].map(i => f(i)); return { d, l: d, r: d, u: [0, 1, 0, 1].map(i => f(i, 1)), bot: 1 };
}
const tint = (c, k) => { const d = cv(c.width, c.height), g = G(d); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = k; g.fillRect(0, 0, d.width, d.height); return d; };

const lerp = (a, b, t) => a + (b - a) * t, dith = (x, y) => [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]][y & 3][x & 3] / 16;
const pickC = (cols, v, x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v * (cols.length - 1) + dith(x, y))))];
function paint(w, h, f) { const c = cv(w, h), g = G(c), im = g.createImageData(w, h), D = im.data, memo = {}; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = f(x, y); if (!k) continue; const q = memo[k] || (memo[k] = rgb(k)), i = (y * w + x) * 4; D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2]; D[i + 3] = 255; } g.putImageData(im, 0, 0); return c; }
const shell = (w, h) => { const c = cv(w, h), em = cv(w, h); return { c, em, g: G(c), e: G(em), w, h, L: [] }; };
const lit = (b, x, y, w, h, k) => { R(b.e, x, y, w, h, k); };
const parasol = (a, c) => mk(44, 42, g => { R(g, 21, 6, 2, 35, '#e8dcc0'); for (let x = 0; x < 42; x++) { const y = 14 - Math.sqrt(Math.max(0, 441 - (x - 21) ** 2)) * .55; R(g, 1 + x, y + 2, 1, 14 - y, (x / 6 | 0) % 2 ? a : c); R(g, 1 + x, 14, 1, 2, sh((x / 6 | 0) % 2 ? a : c, .8)); } }, false);
const palm = mk(66, 96, g => { for (let y = 0; y < 66; y++) { const x = 32 + Math.sin(y / 30) * 5 | 0; R(g, x, 28 + y, 5, 1, y % 5 ? '#a37a4c' : '#7d5a36'); R(g, x, 28 + y, 1, 1, '#c99a64'); } for (let i = 0; i < 9; i++) { const a = -3.0 + i * .36; for (let t = 0; t < 30; t++) { const x = 35 + Math.cos(a) * t, y = 28 + Math.sin(a) * t * .75 + t * t * .022; R(g, x | 0, y | 0, 2, 2, i % 2 ? '#3f8a52' : '#56a85c'); if (t > 5) R(g, x | 0, y + 2 | 0, 1, 5 - Math.abs(t - 16) / 5, i % 2 ? '#2f6f45' : '#3f8a52'); } } R(g, 32, 28, 4, 4, '#8f5a2f'); R(g, 37, 30, 3, 3, '#8f5a2f'); }, false);
const pole = (k, lamp, head) => { const c = mk(16, 62, g => { R(g, 7, 12, 2, 48, k); R(g, 5, 57, 6, 4, k); R(g, 6, 30, 4, 1, k); head ? head(g) : (R(g, 4, 3, 8, 9, lamp), R(g, 3, 2, 10, 2, k), R(g, 4, 11, 8, 1, k)); }, false); return c; };
const bench = (a, b) => mk(44, 26, g => { [4, 9, 16].forEach((y, i) => { R(g, 1, y, 42, 3, i === 2 ? a : sh(a, .86)); R(g, 1, y, 42, 1, sh(a, 1.2)); }); [4, 38].forEach(x => { R(g, x, 6, 2, 19, b); }); }, false);
const boardArt = (post, roof, cork) => mk(54, 58, g => { R(g, 5, 10, 3, 47, post); R(g, 46, 10, 3, 47, post); R(g, 3, 12, 48, 30, sh(post, 1.2)); R(g, 5, 14, 44, 26, cork); R(g, 0, 6, 54, 6, roof); R(g, 1, 6, 52, 2, sh(roof, 1.3)); R(g, 8, 17, 11, 14, '#fff6df'); R(g, 10, 20, 7, 1, '#a98a6a'); R(g, 10, 23, 5, 1, '#a98a6a'); R(g, 22, 16, 11, 16, '#cfe6dc'); R(g, 24, 19, 7, 6, '#e08a3c'); R(g, 36, 18, 11, 11, '#f7c9b0'); R(g, 38, 21, 7, 1, '#7a2f3c'); [13, 27, 41].forEach(x => R(g, x, 16, 2, 2, '#d4452f')); }, false);
const at = (img, x, y, o = {}) => ({ img, x: Math.round(x - img.width / 2), y, ...o });
