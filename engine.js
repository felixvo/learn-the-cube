// Cube simulation and drawing. Home position: yellow up, green front, orange right.
// Axes: x to the right, y up, z toward you. A state is an array: state[slot] = sticker id.
(function (G) {
  const FACES = { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0] };
  const SLOTS = [];
  for (const f in FACES) {
    const n = FACES[f], ax = n.findIndex(v => v);
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      const p = [0, 0, 0]; p[ax] = n[ax]; p[(ax + 1) % 3] = a; p[(ax + 2) % 3] = b;
      SLOTS.push({ f, n, p, kind: Math.abs(p[0]) + Math.abs(p[1]) + Math.abs(p[2]) }); // 1 centre, 2 edge, 3 corner
    }
  }
  const key = (p, n) => p.join() + '|' + n.join();
  const INDEX = Object.fromEntries(SLOTS.map((s, i) => [key(s.p, s.n), i]));
  // axis, layers that move, direction (-1 = clockwise seen from the + end of the axis)
  const MOVES = {
    R: [0, [1], -1], L: [0, [-1], 1], U: [1, [1], -1], D: [1, [-1], 1], F: [2, [1], -1], B: [2, [-1], 1],
    M: [0, [0], 1], E: [1, [0], 1], S: [2, [0], -1],
    r: [0, [0, 1], -1], l: [0, [-1, 0], 1], u: [1, [0, 1], -1], d: [1, [-1, 0], 1], f: [2, [0, 1], -1], b: [2, [-1, 0], 1],
    x: [0, [-1, 0, 1], -1], y: [1, [-1, 0, 1], -1], z: [2, [-1, 0, 1], -1]
  };
  const spin = (v, ax, ang) => {
    const c = Math.cos(ang), s = Math.sin(ang), i = (ax + 1) % 3, j = (ax + 2) % 3, o = v.slice();
    o[i] = v[i] * c - v[j] * s; o[j] = v[i] * s + v[j] * c; return o;
  };
  const PERM = {};
  for (const m in MOVES) {
    const [ax, ls, d] = MOVES[m], t = v => spin(v, ax, d * Math.PI / 2).map(q => Math.round(q) + 0);
    PERM[m] = SLOTS.map((s, i) => ls.includes(s.p[ax]) ? INDEX[key(t(s.p), t(s.n))] : i);
  }
  const parse = a => a.replace(/[()]/g, ' ').replace(/’/g, "'").trim().split(/\s+/).filter(Boolean);
  const turns = m => m.includes('2') ? 2 : m.includes("'") ? 3 : 1;
  const solved = () => SLOTS.map((_, i) => i);
  function move(st, m) {
    const p = PERM[m[0]]; if (!p) throw Error('Unknown move ' + m);
    for (let k = turns(m); k--;) { const o = st.slice(); for (let i = 0; i < 54; i++) o[p[i]] = st[i]; st = o; }
    return st;
  }
  const apply = (st, a) => (Array.isArray(a) ? a : parse(a)).reduce(move, st);
  const inverse = a => (Array.isArray(a) ? a : parse(a)).slice().reverse().map(m => m.includes('2') ? m : m.includes("'") ? m[0] : m + "'");
  const before = a => apply(solved(), inverse(a)); // the position this algorithm solves

  const COLORS = { U: '#ffd60a', D: '#ffffff', F: '#0aa84f', B: '#1f5cff', R: '#ff7a00', L: '#e0202f' };
  const GREY = '#7d828c';
  // Which stickers to show in colour; everything else is drawn grey.
  const MASKS = {
    all: () => true,
    centres: s => s.kind == 1,
    edges: s => s.kind == 2,
    corners: s => s.kind == 3,
    cross: s => s.kind == 1 || (s.kind == 2 && s.p[1] == -1),
    petals: s => (s.kind == 1 && s.f != 'D') || (s.kind == 2 && s.p[1] == -1),
    first: s => s.kind == 1 || s.p[1] == -1,
    corner: s => s.kind == 1 || (s.p[1] == -1 && s.kind == 2) || (s.p[0] == 1 && s.p[1] == -1 && s.p[2] == 1),
    f2l: s => s.p[1] < 1 || s.kind == 1,
    pair: s => s.kind == 1 || (s.p[1] == -1 && s.kind == 2) || (s.p[0] == 1 && s.p[2] == 1 && s.p[1] < 1),
    middle: s => s.p[1] < 0 || s.kind == 1 || (s.p[0] == 1 && s.p[1] == 0 && s.p[2] == 1),
    middleL: s => s.p[1] < 0 || s.kind == 1 || (s.p[0] == -1 && s.p[1] == 0 && s.p[2] == 1),
    yedges: s => s.p[1] < 1 || s.kind == 1 || (s.kind == 2 && s.f == 'U'),
    ledges: s => s.p[1] < 1 || s.kind < 3,
    oll: s => s.p[1] < 1 || s.f == 'U'
  };
  const mix = (hex, k) => { // k < 1 darkens
    const n = parseInt(hex.slice(1), 16);
    return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v * k)).join() + ')';
  };

  function camera(yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), D = 13;
    return {
      eye: [-sy * cp * D, sp * D, cy * cp * D],
      pt(v) {
        const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy, y = v[1] * cp - z * sp, w = z * cp + v[1] * sp, k = D / (D - w) * 36;
        return [x * k, -y * k];
      }
    };
  }
  const poly = (pts, fill, extra = '') => `<path d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}Z" fill="${fill}" ${extra}/>`;

  // Returns the inside of an <svg viewBox="-100 -100 200 200">.
  function draw(st, o = {}) {
    const { yaw = -0.6, pitch = 0.5, mask = 'all', turn = null, frac = 0, lit = null, arrow = null } = o;
    const cam = camera(yaw, pitch), show = MASKS[mask];
    const mv = turn && MOVES[turn[0]], q = turn ? turns(turn) : 0;
    const ang = mv ? mv[2] * (q == 3 ? -1 : q) * Math.PI / 2 * frac : 0, ax = mv ? mv[0] : 0;
    // Slabs: neighbouring layers that move together. Each is convex, so hiding back faces is enough.
    let slabs = [{ ls: [-1, 0, 1], a: 0 }];
    if (mv) {
      slabs = [];
      for (const l of [-1, 0, 1]) {
        const a = mv[1].includes(l) ? ang : 0, last = slabs[slabs.length - 1], moving = mv[1].includes(l);
        if (last && last.m == moving) last.ls.push(l); else slabs.push({ ls: [l], a, m: moving });
      }
      const mid = s => (s.ls[0] + s.ls[s.ls.length - 1]) / 2;
      slabs.sort((a, b) => Math.abs(cam.eye[ax] - mid(b)) - Math.abs(cam.eye[ax] - mid(a)));
    }
    let out = '';
    for (const sl of slabs) {
      const T = v => sl.a ? spin(v, ax, sl.a) : v;
      const faces = [];
      const seen = (c, n) => (cam.eye[0] - c[0]) * n[0] + (cam.eye[1] - c[1]) * n[1] + (cam.eye[2] - c[2]) * n[2] > 0;
      const quad = (c, n, h) => {
        const k = n.findIndex(v => Math.abs(v) > .5), i = (k + 1) % 3, j = (k + 2) % 3;
        return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const v = c.slice(); v[i] += a * h; v[j] += b * h; return cam.pt(T(v)); });
      };
      if (mv) for (const e of [-1, 1]) { // the inside of the cube, seen while a layer is turning
        const l = e < 0 ? sl.ls[0] : sl.ls[sl.ls.length - 1]; if (l == e) continue;
        const n = [0, 0, 0], c = [0, 0, 0]; n[ax] = e; c[ax] = l + e * .5;
        if (seen(T(c), T(n))) faces.push(poly(quad(c, n, 1.48), '#23252b'));
      }
      SLOTS.forEach((s, i) => {
        if (!sl.ls.includes(s.p[ax])) return;
        const c = s.p.map((v, k) => v + s.n[k] * .5), n = T(s.n); if (!seen(T(c), n)) return;
        const id = SLOTS[st[i]], on = show(id), light = .86 + .14 * n[1] + .05 * n[2] - .05 * n[0];
        const faded = lit && !(lit[1].includes(s.p[lit[0]]));
        const col = faded ? '#a3a8b3' : on ? COLORS[id.f] : GREY;
        faces.push(poly(quad(c, s.n, .5), '#15161a', 'stroke="#15161a" stroke-width="1.2" stroke-linejoin="round"'));
        faces.push(poly(quad(c, s.n, .37), mix(col, Math.min(1, light)), `stroke="${mix(col, Math.min(1, light))}" stroke-width="3" stroke-linejoin="round"`));
      });
      out += faces.join('');
    }
    if (arrow) {
      const pts = arrow.map(cam.pt), a = pts[pts.length - 2], b = pts[pts.length - 1];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      const head = [[b[0] + ux * 13, b[1] + uy * 13], [b[0] - uy * 10, b[1] + ux * 10], [b[0] + uy * 10, b[1] - ux * 10]];
      const line = 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
      out += `<g stroke-linejoin="round" stroke-linecap="round"><path d="${line}" fill="none" stroke="#fff" stroke-width="13"/>${poly(head, '#fff', 'stroke="#fff" stroke-width="7"')}<path d="${line}" fill="none" stroke="#111" stroke-width="6.5"/>${poly(head, '#111')}</g>`;
    }
    return out;
  }

  // Seen from above: the top face plus the edge of each side. Used for last-layer cases.
  function plan(st, kind) {
    const at = (p, f) => SLOTS[st[INDEX[key(p, FACES[f])]]];
    let o = '<rect x="-68" y="-68" width="136" height="136" rx="9" fill="#15161a"/>';
    const col = s => kind == 'pll' ? COLORS[s.f] : s.f == 'U' ? COLORS.U : null;
    for (let x = -1; x < 2; x++) for (let z = -1; z < 2; z++)
      o += `<rect x="${x * 44 - 20}" y="${z * 44 - 20}" width="40" height="40" rx="6" fill="${col(at([x, 1, z], 'U')) || GREY}"/>`;
    for (const [f, h] of [['F', 1], ['B', 1], ['R', 0], ['L', 0]]) for (let k = -1; k < 2; k++) {
      const n = FACES[f], p = h ? [k, 1, n[2]] : [n[0], 1, k], c = col(at(p, f)); if (!c) continue;
      const cx = h ? k * 44 : n[0] * 80, cz = h ? n[2] * 80 : k * 44, w = h ? 38 : 12, g = h ? 12 : 38;
      o += `<rect x="${cx - w / 2}" y="${cz - g / 2}" width="${w}" height="${g}" rx="4" fill="${c}" stroke="#15161a" stroke-width="2.5"/>`;
    }
    if (kind == 'pll') {
      let best = null;
      for (const auf of ['', 'U', 'U2', "U'"]) {
        const t = auf ? move(solved(), auf) : solved(), mv = [];
        SLOTS.forEach((s, i) => { if (s.f == 'U' && s.kind > 1) { const to = t.indexOf(st[i]); if (to != i) mv.push([s.p, SLOTS[to].p]); } });
        if (!best || mv.length < best.length) best = mv;
      }
      for (const [a, b] of best) {
        const x1 = a[0] * 44, y1 = a[2] * 44, x2 = b[0] * 44, y2 = b[2] * 44, L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        const p = (d, w) => `${(x2 - ux * d - uy * w).toFixed(1)} ${(y2 - uy * d + ux * w).toFixed(1)}`;
        o += `<path d="M${x1 + ux * 9} ${y1 + uy * 9}L${p(13, 0)}" stroke="#15161a" stroke-width="4.5" stroke-linecap="round"/><path d="M${p(4, 0)}L${p(17, 8)}L${p(17, -8)}Z" fill="#15161a"/>`;
      }
    }
    return o;
  }
  G.Cube = { SLOTS, INDEX, FACES, MOVES, MASKS, COLORS, key, parse, turns, solved, move, apply, inverse, before, spin, camera, draw, plan };
})(globalThis);
