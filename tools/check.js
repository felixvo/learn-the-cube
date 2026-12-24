// Run: node tools/check.js — proves each algorithm does what its picture says, and that no case is missing.
require('../engine.js'); require('../algs.js');
const C = Cube, S = C.SLOTS, bad = [];
const AUF = ['', 'U', 'U2', "U'"];
const keeps = (st, f) => S.every((s, i) => !f(s) || st[i] == i);
const f2lDone = s => s.p[1] < 1 || s.kind == 1;
const variants = (st) => AUF.map(a => a ? C.move(st, a) : st);
const sig = { // canonical name of a position, ignoring how the top is turned
  f2l: st => variants(st).map(v => S.map((_, i) => { const h = S[v[i]]; return h.p[0] == 1 && h.p[2] == 1 && h.p[1] < 1 && h.kind > 1 ? v[i] : '.'; }).join()).sort()[0],
  oll: st => variants(st).map(v => S.map((_, i) => S[v[i]].f == 'U' ? 1 : 0).join('')).sort()[0],
  // conjugating by U and turning the top afterwards both leave the case unchanged
  pll: st => AUF.flatMap(a => AUF.map(b => {
    const s = C.apply(C.solved(), [a].filter(Boolean)), g = i => s.indexOf(i);
    const v = b ? C.move(st, b) : st, w = []; for (let i = 0; i < 54; i++) w[s.indexOf(i)] = s.indexOf(v[i]);
    return w.join();
  })).sort()[0]
};
const want = { f2l: 41, oll: 57, pll: 21 };
for (const set in want) {
  const seen = {};
  for (const [id, , a] of ALGS[set]) {
    const st = C.before(a);
    const ok = set == 'f2l' ? keeps(st, s => (f2lDone(s)) && !(s.p[0] == 1 && s.p[2] == 1 && s.p[1] < 1))
      : keeps(st, f2lDone) && (set != 'pll' || S.every((s, i) => s.f != 'U' || S[st[i]].f == 'U'));
    if (!ok) bad.push(id + ' disturbs solved pieces: ' + a);
    const k = sig[set](st); if (k == sig[set](C.solved())) bad.push(id + ' does nothing');
    if (seen[k]) bad.push(id + ' same case as ' + seen[k]); seen[k] = id;
  }
  console.log(set, Object.keys(seen).length, 'distinct of', want[set]);
  if (Object.keys(seen).length != want[set]) bad.push(set + ' incomplete');
}
// naming checks for mirror-image pairs against well-known alternative algorithms
const same = (id, alt) => { const a = ALGS.pll.find(x => x[0] == id)[2]; if (sig.pll(C.before(a)) != sig.pll(C.before(alt))) bad.push(id + ' is not ' + alt); };
same('pll-Ua', "R U' R U R U R U' R' U' R2"); same('pll-Ub', "R2 U R U R' U' R' U' R' U R'");
same('pll-Aa', "R' F R' B2 R F' R' B2 R2"); same('pll-Ab', "R2 B2 R F R' B2 R F' R");
module.exports = { C, S, sig, bad, keeps, f2lDone };
if (require.main == module) { try { require('./check-lessons.js')(module.exports); } catch (e) { if (e.code != 'MODULE_NOT_FOUND') throw e; } console.log(bad.length ? bad.join('\n') : 'All checks passed'); process.exitCode = bad.length ? 1 : 0; }
