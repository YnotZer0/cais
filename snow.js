// The big snowman: roll him, dress him, then take his hand. The way out of Fayre Lane. Needs art.js. One global: SNOW.
const SNOW = (() => {
  const SITE = { x: 848, y: 446 };
  // each snowball follows a marked trail to the ring, and grows as it goes
  const PATHS = [[[360, 372], [800, 372], [848, 446]], [[1100, 372], [896, 372], [848, 446]]];
  const LEN = PATHS.map(p => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0));
  const NEED = { body: LEN[0], head: LEN[1] };
  function onPath(k, d) {
    const p = PATHS[k];
    for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], l = Math.hypot(bx - ax, by - ay); if (d <= l || i === p.length - 1) { const u = Math.min(d, l) / l; return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, ux: (bx - ax) / l, uy: (by - ay) / l }; } d -= l; }
  }
  // bit 0 body, 1 head, 2 nose, 3 scarf, 4 hat, 5 arms, 6 eyes
  const PARTS = [
    [2, 'Carrot nose', 'Score 60 at darts in the Woolpack, or finish three games.'],
    [3, 'Scarf', 'Take a parcel from the post office to its door.'],
    [4, 'Hat', 'Keep a tune in the toy shop’s music box.'],
    [5, 'Twig arms', 'Give the squirrels two nuts. Each brings back a twig.'],
    [6, 'Coal eyes', 'Roast a pan of chestnuts and save two coals.']
  ];
  const ALL = 127;
  const st = env => (env.state.snow ||= { bits: 0, mine: 0, theirs: 0, mineH: 0, theirsH: 0, day: 0, games: 0, arms: 0, flown: 0 });
  const has = (env, b) => !!(st(env).bits >> b & 1);
  const rolled = (env, head) => { const s = st(env); return head ? s.mineH + s.theirsH : s.mine + s.theirs; };
  const size = (env, head) => Math.round(head ? 3 + 7 * Math.min(1, rolled(env, 1) / NEED.head) : 4 + 10 * Math.min(1, rolled(env, 0) / NEED.body));
  const snowToday = env => has(env, 0) && env.day > st(env).day;
  const balls = [onPath(0, 0), onPath(1, 0)]; // body, head
  const place = env => [0, 1].forEach(k => Object.assign(balls[k], onPath(k, Math.min(LEN[k], rolled(env, k)))));
  const loose = env => !has(env, 0) ? 0 : !has(env, 1) && snowToday(env) ? 1 : -1;
  const complete = env => st(env).bits === ALL;

  function earn(env, b) {
    const s = st(env); if (s.bits >> b & 1) return;
    if (b === 0) s.day = env.day;
    s.bits |= 1 << b; env.save(); env.pub();
    const p = PARTS.find(q => q[0] === b);
    env.toast(complete(env) ? 'The snowman blinks. Go and see him.' : p ? `${p[1]} for the snowman.` : b ? 'He has a head.' : 'The body’s in place. The head needs tomorrow’s snow.');
    env.log(p ? `Found the snowman’s ${p[1].toLowerCase()}` : 'Rolled part of the big snowman');
  }
  const game = (env, total) => { const s = st(env); s.games++; if (total >= 60 || s.games >= 3) earn(env, 2); env.save(); };
  const twig = env => { const s = st(env); if (s.bits >> 5 & 1) return; if (++s.arms >= 2) earn(env, 5); else { env.save(); setTimeout(() => env.toast('A squirrel drops a twig at your feet. One arm found.'), 1500); } };

  /* ---------- shared between players: parts are joined, rolling is added up ---------- */
  const emit = env => { const s = st(env); return [s.bits, Math.round(s.mine), Math.round(s.mineH), s.day]; };
  function merge(env) {
    const s = st(env); let ch = 0;
    for (const p of env.others) { const [bits, m, mh, day] = p.slice(13); if ((s.bits | bits) !== s.bits) { s.bits |= bits; ch = 1; } if (m > s.theirs) { s.theirs = m; ch = 1; } if (mh > s.theirsH) { s.theirsH = mh; ch = 1; } if (day && (!s.day || day < s.day)) { s.day = day; ch = 1; } }
    if (ch) env.save();
  }

  /* ---------- walking into a ball rolls it along its trail ---------- */
  let last = null, lastPub = 0;
  function roll(env, k, amount) {
    const s = st(env); if (k) s.mineH += amount; else s.mine += amount;
    place(env);
    if (performance.now() - lastPub > 600) { lastPub = performance.now(); env.save(); env.pub(); }
    if (rolled(env, k) >= LEN[k]) earn(env, k);
  }
  function step(dt, me, env) {
    merge(env); place(env);
    const k = loose(env), from = last; last = { x: me.x, y: me.y };
    if (k < 0) return;
    if (rolled(env, k) >= LEN[k]) return earn(env, k);
    if (!from) return;
    const mx = me.x - from.x, my = me.y - from.y, moved = Math.hypot(mx, my); if (moved < .05 || moved > 20) return;
    const b = balls[k], d = Math.hypot(b.x - me.x, b.y - me.y);
    if (d > size(env, k) + 18 || mx * b.ux + my * b.uy <= 0) return;
    roll(env, k, moved);
  }
  // the button gives a shove, and puts you behind the ball ready for the next one
  function shove(env, k) {
    roll(env, k, 48);
    if (loose(env) !== k) return;
    const r = size(env, k), p = onPath(k, Math.min(LEN[k], rolled(env, k))), me = env.me;
    me.x = p.x - p.ux * (r + 8); me.y = p.y - p.uy * (r + 4); me.path = null; last = { x: me.x, y: me.y };
  }

  /* ---------- art ---------- */
  const ball = (g, x, y, r, spin) => { for (let j = -r; j <= r; j++) { const w = Math.sqrt(r * r - j * j) | 0; R(g, x - w, y - r + j, w * 2 + 1, 1, j > r * .55 ? '#b9c8e2' : j > r * .15 ? '#dbe6f6' : '#ffffff'); } R(g, x - r, y - r, 1, 1, '#8fa3cc'); if (spin !== undefined) for (let i = 0; i < 5; i++) { const a = spin + i * 1.26; R(g, x + Math.cos(a) * r * .6 | 0, y - r + Math.sin(a) * r * .6 | 0, 2, 1, '#a9bcdf'); } for (let j = 0; j < 2; j++) { g.fillStyle = '#6d7fa8'; g.fillRect(x - r + 2 + j, y + j, r * 2 - 4 - j * 2, 1); } };
  // feet at x,y; which parts he wears comes from the bits
  function figureOf(g, x, y, bits, t, wave) {
    const has_ = b => bits >> b & 1, bob = bits === ALL ? Math.round(Math.sin(t / 420)) : 0;
    x = Math.round(x); y = Math.round(y);
    if (has_(0)) ball(g, x, y, 14);
    const hy = y - 24 + bob;
    if (has_(5)) { const up = wave ? Math.round(Math.sin(t / 180) * 3) : 0; [[-1, 0], [1, up]].forEach(([s, u]) => { for (let i = 0; i < 13; i++) R(g, x + s * (11 + i), y - 19 - (i >> 1) - (u * i >> 3), 1, 2, '#6b4532'); R(g, x + s * 22, y - 28 - u, 1, 4, '#6b4532'); R(g, x + s * 19, y - 26 - u, 1, 3, '#6b4532'); }); }
    if (has_(1)) ball(g, x, hy, 10);
    if (!has_(1)) return;
    if (has_(3)) { for (let i = -8; i < 9; i++) R(g, x + i, hy - 1, 1, 4, (i + 8) % 4 < 2 ? '#c0272d' : '#fff6df'); for (let j = 0; j < 9; j++) R(g, x + 4, hy + 2 + j, 4, 1, j % 3 ? '#c0272d' : '#fff6df'); }
    if (has_(6)) { R(g, x - 4, hy - 14, 3, 3, '#1c1420'); R(g, x + 2, hy - 14, 3, 3, '#1c1420'); for (let i = -3; i < 4; i += 2) R(g, x + i, hy - 5 - (Math.abs(i) > 1), 1, 1, '#1c1420'); }
    if (has_(2)) for (let i = 0; i < 9; i++) R(g, x + i, hy - 10 + (i > 4), 1, i < 5 ? 3 : 2, '#f0913a');
    if (has_(4)) { R(g, x - 9, hy - 22, 19, 3, '#fff6df'); R(g, x - 7, hy - 28, 15, 6, '#3a5f9c'); R(g, x - 4, hy - 31, 9, 3, '#3a5f9c'); ball(g, x, hy - 30, 3); }
  }
  function trail(g, k, from, t, hidden) {
    for (let d = from + 18, n = 0; d < LEN[k] - 14; d += 13, n++) {
      const p = onPath(k, d); if (byTree(p) !== hidden) continue;
      const lit = (t / 160 - n | 0) % 6 === 0, c = lit ? '#e0762f' : '#3a5f9c';
      for (let i = 0; i < 4; i++) { const bx = p.x - p.ux * i, by = p.y - p.uy * i; R(g, bx - p.uy * i | 0, by + p.ux * i | 0, 2, 2, c); R(g, bx + p.uy * i | 0, by - p.ux * i | 0, 2, 2, c); }
    }
  }
  const byTree = p => p.x > 668 && p.x < 756 && p.y < 420;
  const label = (g, str, x, y) => { const w = str.length * 4 + 5; R(g, x - w / 2 | 0, y, w, 9, '#132a5e'); text(g, str, (x - w / 2 | 0) + 3, y + 2, '#ffffff'); };
  function loosePile(g, bits) {
    const x = SITE.x + 24, y = SITE.y + 6;
    if (!(bits & 2)) {
      if (bits >> 2 & 1) for (let i = 0; i < 9; i++) R(g, x + i, y - (i > 4), 1, i < 5 ? 3 : 2, '#f0913a');
      if (bits >> 3 & 1) for (let i = 0; i < 14; i++) R(g, x + 12 + i, y - 1, 1, 4, i % 4 < 2 ? '#c0272d' : '#fff6df');
      if (bits >> 4 & 1) { R(g, x, y + 8, 15, 3, '#fff6df'); R(g, x + 2, y + 3, 11, 5, '#3a5f9c'); }
      if (bits >> 6 & 1) { R(g, x + 18, y + 6, 3, 3, '#1c1420'); R(g, x + 23, y + 7, 3, 3, '#1c1420'); }
    }
    if (bits >> 5 & 1 && !(bits & 1)) for (let i = 0; i < 16; i++) { R(g, x + 28 + i, y + 2 - (i >> 2), 1, 2, '#6b4532'); R(g, x + 28 + i, y + 7 + (i >> 3), 1, 2, '#6b4532'); }
  }
  function draw(add, g, t, env) {
    const s = st(env), k = loose(env), worn = s.bits & 2 ? s.bits : s.bits & 1 ? s.bits & (1 | 32) : 0;
    place(env);
    // painted on the ground, so everyone walks over it
    add(0, () => {
      if (k >= 0) trail(g, k, rolled(env, k), t, false);
      if (!complete(env)) for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283; R(g, SITE.x + Math.cos(a) * 21 | 0, SITE.y - 2 + Math.sin(a) * 8 | 0, 2, 2, (t / 300 | 0) % 2 ? '#e0762f' : '#3a5f9c'); }
    });
    if (k >= 0) add(424.5, () => trail(g, k, rolled(env, k), t, true));
    add(SITE.y, () => { figureOf(g, SITE.x, SITE.y, worn, t, complete(env)); loosePile(g, s.bits); });
    if (!(s.bits & 1)) add(SITE.y + 1, () => label(g, 'SNOWMAN', SITE.x, SITE.y + 9));
    if (k >= 0) add(byTree(balls[k]) ? 424.6 : balls[k].y, () => { const b = balls[k], r = size(env, k), bob = Math.round(Math.sin(t / 240) * 2); ball(g, b.x | 0, b.y | 0, r, rolled(env, k) / 8); label(g, 'ROLL ME', b.x, (b.y | 0) - r * 2 - 18 + bob); for (let i = 0; i < 4; i++) R(g, (b.x | 0) - 3 + i, (b.y | 0) - r * 2 - 8 + bob + i, 7 - i * 2, 1, '#132a5e'); });
  }
  function spots(env) {
    const s = [], k = loose(env);
    if (k >= 0) s.push({ id: 'ball', x: balls[k].x, y: balls[k].y + 2, l: k ? 'Push the snowman’s head' : 'Push the snowball', far: 30, pr: -2 });
    s.push({ id: 'snowman', x: SITE.x, y: SITE.y + 8, l: complete(env) ? 'Take his hand' : 'Look at the snowman', far: 24 });
    return s;
  }
  function use(id, env) {
    const k = loose(env);
    if (id === 'ball' && k >= 0) return shove(env, k);
    if (complete(env)) return env.say('The snowman', 'He doesn’t say anything. He holds out his hand, and looks up.', [['Take it', () => env.fly()], ['Not yet']]);
    const missing = PARTS.filter(p => !has(env, p[0])).length;
    env.say('You', !has(env, 0) ? 'Just a ring in the snow. The dashes lead back to a snowball on the lane.' : !has(env, 1) ? (snowToday(env) ? 'Fresh snow today. His head is waiting at the far end of the dashes.' : 'A body, no head. There should be fresh snow tomorrow.') : `Nearly somebody. ${missing} thing${missing > 1 ? 's' : ''} still to find.`);
  }
  function board(env) {
    const k = st(env), li = (ok, name, hint) => `<li>${ok ? `<b>Done:</b> ${name}` : `<b>${name}.</b> ${hint}`}</li>`;
    if (complete(env)) return '<h3>The big snowman</h3><p>He’s ready. Go and take his hand.</p>';
    const pc = (h) => Math.min(100, Math.floor(rolled(env, h) / NEED[h ? 'head' : 'body'] * 100));
    return `<h3>Build the big snowman</h3><p>Finish him and he’ll take you somewhere new. What either of you finds counts.</p><ul style="padding-left:20px">${li(has(env, 0), 'Body', `On the lane, left of the big tree. Push it along the dashes to the ring. ${pc(0)}% there.`)}${li(has(env, 1), 'Head', !has(env, 0) ? 'After the body.' : snowToday(env) ? `Fresh snow today. It’s at the far right of the lane. ${pc(1)}% there.` : 'Needs tomorrow’s fresh snow.')}${PARTS.map(p => li(has(env, p[0]), p[1], p[2])).join('')}</ul>`;
  }

  /* ---------- the flight ---------- */
  const TUNE = '69 . 74 76 . 78 . . 76 . 74 69 . . . . 71 . 74 79 . 78 . . 76 . 74 76 . . . . 69 . 74 76 . 78 . . 81 . 79 78 . 76 . 74 . . 71 . 73 . 74 . . . . . . . . .'.split(' ');
  const FLY = 21000;
  function flight(env, done) {
    const c = document.createElement('canvas'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    c.id = 'fly'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'You fly with the snowman over the village and the sea to a neon city');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:6;touch-action:none;image-rendering:pixelated';
    const W = 192, H = Math.round(W * Math.min(2.4, Math.max(.6, innerHeight / innerWidth))); c.width = W; c.height = H; document.body.append(c);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const look = env.look(), t0 = performance.now(); let beat = -1, landed = false;
    const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
    const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, '0')).join('');
    const SIGNS = [['NOODLES', '#ff5ac0'], ['DEAD WAX', '#5ae6ff'], ['ROBOTS', '#c8ff5a'], ['THE STATIC', '#ffd36a']];
    function city(y, t) {
      for (let i = 0; i < 12; i++) { const x = i * 17 - 6, h = 40 + hs(i, 3) * 70 | 0; R(g, x, y - h, 16, h + 200, i % 2 ? '#241b4a' : '#1b1438'); for (let a = 4; a < h + 40; a += 6) for (let b = 2; b < 14; b += 4) if (hs(i * 31 + b, a) > .55) R(g, x + b, y - h + a, 2, 2, hs(a, i) > .7 ? '#5ae6ff' : '#ff7ab8'); }
      SIGNS.forEach(([s, k], i) => { const x = [8, 118, 62, 130][i], yy = y - [62, 44, 24, 80][i]; R(g, x - 3, yy - 3, s.length * 4 + 5, 11, '#0e0a22'); if ((t / 420 + i * 1.3 | 0) % 7) text(g, s, x, yy, k); });
    }
    function frame(now) {
      if (!c.isConnected) return;
      const t = now - t0, k = Math.min(1, t / FLY), sea = Math.max(0, Math.min(1, (k - .2) / .2)), night = Math.max(0, Math.min(1, (k - .55) / .25));
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, mix('#1c2556', '#12082e', night)); gr.addColorStop(1, mix('#7d78b8', '#a04fa0', night)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 80; i++) R(g, ((hs(i, 1) * W - t * .004 * (1 + i % 3)) % W + W) % W, hs(i, 2) * H * .7, 1, 1, (t / 500 + i | 0) % 5 ? '#ffffff' : '#7d78b8');
      for (let j = -11; j <= 11; j++) { const w = Math.sqrt(121 - j * j) | 0; R(g, 158 - w, (H * .15 | 0) + j, w * 2, 1, '#f4f0d0'); }
      // the village drops away
      const vy = H * .6 + k * H * 1.25;
      if (vy < H + 90) for (let i = 0; i < 6; i++) { const x = i * 36 - (t * .006) % 36 - 8 | 0, y = vy + hs(i, 9) * 14; R(g, x, y, 28, 60, '#b79b68'); for (let j = 0; j < 12; j++) R(g, x - 2 + j * 1.2, y - j, 32 - j * 2.4, 1, '#f4f7fc'); R(g, x + 5, y + 8, 6, 6, '#ffc65e'); R(g, x + 17, y + 8, 6, 6, '#ffc65e'); }
      if (sea && k < .72) { const sy = lerp(H + 4, H * .72, sea); R(g, 0, sy, W, H - sy, '#1f3560'); for (let i = 0; i < 60; i++) { const x = ((hs(i, 11) * W - t * .03) % W + W) % W; R(g, x, sy + 3 + hs(i, 12) * (H - sy), 3 + hs(i, 13) * 6, 1, i % 4 ? '#4a6aa0' : '#dfe7f4'); } }
      if (k > .55) city(lerp(H + 130, H * .86, (k - .55) / .35), t);
      // the two of you
      const land = Math.max(0, (k - .86) / .14), float = still ? 0 : Math.sin(t / 620) * 4 * (1 - land), px = lerp(W * .3, W * .38, k * 3), py = lerp(lerp(H * .86, H * .42, k * 7), H * .78, land) + float;
      if (k > .08 && land < 1) for (let i = 0; i < 16; i++) R(g, px - 6 - i * 5 - (t / 30) % 5, py - 14 + Math.sin(t / 200 + i) * 5 + i, 1, 1, '#ffffff');
      if (k > .7) { const ry = lerp(H + 40, H * .78, (k - .7) / .16); R(g, 0, ry, W, H - ry + 2, '#2f2a5c'); R(g, 0, ry, W, 3, '#5a4f96'); for (let x = 6; x < W; x += 26) R(g, x, ry + 9, 14, 2, '#453b7a'); R(g, 150, ry - 16, 16, 16, '#453b7a'); R(g, 148, ry - 19, 20, 4, '#5a4f96'); }
      figureOf(g, px + 32, py + 4, ALL, t, land > 0);
      const me = look.r[0]; g.drawImage(me, Math.round(px - 12), Math.round(py - me.height - 2));
      if (land < 1) { R(g, px + 1, py - 15, 11, 2, '#6b4532'); }
      if (k > .55) for (let i = 0; i < 70; i++) { const x = (hs(i, 21) * W + t * .02) % W, y = (hs(i, 22) * H + t * (.14 + hs(i, 23) * .1)) % H; R(g, x, y, 1, 3, '#9fd8ff66'); }
      else for (let i = 0; i < 50; i++) R(g, ((hs(i, 31) * W - t * .02) % W + W) % W, (hs(i, 32) * H + t * .018) % H, 1, 1, '#ffffff');
      const say = k < .2 ? 'Hold tight.' : k < .42 ? 'Past the chimneys.' : k < .62 ? 'Out over the sea.' : k < .86 ? 'Something is glowing.' : 'Static Row. Raining.';
      const w = say.length * 4 + 7; R(g, (W - w) / 2 | 0, 8, w, 11, '#0e0a22aa'); text(g, say.toUpperCase().replace(/[’.]/g, ''), (W - w) / 2 + 4 | 0, 11, '#ffffff');
      const b = t / 260 | 0; if (b !== beat && t < FLY) { beat = b; const n = +TUNE[b % TUNE.length]; if (n) { env.note(440 * 2 ** ((n - 69) / 12), 1.1, .07, 0, 'sine'); env.note(440 * 2 ** ((n - 57) / 12), .7, .02, 0, 'triangle'); } if (b % 6 === 0) env.note(440 * 2 ** (([50, 55, 47, 57][b / 6 % 4 | 0] - 69) / 12), 1.6, .05, 0, 'sine'); }
      if (k === 1 && !landed) { landed = true; arrive(); }
      requestAnimationFrame(frame);
    }
    const bar = document.createElement('div'); bar.id = 'flybar'; bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:24px;z-index:7;display:flex;flex-direction:column;gap:8px;align-items:center';
    const btn = (label, fn) => { const b = document.createElement('button'); b.textContent = label; b.style.cssText = 'font:700 17px Gabarito,sans-serif;border:0;border-radius:14px;padding:14px 22px;background:#fff;color:#132a5e'; b.onclick = fn; bar.append(b); return b; };
    const end = toCity => { c.remove(); bar.remove(); done(toCity); };
    function arrive() {
      const s = st(env); s.flown = 1; env.save(); env.log('Flew with the snowman to Static Row');
      bar.innerHTML = '<p style="margin:0;color:#fff;background:#0e0a22cc;padding:10px 14px;border-radius:14px;font:700 16px Gabarito,sans-serif;text-align:center">Static Row. Half the power is out, and they could use some help.</p>';
      btn('Step into Static Row', () => end(true)).focus({ preventScroll: true });
      btn('Fly home to the fayre', () => end(false));
    }
    document.body.append(bar); btn('Skip the flight', () => { const s = st(env); s.flown = 1; env.save(); end(true); });
    requestAnimationFrame(frame);
  }

  /* ---------- for testing ---------- */
  const test = {
    parts: env => { const s = st(env); s.bits |= 0b1111100; env.save(); env.pub(); },
    day: env => { st(env).day = env.day - 1; env.save(); env.pub(); },
    finish: env => { const s = st(env); s.bits = ALL; s.day = env.day - 1; env.save(); env.pub(); },
    clear: env => { env.state.snow = null; env.save(); env.pub(); }
  };
  return { SITE, step, draw, spots, use, board, earn, game, twig, emit, flight, test, balls, loose, state: st };
})();
