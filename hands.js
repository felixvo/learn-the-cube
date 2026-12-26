// Hands drawn around the simulated cube: the home grip, and which finger does each turn.
// Points use the cube's axes (see engine.js) for the RIGHT hand; the left hand is its mirror image.
(function (G) {
  const C = G.Cube;
  // Each finger runs from knuckle to tip. 1 thumb, 2 index, 3 middle, 4 ring, 5 little.
  const HOME = {
    1: [[2.6, -.7, .7], [2.35, -.5, 1.7], [1.75, -.3, 1.95], [1, -.15, 1.85]],
    2: [[2.6, .75, -.6], [2.4, .95, -1.6], [1.7, 1, -2], [.8, 1, -1.85]],
    3: [[2.65, .15, -.7], [2.45, .1, -1.7], [1.7, .05, -2.05], [.7, .05, -1.85]],
    4: [[2.6, -.45, -.7], [2.4, -.75, -1.6], [1.7, -.9, -2], [.8, -.92, -1.85]],
    5: [[2.5, -.95, -.5], [2.35, -1.6, -.9], [1.8, -1.95, -.8], [1.1, -1.85, -.7]]
  };
  const PALM = [[2.6, .55, -.35], [2.7, 0, -.1], [2.65, -.6, .1], [3.4, -1.7, .5], [5.2, -4.4, 1]];
  // Where a finger waits when it is not in its home place
  const UNDER = [[2.6, -.7, .5], [2.4, -1.6, .3], [1.8, -1.95, 0], [1.1, -1.85, -.1]];
  const TUCK = [[2.5, -.95, -.3], [2.55, -1.35, -.6], [2.45, -1.4, -.9], [2.3, -1.2, -1]];
  const REACH = { // just before a flick
    U: [[2.6, .75, -.6], [2.35, 1, -1.6], [1.4, 1, -2.1], [.3, 1, -1.85]],
    D: [[2.6, -.45, -.7], [2.35, -.9, -1.6], [1.4, -1, -2.1], [.3, -1, -1.85]],
    F: [[2.6, .75, -.3], [2.5, 1.6, .3], [1.9, 2.15, .8], [1, 1.85, 1]],
    B: [[2.6, .75, -.5], [2.5, 1.6, -.8], [1.9, 2.15, -1], [1, 1.85, -1]]
  };
  const BENEATH = z => [[2.6, -.45, z], [2.4, -1.55, z], [1.8, -1.95, z], [1.1, -1.85, z]];
  // hand that works, its fingers in order (none = the wrist rolls), and what both hands move out of the way
  const HOW = {
    R: { hand: 'R' }, "R'": { hand: 'R' }, R2: { hand: 'R', from: -1 },
    L: { hand: 'L' }, "L'": { hand: 'L' }, L2: { hand: 'L', from: -1 },
    U: { hand: 'R', use: [2] }, "U'": { hand: 'L', use: [2] }, U2: { hand: 'R', use: [2, 3] },
    D: { hand: 'L', use: [4] }, "D'": { hand: 'R', use: [4] }, D2: { hand: 'L', use: [4, 5] },
    F: { hand: 'R', use: [2] }, "F'": { hand: 'L', use: [2] }, F2: { hand: 'R', use: [2, 3] },
    B: { hand: 'L', use: [2] }, "B'": { hand: 'R', use: [2] }, B2: { hand: 'L', use: [2, 3] }
  };
  const LIFT = [[2.6, .75, -.6], [2.6, 1.3, -.9], [2.55, 1.45, -1.2], [2.4, 1.3, -1.5]]; // index finger held clear
  const REST = { U: { 2: LIFT }, R: {}, L: {}, D: { 4: TUCK, 5: TUCK }, F: { 1: UNDER }, B: { 2: LIFT, 3: BENEATH(-.1), 4: BENEATH(.5), 5: TUCK } };
  const VIEW = { D: { yaw: 0, pitch: -.75 }, U: { yaw: 0, pitch: .8 }, B: { yaw: 0, pitch: .85 } };
  const LINE = '#15161a', SKIN = '#f4f1ea', WORK = '#3f73ff', PULL = [0, .3, .75, 1];
  const clamp = x => Math.max(0, Math.min(1, x));

  // Inside of an <svg viewBox="-140 -100 280 200">. o: move, frac (0 to 1), numbers, yaw, pitch
  function draw(o = {}) {
    const { move = '', frac = 0, numbers = false } = o, face = move[0], how = HOW[move], v = VIEW[face] || {};
    const yaw = o.yaw ?? v.yaw ?? 0, pitch = o.pitch ?? v.pitch ?? .5, cam = C.camera(yaw, pitch);
    const [ax, , d] = move ? C.MOVES[face] : [0, 0, 0], turn = move ? [0, 1, 2, -1][C.turns(move)] * d * Math.PI / 2 : 0;
    const back = [], front = [];
    for (const side of ['L', 'R']) {
      const flip = p => side == 'R' ? p : [-p[0], p[1], p[2]], works = how?.hand == side, use = works && how.use || [], roll = works && !how.use;
      const sweep = (pts, ang, w) => pts.map((p, i) => ang ? C.spin(p, ax, ang * w[i]) : p);
      const ang = roll ? turn * frac + (how.from ? -turn / 2 : 0) : 0;
      front.push({ pts: sweep(PALM.map(flip), ang, [1, 1, 1, .35, 0]), w: 1.15, on: roll, side });
      for (let f = 1; f < 6; f++) {
        const k = use.indexOf(f); let pts = REST[face]?.[f] || HOME[f], a = ang, w = [1, 1, 1, 1];
        if (k >= 0) { // the second finger of a half turn waits beside the first, then follows it
          pts = REACH[face].map((p, i) => k && i ? p.map((c, j) => c + (j == 0 ? .75 : 0)) : k ? HOME[f][0] : p);
          a = turn / use.length * clamp(frac * use.length - k) * .8; w = PULL;
        }
        pts = sweep(pts.map(flip), a, w);
        const tip = pts[3], n = [0, 0, 0], j = tip.reduce((m, c, i) => Math.abs(c) > Math.abs(tip[m]) ? i : m, 0); n[j] = Math.sign(tip[j]);
        const seen = n.reduce((s, c, i) => s + c * (cam.eye[i] - n[i] * 1.5), 0) > 0;
        (seen ? front : back).push({ pts, w: f == 1 ? .66 : f == 5 ? .5 : .58, on: k >= 0 || roll, f, side });
      }
    }
    const curve = q => { // smooth line through the joints
      let s = 'M' + q[0].map(c => c.toFixed(1)).join(' ');
      for (let i = 1; i < q.length - 1; i++) { const e = i == q.length - 2 ? q[i + 1] : [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2]; s += 'Q' + [...q[i], ...e].map(c => c.toFixed(1)).join(' '); }
      return s;
    };
    const group = list => {
      list.sort((a, b) => a.on - b.on); let out = '';
      const path = (x, col, extra) => `<path d="${curve(x.pts.map(cam.pt))}" fill="none" stroke="${col}" stroke-width="${(x.w * 36 + extra).toFixed(1)}"/>`;
      const ink = g => g.map(x => path(x, LINE, 5)).join('') + g.map(x => path(x, x.on ? WORK : SKIN, 0)).join('');
      for (const x of list) if (x.f > 1) out += ink([x]);
      for (const side of ['L', 'R']) out += ink(list.filter(x => x.side == side && !(x.f > 1))); // palm and thumb as one shape
      if (numbers) for (const x of list) if (x.f) { const [a, b] = cam.pt(x.pts[3]); out += `<text x="${a.toFixed(1)}" y="${(b + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="${LINE}">${x.f}</text>`; }
      return `<g stroke-linecap="round" stroke-linejoin="round">${out}</g>`;
    };
    return group(back) + C.draw(C.solved(), { yaw, pitch, turn: move || null, frac }) + group(front);
  }
  G.Hands = { draw, HOW };
})(globalThis);
