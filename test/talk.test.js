const { test } = require('node:test'), A = require('node:assert');
const { LANGS } = require('../js/lang.js'), { Engine: E } = require('../js/engine.js'), J = LANGS.talk; E.use(J); require('../js/talk-ja.js');
const T = global.TALK, ix = E.indexCourse(T.course, []), bare = s => /[一-龯々](?![一-龯々〆ヶ]*\[)/.test(s.replace(/\[[^\]]*\]/g, '[]'));
test('한글 발음', () => { for (const [a, b] of [['こんにちは。', '콘니치와.'], ['私[わたし] は 学生[がくせい] です。', '와타시 와 가쿠세- 데스.'], ['ちょっと 待[ま]って ください。', '촛토 맛테 쿠다사이.'], ['ありがとう ございます。', '아리가토- 고자이마스.'], ['すみません。', '스미마셍.'], ['好[す]き な ん です。', '스키 난 데스.'], ['駅[えき] へ 行[い]きます。', '에키 에 이키마스.'], ['ラーメン を ください。', '라-멘 오 쿠다사이.'], ['散歩[さんぽ]', '삼포'], ['会[あ]う', '아우'], ['会[あ]おう。', '아오-.']]) A.equal(J.hangul(a), b); });
test('장면 자료: 개수, 읽는 법, 채점, 한글 발음', () => {
  A.equal(T.scenes.length, 30); A.equal(new Set(T.scenes.map(s => s.id)).size, 30);
  for (const s of T.scenes) { A.ok(s.at && s.me && s.you && s.tip && s.w.length === 5 && s.v.x.length === 4, s.id); A.equal(new Set(s.q).size, 4, s.id); A.ok(s.l.filter(x => x[0] === 'B').length >= 4, s.id);
    for (const w of s.w) { A.equal(w.split('=').length, 2, w); A.ok(!bare(w), w); }
    for (const x of [...s.l, ...T.fill(s.v).map(x => 'B|' + x)]) { const p = x.split('|'), all = [p[1], ...(p[3] ? p[3].split(';') : [])]; A.ok(/^[AB]$/.test(p[0]) && p[2] && p.length <= 4, x); A.ok(/[가-힣]/.test(p[2]) && !/[ぁ-ん一-龯]/.test(p[2]), x);
      for (const a of all) { A.ok(!bare(a), a); A.ok(/[。？！]$/.test(a), a); for (const v of [J.read(a), J.plain(a), J.romaji(a).replace(/[。、？！]/g, ' ')]) A.ok(E.check(v, [a]).ok, v + ' / ' + a); A.equal(J.spoken(J.plain(a), a).rate, 1, a); A.ok(!/[ぁ-んァ-ヶー一-龯\[\]]/.test(J.hangul(a)), a + J.hangul(a)); } } }
});
test('복습 문제가 풀 수 있는 모양이다', () => { const ids = [...Object.keys(ix.words), ...Object.keys(ix.sents)];
  for (const b of [0, 2, 5]) for (const o of [{ speak: true }, { sound: false }, {}]) for (const q of E.reviewSet(ix, ids, Object.fromEntries(ids.map(i => [i, { b }])), o)) { if (q.opts) { A.ok(q.opts.includes(q.a)); A.equal(new Set(q.opts).size, q.opts.length); A.ok(q.opts.length >= 3, q.type + q.en); } if (q.type === 'tell') A.ok(o.speak && q.ans.length); } });
