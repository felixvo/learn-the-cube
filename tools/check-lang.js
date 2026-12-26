// Every translation must have the same shape as English and quote the same moves.
require('../lang/en.js'); require('../lessons.js'); require('../algs.js');
for (const l of ['es', 'fr', 'vi', 'zh']) require(`../lang/${l}.js`);
const bad = [], en = I18N.en, stages = [...new Set(Object.values(DEMOS).flat().map(d => d[0]))];
const mv = s => (s.replace(/’/g, "'").match(/(?<![A-Za-zÀ-ỹ])[RLUDFB](?:2|')?(?:\s[RLUDFB](?:2|')?(?![A-Za-zÀ-ỹ]))+|F2(?!L)|\b(?:OLL|PLL|F2L|COLL|[TYUHZJG] perm)|\b(?:20|41)\b/g) || []).sort().join('|');
const vars = s => (s.match(/\{\w\}/g) || []).sort().join();
for (const [l, T] of Object.entries(I18N)) {
  if (l == 'en') continue; const t = (ok, m) => ok || bad.push(l + ': ' + m);
  for (const k in en.ui) t(T.ui[k] && vars(T.ui[k]) == vars(en.ui[k]), 'ui ' + k); for (const k in T.ui) t(en.ui[k], 'extra ' + k);
  for (const s of stages) t(T.stages[s], 'stage ' + s); for (const [id] of ALGS.basic) t(T.basics[id], id); for (const k in en.turns) t(T.turns[k], 'turn ' + k);
  for (const k in en.fingers) t(T.fingers?.[k]?.length == 3 && T.fingers[k].every(Boolean), 'fingers ' + k);
  LEVELS.forEach((L, i) => { t(T.levels[i].name && T.levels[i].sum && T.levels[i].method, 'level ' + i); t(T.levels[i].lessons.length == L.lessons.length, 'lesson count ' + i);
    L.lessons.forEach((x, j) => { const [h, p, tip, im] = T.levels[i].lessons[j] || [], at = i + '.' + j + ' ' + x.h;
      t(h && p.length == x.p.length && !!tip == !!x.tip && im.length == (x.im || []).length, 'shape ' + at);
      p?.forEach((s, k) => t(mv(s) == mv(x.p[k]), `moves ${at} p${k}: ${mv(s)} vs ${mv(x.p[k])}`)); if (tip) t(mv(tip) == mv(x.tip), 'moves tip ' + at); im?.forEach((s, k) => t(mv(s) == mv(x.im[k].c), 'moves cap ' + at + ' ' + s)); }); });
}
console.log(bad.length ? bad.join('\n') : 'Languages match'); process.exitCode = bad.length ? 1 : 0;
