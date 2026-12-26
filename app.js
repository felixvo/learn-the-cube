{
  const C = Cube, $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
  const pretty = s => esc(s.replace(/'/g, '’'));

  // Saved in this browser
  const KEY = 'cube-target-v1';
  let S = { level: 'beginner', learned: [], lang: '' };
  const adopt = d => {
    if (!d || typeof d != 'object') return;
    if (LEVELS.some(l => l.id == d.level)) S.level = d.level;
    if (I18N[d.lang]) S.lang = d.lang;
    if (Array.isArray(d.learned)) S.learned = d.learned.filter(x => typeof x == 'string');
  };
  try { adopt(JSON.parse(localStorage.getItem(KEY))); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ level: S.level, learned: S.learned, lang: S.lang })); } catch (e) { } };

  const LIB = {}; for (const set in ALGS) for (const [id, name, a] of ALGS[set]) LIB[id] = { id, name, a, set };
  const BM = { 'b-mr': 'middle', 'b-ml': 'middleL', 'b-yx': 'yedges', 'b-ye': 'ledges', 'b-yc': 'all', 'b-yt': 'all' };
  const maskOf = k => k.set == 'f2l' ? 'pair' : k.set == 'oll' ? 'oll' : k.set == 'pll' ? 'all' : BM[k.id] || 'corner';
  const current = () => LEVELS.find(l => l.id == S.level);
  const needIds = l => l.need.flatMap(n => ALGS[n] ? ALGS[n].map(a => a[0]) : [n]);
  const svg = (inner, label, vb = '-94 -92 188 192') => `<svg viewBox="${vb}" role="img" aria-label="${esc(label)}">${inner}</svg>`;

  // Languages: English is the fallback for anything a translation lacks
  const guess = () => { for (const l of navigator.languages || [navigator.language || 'en']) { const k = l.slice(0, 2).toLowerCase(); if (I18N[k]) return k; } return 'en'; };
  const lang = () => S.lang || (S.guess ??= guess()), W = () => I18N[lang()];
  const ui = (k, v = {}) => (W().ui[k] ?? I18N.en.ui[k]).replace(/\{(\w)\}/g, (_, x) => v[x]);
  const nameOf = id => W().basics[id] || LIB[id].name, stageOf = s => W().stages[s] || s, turnOf = m => W().turns[m];
  const levelText = l => W().levels?.[LEVELS.indexOf(l)] || l;
  function lessonText(l, n) {
    const x = l.lessons[n], t = W().levels?.[LEVELS.indexOf(l)]?.lessons[n];
    return t ? { h: t[0], p: t[1], tip: t[2], c: t[3] } : { h: x.h, p: x.p, tip: x.tip, c: (x.im || []).map(m => m.c) };
  }
  function setLang() {
    document.documentElement.lang = lang() == 'zh' ? 'zh-Hans' : lang(); document.title = ui('brand');
    document.querySelectorAll('[data-text]').forEach(e => e.textContent = ui(e.dataset.text).replace(/'/g, '’'));
    document.querySelectorAll('[data-ia]').forEach(e => e.setAttribute('aria-label', ui(e.dataset.ia)));
    $('find').placeholder = ui('find'); $('lang').value = lang(); moveCards(); fingerCards(); setLevel(S.level); library();
  }
  $('lang').innerHTML = Object.entries(I18N).map(([k, l]) => `<option value="${k}" lang="${k}">${l.label}</option>`).join('');
  $('lang').onchange = e => { S.lang = e.target.value; setLang(); };

  // Case cards, shared by lessons and library
  function card(id) {
    const k = LIB[id], st = C.before(k.a), top = k.set == 'oll' || k.set == 'pll';
    const pic = top ? svg(C.plan(st, k.set), nameOf(id)) : svg(C.draw(st, { mask: maskOf(k), yaw: id == 'b-ml' ? .6 : -.6 }), ui('picture', { x: nameOf(id) }));
    return `<div class="case"><button class="open" data-id="${id}" aria-label="${esc(ui('watch', { x: nameOf(id) }))}">${pic}</button><b>${esc(nameOf(id))}</b><span class="alg">${pretty(k.a)}</span><label class="check"><input type="checkbox" data-learn="${id}" ${S.learned.includes(id) ? 'checked' : ''}> ${ui('learned')}</label></div>`;
  }

  // Example solve for the chosen level
  const PACE = .55; // seconds per turn
  const demo = { t: 0, on: !calm, last: 0, seen: true };
  function loadDemo() {
    const D = DEMOS[S.level]; let st = C.before(D.map(d => d[1]).join(' ')), at = 0;
    demo.steps = []; demo.marks = [];
    for (const [name, a] of D) {
      const ms = C.parse(a); demo.marks.push([name, at, ms.length * PACE]);
      for (const m of ms) { demo.steps.push({ st, m, at, dur: .4 }); st = C.move(st, m); at += PACE; }
    }
    demo.end = st; demo.len = at; demo.t = 0; demo.shown = '';
    $('phases').innerHTML = demo.marks.map(([n, a, len]) => `<button data-at="${a}" style="flex:${len} 1 0" title="${esc(stageOf(n))}" aria-label="${esc(stageOf(n))}"><i><b></b></i></button>`).join('');
    paintDemo();
  }
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  function paintDemo() {
    const { t, steps, marks } = demo, done = t >= demo.len; let i = steps.length - 1; while (i && steps[i].at > t) i--;
    const s = steps[i], f = ease((t - s.at) / s.dur), k = done ? 'end' : i + '/' + f.toFixed(3);
    if (k != demo.shown) { $('hero').innerHTML = done ? C.draw(demo.end) : f >= 1 ? C.draw(C.move(s.st, s.m)) : C.draw(s.st, { turn: s.m, frac: f }); demo.shown = k; }
    $('phase').textContent = done ? ui('solved') : ui('example', { x: stageOf(marks.filter(m => m[1] <= t + 1e-6).pop()[0]) });
    [...$('phases').children].forEach((b, j) => b.querySelector('b').style.width = Math.max(0, Math.min(1, (t - marks[j][1]) / marks[j][2])) * 100 + '%');
    $('dplay').textContent = ui(done ? 'again' : demo.on ? 'pause' : 'play');
  }
  function tick(now) {
    const dt = Math.min(.1, (now - demo.last) / 1000); demo.last = now;
    if (demo.on && demo.seen && !$('player').open) { demo.t += dt; if (demo.t >= demo.len) { demo.t = demo.len; demo.on = false; } paintDemo(); }
    requestAnimationFrame(tick);
  }
  const eye = new IntersectionObserver(e => demo.seen = e[e.length - 1].isIntersecting); eye.observe($('hero'));
  $('dplay').onclick = () => { if (demo.t >= demo.len) demo.t = 0; demo.on = !demo.on; paintDemo(); };
  $('dreset').onclick = () => { demo.t = 0; demo.on = true; paintDemo(); };
  $('phases').onclick = e => { const b = e.target.closest('button'); if (b) { demo.t = +b.dataset.at; paintDemo(); } };

  // Level
  function setLevel(id) {
    S.level = id; save(); const l = current();
    $('picks').innerHTML = LEVELS.map(x => `<button data-l="${x.id}" aria-pressed="${x == l}"><b>${esc(levelText(x).name)}</b>${esc(levelText(x).sum)}</button>`).join('');
    loadDemo(); progress(); lessons(l); if (lib.set == 'need') library();
  }
  function progress() {
    const ids = needIds(current()), n = ids.filter(i => S.learned.includes(i)).length;
    $('bar').style.width = n / ids.length * 100 + '%'; $('progress').textContent = ui('progress', { n, m: ids.length });
  }
  $('picks').onclick = e => { const b = e.target.closest('button'); if (b) { const id = b.dataset.l; setLevel(id); $('picks').querySelector(`[data-l=${id}]`).focus({ preventScroll: true }); $('lessons').scrollIntoView(); } };

  // Lessons
  function lessons(l) {
    $('levels').innerHTML = LEVELS.map(x => `<button data-l="${x.id}" aria-pressed="${x == l}">${esc(levelText(x).name)}</button>`).join('');
    const i = LEVELS.indexOf(l);
    $('method').textContent = levelText(l).sum + ' ' + ui('method', { x: levelText(l).method });
    const nx = LEVELS[i + 1]; $('nextlevel').hidden = !nx; if (nx) $('nextlevel').textContent = ui('next', { x: levelText(nx).name });
    $('lessonlist').innerHTML = l.lessons.map((x, n) => {
      const w = lessonText(l, n);
      const pics = (x.im || []).map((m, k) => {
        const st = m.a ? C.before(m.a) : C.apply(C.solved(), m.s || ''), o = { mask: m.m, yaw: m.yaw ?? -.6, pitch: m.pitch ?? .5 };
        const art = svg(m.plan ? C.plan(st, m.plan) : C.draw(st, o), w.c[k]);
        return `<figure>${m.a ? `<button class="open" data-l="${l.id}" data-n="${n}" data-k="${k}" aria-label="${esc(ui('watch', { x: w.c[k] }))}">${art}</button>` : art}<figcaption>${pretty(w.c[k])}${m.a ? `<span class="alg">${pretty(m.a)}</span>` : ''}</figcaption></figure>`;
      }).join('');
      return `<article class="lesson"><div><h3>${esc(w.h)}</h3>${w.p.map(p => `<p>${pretty(p)}</p>`).join('')}${w.tip ? `<p class="tip">${pretty(w.tip)}</p>` : ''}</div><div class="pics">${pics}${(x.ids || []).map(card).join('')}</div></article>`;
    }).join('');
  }
  $('levels').onclick = e => { const b = e.target.closest('button'); if (b) { const id = b.dataset.l; setLevel(id); $('levels').querySelector(`[data-l=${id}]`).focus(); } };
  $('nextlevel').onclick = () => { setLevel(LEVELS[LEVELS.indexOf(current()) + 1].id); $('lessons').scrollIntoView(); $('levels').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); };

  // Library
  const lib = { set: 'need' }, NAMES = { need: 0, basic: 0, f2l: 'F2L', oll: 'OLL', pll: 'PLL' };
  const ids = () => lib.set == 'need' ? needIds(current()) : ALGS[lib.set].map(a => a[0]);
  const flat = s => s.toLowerCase().replace(/[’\s]/g, c => c == '’' ? "'" : '');
  const visible = () => { const q = flat($('find').value); return ids().filter(i => (!q || flat(nameOf(i)).includes(q) || flat(LIB[i].a).includes(q)) && !($('hide').checked && S.learned.includes(i))); };
  function library() {
    $('sets').innerHTML = Object.keys(NAMES).map(s => `<button data-s="${s}" aria-pressed="${s == lib.set}">${esc(NAMES[s] || ui('set_' + s))}</button>`).join('');
    $('setnote').textContent = ui('note_' + lib.set); const v = visible();
    $('cases').innerHTML = v.map(card).join('') || `<p>${esc(ui('none'))}</p>`; $('quiz').disabled = !v.length;
  }
  $('sets').onclick = e => { const b = e.target.closest('button'); if (b) { lib.set = b.dataset.s; library(); $('sets').querySelector(`[data-s=${lib.set}]`).focus(); } };
  $('find').oninput = $('hide').onchange = library;
  function learn(id, on) {
    S.learned = S.learned.filter(x => x != id); if (on) S.learned.push(id); save(); progress();
    document.querySelectorAll(`[data-learn="${id}"]`).forEach(c => c.checked = on);
  }
  document.addEventListener('change', e => { const id = e.target.dataset?.learn; if (id) learn(id, e.target.checked); });

  // Player
  const P = { yaw: -.6, pitch: .5, i: 0, busy: false, play: false, run: 0 };
  function paint(turn, frac) { $('pcube').innerHTML = C.draw(P.st, { yaw: P.yaw, pitch: P.pitch, mask: P.mask, turn, frac }); }
  function toks() {
    $('ptoks').innerHTML = P.hidden ? '<button data-show="1">' + esc(ui('show')) + '</button>' : P.ms.map((m, i) => `<button data-i="${i}" class="${i == P.i - 1 ? 'on' : ''}" aria-label="${esc(ui('goMove', { n: i + 1, x: m }))}">${pretty(m)}</button>`).join('');
    $('pplay').textContent = ui(P.play ? 'pause' : P.i >= P.ms.length ? 'replay' : 'play');
    for (const b of ['pback', 'pplay', 'pfwd', 'prestart']) $(b).disabled = P.hidden;
  }
  function open(o) {
    Object.assign(P, { ms: C.parse(o.a), mask: o.mask, yaw: o.yaw ?? -.6, pitch: o.pitch ?? .5, hidden: !!o.quiz, play: false, busy: false, id: o.id, quiz: !!o.quiz, home: C.before(o.a) }); P.run++;
    $('pname').textContent = o.quiz ? ui('ask') : (o.id ? nameOf(o.id) : o.name).replace(/'/g, '’'); $('plearnw').hidden = !o.id; $('pnextq').hidden = !o.quiz; if (o.id) $('plearn').checked = S.learned.includes(o.id);
    jump(0); if (!$('player').open) $('player').showModal();
  }
  function jump(i) { P.run++; P.busy = false; P.i = i; P.st = C.apply(P.home, P.ms.slice(0, i)); paint(); toks(); }
  function step(dir, then) {
    if (P.busy || (dir > 0 ? P.i >= P.ms.length : P.i <= 0)) return;
    const m = dir > 0 ? P.ms[P.i] : C.inverse([P.ms[P.i - 1]])[0], ms = 900 / $('pspeed').value, t0 = performance.now(), run = P.run; P.busy = true; P.i += dir; toks();
    const end = () => { if (run != P.run) return; P.st = C.move(P.st, m); P.turning = null; P.busy = false; paint(); toks(); then?.(); };
    if (calm) return setTimeout(end, then ? ms : 0);
    (function f(now) { if (run != P.run) return; const x = (now - t0) / ms; if (x >= 1) return end(); paint(m, ease(x)); requestAnimationFrame(f); })(t0);
  }
  const go = () => { if (P.play && $('player').open) { if (P.i >= P.ms.length) { P.play = false; toks(); } else step(1, () => setTimeout(go, 120)); } };
  $('pplay').onclick = () => { P.play = !P.play; if (P.play && P.i >= P.ms.length) jump(0); toks(); if (!P.busy) go(); };
  $('pfwd').onclick = () => { P.play = false; step(1); }; $('pback').onclick = () => { P.play = false; step(-1); }; $('prestart').onclick = () => { P.play = false; jump(0); };
  $('ptoks').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.show) { P.hidden = false; $('pname').textContent = nameOf(P.id); toks(); } else { P.play = false; jump(+b.dataset.i + 1); } };
  $('pclose').onclick = () => $('player').close(); $('player').onclose = () => { P.play = false; P.run++; P.busy = false; };
  $('plearn').onchange = e => learn(P.id, e.target.checked);
  $('player').onkeydown = e => { if (P.hidden || e.target.matches('input[type=range]')) return; if (e.key == 'ArrowRight') $('pfwd').click(); if (e.key == 'ArrowLeft') $('pback').click(); };
  let drag = null; const pc = $('pcube');
  pc.onpointerdown = e => { drag = [e.clientX, e.clientY, P.yaw, P.pitch]; pc.setPointerCapture(e.pointerId); };
  pc.onpointermove = e => { if (!drag) return; P.yaw = drag[2] + (e.clientX - drag[0]) / 110; P.pitch = Math.max(-1.3, Math.min(1.3, drag[3] + (e.clientY - drag[1]) / 110)); if (!P.busy) paint(); };
  pc.onpointerup = pc.onpointercancel = () => drag = null;
  document.addEventListener('click', e => {
    const b = e.target.closest('.open'); if (!b) return;
    if (b.dataset.id) { const k = LIB[b.dataset.id]; return open({ ...k, mask: maskOf(k), yaw: k.id == 'b-ml' ? .6 : -.6 }); }
    const l = LEVELS.find(l => l.id == b.dataset.l), m = l.lessons[b.dataset.n].im[b.dataset.k]; open({ a: m.a, name: lessonText(l, b.dataset.n).c[b.dataset.k], mask: m.m || m.plan, yaw: m.yaw, pitch: m.pitch });
  });
  let lastQ; const ask = () => { let v = visible(); if (!v.length) return $('player').close(); if (v.length > 1) v = v.filter(i => i != lastQ); const k = LIB[lastQ = v[Math.random() * v.length | 0]]; open({ ...k, mask: maskOf(k), yaw: k.id == 'b-ml' ? .6 : -.6, quiz: true }); };
  $('quiz').onclick = $('pnextq').onclick = ask;

  // Move cards
  const f = 1.56, bow = Array.from({ length: 15 }, (_, i) => { const a = (215 - i * 15.5) * Math.PI / 180; return [Math.cos(a) * .95, Math.sin(a) * .95, f]; });
  const TURN = {
    U: [0, [[1.2, 1, f], [-.8, 1, f]]], D: [0, [[-1.2, -1, f], [.8, -1, f]]], R: [0, [[1, -1.2, f], [1, .8, f]]], L: [0, [[-1, 1.2, f], [-1, -.8, f]]], F: [0, bow], B: [0, [[1.2, f, -1], [-.8, f, -1]]],
    M: [0, [[0, 1.2, f], [0, -.8, f]]], r: [0, [[.5, -1.2, f], [.5, .8, f]]], x: [0, [[0, -1.2, f], [0, .8, f]]], y: [0, [[1.2, 0, f], [-.8, 0, f]]]
  };
  const still = m => C.draw(C.solved(), { lit: [C.MOVES[m][0], C.MOVES[m][1]], arrow: TURN[m][1] });
  const moveCards = () => $('movecards').innerHTML = Object.keys(TURN).map(m => `<div data-m="${m}">${svg(still(m), m + ': ' + turnOf(m))}<h3>${m}</h3><p style="text-align:center;margin-bottom:8px">${esc(turnOf(m))}</p><div class="row">${['', "'", '2'].map(s => `<button data-t="${m + s}">${pretty(m + s)}</button>`).join('')}</div></div>`).join('');
  $('movecards').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const box = b.closest('[data-m]'), v = box.querySelector('svg'), t = b.dataset.t, t0 = performance.now(), run = box.run = (box.run || 0) + 1, len = t.includes('2') ? 1100 : 750;
    const s = C.solved(), finish = () => { v.innerHTML = C.draw(C.move(s, t)); setTimeout(() => { if (run == box.run) v.innerHTML = still(box.dataset.m); }, 1100); };
    if (calm) return finish();
    (function a(now) { if (run != box.run) return; const x = (now - t0) / len; if (x >= 1) return finish(); v.innerHTML = C.draw(s, { turn: t, frac: ease(x) }); requestAnimationFrame(a); })(t0);
  };

  // Home grip and finger cards
  const HANDS = '-140 -100 280 200', turnNames = m => [m, m + "'", m + '2'];
  function fingerCards() {
    $('gripviews').innerHTML = [['gripFront', {}], ['gripBack', { yaw: Math.PI, pitch: -.4 }]].map(([k, o]) => `<figure>${svg(Hands.draw({ ...o, numbers: true }), ui(k), HANDS)}<figcaption>${esc(ui(k))}</figcaption></figure>`).join('');
    $('flicks').innerHTML = ['R', 'L', 'U', 'D', 'F', 'B'].map(m => `<article data-f="${m}"><h4>${m}: ${esc(turnOf(m))}</h4>${svg(Hands.draw({ move: m }), m + ': ' + W().fingers[m][0], HANDS)}${m == 'D' ? `<p class="hint">${esc(ui('below'))}</p>` : ''}${turnNames(m).map((t, i) => `<div class="flick"><button data-t="${t}" aria-label="${esc(ui('watch', { x: t }))}" aria-pressed="${!i}">${pretty(t)}</button><p>${pretty(W().fingers[m][i])}</p></div>`).join('')}</article>`).join('');
  }
  $('flicks').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const box = b.closest('[data-f]'), v = box.querySelector('svg'), t = b.dataset.t, run = box.run = (box.run || 0) + 1, len = t.includes('2') ? 1500 : 900;
    const show = frac => v.innerHTML = Hands.draw({ move: t, frac }), finish = () => { show(1); setTimeout(() => { if (run == box.run) show(0); }, 1000); };
    box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x == b)); v.setAttribute('aria-label', t + ': ' + W().fingers[box.dataset.f][turnNames(box.dataset.f).indexOf(t)]);
    if (calm) return finish();
    show(0); const t0 = performance.now() + 350; // a moment to see where the finger starts
    (function a(now) { if (run != box.run) return; const x = (now - t0) / len; if (x >= 1) return finish(); if (x > 0) show(ease(x)); requestAnimationFrame(a); })(t0 - 350);
  };

  const start = d => { adopt(d); setLang(); requestAnimationFrame(n => { demo.last = n; tick(n); }); };
  const hot = window.claude?.hot; hot?.snapshot?.(() => S); hot?.ready ? hot.ready(start) : start(hot?.data);
}
