// The life of the fayre: rooms, parade, fireworks, squirrels, holly and the daily lantern jobs. Needs art.js and fayre.js. One global: VILLAGE.
const VILLAGE = (() => {
  const TW = o => figure({ s: '#eab894', h: '#2a2233', p: '#4a4456', b: '#4a3326', ...o });
  const figs = {
    Bea: TW({ t: '#8c3b4a', h: '#c9772f', long: 1, lh: 1, scarf: '#fff1d2' }),
    Nell: TW({ s: '#8a5a3c', t: '#e9e2d0', hat: 'bob', hc: '#ffffff', lh: 1 }),
    Pettifer: TW({ h: '#d9d3dc', t: '#2f4a7a', hat: 'flat', hc: '#1f2f50', beard: 1 }),
    Oddie: TW({ s: '#f0c09a', h: '#d9d3dc', t: '#5d7049', long: 1, scarf: '#d23a2e' }),
    Santa: TW({ h: '#f4f6fb', t: '#c0272d', p: '#c0272d', hat: 'bob', hc: '#c0272d', beard: 1, b: '#1c1420' }),
    Drum: TW({ t: '#2f7a68', hat: 'bob', hc: '#d23a2e', scarf: '#ffd36a' }),
    Lantern: TW({ s: '#b97a52', t: '#54406b', hat: 'bob', hc: '#f2b33a', long: 1, lh: 1 })
  };
  const st = env => (env.state.vil ||= { holly: 0, sweets: 0, gb: [], toys: [], tune: [0, 2, 4, 2, 0, 2, 4, 4], parcel: null, wreath: null, day: -1, bits: 0, stamps: 0, fed: 0, pd: 0, fw: [0, 0] });
  const pick = (a, n) => a[((n % a.length) + a.length) % a.length];
  const img = (c, z, alt) => `<img class="px" alt="${alt || ''}" width="${c.width * z}" height="${c.height * z}" src="${c.toDataURL()}">`;
  const card = (env, title, body, btns) => env.modal(`<h2>${title}</h2>${body}<div class="btns">${btns}</div>`);
  const q = (env, s) => env.$('mb').querySelector(s), all = (env, s) => env.$('mb').querySelectorAll(s);

  /* ---------- three lanterns a day ---------- */
  const JOBS = { parcel: 'Deliver the post office parcel', gbread: 'Ice a gingerbread at the bakery', order: 'Pack Nell’s order without a mistake', post: 'Sort the post without a mistake', darts: 'Score 60 at darts in the Woolpack', sweets: 'Catch five sweets from the parade', squirrel: 'Get a squirrel to take a nut', goose: 'Walk Mrs Pym home', wreath: 'Make a holly wreath', music: 'Set a tune in a music box', xo: 'Beat or draw with Bea at noughts and crosses' };
  const todays = day => { const k = Object.keys(JOBS), out = []; for (let i = 0; out.length < 3; i++) { const j = k[hs(day, i + 40) * k.length | 0]; if (!out.includes(j)) out.push(j); } return out; };
  const fresh = env => { const s = st(env); if (s.day !== env.day) { s.day = env.day; s.bits = 0; s.paid = 0; s.caught = 0; } return s; };
  const bits = env => { const s = fresh(env); let b = s.bits; for (const p of env.others) if (p[3] === env.day) b |= p[4]; return b; };
  function done(env, id) {
    const s = fresh(env), i = todays(env.day).indexOf(id); if (i < 0 || bits(env) >> i & 1) return;
    s.bits |= 1 << i; env.save(); env.pub(); env.toast('A lantern lights on the big tree.');
  }
  function settle(env) { const s = fresh(env); if (bits(env) === 7 && !s.paid) { s.paid = 1; s.stamps++; show = Date.now() + 20000; env.save(); env.toast('All three lanterns. The village sets off fireworks.'); env.log('Lit all three fayre lanterns'); } }
  const jobList = env => { const b = bits(env); return `<h3>Today’s three lanterns</h3><ul style="padding-left:20px">${todays(env.day).map((j, i) => `<li>${b >> i & 1 ? '<b>Lit:</b> ' : ''}${JOBS[j]}</li>`).join('')}</ul><p>Jobs done by either of you count. Lantern stamps so far: ${st(env).stamps}.</p>`; };

  /* ---------- music ---------- */
  const CAROLS = [
    ['Jingle Bells', .22, '76 76 76- 76 76 76- 76 79 72 74 76--- 77 77 77 77 77 76 76 76 76 74 74 76 74- 79- 76 76 76- 76 76 76- 76 79 72 74 76--- 77 77 77 77 77 76 76 76 79 79 77 74 72---'],
    ['We Wish You a Merry Christmas', .24, '67 72- 72 74 72 71 69- 69- 69 74- 74 76 74 72 71- 67- 67 76- 76 77 76 74 72- 69- 67 67 69- 74- 71- 72---'],
    ['Deck the Halls', .21, '79-- 77 76- 74- 72- 74- 76- 72- 74 76 77 74 76-- 74 72- 71- 72---']
  ].map(([n, beat, s]) => { const at = []; for (const w of s.split(' ')) { const len = 1 + (w.length - 2); at.push([parseInt(w), len]); for (let i = 1; i < len; i++) at.push(null); } return { n, beat, at }; });
  const freq = m => 440 * 2 ** ((m - 69) / 12);
  const playNote = (env, c, i, v) => { const n = c.at[i % c.at.length]; if (!n) return; env.note(freq(n[0]), c.beat * n[1] * 1.3, v, 0, 'triangle'); env.note(freq(n[0] + 12), c.beat * n[1], v * .35, 0, 'sine'); if (i % 4 === 0) env.note(freq(n[0] - 24), c.beat * 3, v * .7, 0, 'sine'); };
  const chosen = env => CAROLS[st(env).rec] || null;
  function records(env) {
    const s = st(env);
    card(env, 'Groove and Son', `<p>${chosen(env) ? `Playing now: <b>${chosen(env).n}</b>.` : 'Pick a record for the window speaker. The band will play it too.'}</p><div class="btns">${CAROLS.map((c, i) => `<button class="b" data-c="${i}" aria-pressed="${s.rec === i}">${c.n}</button>`).join('')}</div>`, `${chosen(env) ? '<button class="b" id="rs">Stop the music</button>' : ''}<button data-x>Done</button>`);
    all(env, '[data-c]').forEach(b => b.onclick = () => { s.rec = +b.dataset.c; lastBeat = lastSpin = -1; env.save(); env.close(); env.toast(`Now playing: ${CAROLS[s.rec].n}.`); });
    if (env.$('rs')) env.$('rs').onclick = () => { s.rec = null; env.save(); env.close(); env.toast('The needle lifts.'); };
  }

  /* ---------- parade ---------- */
  const PSPD = 34, PLEN = (1152 + 640) / PSPD * 1000, EVERY = 180000, LANE = 368;
  let show = 0;
  const rung = env => [st(env).pd, ...env.others.map(p => p[0])].filter(v => Math.abs(Date.now() - v) < PLEN + 8000);
  function paradeAt(env) { const now = Date.now(), r = rung(env).map(v => now - v).filter(el => el >= 0 && el < PLEN); if (r.length) return Math.max(...r); const el = now % EVERY; return el < PLEN ? el : -1; }
  const nextIn = env => Math.ceil((EVERY - Date.now() % EVERY) / 60000);
  const deer = (leg, nose) => mk(34, 30, g => { const c = '#8a5a34', d = '#6b4532'; R(g, 8, 13, 18, 8, c); R(g, 8, 13, 18, 2, '#b98455'); R(g, 3, 5, 8, 7, c); R(g, 6, 11, 5, 5, c); R(g, 2, 8, 3, 3, nose ? '#ff2a2a' : '#2a1c2b'); R(g, 6, 7, 1, 1, '#2a1c2b'); [[7, 1], [5, 0], [9, 2], [10, 0], [11, 3]].forEach(([x, y]) => R(g, x, y, 1, 5, '#e0bf80')); (leg ? [8, 12, 20, 24] : [10, 11, 22, 23]).forEach(x => R(g, x, 21, 2, 8, d)); R(g, 24, 11, 3, 4, '#fff1d2'); R(g, 12, 13, 2, 8, '#c0272d'); R(g, 12, 17, 2, 2, '#ffd36a'); });
  const DEER = [[deer(0), deer(1)], [deer(0, 1), deer(1, 1)]];
  const SLEIGH = mk(58, 40, g => { for (let x = 4; x < 52; x++) { const top = x < 14 ? 16 - (14 - x) : x > 42 ? 10 : 18; R(g, x, top, 1, 31 - top, '#b3222a'); R(g, x, top, 1, 2, '#ffd36a'); } R(g, 6, 34, 46, 2, '#c9a24f'); R(g, 2, 30, 6, 2, '#c9a24f'); R(g, 14, 31, 2, 3, '#c9a24f'); R(g, 40, 31, 2, 3, '#c9a24f'); R(g, 40, 4, 14, 12, '#6b4532'); R(g, 42, 2, 10, 4, '#8a5d40'); R(g, 43, 6, 5, 4, '#2f7a68'); R(g, 49, 8, 4, 5, '#3a5f9c'); for (let x = 18; x < 40; x += 6) R(g, x, 24, 2, 2, '#ffe9a0'); });
  const wheels = g => [8, 46].forEach(x => { R(g, x, 33, 10, 7, '#2a2430'); R(g, x + 3, 35, 4, 3, '#c9a24f'); });
  const SNOWF = mk(64, 52, g => { R(g, 2, 28, 60, 8, '#3a5f9c'); for (let x = 2; x < 62; x += 6) R(g, x, 36, 3, 2, '#f4f6fb'); wheels(g); const ball = (cx, cy, r) => { for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y) | 0; R(g, cx - w, cy + y, w * 2, 1, y > r * .5 ? '#cfd8e8' : '#ffffff'); } }; ball(32, 20, 11); ball(32, 8, 7); R(g, 29, 6, 2, 2, '#2a2430'); R(g, 34, 6, 2, 2, '#2a2430'); R(g, 32, 9, 7, 2, '#f0913a'); R(g, 25, 13, 14, 3, '#c0392b'); ball(13, 23, 4); ball(51, 23, 4); });
  const TREEF = mk(64, 58, g => { R(g, 2, 33, 60, 8, '#6b3f2a'); wheels(g); for (let i = 0; i < 30; i++) { const w = (i % 10) + i * .45; R(g, 32 - w, 3 + i, w * 2, 1, i % 10 < 2 ? '#eef4fc' : '#2f6b4a'); } for (let i = 0; i < 22; i++) R(g, 24 + hs(i, 91) * 16, 9 + hs(i, 92) * 22, 2, 2, ['#ffd873', '#ff5a4a', '#8ae6d6'][i % 3]); R(g, 30, 0, 4, 4, '#ffd873'); R(g, 6, 27, 9, 7, '#c0272d'); R(g, 48, 26, 9, 8, '#f2b33a'); });
  const walker = (g, f, x, t) => { const s = figs[f].l[(t / 130 | 0) % 4]; g.drawImage(s, Math.round(x - 10), LANE - s.height); };
  function parade(add, g, t, env) {
    const el = paradeAt(env); if (el < 0) return null; const head = 1180 - el / 1000 * PSPD, bob = (t / 150 | 0) % 2;
    add(LANE, () => {
      const on = x => x > -90 && x < 1250;
      [0, 22, 44].forEach((o, i) => { const x = head + o; if (!on(x)) return; walker(g, i === 1 ? 'Lantern' : 'Drum', x, t + i * 90); if (i !== 1) { R(g, x - 9, LANE - 14, 9, 8, '#c0272d'); R(g, x - 9, LANE - 14, 9, 2, '#fff1d2'); } else { R(g, x - 12, LANE - 24, 1, 12, '#6b4532'); R(g, x - 15, LANE - 14, 7, 8, '#ffd873'); } });
      const d0 = head + 90; [0, 30, 60, 90].forEach((o, i) => { const x = d0 + o; if (on(x)) g.drawImage(DEER[i === 0 ? 1 : 0][(bob + i) % 2], Math.round(x - 17), LANE - 30 - ((bob + i) % 2)); });
      const sx = d0 + 146; if (on(sx)) { R(g, d0 + 8, LANE - 15, sx - d0 - 30, 1, '#c9a24f'); const s = figs.Santa.l[0]; g.drawImage(s, Math.round(sx - 8), LANE - 40); g.drawImage(SLEIGH, Math.round(sx - 29), LANE - 39); if (bob) R(g, sx - 9, LANE - 34, 3, 6, '#c0272d'); }
      if (on(sx + 84)) g.drawImage(SNOWF, Math.round(sx + 52), LANE - 50 - bob); if (on(sx + 170)) g.drawImage(TREEF, Math.round(sx + 138), LANE - 56);
      [sx + 230, sx + 254].forEach((x, i) => on(x) && walker(g, i ? 'Lantern' : 'Drum', x, t + i * 60));
    });
    return head + 236;
  }

  /* ---------- sweets thrown from the sleigh ---------- */
  let sweets = [], lastThrow = 0;
  const SC_ = ['#ff5a6a', '#8ae6d6', '#ffd36a', '#a85ce0'];

  /* ---------- fireworks ---------- */
  const FC = ['#ff6a5a', '#ffd36a', '#8ae6d6', '#c79bff', '#ffffff', '#7fb8ff'];
  let bursts = [], lastAuto = 0, seenFw = {};
  function burst(env, x, col, big = 1) { bursts.push({ x, y: .07 + Math.random() * .2, col, t: performance.now(), big }); if (bursts.length > 14) bursts.shift(); env.note(70 + Math.random() * 30, .35, .09, .5, 'sine'); for (let i = 0; i < 4; i++) env.note(1500 + Math.random() * 1500, .08, .012, .55 + i * .07, 'square'); }
  function rocket(env) {
    card(env, 'Light a rocket', `<p>From the end of the jetty. Pick a colour.</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${FC.map((c, i) => `<button data-f="${i}" aria-label="Colour ${i + 1}" style="min-height:48px;background:${c};border:2px solid #132a5e55"></button>`).join('')}</div>`, '<button class="b" data-x>Not tonight</button>');
    all(env, '[data-f]').forEach(b => b.onclick = () => { const s = st(env); s.fw = [Date.now(), +b.dataset.f]; env.save(); env.close(); env.pub(); env.toast('Stand back. Look up.'); });
  }
  function sky(X, W, H, env) {
    const now = performance.now(), el = paradeAt(env), big = Date.now() < show;
    if ((big || el >= 0) && now - lastAuto > (big ? 420 : 1900)) { lastAuto = now; burst(env, .1 + Math.random() * .8, FC[Math.random() * 6 | 0]); }
    [[-1, st(env).fw], ...env.others.map((p, i) => [i, [p[1], p[2]]])].forEach(([k, [ts, c]]) => { if (seenFw[k] !== ts && Math.abs(Date.now() - ts) < 15000) { seenFw[k] = ts; for (let n = 0; n < 3; n++) setTimeout(() => burst(env, .35 + n * .15, FC[c], 1.5), 600 + n * 450); } });
    bursts = bursts.filter(b => now - b.t < 2100);
    X.save(); X.globalCompositeOperation = 'lighter';
    for (const b of bursts) {
      const a = (now - b.t) / 1000, cx = b.x * W, cy = b.y * H, u = Math.min(W, H) / 200;
      if (a < .5) { X.globalAlpha = .8; X.fillStyle = '#ffe9a0'; X.fillRect(cx, cy + (H * .3) * (1 - a * 2), u * 1.5, u * 6); continue; }
      const k = a - .5; X.globalAlpha = Math.max(0, 1 - k / 1.5); X.fillStyle = b.col;
      for (let i = 0; i < 34; i++) { const an = i / 34 * 6.283, sp = (i % 2 ? 1 : .62) * 34 * u * b.big, d = sp * (1 - Math.exp(-k * 3.2)), z = u * (2.4 - k); X.fillRect(cx + Math.cos(an) * d, cy + Math.sin(an) * d + k * k * 9 * u, z, z); }
    }
    X.restore();
  }

  /* ---------- squirrels, holly, the wreath table ---------- */
  const SQ = (up) => spr(up ? ['.rr......', 'rrrr..r..', 'rrrr.rrr.', '.rrr.rer.', '..rrrrrr.', '..rrrrcr.', '...rrccr.', '...r..r..'] : ['..rr.....', '.rrrr....', 'rrrr..rr.', 'rr...rrer', 'rr.rrrrr.', '.rrrrrcr.', '..rrrrr..', '..r...r..'], { r: '#b4552a', c: '#f0d2a8', e: '#1c1420' });
  const SQUIRREL = [SQ(0), SQ(1)];
  const TREES = [[28, 420], [164, 452], [938, 462], [960, 388], [1124, 440], [1096, 352]];
  const sq = TREES.slice(1, 5).map(([x, y], i) => ({ x: x + 20, y: y + 6, tx: x, ty: y + 6, h: 0, f: 1, m: 'walk', wait: 500 + i * 700, home: i + 1 }));
  let nut = null;
  function squirrels(dt, me, env) {
    const k = dt / 16.7;
    for (const s of sq) {
      const [hx, hy] = TREES[s.home], scared = Math.hypot(me.x - s.x, me.y - s.y) < 34 && !nut && s.h < 5;
      if (scared && s.m !== 'flee' && s.m !== 'climb') { s.m = 'flee'; s.tx = hx; s.ty = hy + 3; }
      if (s.m === 'climb') { s.h = Math.min(34, s.h + 1.3 * k); if (s.h >= 34) { s.m = 'perch'; s.wait = 2200 + Math.random() * 2500; } continue; }
      if (s.m === 'perch') { if ((s.wait -= dt) < 0 && Math.hypot(me.x - hx, me.y - hy) > 40) s.m = 'down'; continue; }
      if (s.m === 'down') { s.h = Math.max(0, s.h - .9 * k); if (!s.h) { s.m = 'walk'; s.wait = 900; s.tx = s.x; s.ty = s.y; } continue; }
      if (s.m === 'eat') { if ((s.wait -= dt) < 0) { s.m = 'flee'; s.tx = hx; s.ty = hy + 3; nut = null; } continue; }
      if (nut && nut.sq === s) { s.tx = nut.x; s.ty = nut.y; }
      const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy);
      if (d < 2) {
        if (nut && nut.sq === s) { s.m = 'eat'; s.wait = 3500; st(env).fed++; done(env, 'squirrel'); SNOW.twig(env); env.toast('It takes the nut, and keeps one eye on you.'); continue; }
        if (s.m === 'flee') { s.m = 'climb'; continue; }
        if ((s.wait -= dt) < 0) { s.wait = 600 + Math.random() * 1800; if (Math.random() < .25) { s.m = 'flee'; s.tx = hx; s.ty = hy + 3; } else { s.tx = hx + (Math.random() - .5) * 90; s.ty = Math.min(466, hy + (Math.random() - .3) * 34); } }
      } else { const v = (s.m === 'flee' ? 2.2 : nut && nut.sq === s ? .8 : 1.1) * k, m = Math.min(v, d); s.x += dx / d * m; s.y += dy / d * m; s.f = dx > 0 ? 1 : 0; }
    }
  }
  function leaveNut(me, env) { const free = sq.filter(s => s.h === 0 && s.m !== 'eat'); const s = (free.length ? free : sq).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; s.h = 0; s.m = 'walk'; nut = { x: me.x + 12, y: me.y + 2, sq: s }; env.toast('A nut goes down. Hold still.'); }
  const holly = seed => mk(34, 30, g => { for (let i = 0; i < 70; i++) { const a = hs(seed, i) * 6.28, r = Math.sqrt(hs(seed + 1, i)), x = 17 + Math.cos(a) * r * 13 | 0, y = 17 + Math.sin(a) * r * 10 | 0, c = y < 14 ? '#2f8a52' : y < 20 ? '#1f6b42' : '#154d33'; R(g, x - 2, y, 6, 2, c); R(g, x, y - 1, 2, 4, c); R(g, x - 1, y, 2, 1, '#7fc48a'); } for (let i = 0; i < 16; i++) { const x = 7 + hs(seed + 2, i) * 20 | 0, y = 10 + hs(seed + 3, i) * 14 | 0; R(g, x, y, 2, 2, '#e3262f'); R(g, x, y, 1, 1, '#ffb3a8'); } for (let x = 8; x < 27; x++) if (hs(seed + 4, x) > .45) R(g, x, 7 + Math.abs(x - 17) / 3 | 0, 1, 2, '#f6f9fe'); });
  const HOLLY = [[118, 396], [236, 460], [516, 458], [786, 398], [1000, 462], [1062, 456]].map(([x, y], i) => ({ x, y, img: holly(i * 7 + 3) }));
  const TABLE = mk(40, 28, g => { R(g, 2, 9, 36, 5, '#c98f58'); R(g, 4, 14, 3, 13, '#6b4532'); R(g, 33, 14, 3, 13, '#6b4532'); R(g, 7, 4, 11, 5, '#1f6b42'); R(g, 10, 5, 2, 2, '#e3262f'); R(g, 23, 5, 9, 4, '#d23a2e'); R(g, 26, 3, 3, 3, '#ffd36a'); });
  const TAB = { x: 920, y: 414 };
  const RIB = [['#d23a2e', 'Red ribbon'], ['#ffd36a', 'Gold ribbon'], ['#3a5f9c', 'Blue ribbon'], ['#a85c9c', 'Plum ribbon']];
  const WR = {};
  const wreathArt = w => WR[w.join()] ||= mk(24, 26, g => { const [rib, n, extra] = w; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, x = 11 + Math.cos(a) * 8 | 0, y = 11 + Math.sin(a) * 8 | 0; R(g, x - 1, y - 1, 4, 3, i % 3 ? '#1f6b42' : '#2f8a52'); } for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .5; R(g, 11 + Math.cos(a) * 8 | 0, 11 + Math.sin(a) * 8 | 0, 2, 2, extra ? ['#f4f6fb', '#ffd36a'][i % 2] : '#e3262f'); } R(g, 7, 18, 10, 3, RIB[rib][0]); R(g, 8, 21, 3, 5, RIB[rib][0]); R(g, 13, 21, 3, 5, RIB[rib][0]); });
  function wreath(env, w = [0, 6, 0]) {
    const s = st(env);
    if (s.holly < 3) return env.say('You', `A wreath wants three sprigs of holly. You have ${s.holly}. The bushes around the green are full of it.`);
    card(env, 'Make a wreath', `<div style="text-align:center">${img(wreathArt(w), 6, 'Your wreath')}</div>`, `<button class="b" id="wr">${RIB[w[0]][1]}</button><button class="b" id="wb">${w[1]} berries</button><button class="b" id="we">${w[2] ? 'White and gold' : 'Holly red'}</button><button id="wk">Hang it on your door at home</button><button class="b" data-x>Not yet</button>`);
    env.$('wr').onclick = () => wreath(env, [(w[0] + 1) % 4, w[1], w[2]]); env.$('wb').onclick = () => wreath(env, [w[0], w[1] >= 10 ? 3 : w[1] + 1, w[2]]); env.$('we').onclick = () => wreath(env, [w[0], w[1], 1 - w[2]]);
    env.$('wk').onclick = () => { s.holly -= 3; s.wreath = [...w]; env.save(); env.close(); done(env, 'wreath'); env.toast('It will be on your front door at the harbour.'); };
  }

  /* ---------- the Woolpack: darts, noughts and crosses ---------- */
  let run = 0;
  function darts(env, shots = [], x = null) {
    const over = shots.length === 3, total = shots.reduce((a, s) => a + s[2], 0);
    card(env, 'Darts', `<p role="status">${over ? `${total} with three darts. ${total >= 60 ? 'Bea nods slowly.' : 'Bea says the board is a bit slow today.'}` : x === null ? `Dart ${shots.length + 1}. Stop the line near the middle, first across.` : 'Now up and down.'}</p><canvas id="dc" width="64" height="64" aria-label="Dartboard" style="width:100%;max-width:300px;display:block;margin:auto;image-rendering:pixelated"></canvas>`, `<button id="th">${over ? 'Another game' : x === null ? 'Stop' : 'Throw'}</button><button class="b" data-x>Sit down</button>`);
    const c = env.$('dc'), g = G(c), me = ++run; let p = 32;
    const draw = t => {
      if (me !== run || env.$('dc') !== c || !c.offsetParent) return; p = 32 + Math.sin(t / 330) * 29; g.clearRect(0, 0, 64, 64);
      [[30, '#2a2430'], [24, '#f0e2c0'], [18, '#2f7a68'], [11, '#f0e2c0'], [5, '#d23a2e']].forEach(([r, k]) => { for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y) | 0; R(g, 32 - w, 32 + y, w * 2, 1, k); } });
      shots.forEach(([a, b]) => { R(g, a - 1, b - 1, 3, 3, '#3a5f9c'); R(g, a, b, 1, 1, '#ffffff'); });
      if (!over) { if (x === null) R(g, p, 0, 1, 64, '#ff9a3c'); else { R(g, x, 0, 1, 64, '#ff9a3c88'); R(g, 0, p, 64, 1, '#ff9a3c'); } }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
    env.$('th').onclick = () => { if (over) return darts(env); const v = Math.round(p); if (x === null) return darts(env, shots, v); const r = Math.hypot(x - 32, v - 32), pts = r <= 5 ? 50 : r <= 11 ? 25 : r <= 18 ? 15 : r <= 24 ? 10 : r <= 30 ? 5 : 0, next = [...shots, [x, v, pts]]; if (next.length === 3) { const sum = next.reduce((a, s) => a + s[2], 0); if (sum >= 60) done(env, 'darts'); SNOW.game(env, sum); } darts(env, next); };
  }
  const LINES3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const win = b => LINES3.map(l => b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]] ? b[l[0]] : 0).find(Boolean);
  function xo(env, b = Array(9).fill(0)) {
    const w = win(b), over = w || b.every(Boolean);
    card(env, 'Noughts and crosses', `<p role="status">${w === 1 ? 'You win. Bea blames the fire.' : w === 2 ? 'Bea wins, and is unbearable about it.' : over ? 'A draw. Honour survives.' : 'You are crosses.'}</p><div style="display:grid;grid-template-columns:repeat(3,72px);gap:6px;justify-content:center">${b.map((v, i) => `<button class="b" data-i="${i}" aria-label="Square ${i + 1}" style="height:72px;font-size:34px;padding:0">${v === 1 ? '✕' : v === 2 ? '○' : ''}</button>`).join('')}</div>`, `${over ? '<button id="ag">Again</button>' : ''}<button class="b" data-x>Leave the board</button>`);
    if (over) env.$('ag').onclick = () => xo(env);
    all(env, '[data-i]').forEach(btn => btn.onclick = () => {
      const i = +btn.dataset.i; if (over || b[i]) return; const n = [...b]; n[i] = 1;
      if (!win(n) && n.some(v => !v)) { const open = n.map((v, k) => v ? -1 : k).filter(k => k >= 0), finds = p => open.find(k => { const m = [...n]; m[k] = p; return win(m) === p; }); const move = finds(2) ?? (Math.random() < .75 ? finds(1) : undefined) ?? (!n[4] && Math.random() < .6 ? 4 : open[Math.random() * open.length | 0]); n[move] = 2; }
      if (win(n) === 1 || (!win(n) && n.every(Boolean))) done(env, 'xo'); xo(env, n);
    });
  }

  /* ---------- the bakery: icing and orders ---------- */
  const ICE = ['#ffffff', '#ff7a9a', '#8ae6d6', '#ffd36a', '#a85ce0'], SHAPE = ['Gingerbread person', 'Star', 'Little house'], TRIM = ['Buttons', 'Zigzags', 'Sprinkles'];
  const valid4 = (a, m) => Array.isArray(a) && a.length === m.length && a.every((v, i) => v >= 0 && v < m[i]);
  const GB = {};
  const gbread = a => GB[a.join()] ||= mk(28, 28, g => { const [s, c, t] = a, k = '#b5763a', ic = ICE[c];
    if (s === 0) { R(g, 10, 2, 8, 8, k); R(g, 9, 10, 10, 10, k); R(g, 2, 11, 24, 4, k); R(g, 8, 19, 4, 8, k); R(g, 16, 19, 4, 8, k); R(g, 11, 5, 2, 2, ic); R(g, 15, 5, 2, 2, ic); R(g, 12, 8, 4, 1, ic); R(g, 3, 11, 1, 4, ic); R(g, 24, 11, 1, 4, ic); }
    if (s === 1) { for (let y = 2; y < 26; y++) { const w = y < 11 ? (y - 2) * .6 : y < 17 ? 13 - (y - 11) : 7 + (y - 17) * .4; R(g, 14 - w, y, w * 2 + 1, 1, k); } R(g, 11, 9, 2, 2, ic); R(g, 16, 9, 2, 2, ic); }
    if (s === 2) { for (let y = 3; y < 13; y++) R(g, 14 - (y - 2), y, (y - 2) * 2, 1, k); R(g, 5, 12, 18, 14, k); for (let x = 4; x < 24; x += 2) R(g, x, 12, 1, 2, ic); R(g, 12, 18, 5, 8, ic); }
    for (let i = 0; i < 3; i++) { if (t === 0) R(g, 13, 13 + i * 3, 2, 2, ic); if (t === 1) for (let x = 9; x < 19; x++) R(g, x, 13 + i * 4 + (x % 4 < 2 ? 0 : 1), 1, 1, ic); if (t === 2) for (let j = 0; j < 5; j++) R(g, 9 + hs(i, j) * 10, 11 + hs(j, i + 9) * 12, 1, 2, ICE[(i + j) % 5]); } });
  function icing(env, a = [0, 0, 0]) {
    card(env, 'Ice a gingerbread', `<div style="text-align:center">${img(gbread(a), 6, 'Your gingerbread')}</div>`, `<button class="b" id="g0">${SHAPE[a[0]]}</button><button class="b" id="g1">Icing colour</button><button class="b" id="g2">${TRIM[a[2]]}</button><button id="gk">Put it in the window</button><button class="b" id="ge">Eat it</button>`);
    env.$('g0').onclick = () => icing(env, [(a[0] + 1) % 3, a[1], a[2]]); env.$('g1').onclick = () => icing(env, [a[0], (a[1] + 1) % 5, a[2]]); env.$('g2').onclick = () => icing(env, [a[0], a[1], (a[2] + 1) % 3]);
    env.$('gk').onclick = () => { const s = st(env); s.gb = [...s.gb, a].slice(-5); env.save(); env.close(); done(env, 'gbread'); env.toast('It sits in the window, looking pleased.'); };
    env.$('ge').onclick = () => { env.close(); done(env, 'gbread'); env.say('You', 'Head first. It seemed kinder.'); };
  }
  const BAKES = ['Mince pie', 'Iced bun', 'Cob loaf', 'Stollen', 'Cheese scone', 'Yule log'], WHO = ['the vicar', 'the brass band', 'Mrs Pym’s owner', 'the lamp lighter', 'a very small choir'];
  function order(env, stage = 0, want, got = []) {
    want ||= Array.from({ length: 4 + Math.min(2, st(env).orders || 0) }, () => BAKES[Math.random() * BAKES.length | 0]);
    if (stage === 0) { card(env, 'Nell’s order', `<p>For ${pick(WHO, env.day + (st(env).orders || 0))}, in this order. Remember it.</p><ol class="lead" style="padding-left:24px">${want.map(w => `<li>${w}</li>`).join('')}</ol>`, '<button id="ok">Got it</button>'); env.$('ok').onclick = () => order(env, 1, want); return; }
    card(env, 'Pack the box', `<p role="status">${got.length} of ${want.length} packed.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${BAKES.map((b, i) => `<button class="b" data-b="${i}">${b}</button>`).join('')}</div>`, '<button class="b" data-x>Give up</button>');
    all(env, '[data-b]').forEach(btn => btn.onclick = () => { const b = BAKES[+btn.dataset.b]; if (b !== want[got.length]) { env.close(); return env.say('Nell', `Not quite. Number ${got.length + 1} was the ${want[got.length].toLowerCase()}. Come back and I’ll read you a new one.`); } const n = [...got, b]; if (n.length < want.length) return order(env, 1, want, n); const s = st(env); s.orders = (s.orders || 0) + 1; env.save(); env.close(); done(env, 'order'); env.say('Nell', 'Every one, and in order. The next one will be longer.'); });
  }

  /* ---------- the post office: sorting and a parcel ---------- */
  const DOORS = [['#a8332a', 'red'], ['#3a5f9c', 'blue'], ['#54406b', 'purple'], ['#2f7a68', 'green']];
  const COTT = [{ x: 66, d: 0, who: 'the Hartleys', say: ['We’re icing a cake. Mostly the dog is.', 'Come to see the lights? Ours only half work.', 'Grandad’s asleep in a paper hat.'] }, { x: 614, d: 2, who: 'Miss Lark', say: ['I’m practising the descant. Sorry about the noise.', 'The squirrels have had my bird seed again.', 'If you see my other mitten, it’s the green one.'] }, { x: 974, d: 0, who: 'the Okafors', say: ['We’re doing a jigsaw with one piece missing.', 'Watch the step, it’s ice.', 'The baby likes the reindeer. Only the reindeer.'] }, { x: 1086, d: 1, who: 'old Barnaby', say: ['I keep bees. They’re asleep. Lucky them.', 'Parade goes past my window. Best seat in the village.', 'Holly on the door keeps out draughts. It doesn’t.'] }];
  const HINT = ['the far-left cottage with the red door', 'the cottage with the purple door, past the Woolpack', 'the red door beyond the bakery', 'the blue door at the far right end'];
  function parcel(env) {
    const s = st(env); if (s.parcel === 0) s.parcel = 1; if (s.parcel !== null) return env.say('Pettifer', `You’ve still got one. It’s for ${HINT[s.parcel]}.`);
    s.parcel = 1 + (env.day + (s.sent || 0)) % 3; env.save(); env.say('Pettifer', `It rattles, and I haven’t asked why. Take it to ${HINT[s.parcel]}.`, [['I’ll take it']]);
  }
  function knock(env, i) {
    const c = COTT[i], s = st(env);
    if (s.parcel === i) { s.parcel = null; s.sent = (s.sent || 0) + 1; env.save(); done(env, 'parcel'); SNOW.earn(env, 3); return env.say(c.who, 'For us? It rattles! You’d better have a sweet for your trouble.', [['Happy to help']]); }
    env.say(c.who, pick(c.say, env.day + i), [['Merry fayre']]);
  }
  function sorting(env, n = 0, right = 0, seq) {
    seq ||= Array.from({ length: 7 }, () => Math.random() * 4 | 0);
    if (n === seq.length) { if (right === n) done(env, 'post'); card(env, 'Sorted', `<p class="lead">${right} of ${n} in the right place.</p>`, '<button id="ag">Another sack</button><button class="b" data-x>Done</button>'); env.$('ag').onclick = () => sorting(env); return; }
    const d = seq[n], to = pick(['Miss Lark', 'The Hartleys', 'Barnaby', 'Mrs Pym (goose)', 'The Carol Singers', 'Father C.'], d * 3 + n);
    card(env, 'Sort the post', `<p>Letter ${n + 1} of ${seq.length}</p><div style="background:#fff6df;border-radius:10px;padding:14px;text-align:center;color:#132a5e"><b>${to}</b><br>The house with the ${DOORS[d][1]} door</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">${[2, 0, 3, 1].map(i => `<button data-p="${i}" aria-label="${DOORS[i][1]} pigeonhole" style="min-height:56px;background:${DOORS[i][0]};border:3px solid #132a5e44"></button>`).join('')}</div>`, '<button class="b" data-x>Leave the sack</button>');
    all(env, '[data-p]').forEach(b => b.onclick = () => sorting(env, n + 1, right + (+b.dataset.p === d), seq));
  }

  /* ---------- the toy shop: music box and wooden toys ---------- */
  const NOTES = [72, 74, 76, 79, 81];
  const validTune = a => Array.isArray(a) && a.length === 8 && a.every(v => Number.isInteger(v) && v >= -1 && v < 5);
  const playTune = (env, t) => t.forEach((v, i) => { if (v >= 0) { env.note(freq(NOTES[v]), .8, .07, i * .32, 'sine'); env.note(freq(NOTES[v] + 12), .5, .025, i * .32, 'triangle'); } });
  function musicbox(env, tune) {
    const s = st(env); tune ||= [...s.tune]; const friend = env.others.map(p => p.slice(5, 13)).find(validTune);
    card(env, 'Music box', `<p>Tap to place the pins. One per column, tap again to lift it.</p><div style="display:grid;grid-template-columns:repeat(8,1fr);gap:3px">${[4, 3, 2, 1, 0].map(n => tune.map((v, i) => `<button data-m="${i},${n}" aria-label="Beat ${i + 1}, note ${n + 1}" aria-pressed="${v === n}" style="min-height:38px;padding:0;border:0;border-radius:6px;background:${v === n ? '#c98f2a' : '#132a5e1f'}"></button>`).join('')).join('')}</div>`, `<button id="mp">Wind it up</button><button class="b" id="ms">Keep this tune</button>${friend ? '<button class="b" id="mf">Hear your friend’s</button>' : ''}<button class="b" data-x>Close the lid</button>`);
    all(env, '[data-m]').forEach(b => b.onclick = () => { const [i, n] = b.dataset.m.split(',').map(Number); tune[i] = tune[i] === n ? -1 : n; playTune(env, [tune[i]]); musicbox(env, tune); });
    env.$('mp').onclick = () => playTune(env, tune); if (friend) env.$('mf').onclick = () => playTune(env, friend);
    env.$('ms').onclick = () => { s.tune = [...tune]; env.save(); env.pub(); env.close(); done(env, 'music'); SNOW.earn(env, 4); env.toast('It will play when you come into the shop.'); };
  }
  const TCOL = ['#d23a2e', '#3a5f9c', '#2f7a68', '#f2b33a', '#a85c9c'], BODY = ['Train', 'Boat', 'Duck on wheels', 'Rocket'], WHEEL = ['Black wheels', 'Brass wheels', 'Red wheels'];
  const TY = {};
  const toy = a => TY[a.join()] ||= mk(34, 26, g => { const [b, c, w] = a, k = TCOL[c];
    if (b === 0) { R(g, 4, 10, 18, 9, k); R(g, 20, 4, 10, 15, sh(k, .8)); R(g, 22, 6, 6, 5, '#bfe3f2'); R(g, 7, 4, 4, 6, '#3a3440'); }
    if (b === 1) { for (let y = 14; y < 20; y++) R(g, 2 + (y - 14), y, 30 - (y - 14) * 2, 1, k); R(g, 16, 2, 2, 12, '#8a5d40'); for (let y = 3; y < 13; y++) R(g, 18, y, y - 2, 1, '#fff6df'); }
    if (b === 2) { R(g, 7, 10, 18, 9, k); R(g, 19, 2, 9, 9, k); R(g, 27, 6, 5, 3, '#f0913a'); R(g, 24, 4, 2, 2, '#1c1420'); R(g, 10, 12, 9, 4, sh(k, 1.25)); }
    if (b === 3) { R(g, 11, 6, 12, 14, k); for (let i = 0; i < 6; i++) R(g, 17 - i, i, i * 2 || 1, 1, '#f4f6fb'); R(g, 6, 14, 5, 6, '#f4f6fb'); R(g, 23, 14, 5, 6, '#f4f6fb'); R(g, 15, 9, 4, 4, '#bfe3f2'); }
    [7, 23].forEach(x => { R(g, x, 19, 5, 5, ['#2a2430', '#c9a24f', '#b3222a'][w]); R(g, x + 2, 21, 1, 1, '#ffffff'); }); });
  function toys(env, a = [0, 0, 0]) {
    card(env, 'Build a wooden toy', `<div style="text-align:center">${img(toy(a), 6, 'Your toy')}</div>`, `<button class="b" id="t0">${BODY[a[0]]}</button><button class="b" id="t1">Paint</button><button class="b" id="t2">${WHEEL[a[2]]}</button><button id="tk">Put it on the shelf</button><button class="b" data-x>Leave the bench</button>`);
    env.$('t0').onclick = () => toys(env, [(a[0] + 1) % 4, a[1], a[2]]); env.$('t1').onclick = () => toys(env, [a[0], (a[1] + 1) % 5, a[2]]); env.$('t2').onclick = () => toys(env, [a[0], a[1], (a[2] + 1) % 3]);
    env.$('tk').onclick = () => { const s = st(env); s.toys = [...s.toys, a].slice(-5); env.save(); env.close(); env.toast('On the shelf, with the others.'); };
  }

  /* ---------- rooms ---------- */
  const DOORAT = { f_inn: [467, 312], f_bake: [832, 312], f_post: [202, 312], f_toy: [764, 312] };
  const NAME = { f_inn: 'In the Woolpack', f_bake: 'In the bakery', f_post: 'In the post office', f_toy: 'In the toy shop' };
  const mkRoom = (paper, floor, items, sp, people) => { const bg = room(12, 10, paper, floor, 0), g = G(bg), th = [], sol = []; items.forEach(([im, x, y, flat]) => { if (flat) return g.drawImage(im, x, y); th.push({ img: im, x, y: y + im.height }); sol.push([x + 3, y + im.height - 14, x + im.width - 3, y + im.height + 1]); }); return { room: 1, w: 12, h: 10, bg, th, sol, sp, L: [], npc: people.map(p => ({ ...p, own: 1 })) }; };
  const shelf = mk(96, 6, g => { R(g, 0, 1, 96, 4, '#8a5d40'); R(g, 0, 1, 96, 1, '#c98f58'); });
  const dartwall = mk(26, 26, g => { [[12, '#2a2430'], [10, '#f0e2c0'], [7, '#2f7a68'], [4, '#f0e2c0'], [2, '#d23a2e']].forEach(([r, k]) => { for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y) | 0; R(g, 13 - w, 13 + y, w * 2, 1, k); } }); });
  const xoboard = mk(28, 26, g => { R(g, 2, 6, 24, 8, '#c98f58'); R(g, 4, 14, 3, 11, '#6b4532'); R(g, 21, 14, 3, 11, '#6b4532'); R(g, 8, 6, 12, 8, '#fff6df'); R(g, 12, 6, 1, 8, '#6b4532'); R(g, 16, 6, 1, 8, '#6b4532'); R(g, 8, 9, 12, 1, '#6b4532'); });
  const oven = mk(44, 46, g => { R(g, 2, 2, 40, 43, '#a85a44'); for (let y = 6; y < 44; y += 6) R(g, 2, y, 40, 1, '#7d3f30'); R(g, 10, 18, 24, 20, '#2a1c20'); R(g, 13, 28, 18, 8, '#ff9a3c'); R(g, 17, 30, 10, 6, '#ffd36a'); R(g, 14, 24, 7, 4, '#c98f58'); R(g, 23, 24, 7, 4, '#c98f58'); });
  const holes = mk(64, 40, g => { R(g, 0, 0, 64, 40, '#8a5d40'); for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { R(g, 3 + x * 12, 3 + y * 12, 10, 10, '#4d3027'); if (hs(x, y) > .4) R(g, 4 + x * 12, 8 + y * 12, 8, 4, '#fff6df'); } });
  const boxes = mk(30, 26, g => { R(g, 1, 10, 18, 15, '#c98b4a'); R(g, 9, 10, 2, 15, '#d23a2e'); R(g, 14, 2, 14, 10, '#b07440'); R(g, 20, 2, 2, 10, '#2f7a68'); R(g, 18, 14, 11, 11, '#d9ae74'); });
  const bench_ = mk(48, 30, g => { R(g, 1, 9, 46, 6, '#c98f58'); R(g, 4, 15, 4, 14, '#6b4532'); R(g, 40, 15, 4, 14, '#6b4532'); R(g, 6, 4, 10, 5, '#d23a2e'); R(g, 22, 6, 4, 3, '#3a5f9c'); R(g, 32, 1, 2, 8, '#8a94a0'); R(g, 30, 1, 6, 3, '#8a94a0'); });
  const bigbox = mk(30, 26, g => { R(g, 2, 9, 26, 16, '#6b3f2a'); R(g, 2, 9, 26, 3, '#c9a24f'); R(g, 6, 2, 18, 7, '#8a5d40'); R(g, 13, 4, 4, 9, '#f4f6fb'); R(g, 12, 3, 6, 3, '#ff7a9a'); });
  let rooms_;
  function rooms(env) {
    if (rooms_) return rooms_;
    const out = { x: 96, y: 152, l: 'Back out into the snow', f: () => env.go('fayre') };
    const talk = (n, lines) => () => env.say(n, pick(lines, env.day + (talked[n] = (talked[n] || 0) + 1)), [['Bye for now']]), talked = {};
    return rooms_ = {
      f_inn: mkRoom('#8c4a3f', '#7d5234', [[F.fire, 14, 24, 1], [F.bottles, 100, 16, 1], [dartwall, 66, 12, 1], [F.rug('#7a2f3c', '#ffd36a', '#2f7a68'), 52, 104, 1], [F.counter(70, '#6b3f2a'), 116, 74], [F.table, 18, 108], [xoboard, 146, 112]],
        [out, { x: 80, y: 72, l: 'Play darts', f: () => darts(env), tx: 79, ty: 24 }, { x: 140, y: 132, l: 'Play noughts and crosses', f: () => xo(env) }, { x: 40, y: 80, l: 'Warm your hands', f: () => env.say('You', 'Fingers first, then nose. The log shifts and settles.') }, { x: 150, y: 110, l: 'Talk to Bea', f: talk('Bea', ['Ring the bell by the lane if you can’t wait for the parade.', 'Darts is free. Losing to me at noughts and crosses is also free.', 'The landlord’s the one in the sleigh. Don’t tell the little ones.', 'Holly’s good this year. Three sprigs makes a wreath at the table by the bakery.']), far: 34 }],
        [{ n: 'Bea', x: 150, y: 80 }]),
      f_bake: mkRoom('#f3dfc0', '#b07a4c', [[oven, 10, 16], [shelf, 80, 44, 1], [F.counter(74, '#c98f58'), 100, 82], [F.table, 22, 96], [F.plant, 8, 122]],
        [out, { x: 34, y: 134, l: 'Ice a gingerbread', f: () => icing(env), far: 30 }, { x: 136, y: 122, l: 'Pack an order for Nell', f: () => order(env), far: 30 }, { x: 44, y: 76, l: 'Smell the oven', f: () => env.say('You', 'Cinnamon, orange peel, and something just on the edge of burnt.') }],
        [{ n: 'Nell', x: 136, y: 84 }]),
      f_post: mkRoom('#cfd9c4', '#96704e', [[holes, 16, 10, 1], [F.counter(74, '#6b4532'), 96, 80], [boxes, 10, 110], [boxes, 152, 122], [F.rug('#3a5f9c', '#ffd36a', '#a8332a'), 58, 108, 1]],
        [out, { x: 48, y: 74, l: 'Sort the post', f: () => sorting(env), far: 34, tx: 48, ty: 30 }, { x: 132, y: 120, l: 'Ask for a parcel to deliver', f: () => parcel(env), far: 34 }],
        [{ n: 'Pettifer', x: 132, y: 82 }]),
      f_toy: mkRoom('#b9d3e0', '#a8744a', [[shelf, 16, 44, 1], [F.rug('#d23a2e', '#fff6df', '#3a5f9c'), 58, 104, 1], [bench_, 18, 88], [bigbox, 146, 100], [F.counter(50, '#8a5d40'), 134, 68]],
        [out, { x: 42, y: 132, l: 'Build a wooden toy', f: () => toys(env), far: 30 }, { x: 160, y: 136, l: 'Set a tune in the music box', f: () => musicbox(env), far: 30 }, { x: 100, y: 90, l: 'Talk to Mrs Oddie', f: talk('Mrs Oddie', ['Build one and leave it. Somebody small will find it.', 'The music box only knows what you teach it.', 'I made a rocket once. It’s still up there, presumably.']), far: 30 }],
        [{ n: 'Oddie', x: 116, y: 80 }])
    };
  }
  function enter(id, env) { if (id === 'f_toy') playTune(env, st(env).tune); }
  const xwin = mk(34, 28, g => { R(g, 1, 1, 32, 25, '#fff1d2'); R(g, 3, 3, 28, 20, '#2c3f72'); for (let i = 0; i < 24; i++) R(g, 4 + hs(i, 5) * 26, 4 + hs(i, 6) * 15, 1, 1, '#ffffff'); R(g, 3, 19, 28, 4, '#e9f0fa'); R(g, 16, 3, 2, 20, '#fff1d2'); R(g, 3, 12, 28, 1, '#fff1d2'); });
  const mini = mk(22, 44, g => { for (let i = 0; i < 32; i++) { const w = (i % 11) * .5 + i * .22; R(g, 11 - w, 5 + i, w * 2 + 1, 1, i % 11 > 8 ? '#2f7a52' : '#1f6043'); } R(g, 9, 37, 4, 4, '#6b4532'); R(g, 7, 40, 8, 4, '#c0272d'); R(g, 9, 1, 4, 4, '#ffd873'); });
  const PLACE = { f_inn: { tree: 40 }, f_bake: { tree: 56, win: 128 }, f_post: { tree: 164, win: 104 }, f_toy: { tree: 166, win: 122 } };
  function festive(g, id) {
    const t = performance.now(), P = PLACE[id]; if (!P) return;
    if (P.win) g.drawImage(xwin, P.win, 9);
    g.drawImage(mini, P.tree, 22); for (let i = 0; i < 12; i++) R(g, P.tree + 7 + hs(i, 31) * 8, 33 + hs(i, 32) * 22, 2, 2, (t / 500 + i | 0) % 3 ? ['#ffd873', '#ff5a4a', '#8ae6d6'][i % 3] : '#ffffff');
    for (let x = 0; x < 192; x++) { const y = 4 + Math.round(Math.abs(Math.sin(x / 48 * Math.PI)) * 6); R(g, x, y, 1, 3, x % 3 ? '#1f6043' : '#2f8a52'); if (x % 12 === 6) R(g, x - 1, y + 3, 3, 3, (t / 600 + x / 12 | 0) % 2 ? ['#ffd873', '#ff5a4a', '#8ae6d6', '#c79bff'][(x / 12 | 0) % 4] : '#fff6df'); }
    if (id === 'f_inn') { for (let i = 0; i < 9; i++) { const h = 5 + Math.abs(Math.sin(t / 130 + i * 1.7)) * 9 * (1 - Math.abs(i - 4) / 6); R(g, 23 + i * 2, 61 - h, 2, h, '#ff8a2c'); R(g, 23 + i * 2, 61 - h * .55, 2, h * .55, '#ffd36a'); } R(g, 22, 61, 20, 2, '#4d3027'); [22, 30, 38].forEach((x, i) => { R(g, x, 29, 4, 7, ['#c0272d', '#2f7a68', '#c0272d'][i]); R(g, x, 29, 4, 2, '#fff6df'); R(g, x + 2, 34, 4, 2, ['#c0272d', '#2f7a68', '#c0272d'][i]); }); }
  }
  function decorate(g, id, env) {
    const s = st(env); festive(g, id);
    if (id === 'f_bake') s.gb.filter(a => valid4(a, [3, 5, 3])).forEach((a, i) => g.drawImage(gbread(a), 80 + i * 19, 26, 19, 19));
    if (id === 'f_toy') s.toys.filter(a => valid4(a, [4, 5, 3])).forEach((a, i) => g.drawImage(toy(a), 16 + i * 19, 30, 20, 15));
  }

  /* ---------- outdoors: spots, stepping, drawing ---------- */
  function spots(env, me) {
    const s = [
      { id: 'd:f_inn', x: 467, y: 308, l: 'Go into the Woolpack' }, { id: 'd:f_bake', x: 832, y: 308, l: 'Go into the bakery' }, { id: 'd:f_post', x: 202, y: 308, l: 'Go into the post office' }, { id: 'd:f_toy', x: 764, y: 308, l: 'Go into the toy shop' }, { id: 'd:f_rec', x: 342, y: 308, l: 'Go into Groove and Son' },
      { id: 'd:h_fayre', x: 66, y: 308, l: 'Go into your cottage' }, ...COTT.map((c, i) => ({ id: 'knock:' + i, x: c.x, y: 308, l: 'Knock at the door' })).slice(1),
      { id: 'bell', x: 530, y: 372, l: 'Ring the parade bell' }, { id: 'rocket', x: 90, y: 462, l: 'Light a rocket' }, { id: 'wreath', x: TAB.x, y: TAB.y + 12, l: 'Make a holly wreath' },
      ...HOLLY.map((h, i) => ({ id: 'holly:' + i, x: h.x, y: h.y + 8, l: 'Cut a sprig of holly', far: 22 })),
      ...[[164, 462], [960, 398]].map(([x, y]) => ({ id: 'nut', x, y, l: 'Leave a nut for the squirrels', far: 28 }))
    ];
    return s;
  }
  const cut = {};
  function use(id, env, me) {
    if (id.startsWith('d:')) env.go(id.slice(2));
    else if (id === 'records') records(env);
    else if (id.startsWith('knock:')) knock(env, +id.slice(6));
    else if (id === 'bell') { if (paradeAt(env) >= 0) return env.toast('It’s already coming. Look up the lane.'); const s = st(env); s.pd = Date.now() + 4000; env.save(); env.pub(); env.note(880, 1.4, .1, 0, 'sine'); env.note(1320, 1, .05, .35, 'sine'); env.toast('Clang. The parade sets off from the right.'); }
    else if (id === 'rocket') rocket(env);
    else if (id === 'wreath') wreath(env);
    else if (id.startsWith('holly:')) { const s = st(env), k = env.day + ':' + id; if (cut[k]) return env.toast('Leave the rest of this one for the birds.'); cut[k] = 1; s.holly = Math.min(9, s.holly + 1); env.save(); env.toast(`A sprig with berries. You have ${s.holly}.`); }
    else if (id === 'nut') leaveNut(me, env);
  }
  let lastBeat = -1, lastSpin = -1, air = null;
  function music(env) { const rec = chosen(env); if (!rec) return; const i = performance.now() / 1000 / rec.beat | 0; if (i !== lastSpin) { lastSpin = i; playNote(env, rec, i, .05); } }
  function step(dt, me, env) {
    squirrels(dt, me, env); settle(env);
    const rec = chosen(env); air = null;
    if (rec && paradeAt(env) < 0) { const i = performance.now() / 1000 / rec.beat | 0; air = rec.n; if (i !== lastSpin) { lastSpin = i; playNote(env, rec, i, .05); } }
    const el = paradeAt(env);
    if (el >= 0) {
      const head = 1180 - el / 1000 * PSPD, sx = head + 236, c = rec || CAROLS[Math.floor((Date.now() - el) / EVERY) % 3], i = el / 1000 / c.beat | 0, near = Math.max(.25, 1 - Math.abs(me.x - sx) / 700);
      air = c.n; if (i !== lastBeat) { lastBeat = i; playNote(env, c, i, .075 * near); if (i % 2 === 0) env.note(90, .12, .09 * near, 0, 'sine'); if (i % 4 === 2) env.note(2600, .12, .012 * near, 0, 'square'); }
      if (performance.now() - lastThrow > 1500 && sx > 30 && sx < 1100) { lastThrow = performance.now(); sweets.push({ x: sx + (Math.random() - .5) * 40, y: 384 + Math.random() * 24, t: lastThrow, c: SC_[Math.random() * 4 | 0] }); }
    }
    const now = performance.now(); sweets = sweets.filter(s => { if (now - s.t > 14000) return false; if (now - s.t > 500 && Math.hypot(me.x - s.x, me.y - s.y) < 13) { const v = fresh(env); v.sweets++; v.caught = (v.caught || 0) + 1; env.note(988, .12, .06, 0, 'sine'); env.toast(`Caught one. ${v.caught} today.`); if (v.caught >= 5) done(env, 'sweets'); env.save(); return false; } return true; });
  }
  function draw(add, g, t, env) {
    HOLLY.forEach(h => add(h.y, () => g.drawImage(h.img, h.x - 17, h.y - 28)));
    add(TAB.y, () => g.drawImage(TABLE, TAB.x - 20, TAB.y - 28));
    add(366, () => { R(g, 529, 330, 3, 36, '#4a3a2a'); R(g, 522, 330, 12, 3, '#4a3a2a'); R(g, 518, 333, 10, 9, '#f2b33a'); R(g, 516, 341, 14, 3, '#c98b2a'); R(g, 521, 344, 3, 3, '#6b4532'); });
    for (const s of sq) { const up = s.h > 0, depth = up ? TREES[s.home][1] + 1 : s.y; add(depth, () => { const c = SQUIRREL[s.m === 'eat' || s.m === 'perch' ? 1 : (s.m === 'walk' && Math.hypot(s.tx - s.x, s.ty - s.y) < 3) ? 1 : (t / 120 | 0) % 2]; const x = Math.round(up ? TREES[s.home][0] + 25 + (s.home % 2) * 4 : s.x), y = Math.round(up ? TREES[s.home][1] - 6 - s.h : s.y - (s.m !== 'perch' && s.m !== 'eat' ? (t / 90 | 0) % 2 * 2 : 0)); g.save(); g.translate(x, y); if (!s.f) g.scale(-1, 1); g.drawImage(c, -8, -Math.round(c.height * 1.5), Math.round(c.width * 1.5), Math.round(c.height * 1.5)); g.restore(); }); }
    if (nut) add(nut.y, () => { R(g, nut.x - 2, nut.y - 3, 4, 3, '#8a4a22'); R(g, nut.x - 1, nut.y - 4, 2, 1, '#c98b4a'); });
    parade(add, g, t, env);
    sweets.forEach(s => add(s.y, () => { const k = Math.min(1, (performance.now() - s.t) / 500), y = s.y - (1 - k) * 34 - Math.sin(k * Math.PI) * 10; R(g, s.x - 2, y - 3, 5, 3, s.c); R(g, s.x - 4, y - 2, 2, 1, '#ffffff'); R(g, s.x + 3, y - 2, 2, 1, '#ffffff'); }));
    // the day's three lanterns on the big tree
    const b = bits(env); for (let i = 0; i < 3; i++) add(424.3, () => { const x = 712 - 18 + i * 18, y = 424 - 24, on = b >> i & 1; R(g, x - 3, y - 4, 7, 9, on ? '#ffd873' : '#4a4456'); R(g, x - 2, y - 6, 5, 2, '#2a2430'); if (on) R(g, x - 1, y - 2, 3, 4, '#fff6df'); });
  }
  const lights = env => { const b = bits(env), L = [0, 1, 2].filter(i => b >> i & 1).map(i => [694 + i * 18, 400, 26, 1]), el = paradeAt(env); if (el >= 0) { const head = 1180 - el / 1000 * PSPD; [0, 130, 236, 320, 400].forEach(o => L.push([head + o, 345, 52, 1])); } return L; };
  const boardText = env => { const el = paradeAt(env); return `<p><b>Parade</b><br>${el >= 0 ? 'On its way down the lane now.' : `In about ${nextIn(env)} minute${nextIn(env) > 1 ? 's' : ''}, or ring the bell by the lane.`}</p>${SNOW.board(env)}${jobList(env)}`; };
  const emit = env => { const s = st(env); return [s.pd, s.fw[0], s.fw[1], fresh(env).day, s.bits, ...s.tune, ...SNOW.emit(env)]; };
  const read = a => Array.isArray(a) && a.length === 17 && a.every(Number.isFinite) && Number.isInteger(a[13]) && a[13] >= 0 && a[13] < 128 && a[14] >= 0 && a[14] < 1e6 && a[15] >= 0 && a[15] < 1e6 && a[2] >= 0 && a[2] < 6 && Number.isInteger(a[2]) ? a : null;
  return { air: () => air, figs, spots, use, step, draw, sky, lights, rooms, enter, decorate, boardText, emit, read, wreathArt, DOORAT, NAME, records, music, todays, paradeAt, done };
})();
