/* 순수 로직: 문제 만들기, 채점, 복습 간격, 기록 합치기. 화면과 저장소를 모릅니다. */
(function (root) {
/* 지금 배우는 언어. 채점과 낱말 나누기가 언어마다 다릅니다. */
let L = root.LANG || { id: 'en', code: 'en' }; const lang = () => L, ja = () => L.code === 'ja';
const DAY = 864e5, GAPS = [0, 1, 3, 7, 14, 30, 60];
const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dayKey = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n, 12)); };
const startOfDay = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };

/* ---------- 채점 ---------- */
const SHORT = [[/\bcan't\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/\blet's\b/g, 'let us'], [/n't\b/g, ' not'], [/\bi'm\b/g, 'i am'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will'], [/\b(it|he|she|that|what|where|who|there|how)'s\b/g, '$1 is'], [/\bi'd\b/g, 'i would'], [/\bcan not\b/g, 'cannot']];
function norm(s) {
  if (ja()) return L.fold(s);
  s = String(s).toLowerCase().replace(/[’‘`]/g, "'");
  for (const [a, b] of SHORT) s = s.replace(a, b);
  return s.replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
function dist(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i), pp = null;
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (pp && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1);
    }
    pp = p; p = c;
  }
  return p[b.length];
}
/* 결과: {ok, typo:[맞는 철자]} — 다섯 글자 이상인 단어의 한 글자 실수만 봐줍니다. 실제로 있는 다른 단어면 틀린 답입니다. */
function check(input, answers, known, strict) {
  if (ja()) return L.check(input, answers, known, strict);
  const got = norm(input);
  if (!got) return { ok: false, typo: [] };
  const list = answers.map(norm);
  if (list.includes(got)) return { ok: true, typo: [] };
  const g = got.split(' ');
  for (const a of list) {
    const w = a.split(' '); if (w.length !== g.length) continue;
    const typo = []; let ok = true;
    for (let i = 0; i < w.length && ok; i++) {
      if (w[i] === g[i]) continue;
      if (w[i].length >= 5 && dist(w[i], g[i]) === 1 && !(known && known.has(g[i]))) typo.push(w[i]); else ok = false;
    }
    if (ok && typo.length <= 2) return { ok: true, typo };
  }
  return { ok: false, typo: [] };
}
/* 정답의 각 단어를 맞게 썼는지 (가장 긴 공통 순서) */
function diff(input, answer) {
  if (ja()) return lang().diff(input, answer);
  const a = answer.split(' '), an = a.map(norm), g = norm(input).split(' ');
  const L = Array.from({ length: an.length + 1 }, () => new Array(g.length + 1).fill(0));
  for (let i = an.length - 1; i >= 0; i--) for (let j = g.length - 1; j >= 0; j--) L[i][j] = an[i] === g[j] ? 1 + L[i + 1][j + 1] : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < an.length) { if (j < g.length && an[i] === g[j]) { out.push([a[i], true]); i++; j++; } else if (j < g.length && L[i][j + 1] >= L[i + 1][j]) j++; else { out.push([a[i], false]); i++; } }
  return out;
}
/* 말하기: 정답 단어 중 들린 비율 */
function spoken(heard, answer) { if (ja()) return L.spoken(heard, answer); const d = diff(heard, answer); return { rate: d.filter(x => x[1]).length / d.length, words: d }; }

/* ---------- 코스 ---------- */
function indexCourse(course, reading) {
  const words = {}, sents = {}, lessons = [], known = new Set();
  course.units.forEach((u, ui) => u.l.forEach((l, li) => {
    const LS = { id: u.id + '.' + li, unit: ui, i: li, t: l.t, words: [], sents: [] };
    l.w.forEach(x => { const [en, ko] = x.split('='); const e = { id: 'w:' + en, en, ko, unit: ui, ...(u.kana ? { kana: 1 } : {}) }; words[e.id] = e; LS.words.push(e); norm(en).split(' ').forEach(k => known.add(k)); });
    l.s.forEach(x => { const [en, ko, alt] = x.split('|'); const e = { id: 's:' + en, en, ko, unit: ui, ans: [en].concat(alt ? alt.split(';') : []), ...(u.kana ? { kana: 1, ro: L.romaji(en) } : {}) }; sents[e.id] = e; LS.sents.push(e); norm(en).split(' ').forEach(k => known.add(k)); });
    lessons.push(LS);
  }));
  const gloss = {};
  (reading || []).forEach(p => Object.entries(p.g).forEach(([en, ko]) => { gloss['g:' + p.id + ':' + en] = { id: 'g:' + p.id + ':' + en, en, ko, unit: 0 }; }));
  return { course, words, sents, gloss, lessons, known };
}
const unitOf = (ix, lessonId) => ix.lessons.find(l => l.id === lessonId).unit;
const item = (ix, id) => ix.words[id] || ix.sents[id] || ix.gloss[id];

const pickOthers = (pool, me, key, n, r) => { const seen = new Set([me[key]]), out = []; for (const x of shuffle(pool, r)) { if (!seen.has(x[key]) && x.en !== me.en) { seen.add(x[key]); out.push(x); if (out.length === n) break; } } return out; };
/* 가나 단어는 글자마다, 일본어 문장은 빈칸마다 나눕니다. */
const tokens = it => it.kana ? it.en.match(/[^ゃゅょァィゥェォャュョ][ゃゅょァィゥェォャュョ]?/g) : ja() ? L.cut(it.en) : it.en.replace(/[.,?!]/g, '').split(' ');
const JOSA = { は: ['を', 'で', 'に'], が: ['を', 'に', 'で'], を: ['に', 'で', 'と'], に: ['を', 'で', 'が'], で: ['を', 'が', 'と'], と: ['を', 'で', 'が'], から: ['を', 'が', 'と'], まで: ['を', 'が', 'と'] };
/* 일본어 빈칸: 조사나 서술어, 이번 단원의 낱말을 비웁니다. 보기는 끝이 닮은 말로 고릅니다. */
function gap(ix, q, it, r) {
  const t = it.en.split(' '), bare = x => x.replace(/[。、？！「」]/g, ''), mine = new Set(Object.values(ix.words).filter(x => x.unit === it.unit).map(x => x.en));
  let ks = t.map((x, i) => i).filter(i => q.type === 'blank' && JOSA[bare(t[i])]); if (q.type === 'fill' || !ks.length || r() < .5) { const w = t.map((x, i) => i).filter(i => mine.has(bare(t[i]))); ks = w.length ? w : [t.reduce((b, x, i) => bare(x).length > bare(t[b]).length ? i : b, 0)]; }
  const k = ks[Math.floor(r() * ks.length)], w = bare(t[k]), at = t[k].indexOf(w); q.pre = t.slice(0, k).join(' ') + ' ' + t[k].slice(0, at); q.post = t[k].slice(at + w.length) + ' ' + t.slice(k + 1).join(' '); q.word = w; q.ans = [w];
  if (q.type !== 'blank') return; q.a = w; if (JOSA[w]) { q.opts = shuffle([w, ...JOSA[w]], r); return; }
  const have = new Set([w]), end = L.read(w).slice(-1), pool = shuffle(Object.values(ix.sents).filter(x => !x.kana && Math.abs(x.unit - it.unit) < 2).flatMap(x => x.en.split(' ').map(bare)).filter(x => x.length > 2 && !t.some(y => bare(y) === x)), r), isW = mine.has(w);
  const out = []; for (const x of [...(isW ? shuffle([...mine], r) : []).filter(x => !/ます$/.test(x) || end === 'す'), ...pool.filter(x => L.read(x).slice(-1) === end), ...pool]) if (!have.has(x)) { have.add(x); out.push(x); if (out.length === 3) break; }
  q.opts = shuffle([w, ...out], r);
}

function make(ix, type, it, r = Math.random) {
  const all = Object.values(ix.words), uw = all.filter(x => x.unit === it.unit), near = uw.length > 8 ? uw : all, one = near.filter(x => !x.en.includes(' ')), solo = one.length > 8 ? one : all.filter(x => !x.en.includes(' '));
  const q = { type, id: it.id, en: it.en, ko: it.ko, ...(it.kana ? { kana: 1 } : {}) };
  if (type === 'hearKana') { q.opts = shuffle([it, ...pickOthers(near, it, 'en', 3, r)].map(x => x.en), r); q.a = it.en; }
  if (type === 'read') { q.opts = shuffle([it, ...pickOthers(Object.values(ix.sents).filter(x => x.unit === it.unit), it, 'ro', 3, r)].map(x => x.ro), r); q.a = it.ro; }
  if (type === 'mean' || type === 'hearWord') { q.opts = shuffle([it, ...pickOthers(near, it, 'ko', 3, r)].map(x => x.ko), r); q.a = it.ko; }
  if (type === 'pick') { q.opts = shuffle([it, ...pickOthers(near, it, 'en', 3, r)].map(x => x.en), r); q.a = it.en; }
  if (type === 'sent') { const pool = Object.values(ix.sents); q.opts = shuffle([it, ...pickOthers(pool.filter(x => x.unit === it.unit), it, 'ko', 2, r)].map(x => x.ko), r); q.a = it.ko; }
  if (type === 'build' || type === 'hear') {
    const t = tokens(it), have = new Set(t.map(norm)), ex = [];
    for (const x of it.kana ? shuffle(near, r) : ja() ? shuffle([...solo.filter(x => !x.kana), ...Object.values(ix.sents).filter(x => x.unit === it.unit && !x.kana).flatMap(tokens).map(en => ({ en }))], r) : shuffle(solo, r)) { if (!have.has(norm(x.en))) { have.add(norm(x.en)); ex.push(x.en); if (ex.length === (t.length > 6 ? 2 : 3)) break; } }
    q.tiles = shuffle(t.concat(ex), r); q.ans = type === 'hear' ? [it.en] : it.ans;
  }
  if (ja() && (type === 'blank' || type === 'fill')) gap(ix, q, it, r);
  else if (type === 'blank' || type === 'fill') {
    const t = it.en.split(' '), mine = new Set(uw.map(x => norm(x.en)));
    let k = t.findIndex(x => mine.has(norm(x)) && norm(x).length > 2);
    if (k < 0) k = t.reduce((b, x, i) => norm(x).length > norm(t[b]).length ? i : b, 0);
    const w = t[k].replace(/[.,?!]/g, ''); q.pre = t.slice(0, k).join(' '); q.post = t[k].slice(w.length) + ' ' + t.slice(k + 1).join(' '); q.word = w; q.ans = [w];
    if (type === 'blank') { q.opts = shuffle([w, ...pickOthers(solo, { en: w.toLowerCase() }, 'en', 3, r).map(x => x.en)], r); q.a = w; }
  }
  if (type === 'write' || type === 'tell') q.ans = it.ans;
  if (type === 'dict') q.ans = [it.en];
  return q;
}
const match = (list, r) => ({ type: 'match', id: 'm:' + list.map(x => x.en).join(), pairs: list.map(x => [x.en, x.ko, x.id]), L: shuffle(list.map(x => x.en), r), R: shuffle(list.map(x => x.ko), r) });

/* 문자 단원: 보고, 듣고, 따라 쓰고, 낱말로 잇습니다. */
function kanaSet(L, lv, o, r) {
  const c = shuffle(L.words, r), s = shuffle(L.sents, r), W = i => c[i % c.length], m = (ix, t, x) => make(ix, t, x, r), ear = o.sound === false, hk = ear ? 'pick' : 'hearKana', h = ear ? 'build' : 'hear', d = ear ? 'write' : 'dict';
  return ix => lv === 1 ? [m(ix, 'mean', W(0)), m(ix, 'trace', W(0)), m(ix, 'mean', W(1)), m(ix, 'mean', W(2)), m(ix, hk, W(1)), m(ix, 'trace', W(2)), m(ix, 'mean', W(3)), m(ix, 'pick', W(4)), match(c.slice(0, 5), r), m(ix, 'trace', W(4)), m(ix, hk, W(3)), m(ix, 'read', s[0]), m(ix, 'build', s[1]), m(ix, h, s[2])]
    : lv === 2 ? [match(shuffle(c, r).slice(0, 5), r), m(ix, hk, W(5)), m(ix, 'trace', W(6)), m(ix, 'read', s[0]), m(ix, h, s[1]), m(ix, 'pick', W(7)), m(ix, 'trace', W(3)), m(ix, 'read', s[2]), m(ix, 'build', s[3]), m(ix, hk, W(8)), m(ix, h, s[4]), m(ix, d, s[5])]
    : [m(ix, hk, W(0)), m(ix, 'read', s[0]), m(ix, d, s[1]), m(ix, 'trace', W(1)), m(ix, h, s[2]), m(ix, d, s[3]), m(ix, hk, W(2)), m(ix, 'read', s[4]), m(ix, d, s[5]), m(ix, d, s[0])];
}
/* lv 1 익히기, 2 만들기, 3 직접 쓰기. o: {sound, speak} */
function lesson(ix, L, lv, o = {}, r = Math.random) {
  if (L.words[0].kana) return kanaSet(L, lv, o, r)(ix);
  const w = shuffle(L.words, r), s = shuffle(L.sents, r), m = (t, x) => make(ix, t, x, r);
  const ear = o.sound === false, say = x => o.speak ? [m('say', x)] : [];
  const hw = ear ? 'mean' : 'hearWord', h = ear ? 'build' : 'hear', d = ear ? 'write' : 'dict';
  if (lv === 1) return [m('mean', w[0]), m('mean', w[1]), m('sent', s[0]), m('mean', w[2]), m('pick', w[3]), m('build', s[1]), match(w.slice(0, 5), r), m(hw, w[4]), m('pick', w[5]), m('build', s[2]), m('mean', w[6]), m('blank', s[3]), ...say(s[0]), m(h, s[4])];
  if (lv === 2) return [match(shuffle(w, r).slice(0, 5), r), m('build', s[0]), m(hw, w[5]), m('fill', s[1]), m(h, s[2]), m('pick', w[6]), m('build', s[3]), ...say(s[1]), m('fill', s[4]), m(h, s[0]), m('build', s[1]), m('write', s[2])];
  return [m('build', s[0]), m('write', s[1]), m('fill', s[2]), m(d, s[3]), ...say(s[4]), m('write', s[4]), m('fill', s[0]), m(d, s[1]), m('write', s[3]), m('write', s[2])];
}
function unitTest(ix, ui, o = {}, r = Math.random) {
  const Ls = ix.lessons.filter(l => l.unit === ui), w = shuffle(Ls.flatMap(l => l.words), r), s = shuffle(Ls.flatMap(l => l.sents), r), m = (t, x) => make(ix, t, x, r), ear = o.sound === false;
  if (w[0].kana) return [m('mean', w[0]), m('pick', w[1]), m(ear ? 'mean' : 'hearKana', w[2]), m('read', s[0]), m('build', s[1]), m(ear ? 'pick' : 'hearKana', w[3]), m('mean', w[4]), m('read', s[2]), m(ear ? 'build' : 'hear', s[3]), m(ear ? 'write' : 'dict', s[4])];
  return [m('pick', w[0]), m('build', s[0]), m('mean', w[1]), m('fill', s[1]), m(ear ? 'build' : 'hear', s[2]), m('pick', w[2]), m('write', s[3]), m('blank', s[4]), m('build', s[5]), m('write', s[6])];
}
/* 배치 시험: 단원을 반씩 좁혀 가며 세 문제씩 묻습니다. lo는 시작할 단원입니다. */
const placeStart = n => ({ lo: 0, hi: n }), placeUnit = p => (p.lo + p.hi) >> 1;
const placeNext = (p, pass) => { const u = placeUnit(p); return pass ? { lo: u + 1, hi: p.hi } : { lo: p.lo, hi: u }; };
function placeSet(ix, ui, r = Math.random) {
  const Ls = ix.lessons.filter(l => l.unit === ui), w = shuffle(Ls.flatMap(l => l.words), r), s = shuffle(Ls.flatMap(l => l.sents), r);
  if (w[0].kana) return [make(ix, 'mean', w[0], r), make(ix, 'read', s[0], r), make(ix, 'read', s[1], r)];
  return [make(ix, 'pick', w[0], r), make(ix, 'blank', s[0], r), make(ix, 'build', s[1], r)];
}
function reviewSet(ix, ids, box, o = {}, r = Math.random) {
  return ids.map(id => { const it = item(ix, id), b = (box[id] || {}).b || 0; let t;
    const quiet = o.sound === false;
    if (it.kana) t = id[0] === 'w' ? (b < 2 ? ['mean', 'pick'] : ['pick', quiet ? 'mean' : 'hearKana']) : b < 2 ? ['read', 'build'] : ['read', quiet ? 'write' : 'dict'];
    else if (L.id === 'talk' && id[0] === 's' && o.speak) t = b < 2 ? ['build', 'tell'] : ['tell'];
    else if (id[0] === 's') t = b < 2 ? ['build', 'blank'] : b < 4 ? ['fill', 'build', ...(o.sound === false ? [] : ['hear'])] : ['write', 'fill'];
    else t = b < 2 ? ['mean'] : ['pick', 'mean', ...(o.sound === false ? [] : ['hearWord'])];
    return make(ix, t[Math.floor(r() * t.length)], it, r); });
}

/* ---------- 복습 간격 ---------- */
function grade(e, ok, now = Date.now()) {
  e = e || { b: 0, d: 0, t: 0, n: 0, x: 0 };
  const due = !e.t || now >= e.d;
  const b = ok ? (due ? Math.min(e.b + 1, GAPS.length - 1) : Math.max(e.b, 1)) : 1;
  const d = ok && !due ? e.d : startOfDay(startOfDay(now) + GAPS[b] * DAY + DAY / 2);
  return { b, d, t: now, n: e.n + 1, x: e.x + (ok ? 0 : 1) };
}
const dueList = (box, ix, now = Date.now()) => Object.keys(box).filter(id => box[id].d <= now && item(ix, id)).sort((a, b) => box[a].b - box[b].b || box[a].d - box[b].d);

/* ---------- 상태와 합치기 ---------- */
const blank = () => ({ v: 1, epoch: 0, box: {}, les: {}, test: {}, read: {}, days: {}, set: { t: 0, goal: 30, rate: 1, speak: true, sound: true } });
const newer = (a, b) => !a ? b : !b ? a : (b.t || 0) > (a.t || 0) || ((b.t || 0) === (a.t || 0) && JSON.stringify(b) > JSON.stringify(a)) ? b : a;
const keys = (a, b) => new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
/* 어느 순서로 합쳐도 같은 결과가 나옵니다. 날짜별 점수는 기기별로 따로 세어 더합니다. */
function merge(a, b) {
  if (a.epoch !== b.epoch) return a.epoch > b.epoch ? a : b;
  const o = blank(); o.epoch = a.epoch;
  for (const k of keys(a.box, b.box)) o.box[k] = newer(a.box[k], b.box[k]);
  for (const f of ['les', 'test', 'read']) for (const k of keys(a[f], b[f])) o[f][k] = Math.max((a[f] || {})[k] || 0, (b[f] || {})[k] || 0);
  for (const d of keys(a.days, b.days)) { o.days[d] = {}; const x = a.days[d] || {}, y = b.days[d] || {}; for (const dev of keys(x, y)) { o.days[d][dev] = {}; for (const f of keys(x[dev], y[dev])) o.days[d][dev][f] = Math.max((x[dev] || {})[f] || 0, (y[dev] || {})[f] || 0); } }
  o.set = newer(a.set, b.set);
  return o;
}
/* 바깥에서 온 데이터(파일, 드라이브)는 모양을 확인하고 받습니다. */
function clean(x) {
  if (!x || typeof x !== 'object' || x.v !== 1) return null;
  const o = blank(), num = v => typeof v === 'number' && isFinite(v) && v >= 0 ? v : 0, bad = k => k === '__proto__' || k === 'constructor' || k === 'prototype';
  const each = (v, f) => { if (v && typeof v === 'object') for (const k of Object.keys(v)) if (!bad(k)) f(k, v[k]); };
  o.epoch = num(x.epoch);
  each(x.box, (k, e) => { if (/^[wsg]:/.test(k) && e) o.box[k] = { b: Math.min(6, Math.floor(num(e.b))), d: num(e.d), t: num(e.t), n: num(e.n), x: num(e.x) }; });
  for (const f of ['les', 'test', 'read']) each(x[f], (k, v) => { o[f][k] = num(v); });
  each(x.days, (d, v) => { if (/^\d{4}-\d\d-\d\d$/.test(d)) { o.days[d] = {}; each(v, (dev, c) => { o.days[d][dev] = {}; each(c, (f, n) => { o.days[d][dev][f] = num(n); }); }); } });
  const s = x.set || {}; o.set = { t: num(s.t), goal: [10, 20, 30, 50].includes(s.goal) ? s.goal : 30, rate: [0.75, 1].includes(s.rate) ? s.rate : 1, speak: s.speak !== false, sound: s.sound !== false };
  return o;
}
const dayStat = (st, d) => { const o = { xp: 0, les: 0, perf: 0, rev: 0, read: 0, n: 0, ok: 0 }; for (const c of Object.values(st.days[d] || {})) for (const f in o) o[f] += c[f] || 0; return o; };
/* 이레에 한 번은 쉬어도 이어집니다. */
function streak(st, today = dayKey()) {
  let d = dayStat(st, today).xp ? today : addDays(today, -1), n = 0, sinceRest = 99; const rest = [];
  for (let i = 0; i < 4000; i++) {
    if (dayStat(st, d).xp) { n++; sinceRest++; }
    else if (n && sinceRest >= 6 && dayStat(st, addDays(d, -1)).xp) { rest.push(d); sinceRest = 0; }
    else if (!n && i === 0 && dayStat(st, addDays(d, -1)).xp) { rest.push(d); sinceRest = 0; }
    else break;
    d = addDays(d, -1);
  }
  return { n, rest };
}
/* 열린 레슨 판단 */
function openTo(ix, st) {
  const unitOpen = ix.course.units.map((u, i) => i === 0 || !!st.test[ix.course.units[i - 1].id]);
  const list = ix.lessons.map(L => { const lv = Math.min(3, st.les[L.id] || 0); return { L, lv, open: unitOpen[L.unit] && (L.i === 0 || lv > 0 || !!st.les[ix.course.units[L.unit].id + '.' + (L.i - 1)] || !!st.test[ix.course.units[L.unit].id]) }; });
  const now = list.find(x => x.open && x.lv === 0 && !st.test[ix.course.units[x.L.unit].id]);
  return { unitOpen, list, now: now ? now.L.id : null };
}
root.Engine = { use(l) { L = l; }, get lang() { return L; }, tokens, shuffle, dayKey, addDays, norm, dist, check, diff, spoken, indexCourse, unitOf, item, make, match, lesson, unitTest, placeStart, placeUnit, placeNext, placeSet, reviewSet, grade, dueList, blank, merge, clean, dayStat, streak, openTo };
})(typeof window === 'undefined' ? module.exports : window);
