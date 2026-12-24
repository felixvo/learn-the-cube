require('../lessons.js');
module.exports = ({ C, S, bad, keeps, f2lDone }) => {
  const t = (ok, msg) => ok || bad.push(msg);
  const col = (st, p, f) => S[st[C.INDEX[C.key(p, C.FACES[f])]]].f;
  const all = Object.values(ALGS).flat(), get = id => all.find(a => a[0] == id)?.[2];
  const b = id => C.before(get(id)), ufr = [1, 1, 1];
  t(col(b('b-c1'), ufr, 'R') == 'D', 'c1'); t(col(b('b-c2'), ufr, 'F') == 'D', 'c2'); t(col(b('b-c3'), ufr, 'U') == 'D', 'c3');
  t(col(b('b-mr'), [0, 1, 1], 'F') == 'F' && col(b('b-mr'), [0, 1, 1], 'U') == 'R', 'mr'); t(col(b('b-ml'), [0, 1, 1], 'F') == 'F' && col(b('b-ml'), [0, 1, 1], 'U') == 'L', 'ml');
  const up = st => [[0, -1], [-1, 0], [1, 0], [0, 1]].map(([x, z]) => col(st, [x, 1, z], 'U') == 'U' ? 1 : 0).join('');
  const y = "F R U R' U' F' "; t(up(C.before(y)) == '0110', 'line ' + up(C.before(y))); t(up(C.before(y + y)) == '1100', 'L ' + up(C.before(y + y))); t(up(C.before(y + 'U2 ' + y + y)) == '0000', 'dot');
  t(up(b('oll-44')) == '1100', 'oll44 ' + up(b('oll-44')));
  t(up(C.before(y + "U2 F U R U' R' F'")) == '0000', 'dot tip');
  let e = b('b-ye'); t(col(e, [0, 1, -1], 'B') == 'B' && col(e, [1, 1, 0], 'R') == 'R' && col(e, [0, 1, 1], 'F') != 'F', 'edges');
  const ups = st => [[-1, -1], [1, -1], [-1, 1], [1, 1]].filter(([x, z]) => col(st, [x, 1, z], 'U') == 'U').length;
  for (const id of ['oll-21', 'oll-22', 'oll-23', 'oll-24', 'oll-25']) for (const a of ['U4', 'U', 'U2', "U'"]) {
    const st = a == 'U4' ? b(id) : C.move(b(id), a), n = ups(st);
    if (col(st, [-1, 1, 1], n ? 'F' : 'L') == 'U') t(ups(C.apply(st, "R U R' U R U2 R'")) == 1, 'sune rule ' + id + a);
  }
  { // two opposite edges matching, then one use
    const swap = C.before("M2 U M2 U2 M2 U M2"); let ok = 0; const s0 = C.solved();
    for (const [p, q] of [[[0, 1, 1], [0, 1, -1]], [[1, 1, 0], [-1, 1, 0]]]) {
      const m = s0.slice(), ix = (v, f) => C.INDEX[C.key(v, C.FACES[f])], fc = v => v[2] ? (v[2] > 0 ? 'F' : 'B') : v[0] > 0 ? 'R' : 'L';
      for (const g of [() => 'U', fc]) { const i = ix(p, g(p)), j = ix(q, g(q)); [m[i], m[j]] = [m[j], m[i]]; }
      const r = C.apply(m, "R U R' U R U2 R' U"), F = 'FLBR', P = { F: [0, 1, 1], L: [-1, 1, 0], B: [0, 1, -1], R: [1, 1, 0] };
      const good = ['', 'U', 'U2', "U'"].some(a => { const v = a ? C.move(r, a) : r, w = [...F].map(f => col(v, P[f], f) == f); return w.filter(Boolean).length == 2 && w.some((x, i) => x && w[(i + 1) % 4]); });
      t(good, 'opposite edges rule');
    }
    for (const pll of ['pll-H', 'pll-E']) if (pll == 'pll-E') { const r = C.apply(b(pll), "U R U' L' U R' U' L"); const inPlace = ['1,1,1', '1,1,-1', '-1,1,1', '-1,1,-1'].filter(k => S.some((s, i) => s.p.join() == k && S[r[i]].p.join() == k)); t(inPlace.length >= 1, 'corner rule'); }
  }
  // opposite edges matching: one use gives a neighbouring pair for some top turn
  t(keeps(b('b-yc'), s => s.p[1] < 1 || s.kind < 3 || (s.p[0] == 1 && s.p[2] == 1)), 'corner cycle');
  const tw = "R' D' R D "; t(col(C.before(tw + tw), ufr, 'R') == 'U', 'twist2'); t(col(C.before(tw.repeat(4)), ufr, 'F') == 'U', 'twist4'); t(keeps(C.apply(C.solved(), "R U R' U' ".repeat(6)), () => 1), 'sexy6');
  const head = (id, f) => { const st = b(id), n = C.FACES[f], p = k => n[0] ? [n[0], 1, k] : [k, 1, n[2]]; return [col(st, p(-1), f), col(st, p(0), f), col(st, p(1), f)]; };
  const T = head('pll-T', 'L'); t(T[0] == T[2], 'T headlights left ' + T);
  for (const f of 'FBLR') { const h = head('pll-Y', f); t(h[0] != h[2], 'Y has headlights'); }
  for (const id of ['pll-Ua', 'pll-Ub']) { const h = head(id, 'B'); t(h[0] == h[1] && h[1] == h[2], id + ' back ' + h); }
  for (const id of ['oll-26', 'oll-27', 'oll-21', 'oll-22', 'oll-23', 'oll-24', 'oll-25']) { const st = b(id); console.log(id, 'corners up', [[-1, -1], [1, -1], [-1, 1], [1, 1]].filter(([x, z]) => col(st, [x, 1, z], 'U') == 'U').length); }
  for (const [i, a] of ALGS.f2l.entries()) { const st = C.before(a[2]); const where = [2, 3].map(k => { let r; S.forEach((s, j) => { const h = S[st[j]]; if (h.kind == k && h.p[0] == 1 && h.p[2] == 1 && h.p[1] < 1) r = s.p[1] == 1 ? 'top' : 'slot'; }); return r; }).join('/'); a.where = where; }
  console.log('f2l edge/corner', ALGS.f2l.map((a, i) => (i + 1) + a.where).join(' '));
  for (const L of LEVELS) for (const l of L.lessons) {
    for (const id of l.ids || []) t(get(id), 'missing ' + id);
    for (const im of l.im || []) { C.before(im.a || ''); t(C.MASKS[im.m] || im.plan, 'mask ' + im.m); }
  }
  for (const L of LEVELS) for (const n of L.need) t(ALGS[n] || get(n), 'need ' + n);
  const home = (st, f) => { for (const r of ['', 'y', 'y2', "y'"]) { const v = r ? C.move(st, r) : st; if (S.every((s, i) => s.kind > 1 || v[i] == i)) return S.every((s, i) => !f(s) || v[i] == i); } return false; };
  const goals = {
    'White cross': s => s.kind == 2 && s.p[1] < 0, Cross: s => s.kind == 2 && s.p[1] < 0, 'White corners': s => s.p[1] < 0, 'Middle layer': f2lDone, 'First two layers': f2lDone,
    'Yellow cross': f2lDone, 'Yellow edges': s => f2lDone(s) || s.kind < 3
  };
  for (const id in DEMOS) {
    let st = C.before(DEMOS[id].map(d => d[1]).join(' ')); const L = LEVELS.find(l => l.id == id), n = DEMOS[id].map(d => C.parse(d[1]).filter(m => !/[xyz]/.test(m)).length);
    t(L, 'no level for demo ' + id);
    DEMOS[id].forEach(([name, a], i) => {
      if (i && i < 9) t(home(st, goals[DEMOS[id][i - 1][0]] || f2lDone), id + ': before ' + name);
      if (goals[name] != f2lDone || !i || i == 1 || name == 'Middle layer') t(!home(st, goals[name] || (() => 1)), id + ': ' + name + ' already done');
      st = C.apply(st, a);
      if (/face|Orient/.test(name)) t(S.every((s, j) => s.f != 'U' || S[st[j]].f == 'U'), id + ' yellow face');
    });
    t(keeps(st, () => 1), id + ' not solved'); console.log(id, n.join('+'), '=', n.reduce((a, b) => a + b));
  }
};
