const { test } = require('node:test'), A = require('node:assert');
const { Engine: E } = require('../js/engine.js'), { COURSE } = require('../js/content-en.js'), { READING } = require('../js/reading-en.js');
Object.assign(global, { COURSE, READING }); require('../js/content-en2.js'); require('../js/content-en3.js'); require('../js/content-en4.js'); require('../js/reading-en2.js'); require('../js/reading-en3.js'); require('../js/drama-en.js');
const ix = E.indexCourse(COURSE, READING);
test('줄임말과 문장부호, 대소문자를 같은 답으로 본다', () => {
  A.ok(E.check("i'm a new student", ['I am a new student.']).ok); A.ok(E.check("I can’t find my bag", ['I cannot find my bag.']).ok); A.ok(E.check('Let’s meet around three', ['Let us meet around three.']).ok);
});
test('긴 단어의 한 글자 실수만 봐준다', () => {
  A.deepEqual(E.check('The bread is delicous', ['The bread is delicious.'], ix.known), { ok: true, typo: ['delicious'] });
  A.ok(!E.check('I am hot', ['I am hat'], ix.known).ok); A.ok(!E.check('', ['x']).ok); A.ok(!E.check('We often have', ['We often have lunch together.']).ok);
  A.ok(!E.check('Is there a bank near there', ['Is there a bank near where'], ix.known).ok);
});
test('모든 레슨과 시험의 모든 문제가 풀 수 있는 모양이다', () => {
  const seen = (q) => {
    if (q.opts) { A.ok(q.opts.includes(q.a), q.en); A.equal(new Set(q.opts).size, q.opts.length); A.ok(q.opts.length >= 3, q.type + q.en); }
    if (q.tiles) { for (const a of q.ans) { const pool = q.tiles.map(E.norm); for (const w of a.replace(/[.,?!]/g, '').split(' ')) { const i = pool.indexOf(E.norm(w)); A.ok(i >= 0, q.en + ' <' + w); pool.splice(i, 1); } } }
    if (q.type === 'fill' || q.type === 'blank') A.equal(E.norm(q.pre + ' ' + q.word + q.post), E.norm(q.en));
    if (q.type === 'match') { A.equal(new Set(q.R).size, 5); }
  };
  for (let k = 0; k < 8; k++) { for (const L of ix.lessons) for (const lv of [1, 2, 3]) for (const o of [{ speak: true }, { sound: false }]) E.lesson(ix, L, lv, o).forEach(seen); COURSE.units.forEach((u, i) => E.unitTest(ix, i).forEach(seen)); }
  E.reviewSet(ix, [...Object.keys(ix.words), ...Object.keys(ix.sents), ...Object.keys(ix.gloss)], {}).forEach(seen);
});
test('복습 간격이 늘고, 틀리면 하루 뒤로 돌아온다', () => {
  let t = new Date(2026, 0, 1, 9).getTime(), e = E.grade(null, true, t); A.equal(E.dayKey(e.d), '2026-01-02');
  const same = E.grade(e, true, t + 1000); A.equal(same.b, 1); A.equal(same.d, e.d);
  e = E.grade(e, true, e.d); A.equal(E.dayKey(e.d), '2026-01-05'); e = E.grade(e, false, e.d); A.equal(e.b, 1); A.equal(E.dayKey(e.d), '2026-01-06');
});
test('합치기는 순서와 반복에 상관없고 잃는 것이 없다', () => {
  const a = E.blank(), b = E.blank(), c = E.blank(); a.days['2026-01-01'] = { A: { xp: 10 } }; b.days['2026-01-01'] = { A: { xp: 5 }, B: { xp: 20 } }; c.les = { 'hello.0': 2 }; a.les = { 'hello.0': 1 }; a.box['w:name'] = { b: 1, d: 5, t: 5, n: 1, x: 0 }; b.box['w:name'] = { b: 2, d: 9, t: 9, n: 2, x: 0 };
  const s = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort()) : v);
  const m = E.merge(E.merge(a, b), c); A.equal(s(m), s(E.merge(c, E.merge(b, a)))); A.equal(s(m), s(E.merge(m, a))); A.equal(E.dayStat(m, '2026-01-01').xp, 30); A.equal(m.les['hello.0'], 2); A.equal(m.box['w:name'].b, 2);
  const z = E.blank(); z.epoch = 1; A.equal(E.dayStat(E.merge(m, z), '2026-01-01').xp, 0);
});
test('연속 기록은 이레에 하루 쉬어도 이어진다', () => {
  const st = E.blank(), on = (...d) => d.forEach(x => st.days['2026-01-' + x] = { A: { xp: 1 } }); on('01', '02', '03', '05', '06');
  A.equal(E.streak(st, '2026-01-06').n, 5); A.equal(E.streak(st, '2026-01-07').n, 5); A.equal(E.streak(st, '2026-01-09').n, 0);
  delete st.days['2026-01-02']; A.equal(E.streak(st, '2026-01-06').n, 3);
});
test('이상한 가져오기 파일을 걸러 낸다', () => { A.equal(E.clean({ a: 1 }), null); const c = E.clean(JSON.parse('{"v":1,"box":{"__proto__":{"b":1},"w:name":{"b":"<b>","t":3}},"days":{"x":1},"set":{"goal":"9"}}')); A.equal(c.box['w:name'].b, 0); A.deepEqual(c.days, {}); A.equal(c.set.goal, 30); });
test('시험을 통과하면 다음 단원이 열린다', () => { const st = E.blank(); A.equal(E.openTo(ix, st).now, 'hello.0'); st.test.hello = 1; const o = E.openTo(ix, st); A.equal(o.now, 'cafe.0'); A.ok(o.unitOpen[1] && !o.unitOpen[2]); });
test('자료 검사: 겹치는 단어, 끊은 개수, 낱말 풀이, 근거 문장', () => {
  const seen = new Set(); for (const u of COURSE.units) { const ko = new Set(); for (const l of u.l) { A.equal(l.w.length, 7, l.t); A.equal(l.s.length, 5, l.t); for (const x of l.w) { const [en, k] = x.split('='); A.ok(!seen.has(en), '겹침 ' + en); seen.add(en); A.ok(!ko.has(k), '뜻 겹침 ' + k); ko.add(k); } } }
  for (const p of READING) { const all = p.p.flat(), t = all.map(x => x.split(' // ')[0].replace(/ \| /g, ' ')).join(' ').toLowerCase(); all.forEach(x => { const [a, b] = x.split(' // '); A.equal(a.split(' | ').length, b.split(' | ').length, a); }); for (const g in p.g) A.ok(t.includes(g), p.id + ' ' + g); for (const q of p.q) { A.ok(all[q[2]]); A.equal(new Set(q[1]).size, 4); } }
});
test('드라마 자료: 배역, 빈칸 보기, 문제', () => {
  for (const e of global.DRAMA.ep) for (const x of e.l) {
    if (typeof x === 'string') { const p = x.split('|'), m = p[1].match(/\[(.+?)\]/); A.ok(global.DRAMA.cast[p[0]], x); A.equal(p.length, m ? 4 : 3, x); if (m) A.equal(new Set([m[1], ...p[3].split(',')]).size, 3, x); }
    else { A.equal(new Set(x.o).size, 3); A.ok(x.why); }
  }
});
test('배치 시험은 실력에 맞는 단원을 찾는다', () => {
  for (const level of [0, 1, 7, 20, 39, 40]) { let p = E.placeStart(COURSE.units.length), n = 0; while (p.lo < p.hi) { const u = E.placeUnit(p), qs = E.placeSet(ix, u); A.equal(qs.length, 3); p = E.placeNext(p, u < level); A.ok(++n < 8); } A.equal(p.lo, level); }
});
