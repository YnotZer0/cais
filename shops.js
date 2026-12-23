// Every door opens: the rest of Static Row, a home in the city and one at the fayre, and the record crates. Needs art.js, music.js, village.js and city.js. One global: SHOPS.
const SHOPS = (() => {
  const card = (env, title, body, btns) => env.modal(`<h2>${title}</h2>${body}<div class="btns">${btns}</div>`);
  const all = (env, s) => env.$('mb').querySelectorAll(s);
  const esc_ = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const link = (u, t) => `<a href="${esc_(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  const C_ = env => CITY.state(env);
  const freq = m => 440 * 2 ** ((m - 69) / 12);
  const NEON = ['#ff4fd8', '#3df2ff', '#b8ff4a', '#ffb13b', '#a981ff', '#ffffff'];
  const pickOf = (a, n) => a[((n % a.length) + a.length) % a.length];

  /* ---------- the crates: real records, opened in the player's own music app ---------- */
  const CRATES = {
    city: [
      ['Synthwave', 'synthwave', [['Kavinsky', 'Nightcall'], ['The Midnight', 'Days of Thunder'], ['FM-84', 'Running in the Night'], ['Gunship', 'Tech Noir'], ['College & Electric Youth', 'A Real Hero'], ['Com Truise', 'Brokendate']]],
      ['Cyberpunk cinema', 'cyberpunk', [['Vangelis', 'Blade Runner Blues'], ['Daft Punk', 'Derezzed'], ['Carpenter Brut', 'Turbo Killer'], ['Kenji Kawai', 'Making of Cyborg'], ['Hans Zimmer & Benjamin Wallfisch', 'Mesa'], ['Kraftwerk', 'Neon Lights']]],
      ['Dance floor', 'electronic dance', [['Daft Punk', 'One More Time'], ['Avicii', 'Levels'], ['Swedish House Mafia', 'Don’t You Worry Child'], ['Robyn', 'Dancing On My Own'], ['Disclosure', 'Latch'], ['Fred again..', 'Delilah (pull me out of this)']]],
      ['Night tram', 'electronic chill', [['Massive Attack', 'Teardrop'], ['Burial', 'Archangel'], ['Bonobo', 'Kerala'], ['Jon Hopkins', 'Open Eye Signal'], ['Tycho', 'Awake'], ['Boards of Canada', 'Dayvan Cowboy']]]
    ],
    winter: [
      ['Old favourites', 'classic christmas', [['Bing Crosby', 'White Christmas'], ['Nat King Cole', 'The Christmas Song'], ['Brenda Lee', 'Rockin’ Around the Christmas Tree'], ['Darlene Love', 'Christmas (Baby Please Come Home)']]],
      ['Party hats', 'christmas party', [['Wham!', 'Last Christmas'], ['Mariah Carey', 'All I Want for Christmas Is You'], ['Slade', 'Merry Xmas Everybody'], ['Wizzard', 'I Wish It Could Be Christmas Everyday']]]
    ]
  };
  function crates(env, which, open = -1) {
    const svc = SVC[env.state.svc] ? env.state.svc : 'spotify', list = CRATES[which], find = SVC[svc][1];
    const seg = `<div class="seg sv" role="group" aria-label="Open songs in">${Object.entries(SVC).map(([k, v]) => `<button class="${svc === k ? '' : 'b'}" aria-pressed="${svc === k}" data-svc="${k}">${v[0]}</button>`).join('')}</div>`;
    const body = open < 0 ? `<p>Pick a crate.</p><div class="btns">${list.map((c, i) => `<button class="b" data-cr="${i}">${c[0]}</button>`).join('')}</div>`
      : `<h3>${list[open][0]}</h3><p class="sub">Tap a song to hear the real one.</p>${seg}<ul class="songs">${list[open][2].map(([a, b]) => `<li>${link(find(a + ' ' + b), `<b>${esc_(a)}</b><small>${esc_(b)}</small>`)}</li>`).join('')}</ul><p>${link(svc === 'spotify' ? find(list[open][1]) + '/playlists' : find(list[open][1] + ' playlist'), `Find ready-made ${list[open][1]} playlists`)}</p>`;
    card(env, which === 'city' ? 'The Dead Wax crates' : 'The winter crates', body, `${open < 0 ? '' : '<button class="b" id="cb">Other crates</button>'}<button data-x>Done</button>`);
    all(env, '[data-cr]').forEach(b => b.onclick = () => crates(env, which, +b.dataset.cr));
    all(env, '[data-svc]').forEach(b => b.onclick = () => { env.state.svc = b.dataset.svc; env.save(); crates(env, which, open); });
    if (env.$('cb')) env.$('cb').onclick = () => crates(env, which);
  }
  function player(env, home) {
    const city = home === 'city';
    card(env, 'Your record player', '<p>What shall we have on?</p>', `<button id="p1">${city ? 'Street records' : 'Window carols'}</button><button id="p2">${city ? 'Dead Wax crates' : 'Winter crates'}</button><button class="b" id="p3">Your harbour shelf</button><button class="b" data-x>Quiet for now</button>`);
    env.$('p1').onclick = () => city ? CITY.records(env) : VILLAGE.records(env);
    env.$('p2').onclick = () => crates(env, city ? 'city' : 'winter');
    env.$('p3').onclick = () => env.shelf();
  }

  /* ---------- RE:NEW: glow fitting, worn in the city ---------- */
  function fitting(env) {
    const s = C_(env); const w = s.wear || [0, 0];
    card(env, 'RE:NEW', `<p>Old parts, new shine. You wear it out on the street, and your friend sees it.</p><canvas id="fit" width="24" height="36" style="width:120px;display:block;margin:0 auto;image-rendering:pixelated;background:#141030;border-radius:12px" aria-label="Your outfit"></canvas>`, `<button class="b" id="f0">Visor: ${w[0] ? 'colour ' + w[0] : 'none'}</button><button class="b" id="f1">Glow steps: ${w[1] ? 'colour ' + w[1] : 'none'}</button><button data-x>Wear it</button>`);
    const g = G(env.$('fit')), f = env.look().d[0]; g.drawImage(f, 2, 32 - f.height); CITY.wear(g, 12, 32, 'd', w);
    const set = (i, v) => { s.wear = i ? [w[0], v] : [v, w[1]]; env.save(); env.pub(); fitting(env); };
    env.$('f0').onclick = () => set(0, (w[0] + 1) % 6); env.$('f1').onclick = () => set(1, (w[1] + 1) % 6);
  }

  /* ---------- HELIOS: bounce sunlight into the battery with mirrors ---------- */
  const COLS = 6, ROWS = 5;
  let sun = null;
  function deal(seed) {
    let k = 0; const r = n => hs(seed, ++k) * n | 0;
    const r0 = r(ROWS), r1 = (r0 + 1 + r(ROWS - 1)) % ROWS, r2 = (r1 + 1 + r(ROWS - 1)) % ROWS, a = r(3), b = a + 1 + r(5 - a);
    const want = {}, put = (x, y, dIn, dOut) => want[x + y * COLS] = (dIn === 'R' && dOut === 'U') || (dIn === 'U' && dOut === 'R') ? '/' : '\\';
    const v1 = r1 < r0 ? 'U' : 'D', v2 = r2 < r1 ? 'U' : 'D';
    put(a, r0, 'R', v1); put(a, r1, v1, 'R'); put(b, r1, 'R', v2); put(b, r2, v2, 'R');
    // decoys only go where the finished beam never travels
    const lit_ = new Set(beam({ r0, r2, cur: want }).path.map(([x, y]) => x >= 0 && x < COLS ? x + y * COLS : -1));
    const cur = {}; for (const i in want) cur[i] = hs(seed + 9, +i) > .5 ? '/' : '\\';
    for (let n = 0; n < 6; n++) { const i = r(COLS * ROWS); if (!lit_.has(i)) cur[i] = hs(seed + 3, i) > .5 ? '/' : '\\'; }
    const p = { r0, r2, want, cur }; for (const i of Object.keys(want)) { if (!beam(p).hit) break; p.cur[i] = p.cur[i] === '/' ? '\\' : '/'; }
    return p;
  }
  function beam(p) {
    let x = 0, y = p.r0, dx = 1, dy = 0; const path = [[-1, y]];
    for (let n = 0; n < 60 && x >= 0 && x < COLS && y >= 0 && y < ROWS; n++) { path.push([x, y]); const m = p.cur[x + y * COLS]; if (m) [dx, dy] = m === '/' ? [-dy, -dx] : [dy, dx]; x += dx; y += dy; }
    path.push([x, y]); return { path, hit: x === COLS && y === p.r2 };
  }
  function helios(env) {
    const s = C_(env); sun ||= deal(env.day * 13 + (s.sun || 0) * 101 + 5);
    const p = sun, U = 44;
    card(env, 'Helios', '<p>Tap a mirror to flip it. Get the sunlight into the battery.</p><canvas id="su" width="352" height="220" style="width:100%;border-radius:12px;touch-action:manipulation" aria-label="Mirror puzzle"></canvas><p id="sn" role="status"></p>', '<button class="b" id="sh">Give me a hint</button><button class="b" data-x>Leave it</button>');
    const c = env.$('su'), g = G(c);
    const draw = () => {
      const b = beam(p); R(g, 0, 0, 352, 220, '#0e0b24');
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) R(g, 46 + x * U, 2 + y * U, U - 3, U - 3, '#1b1844');
      g.strokeStyle = b.hit ? '#fff2a0' : '#ffb13b'; g.lineWidth = 5; g.beginPath(); b.path.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](46 + x * U + 20, 2 + y * U + 20)); g.stroke();
      for (const i in p.cur) { const x = 46 + i % COLS * U, y = 2 + (i / COLS | 0) * U; g.strokeStyle = '#9fe8ff'; g.lineWidth = 6; g.beginPath(); if (p.cur[i] === '/') { g.moveTo(x + 8, y + 33); g.lineTo(x + 33, y + 8); } else { g.moveTo(x + 8, y + 8); g.lineTo(x + 33, y + 33); } g.stroke(); }
      const sy = 2 + p.r0 * U + 20; g.fillStyle = '#ffd36a'; g.beginPath(); g.arc(20, sy, 13, 0, 7); g.fill();
      const by = 2 + p.r2 * U + 6; R(g, 316, by, 24, 30, '#8a94b0'); R(g, 323, by - 4, 10, 4, '#8a94b0'); R(g, 320, by + 4, 16, 22, b.hit ? '#b8ff4a' : '#22254a');
      env.$('sn').textContent = b.hit ? 'Charged.' : 'The light is missing the battery.';
      return b.hit;
    };
    const after = () => { env.note(520, .08, .05, 0, 'triangle'); if (!draw()) return; c.onclick = null; env.$('sh').disabled = true; [0, 4, 7, 12].forEach((n, k) => env.note(freq(67 + n), .4, .06, k * .1, 'sine')); s.sun = (s.sun || 0) + 1; env.save(); sun = null; setTimeout(() => { if (env.$('su') === c) { env.close(); env.toast(`Stored. Your flat has ${s.sun} cell${s.sun > 1 ? 's' : ''} of sunshine.`); } }, 900); };
    c.onclick = e => { const r = c.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) / r.width * 352 - 46) / U), y = Math.floor(((e.clientY - r.top) / r.height * 220 - 2) / U), i = x + y * COLS; if (x < 0 || x >= COLS || !p.cur[i]) return; p.cur[i] = p.cur[i] === '/' ? '\\' : '/'; after(); };
    env.$('sh').onclick = () => { const i = Object.keys(p.want).find(i => p.cur[i] !== p.want[i]); if (i !== undefined) { p.cur[i] = p.want[i]; after(); } };
    draw();
  }

  /* ---------- ATRIUM: a plant that grows one stage for each day you water it ---------- */
  const SEEDS = [['Moonflower', '#e8e0ff'], ['Glow fern', '#3dffb0'], ['Pocket lemon tree', '#ffe14a'], ['Star vine', '#ff8ad0']];
  const PL = {};
  const plantArt = (k, n) => PL[k + ':' + n] ||= mk(30, 40, g => { const col = SEEDS[k][1]; R(g, 7, 30, 16, 9, '#54406b'); R(g, 5, 28, 20, 3, '#8a94c8'); if (!n) return; const h = n * 6; R(g, 14, 29 - h, 2, h, '#2fa86a'); for (let i = 0; i < n * 3; i++) { const y = 27 - hs(i, k + 1) * h | 0, x = 15 + (i % 2 ? 1 : -1) * (2 + hs(i, k + 5) * (k === 1 ? 10 : 6)) | 0; R(g, x - 2, y, 5, 2, '#3fd08a'); if (n > 2 && i % 3 === 0) { R(g, x - 1, y - 3, 3, 3, col); R(g, x, y - 2, 1, 1, '#ffffff'); } } if (n > 3) { R(g, 12, 25 - h, 6, 6, col); R(g, 14, 27 - h, 2, 2, '#ffffff'); } });
  function atrium(env) {
    const s = C_(env), p = s.plant;
    if (!p) { card(env, 'The seed library', '<p>Take a seed. It grows one stage for each day you water it, and lives in your flat.</p>', SEEDS.map((q, i) => `<button class="b" data-sd="${i}">${q[0]}</button>`).join('') + '<button class="b" data-x>Not yet</button>'); all(env, '[data-sd]').forEach(b => b.onclick = () => { s.plant = { k: +b.dataset.sd, n: 0, d: -1 }; env.save(); atrium(env); }); return; }
    const wet = p.d === env.day;
    card(env, SEEDS[p.k][0], `<canvas id="pn2" width="30" height="40" style="width:120px;display:block;margin:0 auto;image-rendering:pixelated"></canvas><p>${p.n >= 4 ? 'Fully grown. It hums a bit when you walk past.' : wet ? 'Watered. Come back tomorrow.' : 'The soil is dry.'} Stage ${p.n} of 4.</p>`, `${!wet && p.n < 4 ? '<button id="wa">Water it</button>' : ''}${p.n >= 4 ? '<button class="b" id="nw">Start another seed</button>' : ''}<button class="b" data-x>Done</button>`);
    G(env.$('pn2')).drawImage(plantArt(p.k, p.n), 0, 0);
    if (env.$('wa')) env.$('wa').onclick = () => { p.n++; p.d = env.day; env.save(); [0, 7, 12].forEach((n, k) => env.note(freq(72 + n), .3, .05, k * .12, 'sine')); atrium(env); };
    if (env.$('nw')) env.$('nw').onclick = () => { s.plant = null; env.save(); atrium(env); };
  }

  /* ---------- ORBIT: draw a constellation and hang it over the city ---------- */
  const STARS = Array.from({ length: 24 }, (_, i) => [8 + (i % 6) * 17 + hs(i, 201) * 11 | 0, 6 + (i / 6 | 0) * 15 + hs(i, 202) * 9 | 0]);
  const ADJ = ['Sleepy', 'Brave', 'Lucky', 'Wandering', 'Secret', 'Electric', 'Quiet', 'Giant'], NOUN = ['Fox', 'Kettle', 'Whale', 'Bicycle', 'Noodle', 'Dog', 'Lantern', 'Comet'];
  const lines = (g, pts, ox, oy, col) => { g.fillStyle = col; for (let i = 1; i < pts.length; i++) { const a = STARS[pts[i - 1]], b = STARS[pts[i]], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let k = 0; k <= n; k += 2) g.fillRect(ox + a[0] + (b[0] - a[0]) * k / n | 0, oy + a[1] + (b[1] - a[1]) * k / n | 0, 1, 1); } pts.forEach(i => { g.fillStyle = '#ffffff'; g.fillRect(ox + STARS[i][0] - 1, oy + STARS[i][1] - 1, 3, 3); }); };
  function orbit(env, pts, a, b) {
    const s = C_(env); pts ||= s.cons ? [...s.cons[3]] : []; a ??= s.cons ? s.cons[1] : env.day % 8; b ??= s.cons ? s.cons[2] : (env.day * 3) % 8;
    card(env, 'Orbit', `<p>Tap stars to join them up. Then send it into the sky.</p><canvas id="or" width="110" height="68" style="width:100%;image-rendering:pixelated;border-radius:12px;touch-action:manipulation" aria-label="Star chart"></canvas>`, `<button class="b" id="oa">${ADJ[a]}</button><button class="b" id="ob">${NOUN[b]}</button><button class="b" id="oc">Start again</button><button id="ok" ${pts.length < 2 ? 'disabled' : ''}>Send it up</button><button class="b" data-x>Not yet</button>`);
    const c = env.$('or'), g = G(c);
    R(g, 0, 0, 110, 68, '#0b0824'); STARS.forEach(([x, y]) => R(g, x, y, 1, 1, '#8a80c8')); lines(g, pts, 0, 0, '#3df2ff');
    c.onclick = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 110, y = (e.clientY - r.top) / r.height * 68; let best = -1, bd = 9; STARS.forEach(([sx, sy], i) => { const d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = i; } }); if (best >= 0 && pts[pts.length - 1] !== best && pts.length < 12) { env.note(freq(72 + best % 12), .3, .05, 0, 'sine'); orbit(env, [...pts, best], a, b); } };
    env.$('oa').onclick = () => orbit(env, pts, (a + 1) % 8, b); env.$('ob').onclick = () => orbit(env, pts, a, (b + 1) % 8); env.$('oc').onclick = () => orbit(env, [], a, b);
    env.$('ok').onclick = () => { s.cons = [Date.now(), a, b, pts]; env.save(); env.pub(); env.close(); env.toast(`“The ${ADJ[a]} ${NOUN[b]}” is over the city now. Look up.`); };
  }
  const validCons = v => Array.isArray(v) && v.length === 4 && Number.isFinite(v[0]) && [v[1], v[2]].every(n => Number.isInteger(n) && n >= 0 && n < 8) && Array.isArray(v[3]) && v[3].length > 1 && v[3].length <= 12 && v[3].every(n => Number.isInteger(n) && n >= 0 && n < 24);
  const constellation = (g, v, ox, oy) => { lines(g, v[3], ox, oy, '#3df2ff'); };
  const consName = v => `THE ${ADJ[v[1]]} ${NOUN[v[2]]}`.toUpperCase();

  /* ---------- COMMONS: a little beat machine ---------- */
  const DRUMS = [['Kick', 55, 'sine', .16, .14], ['Snap', 900, 'square', .05, .025], ['Bass', 0, 'triangle', .22, .09], ['Chime', 1, 'sine', .35, .07]];
  const hit = (env, row, step) => { const [, f, type, d, v] = DRUMS[row]; env.note(row === 2 ? freq([45, 45, 48, 45, 43, 43, 50, 48][step]) : row === 3 ? freq([76, 79, 83, 81, 79, 76, 74, 71][step]) : f, d, v, 0, type); };
  let loop_ = null;
  function beats(env, bits) {
    const s = C_(env); bits ??= s.beat ? s.beat[1] : 0x00120411 >>> 0;
    clearInterval(loop_);
    card(env, 'The Commons beat machine', `<p>Tap squares to build a loop. Leave it playing and it becomes the street’s music.</p><div id="bm" style="display:grid;grid-template-columns:52px repeat(8,1fr);gap:4px;align-items:center">${DRUMS.map((d, r) => `<span style="font-size:14px">${d[0]}</span>` + Array.from({ length: 8 }, (_, i) => `<button data-r="${r}" data-i="${i}" aria-label="${d[0]} step ${i + 1}" aria-pressed="${!!(bits >>> (r * 8 + i) & 1)}" style="height:38px;min-width:0;padding:0;border-radius:6px;border:0;background:${bits >>> (r * 8 + i) & 1 ? NEON[r] : '#2a2756'}"></button>`).join('')).join('')}</div>`, '<button id="bl">Leave it on the street</button><button class="b" id="bc">Clear</button><button class="b" data-x>Stop</button>');
    let step = 0; const grid = env.$('bm');
    loop_ = setInterval(() => { if (env.$('bm') !== grid || !grid.offsetParent) return clearInterval(loop_); for (let r = 0; r < 4; r++) if (bits >>> (r * 8 + step) & 1) hit(env, r, step); all(env, '[data-i]').forEach(b => b.style.outline = +b.dataset.i === step ? '2px solid #fff' : 'none'); step = (step + 1) % 8; }, 210);
    all(env, '[data-r]').forEach(b => b.onclick = () => beats(env, (bits ^ (1 << (+b.dataset.r * 8 + +b.dataset.i))) >>> 0));
    env.$('bc').onclick = () => beats(env, 0);
    env.$('bl').onclick = () => { clearInterval(loop_); s.beat = [Date.now(), bits]; s.track = 3; env.save(); env.pub(); env.close(); env.toast('Your loop is on the street speakers.'); };
  }

  /* ---------- LOOP: recycling earns things for your flat ---------- */
  const PRINTS = [['Neon sign', 4], ['Plasma lamp', 6], ['Hover rug', 8], ['Robot fish tank', 12]];
  const have = env => C_(env).prints || [];
  const credit = env => (C_(env).sorted || 0) - have(env).reduce((n, i) => n + PRINTS[i][1], 0);
  function printer(env) {
    const s = C_(env), c = credit(env);
    card(env, 'The Loop printer', `<p>Each thing you sort correctly is one credit. You have <b>${c}</b>.</p>`, PRINTS.map(([n, cost], i) => have(env).includes(i) ? `<button class="b" disabled>${n}: at home</button>` : `<button class="b" data-pr="${i}" ${c < cost ? 'disabled' : ''}>${n} (${cost})</button>`).join('') + '<button id="st">Sort more</button><button class="b" data-x>Done</button>');
    all(env, '[data-pr]').forEach(b => b.onclick = () => { s.prints = [...have(env), +b.dataset.pr]; env.save(); env.close(); env.toast('Printed. It’s waiting in your flat.'); });
    env.$('st').onclick = () => CITY.sort(env);
  }

  /* ---------- DEPOT: paint the pod that comes when you hail ---------- */
  const PAINT = ['#e8ecf8', '#c0303c', '#3a4470', '#2fa86a', '#ffb13b', '#8c3bd0', '#141428'], TRIM = ['#3df2ff', '#ff4fd8', '#b8ff4a', '#ffb13b', '#ffffff'];
  function depot(env) {
    const s = C_(env), p = s.pod || [0, 0];
    card(env, 'The pod depot', '<p>Paint your own pod. It’s the one that comes when you hail.</p><canvas id="pd" width="62" height="30" style="width:100%;image-rendering:pixelated;background:#141030;border-radius:12px" aria-label="Your pod"></canvas>', '<button class="b" id="d0">Body colour</button><button class="b" id="d1">Under-glow</button><button data-x>Done</button>');
    G(env.$('pd')).drawImage(CITY.pod(PAINT[p[0]], TRIM[p[1]]), 0, 0);
    env.$('d0').onclick = () => { s.pod = [(p[0] + 1) % PAINT.length, p[1]]; env.save(); depot(env); }; env.$('d1').onclick = () => { s.pod = [p[0], (p[1] + 1) % TRIM.length]; env.save(); depot(env); };
  }
  const myPod = env => { const p = C_(env).pod; return p && CITY.pod(PAINT[p[0]], TRIM[p[1]]); };

  /* ---------- the rooms ---------- */
  const DOORS = { h_city: [49, 312], c_renew: [282, 312], c_helios: [532, 312], c_loop: [796, 312], c_atrium: [914, 312], c_orbit: [1035, 312], c_commons: [1162, 312], c_depot: [1314, 312] };
  const FDOORS = { h_fayre: [66, 312], f_rec: [342, 312] };
  const NAME = { h_city: 'In your sky flat', h_fayre: 'In your cottage', f_rec: 'In Groove and Son', c_renew: 'In RE:NEW', c_helios: 'In Helios', c_loop: 'In the Loop', c_atrium: 'In the Atrium', c_orbit: 'In Orbit', c_commons: 'In the Commons', c_depot: 'In the pod depot' };
  const DOORL = { h_city: 'Take the lift home', c_renew: 'Go into RE:NEW', c_helios: 'Go into Helios', c_loop: 'Go into the Loop', c_atrium: 'Go into the Atrium', c_orbit: 'Go into Orbit', c_commons: 'Go into the Commons', c_depot: 'Go into the depot' };
  const mkRoom = (paper, floor, items, sp, people = []) => { const bg = room(12, 10, paper, floor, 0), g = G(bg), th = [], sol = []; items.forEach(([im, x, y, flat]) => { if (flat) return g.drawImage(im, x, y); th.push({ img: im, x, y: y + im.height }); sol.push([x + 3, y + im.height - 14, x + im.width - 3, y + im.height + 1]); }); return { room: 1, w: 12, h: 10, bg, th, sol, sp, L: [], npc: people.map(p => ({ ...p, own: 1 })) }; };
  const counter = col => mk(80, 28, g => { R(g, 1, 4, 78, 23, '#2c2f62'); R(g, 1, 1, 78, 5, '#8a94c8'); R(g, 1, 7, 78, 2, col); for (let x = 8; x < 74; x += 14) R(g, x, 13, 8, 10, '#1c1e44'); });
  const rail = mk(64, 40, g => { R(g, 2, 2, 60, 2, '#c8d2e8'); R(g, 4, 2, 2, 37, '#8a94b0'); R(g, 58, 2, 2, 37, '#8a94b0'); for (let i = 0; i < 6; i++) { R(g, 9 + i * 8, 6, 7, 20, pickOf(NEON, i)); R(g, 9 + i * 8, 6, 7, 3, '#141030'); R(g, 11 + i * 8, 26, 3, 6, pickOf(NEON, i)); } });
  const mirrors = mk(56, 34, g => { R(g, 0, 30, 56, 3, '#8a94b0'); for (let i = 0; i < 3; i++) { for (let k = 0; k < 14; k++) R(g, 4 + i * 18 + k, 22 - k, 3, 3, '#9fe8ff'); R(g, 10 + i * 18, 20, 2, 11, '#8a94b0'); } });
  const beds_ = mk(60, 30, g => { R(g, 0, 16, 60, 13, '#54406b'); R(g, 0, 14, 60, 3, '#8a94c8'); for (let i = 0; i < 40; i++) R(g, 2 + hs(i, 1) * 54 | 0, 3 + hs(i, 2) * 12 | 0, 4, 3, pickOf(['#2fa86a', '#3fd08a', '#1f7a58'], i)); for (let i = 0; i < 8; i++) R(g, 4 + i * 7, 4 + i % 3 * 3, 2, 2, pickOf(NEON, i)); });
  const scope = mk(34, 40, g => { for (let k = 0; k < 20; k++) R(g, 4 + k, 18 - k * .7 | 0, 7, 6, k > 15 ? '#8a94b0' : '#c8d2e8'); R(g, 14, 18, 3, 20, '#54406b'); R(g, 8, 36, 4, 3, '#54406b'); R(g, 20, 36, 4, 3, '#54406b'); R(g, 25, 2, 6, 6, '#3df2ff'); });
  const machine = mk(64, 34, g => { R(g, 2, 8, 60, 25, '#2c2f62'); R(g, 2, 8, 60, 3, '#a981ff'); for (let y = 0; y < 3; y++) for (let x = 0; x < 8; x++) R(g, 7 + x * 7, 14 + y * 6, 5, 4, hs(x, y) > .55 ? pickOf(NEON, y) : '#141030'); });
  const printer_ = mk(40, 46, g => { R(g, 2, 2, 36, 43, '#2c3a4a'); R(g, 2, 2, 36, 3, '#b8ff4a'); R(g, 7, 10, 26, 18, '#101820'); R(g, 14, 20, 12, 8, '#b8ff4a88'); for (let i = 0; i < 4; i++) R(g, 7 + i * 7, 34, 5, 7, pickOf(NEON, i + 1)); });
  const lift = mk(56, 34, g => { R(g, 0, 26, 56, 6, '#8a94b0'); R(g, 4, 32, 4, 2, '#39406a'); R(g, 48, 32, 4, 2, '#39406a'); });
  const corkbg = mk(56, 38, g => { R(g, 0, 0, 56, 38, '#3a3f6a'); R(g, 2, 2, 52, 34, '#b98a5e'); for (let i = 0; i < 60; i++) R(g, 3 + hs(i, 1) * 50, 3 + hs(i, 2) * 32, 1, 1, '#8a5a34'); });
  const dogbed = mk(30, 12, g => { R(g, 2, 3, 26, 8, '#54406b'); R(g, 0, 5, 30, 5, '#8a5fd0'); R(g, 5, 3, 20, 4, '#2a2456'); });
  const talk = (env, who, lines_) => env.say(who, pickOf(lines_, env.day + (Math.random() * lines_.length | 0)), [['Good to know']]);
  let rooms_;
  function rooms(env) {
    if (rooms_) return rooms_;
    const city = () => ({ x: 96, y: 152, l: 'Back out into the rain', f: () => env.go('city') });
    const desk = (x, l, f) => ({ x, y: 122, l, f, far: 38 });
    const wallSpot = { x: 112, y: 80, l: 'Look at your photo wall', f: () => env.wall(), tx: 84, ty: 24, far: 30 };
    const mk_ = (paper, floor, items, sp, people) => mkRoom(paper, floor, items, sp, people);
    return rooms_ = {
      h_city: mk_('#2a2456', '#3a3f6a', [[corkbg, 55, 5, 1], [F.rug('#8a5fd0', '#3df2ff', '#ff4fd8'), 56, 106, 1], [F.deck, 8, 38], [F.bed, 150, 98], [dogbed, 20, 128, 1]], [city(), wallSpot, { x: 40, y: 80, l: 'Use the record player', f: () => player(env, 'city'), far: 30, tx: 25, ty: 48 }, { x: 36, y: 134, l: 'Fuss Bolt', f: () => { env.note(660, .08, .06, 0, 'square'); env.note(880, .1, .06, .1, 'square'); env.toast('He rolls over. His tummy panel says “93% charged”.'); }, far: 28 }, { x: 160, y: 80, l: 'Look out of the window', f: () => { const s = C_(env), v = validCons(s.cons) ? s.cons : null; env.say('Your window', v ? `The whole Row, and ${consName(v).toLowerCase()} hanging over it. Yours.` : 'The whole Row, blinking at you. Orbit could put something of yours up there.'); }, far: 28 }]),
      h_fayre: mk_('#7a4a3a', '#8a5a3c', [[corkbg, 55, 5, 1], [F.rug('#7a2f3c', '#ffd36a', '#2f7a68'), 56, 106, 1], [F.fire, 12, 30, 1], [F.deck, 148, 36], [F.bed, 150, 98], [F.table, 16, 92], [F.plant, 8, 122]], [{ x: 96, y: 152, l: 'Step into the snow', f: () => env.go('fayre') }, wallSpot, { x: 158, y: 80, l: 'Use the record player', f: () => player(env, 'fayre'), far: 30, tx: 165, ty: 46 }, { x: 36, y: 74, l: 'Warm your hands', f: () => env.say('You', 'The fire spits. Your fingers come back one at a time.'), far: 28 }]),
      f_rec: mk_('#2f4a5a', '#8a5d40', [[F.crate(1), 8, 50], [F.crate(3), 42, 50], [F.crate(5), 8, 118], [F.deck, 152, 34], [counter('#d23a2e'), 108, 80]], [{ x: 96, y: 152, l: 'Back to the fayre', f: () => env.go('fayre') }, { x: 40, y: 88, l: 'Flick through the winter crates', f: () => crates(env, 'winter'), far: 36 }, desk(146, 'Put a record in the window', () => VILLAGE.records(env))]),
      c_renew: mk_('#23403a', '#3c4a5a', [[rail, 12, 34], [counter('#b8ff4a'), 106, 80], [F.plant, 164, 122]], [city(), desk(140, 'Get a glow fitting', () => fitting(env)), { x: 46, y: 90, l: 'Browse the rail', f: () => { env.toast(pickOf(['A jacket that used to be a tent. It suits somebody.', 'Every label says who had it last. This one says “a good dancer”.'], Math.random() * 2 | 0)); fitting(env); }, far: 30 }]),
      c_helios: mk_('#4a2a2a', '#4a4266', [[mirrors, 14, 40], [mirrors, 120, 40], [counter('#ffb13b'), 56, 82]], [city(), { x: 96, y: 126, l: 'Catch some sunlight', f: () => helios(env), far: 40 }]),
      c_loop: mk_('#1f3a30', '#3c4a5a', [[printer_, 144, 26], [counter('#b8ff4a'), 14, 80], [F.plant, 8, 122]], [city(), { x: 160, y: 86, l: 'Use the printer', f: () => printer(env), far: 34 }, { x: 54, y: 122, l: 'Sort the recycling', f: () => CITY.sort(env), far: 36 }]),
      c_atrium: mk_('#2a2a55', '#2f4a44', [[beds_, 12, 38], [beds_, 120, 38], [beds_, 12, 100], [beds_, 120, 100], [F.plant, 88, 30]], [city(), { x: 96, y: 94, l: 'Visit the seed library', f: () => atrium(env), far: 44 }]),
      c_orbit: mk_('#0f0c2a', '#2c2f55', [[scope, 134, 56], [counter('#3df2ff'), 16, 82]], [city(), { x: 150, y: 112, l: 'Make a constellation', f: () => orbit(env), far: 40 }]),
      c_commons: mk_('#3a1f42', '#54406b', [[machine, 64, 60], [F.table, 16, 98], [F.plant, 164, 122]], [city(), { x: 96, y: 108, l: 'Play the beat machine', f: () => beats(env), far: 40 }]),
      c_depot: mk_('#252a3a', '#44485e', [[lift, 66, 66], [counter('#3df2ff'), 110, 108]], [city(), { x: 96, y: 112, l: 'Paint your pod', f: () => depot(env), far: 44 }])
    };
  }

  // the lively bits drawn over each room
  function decorate(g, id, env) {
    const t = performance.now();
    if (id === 'h_city' || id === 'h_fayre') env.cork(g);
    if (id === 'h_city') {
      const s = C_(env), v = validCons(s.cons) ? s.cons : null;
      R(g, 124, 6, 64, 40, '#8a94c8'); R(g, 126, 8, 60, 36, '#0b0824');
      if (v) { g.save(); g.translate(128, 9); g.scale(.52, .42); constellation(g, v, 0, 0); g.restore(); }
      for (let i = 0; i < 9; i++) { const x = 127 + i * 7 - (i % 2), h = 8 + hs(i, 5) * 16 | 0; R(g, x, 44 - h, 6, h, '#2a2456'); for (let y = 46 - h; y < 42; y += 4) if (hs(i, y) > .5) R(g, x + 2, y, 2, 2, pickOf(['#ffd98a', '#8feaff', '#ff9ad6'], i + y)); }
      const fx = 126 + (t / 60) % 52; R(g, fx, 20, 7, 2, '#c8d2e8'); R(g, fx + 7, 20, 1, 2, '#fff6a0');
      // Bolt, asleep or wagging
      R(g, 27, 128, 13, 6, '#c8d2e8'); R(g, 27, 128, 5, 6, '#b5762f'); R(g, 37, 124, 7, 7, '#c8d2e8'); R(g, 41, 126, 3, 2, (t / 900 | 0) % 4 ? '#3df2ff' : '#1d3a62'); R(g, 37, 122, 2, 3, '#b5762f'); R(g, 23, 129 + (t / 250 | 0) % 2, 4, 2, '#ff4fd8');
      const own = have(env);
      if (own.includes(0)) { R(g, 8, 8, 40, 16, '#0a0818'); text(g, 'HOME', 13, 10, (t / 800 | 0) % 7 ? '#ff4fd8' : '#ffffff', 2); }
      if (own.includes(1)) { R(g, 118, 56, 10, 3, '#8a94b0'); for (let i = 0; i < 9; i++) R(g, 123 + Math.sin(t / 200 + i * 2) * 4 | 0, 55 - i, 1, 1, i % 2 ? '#a981ff' : '#ff8ad0'); }
      if (own.includes(2)) { const b = Math.sin(t / 500) * 2 | 0; R(g, 68, 112 + b, 56, 18, '#3df2ff33'); R(g, 68, 112 + b, 56, 2, '#3df2ff'); R(g, 68, 128 + b, 56, 2, '#ff4fd8'); }
      if (own.includes(3)) { R(g, 156, 62, 30, 20, '#1d5a78'); R(g, 156, 62, 30, 2, '#c8d2e8'); for (let i = 0; i < 3; i++) { const x = 158 + (t / (40 + i * 17) + i * 11) % 23; R(g, x, 66 + i * 5, 4, 2, pickOf(['#ffb13b', '#ff4fd8', '#b8ff4a'], i)); } }
      if (s.plant) g.drawImage(plantArt(s.plant.k, s.plant.n), 112, 100);
      for (let i = 0; i < Math.min(10, s.sun || 0); i++) R(g, 8 + i * 4, 28, 3, 6, '#ffd36a');
    }
    if (id === 'h_fayre') {
      R(g, 130, 8, 50, 30, '#6b4532'); R(g, 132, 10, 46, 26, '#1d2a55'); R(g, 154, 10, 2, 26, '#6b4532');
      for (let i = 0; i < 18; i++) R(g, 133 + hs(i, 8) * 43 | 0, 11 + (hs(i, 9) * 24 + t / 90) % 23 | 0, 1, 1, '#ffffff');
      for (let x = 4; x < 188; x += 9) R(g, x, 4 + Math.round(Math.sin(x / 22) * 2), 2, 2, (x + t / 200 | 0) % 3 ? '#ffd36a' : '#d23a2e');
    }
    if (id === 'f_rec') { R(g, 66, 10, 60, 14, '#10303a'); text(g, 'GROOVE', 72, 12, '#ffd36a', 2); for (let i = 0; i < 4; i++) R(g, 160 + Math.sin(t / 300 + i * 2) * 6 | 0, 40 - (t / 40 + i * 12) % 26 | 0, 2, 3, '#fff1d2'); }
    const tag = { c_renew: ['RE:NEW', '#b8ff4a'], c_helios: ['HELIOS', '#ffb13b'], c_loop: ['LOOP', '#3df2ff'], c_atrium: ['ATRIUM', '#ff4fd8'], c_orbit: ['ORBIT', '#ffb13b'], c_commons: ['COMMONS', '#b8ff4a'], c_depot: ['DEPOT', '#a981ff'] }[id];
    if (!tag) return;
    const [sign, col] = tag; R(g, 96 - sign.length * 4 - 4, 9, sign.length * 8 + 7, 14, '#0a0818'); text(g, sign, 96 - sign.length * 4, 11, (t / 700 | 0) % 9 ? col : '#ffffff', 2);
    for (let x = 4; x < 188; x += 2) R(g, x, 4 + Math.round(Math.sin(x / 30)), 2, 1, (x / 2 - t / 90 | 0) % 14 < 9 ? col : sh(col, .4));
    if (id === 'c_orbit') { for (let i = 0; i < 40; i++) R(g, 4 + hs(i, 3) * 184 | 0, 26 + hs(i, 4) * 26 | 0, 1, 1, (t / 500 + i | 0) % 5 ? '#c8c0ff' : '#ffffff'); const v = C_(env).cons; if (validCons(v)) constellation(g, v, 6, 20); }
    if (id === 'c_commons') for (let i = 0; i < 16; i++) { const h = 3 + Math.abs(Math.sin(t / 210 + i)) * 16 | 0; R(g, 52 + i * 6, 52 - h, 4, h, pickOf(NEON, i)); }
    if (id === 'c_depot') { const p = C_(env).pod || [0, 0]; g.drawImage(CITY.pod(PAINT[p[0]], TRIM[p[1]]), 63, 62 + Math.sin(t / 500)); }
    if (id === 'c_atrium') for (let i = 0; i < 12; i++) R(g, (hs(i, 6) * 180 + Math.sin(t / 900 + i) * 8) | 0, 40 + hs(i, 7) * 90 + Math.cos(t / 700 + i) * 5 | 0, 1, 1, '#d8ff7a');
  }

  const spots = env => Object.entries(DOORS).map(([id, [x]]) => ({ id: 'd:' + id, x, y: 308, l: DOORL[id], f: () => env.go(id) }));
  return { rooms, decorate, spots, crates, player, DOORS, FDOORS, NAME, validCons, consName, constellation, myPod, hit, deal, beam };
})();
