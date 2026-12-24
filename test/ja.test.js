const { test } = require('node:test'), A = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { LANGS } = require('../js/lang.js'), { Engine: E } = require('../js/engine.js'), J = LANGS.ja; E.use(J);
for (const f of fs.readdirSync(path.join(__dirname, '../js')).filter(f => /-ja\d*\.js$/.test(f)).sort((a, b) => /kana/.test(b) - /kana/.test(a) || (a < b ? -1 : 1))) require('../js/' + f);
const { course: C, reading: RD, drama: D } = global.JA, ix = E.indexCourse(C, RD), a = '私[わたし] は 三時[さんじ] に 駅[えき] で 友[とも]だち に 会[あ]います。';
const KANJI = /[一-龯々](?![一-龯々〆ヶ]*\[)/, bareKanji = s => KANJI.test(s.replace(/\[[^\]]*\]/g, '[]'));
test('로마자를 가나로 바꾼다', () => { for (const [r, k] of [['konnichiha', 'こんにちは'], ['onna', 'おんな'], ["hon'ya", 'ほんや'], ['hon', 'ほん'], ['gakkou', 'がっこう'], ['matcha', 'まっちゃ'], ['ko-hi-', 'こーひー'], ['kyou', 'きょう']]) A.equal(J.toKana(r), k); A.equal(J.toKana('hon', false), 'ほn'); A.equal(J.romaji('ちょっと'), 'chotto'); });
test('한자, 가나, 로마자, 조사 소리, 순서 차이를 받아 준다', () => {
  for (const x of ['私は3時に駅で友だちに会います', 'さんじにえきでともだちにあいます', 'eki de sanji ni tomodachi ni aimasu', '三時に駅で友達に会います'.replace('友達', '友だち')]) A.ok(E.check(x, [a]).ok, x);
  A.deepEqual(E.check('えきえいきます', ['駅[えき] へ 行[い]きます。']), { ok: true, typo: ['へ'] });
  A.ok(E.check('こにゃ', ['今夜[こんや]']).ok); A.ok(!E.check('こや', ['今夜[こんや]']).ok);
  A.ok(!E.check('三時に駅で友だちに会います', [a], null, true).ok); A.ok(!E.check('三時に駅を友だちに会います', [a]).ok); A.ok(!E.check('', [a]).ok);
});
const seen = q => {
  if (q.opts) { A.ok(q.opts.includes(q.a), q.en); A.equal(new Set(q.opts).size, q.opts.length, q.type + q.opts); A.ok(q.opts.length >= 3, q.type + q.en); }
  if (q.tiles) { const pool = q.tiles.map(E.norm); for (const w of E.tokens({ en: q.en, kana: q.kana })) { const i = pool.indexOf(E.norm(w)); A.ok(i >= 0, q.en); pool.splice(i, 1); } A.ok(E.check(E.tokens({ en: q.en, kana: q.kana }).join(' '), q.ans, null, true).ok, q.en); }
  if (q.type === 'fill' || q.type === 'blank') A.equal(E.norm(q.pre + ' ' + q.word + q.post), E.norm(q.en));
  if (q.type === 'match') { A.equal(new Set(q.R).size, 5); A.equal(new Set(q.L).size, 5); }
};
test('모든 레슨과 시험의 모든 문제가 풀 수 있는 모양이다', () => {
  for (let k = 0; k < 3; k++) { for (const L of ix.lessons) for (const lv of [1, 2, 3]) for (const o of [{ speak: true }, { sound: false }]) E.lesson(ix, L, lv, o).forEach(seen); C.units.forEach((u, i) => { E.unitTest(ix, i).forEach(seen); E.placeSet(ix, i).forEach(seen); }); }
  E.reviewSet(ix, [...Object.keys(ix.words), ...Object.keys(ix.sents), ...Object.keys(ix.gloss)], {}).forEach(seen);
});
test('자료 검사: 개수, 겹침, 읽는 법, 구간', () => {
  A.equal(C.secs.reduce((n, s) => n + s[1], 0), C.units.length); const all = new Set(), ids = new Set();
  for (const u of C.units) { A.ok(!ids.has(u.id)); ids.add(u.id); A.ok(!bareKanji(u.tip[2]), u.tip[2]); const ko = new Set(); for (const l of u.l) { if (!u.kana) { A.equal(l.w.length, 7, l.t); A.equal(l.s.length, 5, l.t); }
    for (const x of l.w) { const [w, k, z] = x.split('='); A.ok(k && !z, x); A.ok(!all.has(w), '겹침 ' + w); all.add(w); A.ok(!ko.has(k), '뜻 겹침 ' + x); ko.add(k); A.ok(!bareKanji(w), x); }
    for (const x of l.s) { const [w, k, alt] = x.split('|'); A.ok(k, x); if (!u.kana) { A.ok(!all.has(w), '겹침 ' + w); all.add(w); } for (const v of [w, ...(alt || '').split(';')]) { A.ok(!bareKanji(v), v); A.ok(!/\][一-龯]\s/.test(v)); } if (!u.kana) { A.ok(/[。？！]$/.test(w), w); A.ok(E.check(J.read(w), [w]).ok && E.check(J.plain(w), [w]).ok, w); A.equal(J.spoken(J.plain(w), w).rate, 1, w); } } } }
});
test('독해와 드라마 자료', () => {
  for (const p of RD) { const s = p.p.flat(), t = s.map(x => x.split(' // ')[0].replace(/ \| /g, '')).join(''); s.forEach(x => { const [m, k] = x.split(' // '); A.equal(m.split(' | ').length, k.split(' | ').length, m); A.ok(!bareKanji(m), m); }); for (const g in p.g) A.ok(t.includes(g), p.id + ' ' + g); for (const q of p.q) { A.ok(s[q[2]], p.id); A.equal(new Set(q[1]).size, 4); } }
  for (const e of D.ep) for (const x of e.l) { if (typeof x === 'string') { const p = x.split('|'), m = p[1].match(/\{(.+?)\}/); A.ok(D.cast[p[0]], x); A.equal(p.length, m ? 4 : 3, x); A.ok(!bareKanji(p[1] + (p[3] || '')), x); if (m) A.equal(new Set([m[1], ...p[3].split(',')]).size, 3, x); } else { A.equal(new Set(x.o).size, 3); A.ok(x.why); if (x.en) x.o.forEach(o => A.ok(!bareKanji(o), o)); } }
});
