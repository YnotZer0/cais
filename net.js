// One small door onto two kinds of live connection. The game only ever sees: set(obj), onPeers(fn), status().
const NET = (() => {
  let peers = new Map, cb = () => {}, state = 'solo', push = null, last = null, count = 0;
  const fire = () => cb([...peers.values()].map(p => p.v), state, count), setState = s => { state = s; fire(); };
  const api = {
    onPeers: f => { cb = f; fire(); }, status: () => state, set: o => { last = o; push && push(o); },
    // inside a Claude artifact: the invited, signed-in people on this page
    async claude() {
      let room; try { room = await window.claude?.use?.('room'); } catch {} if (!room) return false; setState('on');
      push = o => { Promise.resolve(room.presence(o)).catch(() => {}); }; last && push(last);
      room.onPeers(c => { peers = new Map(c.peers.filter(p => !p.sameTab && p.kind === 'viewer' && p.presence).map(p => [p.peer, { v: p.presence }])); count = peers.size; fire(); }, () => { peers.clear(); setState('solo'); }); return true;
    },
    // on your own web page: straight from phone to phone, for people holding the same family code
    async family(code) {
      if (!window.joinFamily) return false; setState('looking');
      try { const r = await window.joinFamily(code, {
        got: (id, v) => { if (v && typeof v === 'object' && JSON.stringify(v).length < 4096) { peers.set(id, { v, t: Date.now() }); fire(); } },
        join: () => { count++; setState('on'); last && push(last); }, left: id => { peers.delete(id); count = Math.max(0, count - 1); setState(count ? 'on' : 'looking'); }, error: e => { console.warn('family link', e); if (/capacity|full/i.test(String(e?.message || e))) setState('full'); }
      }); push = o => r.send(o); last && push(last); setInterval(() => last && push(last), 3000); setInterval(() => { let c = 0; for (const [k, p] of peers) if (Date.now() - p.t > 12000) { peers.delete(k); c = 1; } c && fire(); }, 4000); return true; } catch (e) { console.warn(e); setState('error'); return false; }
    }
  }; return api;
})();
