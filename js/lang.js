/* 배우는 언어마다 다른 것: 글자 보여 주기, 낱말 나누기, 채점, 소리. 화면을 모르는 순수 로직입니다.
   일본어 글은 "私[わたし] は 学生[がくせい] です。"처럼 한자 뒤 [ ]에 읽는 법을, 낱말 사이에 빈칸을 둡니다. */
(function (root) {
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const RUBY = /([一-龯々〆ヶ]+)\[([^\]]+)\]/g, PUNC = /[。、？！?!.,「」『』・…〜~\s　]/g;
const base = s => String(s).replace(RUBY, '$1'), read = s => String(s).replace(RUBY, '$2');

/* ---------- 로마자와 가나 ---------- */
const R2K = {}, K2R = {};
const row = (c, ks) => [...'aiueo'].forEach((v, i) => { if (ks[i] && ks[i] !== '_') R2K[c + v] = ks[i]; });
row('', 'あいうえお'); row('k', 'かきくけこ'); row('s', 'さしすせそ'); row('t', 'たちつてと'); row('n', 'なにぬねの'); row('h', 'はひふへほ'); row('m', 'まみむめも'); row('y', 'や_ゆ_よ'); row('r', 'らりるれろ'); row('w', 'わ___を'); row('g', 'がぎぐげご'); row('z', 'ざじずぜぞ'); row('d', 'だぢづでど'); row('b', 'ばびぶべぼ'); row('p', 'ぱぴぷぺぽ');
for (const [c, k] of Object.entries({ ky: 'き', sy: 'し', ty: 'ち', ny: 'に', hy: 'ひ', my: 'み', ry: 'り', gy: 'ぎ', zy: 'じ', jy: 'じ', by: 'び', py: 'ぴ' })) [['a', 'ゃ'], ['u', 'ゅ'], ['o', 'ょ']].forEach(([v, y]) => { R2K[c + v] = k + y; });
Object.assign(R2K, { shi: 'し', chi: 'ち', tsu: 'つ', fu: 'ふ', ji: 'じ', dzu: 'づ', sha: 'しゃ', shu: 'しゅ', sho: 'しょ', she: 'しぇ', cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ', che: 'ちぇ', ja: 'じゃ', ju: 'じゅ', jo: 'じょ', je: 'じぇ', fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ', thi: 'てぃ', dhi: 'でぃ', whi: 'うぃ', wi: 'うぃ', we: 'うぇ', xtu: 'っ', ltu: 'っ', '-': 'ー' });
for (const [r, k] of Object.entries(R2K)) if (!K2R[k] || /^(shi|chi|tsu|fu|ji|sh|ch|j)/.test(r)) K2R[k] = r;
Object.assign(K2R, { ん: 'n', ぢ: 'ji', づ: 'zu', じゃ: 'ja', じゅ: 'ju', じょ: 'jo', てぃ: 'ti', でぃ: 'di' }); delete K2R['ー'];
const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
/* 로마자를 가나로. end가 아니면 아직 치는 중인 끝의 n은 남겨 둡니다. */
function toKana(s, end = true) {
  s = s.toLowerCase(); let o = '', i = 0;
  while (i < s.length) {
    const c = s[i], n = s[i + 1], n2 = s[i + 2];
    if (c === 'n' && !(n && /[aiueoy]/.test(n))) {
      if (n === "'") { o += 'ん'; i += 2; continue; }
      if (n === 'n') { if (n2 && /[aiueoy]/.test(n2)) { o += 'ん'; i++; continue; } if (!n2 && !end) { o += 'nn'; i += 2; continue; } o += 'ん'; i += 2; continue; }
      if (n || end) { o += 'ん'; i++; continue; }
      o += c; i++; continue;
    }
    if (/[bcdfghjkmpqrstvwz]/.test(c) && (n === c || (c === 't' && n === 'c'))) { o += 'っ'; i++; continue; }
    let hit = 0; for (let k = 3; k; k--) { const x = s.slice(i, i + k); if (x.length === k && Object.hasOwn(R2K, x)) { o += R2K[x]; i += k; hit = 1; break; } }
    if (!hit) { o += c; i++; }
  }
  return o;
}
function romaji(s) {
  const k = hira(read(s)).replace(/\s/g, ''); let o = '', dbl = false;
  for (let i = 0; i < k.length;) {
    if (k[i] === 'っ') { dbl = true; i++; continue; }
    if (k[i] === 'ー') { o += o.slice(-1); i++; continue; }
    let r = K2R[k.slice(i, i + 2)], n = 2; if (!r) { r = K2R[k[i]] ?? k[i]; n = 1; }
    if (dbl) { r = (r.startsWith('ch') ? 't' : r[0]) + r; dbl = false; } o += r; i += n;
  }
  return o;
}

/* ---------- 일본어 채점 ---------- */
const VOW = {}; for (const [r, k] of Object.entries(R2K)) { const v = r.slice(-1), y = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' }[v]; if (y) VOW[k.slice(-1)] = y; }
const NUM = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const num = d => { const n = +d; return n < 10 ? NUM[n] : n < 100 ? (n >= 20 ? NUM[Math.floor(n / 10)] : '') + '十' + (n % 10 ? NUM[n % 10] : '') : d; };
/* 음성 인식과 키보드가 자주 한자로 바꾸는 말 */
const SAME = [[/下さい/g, 'ください'], [/出来/g, 'でき'], [/有(り)?難う/g, 'ありがとう'], [/美味し/g, 'おいし'], [/御座い/g, 'ござい'], [/致し/g, 'いたし'], [/頂/g, 'いただ'], [/沢山/g, 'たくさん'], [/一緒/g, 'いっしょ'], [/可愛い/g, 'かわいい'], [/此処/g, 'ここ'], [/貴方/g, 'あなた']];
/* 표기 차이를 없앤 꼴: 가타카나는 히라가나로, 긴소리표는 모음으로 */
function fold(s) {
  s = base(s).normalize('NFKC').toLowerCase(); if (/[a-z]/.test(s)) s = s.split(/\s+/).map(x => toKana(x)).join('');
  s = s.replace(/\d+/g, num); for (const [a, b] of SAME) s = s.replace(a, b);
  s = hira(s.replace(PUNC, '')).replace(/ぢ/g, 'じ').replace(/づ/g, 'ず').replace(/てぃ/g, 'ち').replace(/でぃ/g, 'じ'); let o = ''; for (const c of s) o += c === 'ー' ? VOW[o.slice(-1)] || '' : c; return o;
}
const cut = s => String(s).replace(/[。、？！「」『』…]/g, ' ').trim().split(/\s+/), JOSA = { は: 'わ', へ: 'え', を: 'お' }, TAIL = /^(に|で|と|から|まで|こんにち|こんばん)は$/;
/* 낱말 하나의 정규식. 한자로 써도 가나로 써도 맞습니다. soft면 소리대로 쓴 조사도 받고 묶어 둡니다. */
function pat(t, soft) {
  if (soft && JOSA[t]) return `(${t}|${JOSA[t]})`; if (soft && TAIL.test(t)) return fold(t.slice(0, -1)) + '(は|わ)';
  let o = '', at = 0; for (const m of t.matchAll(RUBY)) { o += fold(t.slice(at, m.index)) + `(?:${fold(m[1])}|${m[2].split('/').map(fold).join('|')})`; at = m.index + m[0].length; } return o + fold(t.slice(at));
}
const JP = new Set(['を', 'に', 'で', 'へ', 'から', 'まで', 'が']);
/* 「駅で 友だちに」와 「友だちに 駅で」처럼 순서를 바꿔도 되는 짝을 찾습니다. */
function orders(t) {
  const out = [t]; for (let i = 0; i + 3 < t.length; i++) if (JP.has(t[i + 1]) && JP.has(t[i + 3]) && t[i + 1] !== t[i + 3] && !JP.has(t[i]) && !JP.has(t[i + 2]) && (i === 0 || t[i - 1] === 'は' || t[i - 1] === 'も' || JP.has(t[i - 1]))) out.push([...t.slice(0, i), t[i + 2], t[i + 3], t[i], t[i + 1], ...t.slice(i + 4)]);
  return out;
}
const ME = '私[わたし]';
function check(input, answers, known, strict) {
  const got = fold(input); if (!got) return { ok: false, typo: [] };
  /* konya처럼 ん 뒤가 헷갈리는 로마자는 로마자끼리도 견줍니다. */
  const rg = /[一-龯々]/.test(got) ? null : romaji(got), sound = t => romaji(t.map(x => fold(read(x))).join(''));
  for (const a of answers) for (let t of strict ? [cut(a)] : orders(cut(a))) {
    if (rg && rg === sound(t)) return { ok: true, typo: [] };
    const pre = strict ? '' : '(?:(?:私|わたし)[はわ])?'; if (!strict && t[0] === ME && t[1] === 'は' && t.length > 2) t = t.slice(2);
    if (rg && rg === sound(t)) return { ok: true, typo: [] };
    if (new RegExp('^' + pre + t.map(x => pat(x)).join('') + '$').test(got)) return { ok: true, typo: [] };
    const m = got.match(new RegExp('^' + pre + t.map(x => pat(x, true)).join('') + '$')); if (m) return { ok: true, typo: [...new Set(m.slice(1).map(x => ({ わ: 'は', え: 'へ', お: 'を' })[x]).filter(Boolean))] };
  }
  return { ok: false, typo: [] };
}
/* 정답의 각 낱말이 들어 있는지 순서대로 맞춰 봅니다. */
function diff(input, answer) {
  const a = cut(answer), g = fold(input), n = a.length, m = g.length, re = a.map(t => new RegExp(pat(t, true), 'y')), w = a.map(t => fold(read(t)).length || 1);
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0)), at = (i, j) => { re[i].lastIndex = j; const x = re[i].exec(g); return x ? x[0].length : 0; };
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) { const k = at(i, j); L[i][j] = Math.max(L[i + 1][j], L[i][j + 1], k ? w[i] + L[i + 1][j + k] : 0); }
  const out = []; let i = 0, j = 0; while (i < n) { const k = j < m ? at(i, j) : 0; if (k && L[i][j] === w[i] + L[i + 1][j + k]) { out.push([a[i], true]); i++; j += k; } else if (j < m && L[i][j] === L[i][j + 1]) j++; else { out.push([a[i], false]); i++; } }
  return out;
}
const spoken = (heard, answer) => { const words = diff(heard, answer), len = t => fold(read(t)).length || 1, all = words.reduce((s, x) => s + len(x[0]), 0); return { rate: words.reduce((s, x) => s + (x[1] ? len(x[0]) : 0), 0) / all, words }; };
/* 목소리가 다르게 읽기 쉬운 한자는 가나로 넘깁니다. */
const VOICE = new Set(['明日', '家', '後', '辛', '方', '何', '一日', '昨日', '今日', '私', '人', '間', '市場', '今朝', '他', '角', '空', '開', '止', '入', '行', '上手', '下手', '大人', '一人', '二人', '二十日', '描', '避', '金', '生', '汚', '通', '表', '外', '中', '上', '下', '前', '頭', '夜', '話', '声', '風']);
const say = s => s === 'は' ? 'ハ' : s === 'へ' ? 'ヘ' : s.replace(RUBY, (_, k, r) => VOICE.has(k) ? r.split('/')[0] : k).replace(/[\s{}]/g, '');
const html = s => esc(s).trim().split(/\s+/).map(t => t.replace(RUBY, (_, k, r) => `<ruby>${k}<rt>${r.split('/')[0]}</rt></ruby>`)).join('<wbr>');

/* ---------- 한글 발음 ---------- */
const HG = {}; const hg = (ks, hs) => ks.split(' ').forEach((k, i) => { HG[k] = [...hs][i]; });
hg('あ い う え お か き く け こ さ し す せ そ た ち つ て と な に ぬ ね の は ひ ふ へ ほ ま み む め も や ゆ よ ら り る れ ろ わ を', '아이우에오카키쿠케코사시스세소타치츠테토나니누네노하히후헤호마미무메모야유요라리루레로와오');
hg('が ぎ ぐ げ ご ざ じ ず ぜ ぞ だ ぢ づ で ど ば び ぶ べ ぼ ぱ ぴ ぷ ぺ ぽ', '가기구게고자지즈제조다지즈데도바비부베보파피푸페포');
hg('きゃ きゅ きょ しゃ しゅ しょ ちゃ ちゅ ちょ にゃ にゅ にょ ひゃ ひゅ ひょ みゃ みゅ みょ りゃ りゅ りょ ぎゃ ぎゅ ぎょ じゃ じゅ じょ びゃ びゅ びょ ぴゃ ぴゅ ぴょ', '캬큐쿄샤슈쇼차추초냐뉴뇨햐휴효먀뮤묘랴류료갸규교자주조뱌뷰뵤퍄퓨표');
hg('てぃ でぃ ふぁ ふぃ ふぇ ふぉ うぃ うぇ しぇ ちぇ じぇ', '티디파피페포위웨셰체제');
const LONG = { あ: 'あ', い: 'いえ', う: 'うお', え: 'え', お: 'お' };
/* 일본어 문장을 한글 소리로 적습니다. 긴소리는 -로, 조사는 소리대로 와·에·오로 씁니다. */
function hangul(s) {
  const out = []; /* 한 글자씩: 한글, 띄어쓰기, 문장 부호 */
  const kana = k => { if (k === 'いえいえ') { out.push(...'이에이에'); return; } if (k === 'そうる') { out.push(...'소우루'); return; } for (let i = 0; i < k.length;) {
    const two = HG[k.slice(i, i + 2)] ? 2 : 1, c = k.slice(i, i + two);
    if (c === 'ー' || (i > 0 && LONG[c]?.includes(VOW[k[i - 1]] || k[i - 1]) && k[i - 1] !== 'ん' && k[i - 1] !== 'っ' && k[i - 1] !== 'ー')) { if (out.at(-1) !== '-') out.push('-'); } else out.push(c === 'ん' || c === 'っ' ? c : HG[c] || c); i += two; } };
  String(s).replace(/[{}]/g, '').trim().split(/\s+/).forEach((t, n) => { if (n) out.push(' ');
    const m = t.match(/^(.*?)([。、？！]*)$/), w = m[1];
    if (JOSA[w]) out.push(HG[JOSA[w]]);
    else { const tail = TAIL.test(w) || w === 'それでは' || w === 'では', body = tail ? w.slice(0, -1) : w; let at = 0; for (const x of body.matchAll(RUBY)) { kana(hira(body.slice(at, x.index))); kana(hira(x[2].split('/')[0])); at = x.index + x[0].length; } kana(hira(body.slice(at))); if (tail) out.push('와'); }
    for (const p of m[2]) out.push({ '。': '.', '、': ',', '？': '?', '！': '!' }[p]);
  });
  /* ん과 っ을 앞 글자의 받침으로 붙입니다. ん은 뒤에 오는 소리에 따라 ㄴ, ㅁ, ㅇ이 됩니다. */
  const INI = c => c && /[가-힣]/.test(c) ? Math.floor((c.charCodeAt(0) - 0xac00) / 588) : -1, res = [];
  out.forEach((c, i) => { if (c !== 'ん' && c !== 'っ') { res.push(c); return; }
    let j = i + 1; while (out[j] === ' ') j++; const v = INI(out[j]), jong = c === 'っ' ? 19 : [6, 7, 8, 17].includes(v) ? 16 : v < 0 || [0, 1, 15].includes(v) || (v === 11 && j === i + 1) ? 21 : 4;
    let b = res.length - 1; while (res[b] === ' ') b--; if (b >= 0 && /[가-힣]/.test(res[b]) && (res[b].charCodeAt(0) - 0xac00) % 28 === 0) res[b] = String.fromCharCode(res[b].charCodeAt(0) + jong); else res.push(c === 'っ' ? '' : jong === 16 ? '음' : jong === 21 ? '응' : '은'); });
  return res.join('').replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1');
}

const LANGS = {
  en: { id: 'en', code: 'en', name: '영어', title: '영어', speech: 'en-US', re: /^en([-_]|$)/i, sep: ' ', html: esc, plain: s => s, say: s => s, pass: .7, voices: v => (/en[-_]US/i.test(v.lang) ? 4 : 0) + (/google|samantha|aria|jenny|ava/i.test(v.name) ? 3 : 0), type: '영어로 입력하세요', hello: 'Hello! Nice to meet you.' },
  ja: { id: 'ja', code: 'ja', name: '일본어', title: '일본어', speech: 'ja-JP', re: /^ja([-_]|$)/i, sep: '', html, plain: s => base(s).replace(/[\s{}]/g, ''), read, say, pass: .6, voices: v => /nanami|keita|google|kyoko|o-?ren|hattori/i.test(v.name) ? 3 : 0, type: '로마자로 치면 가나로 바뀌어요 (예: sushi)', hello: 'こんにちは。はじめまして。', fold, cut, check, diff, spoken, toKana, romaji, hangul }
};
/* 회화는 일본어의 글자, 소리, 채점을 그대로 쓰고 기록만 따로 둡니다. */
LANGS.talk = { ...LANGS.ja, id: 'talk', title: '일본어 회화' };
root.LANGS = LANGS; let id = 'en'; try { id = localStorage.getItem('malnaru:lang') || 'en'; } catch {}
root.LANG = LANGS[id] || LANGS.en;
})(typeof window === 'undefined' ? module.exports : window);
