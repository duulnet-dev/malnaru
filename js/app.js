/* 화면: 뱃길, 독해, 복습, 단어장, 기록 */
(function () {
const T = s => LANG.html(s), JA = LANG.code === 'ja', LN = `lang="${LANG.code}"`, TK = LANG.id === 'talk';
const E = Engine, A = Art, S = Store, $ = s => document.querySelector(s), esc = Runner.esc, ix = E.indexCourse(COURSE, READING);
Runner.index = ix;
const TABS = [['map', TK ? '회화' : '뱃길'], ['play', '드라마'], ['read', '독해'], ['rev', '복습'], ['word', '단어장'], ['me', '기록']].filter(([k]) => k === 'play' ? DRAMA.ep.length : k === 'read' ? READING.length : true), LV = ['', '익히기', '문장 만들기', '직접 쓰기'];
const inClaude = !!window.claude?.use;
const PARTS = COURSE.secs || [['기초', 10], ['생활', 10], ['넓히기', 10], ['깊이', 10]], SECS = PARTS.map(p => p[0]), FROM = PARTS.map((_, i) => PARTS.slice(0, i).reduce((a, p) => a + p[1], 0)), secOf = u => FROM.findLastIndex(a => u >= a);
let tab = 'map', book = null, show = null, sec = null, installer = null, wordQ = '', wordAll = false, scrolled = false;
const main = $('#main'), sheet = $('#sheet');
const words = () => Object.keys(S.s.box).map(id => E.item(ix, id)).filter(Boolean);

const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3200); };
let act = {};
function modal(html, on = {}) { act = on; sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); }
const ask = (t, p, yes, f, no = '취소') => modal(`<h2>${t}</h2><p>${p}</p><div class="acts"><button class="soft" data-m="x">${no}</button><button class="main" data-m="yes">${yes}</button></div>`, { yes() { sheet.close(); f(); } });
sheet.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (e.target === sheet || b?.dataset.m === 'x') { sheet.close(); return; } if (b) act[b.dataset.m]?.(b); });

/* ---------- 뱃길 ---------- */
function mapView() {
  if (TK) return Talk.view();
  const o = E.openTo(ix, S.s), due = E.dueList(S.s.box, ix).length, last = SECS.length - 1;
  if (sec == null) { const cur = o.now ? E.unitOf(ix, o.now) : o.unitOpen.lastIndexOf(true); sec = Math.min(last, secOf(Math.max(0, cur))); }
  const isNew = !Object.keys(S.s.les).length && !Object.keys(S.s.test).length, a = FROM[sec];
  const tabs = `<div class="secs" style="${A.land(a)}"><div role="group" aria-label="구간">${SECS.map((t, i) => { const us = COURSE.units.slice(FROM[i], FROM[i] + PARTS[i][1]), n = us.filter(u => S.s.test[u.id]).length; return `<button data-a="sec" data-i="${i}" aria-pressed="${i === sec}"><b>${t}</b><span>${n} / ${us.length}</span></button>`; }).join('')}</div>${isNew ? '<p>' + (JA ? '히라가나를 이미 안다면' : '영어를 배운 적이 있다면') + ' 짧은 시험으로 알맞은 단원을 찾아요.<button class="soft" data-a="place">배치 시험 보기</button></p>' : ''}</div>`;
  return `<div class="map">${tabs}${COURSE.units.map((u, ui) => { if (secOf(ui) !== sec) return '';
    const ls = o.list.filter(x => x.L.unit === ui), open = o.unitOpen[ui], passed = !!S.s.test[u.id], n = ls.length + 1;
    const testNow = open && !passed && ls.every(x => x.lv > 0) && !o.now;
    const signs = ls.map((x, i) => { const now = x.L.id === o.now; return `<div class="stop ${i % 2 ? 'l' : 'r'}" style="top:${A.ROW * i}px"><span class="buoy ${x.lv ? 'on' : ''}" style="left:${A.X(i)}%">${now ? A.boat('calm', 'float') : ''}</span><button class="sign ${now ? 'now' : ''} ${x.open ? '' : 'lock'}" data-a="stop" data-id="${x.L.id}"${now ? ' id="here"' : ''}><b>${esc(x.L.t)}</b><span>${x.open ? A.lamps(x.lv) + (now ? '지금 여기' : x.lv === 3 ? '완전히 익혔어요' : x.lv ? '다음은 ' + LV[x.lv + 1] : '시작할 수 있어요') : '아직 잠겨 있어요'}</span></button></div>`; }).join('');
    const i = ls.length, t = `<div class="stop r" style="top:${A.ROW * i}px"><span class="buoy gate ${passed ? 'on' : ''}" style="left:${A.X(i)}%">${testNow ? A.boat('calm', 'float') : ''}</span><button class="sign test ${testNow ? 'now' : ''}" data-a="test" data-u="${ui}"${testNow ? ' id="here"' : ''}><b>${passed ? '관문 통과' : open ? '단원 관문' : '건너뛰기 시험'}</b><span>${passed ? '다시 풀어 볼 수 있어요' : '10문제 중 8문제 맞히기'}</span></button></div>`;
    return `<section class="unit" style="${A.land(ui)}"><header><div class="wrap"><h2>${esc(u.t)}</h2><p>${esc(u.goal)}</p><button class="tip" data-a="tip" data-u="${ui}">핵심 설명</button></div>${A.hills}</header><div class="ground"><div class="course" style="height:${A.ROW * n}px">${A.river(n)}${A.tree(ui % 2 ? 4 : 88, 20, 34)}${A.tree(47, A.ROW * 2 + 40, 26)}${A.tree(3, A.ROW * 3.5, 38)}${signs}${t}</div></div></section>`; }).join('')}
    <div class="sea">${sec < last ? `<p>${SECS[sec]} 구간의 끝이에요.</p><button class="soft" data-a="sec" data-i="${sec + 1}">${SECS[sec + 1]} 구간 보기</button>` : '<p>강이 바다와 만나는 곳이에요. 복습으로 배운 말을 오래 간직해요.</p>'}</div></div>
    ${due ? `<button class="duebar" data-a="review">복습할 표현 ${due}개</button>` : ''}`;
}
function stopSheet(id) {
  const x = E.openTo(ix, S.s).list.find(v => v.L.id === id), L = x.L, u = COURSE.units[L.unit];
  if (!x.open) return modal(`<h2>${esc(L.t)}</h2><p>앞 레슨을 먼저 마치면 열려요. 이미 아는 내용이라면 앞 단원의 시험으로 건너뛸 수 있어요.</p><div class="acts"><button class="soft" data-m="x">닫기</button></div>`);
  const next = Math.min(3, x.lv + 1);
  modal(`<h2>${esc(L.t)}</h2><p>${esc(u.t)}, ${COURSE.units[L.unit].kana ? '글자' : '새 단어'} ${L.words.length}개와 ${COURSE.units[L.unit].kana ? '낱말' : '문장'} ${L.sents.length}개</p><p class="chips" ${LN}>${L.words.map(w => `<span>${T(w.en)}</span>`).join('')}</p><div class="levels">${[1, 2, 3].map(l => `<button data-m="go" data-l="${l}" class="${l === next ? 'main' : 'soft'}" ${l > x.lv + 1 ? 'disabled' : ''}>${LV[l]}${x.lv >= l ? ' <small>마침</small>' : ''}</button>`).join('')}</div>`, { go(b) { sheet.close(); Runner.lesson(L, +b.dataset.l); } });
}

/* ---------- 드라마 ---------- */
/* 일본어는 [ ]를 읽는 법에 쓰므로 빈칸을 { }로 적습니다. */
const GAP = JA ? /\{(.+?)\}/ : /\[(.+?)\]/, bare = s => JA ? s.replace(/[{}]/g, '') : s.replace(/[[\]]/g, ''), epOf = id => DRAMA.ep.find(e => e.id === id), epOpen = i => i === 0 || !!S.s.read[DRAMA.ep[i - 1].id] || !!S.s.read[DRAMA.ep[i].id];
const face = w => `<span class="face" style="background:${DRAMA.cast[w][1]}" aria-hidden="true">${DRAMA.cast[w][0][0]}</span>`;
const LIGHT = `<svg viewBox="0 0 200 150" aria-hidden="true"><path d="M150 20a24 24 0 1 0 20 38a20 20 0 0 1-20-38z" fill="#ffe9a8"/><path d="M0 128q50-54 118-34t82 26v30H0z" fill="#0c2029"/><path d="M58 92l8-52h20l8 52z" fill="#eaf4f6"/><path d="M62 66h28l2 12H60z" fill="#ff6238"/><path d="M64 28h24v14H64z" fill="#ffd45e"/><path d="M62 28l14-12 14 12z" fill="#ff6238"/><path d="M88 32l60-18M88 38l64 10" stroke="#ffd45e" stroke-width="4" opacity=".5"/><path d="M120 94V52M112 62h16M115 74h10" stroke="#8fc7d3" stroke-width="4" stroke-linecap="round"/></svg>`;
function playView() {
  if (show) return sceneView();
  const seen = DRAMA.ep.filter(e => S.s.read[e.id]).length;
  return `<div class="page"><section class="stagehead">${DRAMA.art || LIGHT}<div><h1>${esc(DRAMA.t)}</h1><p>${esc(DRAMA.lead)}</p><p>${DRAMA.ep.length}화 중 ${seen}화를 봤어요</p></div></section>
  <ol class="eps">${DRAMA.ep.map((e, i) => { const open = epOpen(i), done = S.s.read[e.id]; return `<li><button data-a="ep" data-id="${e.id}" ${open ? '' : 'disabled'} class="${open && !done ? 'next' : ''}"><i>${i + 1}</i><span><b>${esc(e.t)}</b><small>${esc(e.at)}</small></span><em>${done ? '봤어요' : open ? '보기' : '앞 화를 먼저 봐요'}</em></button></li>`; }).join('')}</ol></div>`;
}
const cue = l => { const [who, en, ko, alt] = l.split('|'); return { who, en, ko, alt: alt ? alt.split(',') : null }; };
function openEp(id) { show = { id, i: 0, ko: true, pick: null, tried: [], miss: 0, order: {}, done: false }; render(); scrollTo(0, 0); hearLine(); }
/* 지금 줄을 들려줍니다. 빈칸이 있어도 온전한 문장을 읽습니다. */
function hearLine(i = show.i) { const l = epOf(show.id).l[i]; if (typeof l !== 'string' || !Voice.can) return; const c = cue(l); Voice.say(bare(c.en), S.s.set.rate, DRAMA.cast[c.who][2]); }
const orderOf = (i, n) => show.order[i] ||= E.shuffle([...Array(n).keys()]);
function sceneView() {
  const e = epOf(show.id), k = DRAMA.ep.indexOf(e), last = show.i, cur = e.l[last];
  const bubbles = e.l.slice(0, last + 1).map((l, i) => { if (typeof l !== 'string') return ''; const c = cue(l), me = c.who === DRAMA.me, gap = i === last && c.alt && show.pick == null;
    return `<div class="bub ${me ? 'me' : ''} ${i === last ? 'new' : ''}">${face(c.who)}<div><small>${DRAMA.cast[c.who][0]}</small><button data-a="line" data-i="${i}" aria-label="다시 듣기"><span ${LN}>${gap ? T(c.en).replace(GAP, '<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>') : T(bare(c.en))}</span>${show.ko && !gap ? `<em>${esc(c.ko)}</em>` : ''}</button></div></div>`; }).join('');
  let foot;
  if (show.done) foot = `<div class="epend"><h2 tabindex="-1">${k + 1}화 끝</h2><p>${show.xp}점을 얻었어요.${show.miss ? '' : ' 한 번도 틀리지 않았어요!'}</p><div class="acts mid"><button class="soft" data-a="lines">${DRAMA.cast[DRAMA.me][0]} 대사 연습하기</button>${DRAMA.ep[k + 1] ? `<button class="main" data-a="ep" data-id="${DRAMA.ep[k + 1].id}">다음 화 보기</button>` : '<button class="main" data-a="curtain">목록으로</button>'}</div></div>`;
  else if (typeof cur === 'string') { const c = cue(cur); if (c.alt && show.pick == null) { const all = [cue(cur).en.match(GAP)[1], ...c.alt]; foot = `<h2>${Voice.can ? '잘 듣고 빈칸을 채워요' : '빈칸에 어울리는 말을 골라요'}</h2><div class="opts three">${orderOf(last, 3).map(x => `<button class="opt ${show.tried.includes(x) ? 'wrong' : ''}" data-a="fillin" data-i="${x}" ${LN} ${show.tried.includes(x) ? 'disabled' : ''}><span>${T(all[x])}</span></button>`).join('')}</div>`; } else foot = '<button class="main wide" data-a="nextline">계속</button>'; }
  else foot = `<h2>${esc(cur.q)}</h2><div class="opts one">${orderOf(last, 3).map(x => `<button class="opt ${show.pick != null && x === 0 ? 'right' : show.pick === x ? 'wrong' : ''}" data-a="reply" data-i="${x}" ${cur.en ? LN : ''} ${show.pick != null ? 'disabled' : ''}><span>${cur.en ? T(cur.o[x]) : esc(cur.o[x])}</span></button>`).join('')}</div>${show.pick != null ? `<div class="why" role="status"><b>${show.pick === 0 ? '맞았어요' : '아쉬워요'}</b><p>${esc(cur.why)}</p></div><button class="main wide" data-a="nextline">계속</button>` : ''}`;
  return `<article class="scene"><header><div class="wrap"><button class="ghost" data-a="curtain" aria-label="드라마 목록으로">${A.icon('x')}</button><div><h1>${k + 1}화. ${esc(e.t)}</h1><p>${esc(e.at)}</p></div><button class="tog" data-a="subs" aria-pressed="${show.ko}">해석</button></div><i class="epbar"><b style="width:${100 * (show.done ? 1 : last / e.l.length)}%"></b></i></header><div class="talks">${bubbles}</div><footer id="cue">${foot}</footer></article>`;
}
function stepEp() { const e = epOf(show.id); Voice.stop(); show.pick = null; show.tried = [];
  if (show.i + 1 < e.l.length) { show.i++; stage(); hearLine(); return; }
  const n = e.l.filter(x => typeof x !== 'string' || cue(x).alt).length; show.xp = S.s.read[e.id] ? 5 : 15; show.done = true;
  S.raise('read', e.id, 1); S.bump({ xp: show.xp, read: 1, n, ok: Math.max(0, n - show.miss) }); Voice.fx('win'); stage('#cue h2'); }
function stage(focus = '#cue .main, #cue .opt:not(:disabled)') { render(); const c = $('#cue'); c.scrollIntoView({ block: 'end' }); $(focus)?.focus({ preventScroll: true }); }
const curtain = () => { Voice.stop(); show = null; render(); scrollTo(0, 0); };

/* ---------- 배지 ---------- */
function badges() {
  const s = S.s, les = Object.values(s.les).filter(Boolean).length, gates = COURSE.units.filter(u => s.test[u.id]).length, st = E.streak(s).n, w = Object.keys(s.box).filter(k => k[0] === 'w').length, solid = Object.values(s.box).filter(b => b.b >= 4).length, rd = READING.filter(p => s.read[p.id]).length, dr = DRAMA.ep.filter(e => s.read[e.id]).length, perf = Object.keys(s.days).reduce((a, d) => a + E.dayStat(s, d).perf, 0);
  if (TK) { const full = Talk.count(4); return [['첫 대화', '장면 1개 끝까지', full, 1], ['열 장면', '장면 10개 끝까지', full, 10], ['어디서든 한마디', `장면 ${TALK.scenes.length}개 끝까지`, full, TALK.scenes.length], ['힌트 없는 대화', '힌트 없이 역할 대화 10번', perf, 10], ['이레의 바람', '7일 연속', st, 7], ['한 달의 바람', '30일 연속', st, 30], ['단단한 기억', '오래 기억한 표현 50개', solid, 50]]; }
  return [['첫 항해', '레슨 1개', les, 1], ['열 나루', '레슨 10개', les, 10], ['백 나루', '레슨 100개', les, 100], ['이레의 바람', '7일 연속', st, 7], ['한 달의 바람', '30일 연속', st, 30], ['관문지기', '단원 관문 10개', gates, 10], ['바다에 닿다', `단원 관문 ${COURSE.units.length}개`, gates, COURSE.units.length], JA ? ['단어 부자', '단어 500개', w, 500] : ['단어 부자', '단어 1000개', w, 1000], ['단단한 기억', '오래 기억한 표현 50개', solid, 50], ...(READING.length ? [['책벌레', `글 ${READING.length}편`, rd, READING.length]] : []), ...(DRAMA.ep.length ? [['끝까지 본 사람', `드라마 ${DRAMA.ep.length}화`, dr, DRAMA.ep.length]] : []), ['흠 없는 항해', '틀리지 않은 학습 10번', perf, 10]];
}

/* ---------- 독해 ---------- */
const sent = x => { const [en, ko] = x.split(' // '); return { en: en.split(' | '), ko: ko.split(' | ') }; };
const plain = p => p.p.flat().map(x => sent(x).en.join(LANG.sep));
const count = p => JA ? LANG.plain(plain(p).join('')).length : plain(p).join(' ').split(/\s+/).length;
function readView() {
  if (book) return bookView();
  const lvs = { 1: '짧고 쉬운 글', 2: '이야기와 이메일', 3: '설명과 의견' };
  return `<div class="page"><h1>독해</h1><p class="lead">모르는 단어는 눌러서 뜻을 보고, 긴 문장은 끊어 읽어요.</p>${[1, 2, 3].map(l => `<h2>${lvs[l]}</h2><div class="covers">${READING.filter(p => p.lv === l).map(p => { const c = A.cover(p.id); return `<button class="cover" data-a="book" data-id="${p.id}" style="background:${c.bg};color:${c.ink}"><span><b>${esc(p.t)}</b><small>${esc(p.kind)}, ${JA ? '글자' : '단어'} ${count(p)}개</small>${S.s.read[p.id] ? '<em>읽었어요</em>' : ''}</span>${c.svg}</button>`; }).join('')}</div>`).join('')}</div>`;
}
function linkWords(text, p) {
  const ks = Object.keys(p.g).sort((a, b) => b.length - a.length);
  if (JA) { const re = new RegExp('(' + ks.map(k => k.replace(/[[\]]/g, '\\$&')).join('|') + ')'); return text.split(re).map((t, i) => i % 2 ? `<button class="gl" data-a="gloss" data-w="${esc(t)}">${T(t)}</button>` : t ? T(t) : '').join(''); }
  const re = new RegExp('(?<![A-Za-z-])(' + ks.map(k => k.replace(/[-]/g, '\\-')).join('|') + ')(?![A-Za-z-])', 'gi');
  return esc(text).replace(re, m => `<button class="gl" data-a="gloss" data-w="${esc(m.toLowerCase())}">${m}</button>`);
}
function bookView() {
  const p = READING.find(x => x.id === book.id), c = A.cover(p.id); let n = 0;
  if (book.step === 'done') return doneBook(p, c);
  const paras = p.p.map(par => `<p>${par.map(x => { const s = sent(x), i = n++; return `<span class="sn ${book.ev === i ? 'ev' : ''}" id="s${i}"><span ${LN}>${s.en.map(t => linkWords(t, p)).join(book.cut ? ' <i class="cut" aria-hidden="true">/</i> ' : LANG.sep)}</span>${book.ko ? `<span class="ko">${s.ko.map(esc).join(book.cut ? ' / ' : ' ')}</span>` : ''}</span> `; }).join('')}</p>`).join('');
  const Q = book.step === 'quiz' ? quizBox(p) : `<div class="readend"><button class="main" data-a="quiz">다 읽었어요, 문제 풀기</button></div>`;
  return `<article class="book"><header style="background:${c.bg};color:${c.ink}"><div class="wrap"><button class="ghost" data-a="shelf" aria-label="글 목록으로">${A.icon('x')}</button><div><p>${esc(p.kind)}</p><h1>${esc(p.t)}</h1></div>${c.svg}</div></header>
  <div class="tools wrap"><button data-a="cut" aria-pressed="${book.cut}">끊어 읽기</button><button data-a="ko" aria-pressed="${book.ko}">해석</button>${Voice.can ? `<button data-a="listen">${A.icon('sp')}듣기</button>` : ''}</div>
  <div class="cols wrap ${book.step === 'quiz' ? 'quiz' : ''}"><div class="prose">${paras}</div>${Q}</div></article>`;
}
function quizBox(p) {
  const [t, , , why] = p.q[book.q], o = book.order[book.q], a = book.pick;
  return `<section class="rq"><p>${p.q.length}문제 중 ${book.q + 1}번째</p><h2 tabindex="-1">${esc(t)}</h2><div class="opts one">${o.map((x, i) => `<button class="opt ${a != null && x === 0 ? 'right' : a === x ? 'wrong' : ''}" data-a="ans" data-i="${x}" ${a != null ? 'disabled' : ''}><kbd>${i + 1}</kbd><span>${esc(p.q[book.q][1][x])}</span></button>`).join('')}</div>${a != null ? `<div class="why" role="status"><b>${a === 0 ? '맞았어요' : '아쉬워요'}</b><p>${esc(why)} 근거가 된 문장을 글에 표시했어요.</p><button class="main" data-a="nextq">${book.q + 1 < p.q.length ? '다음 문제' : '마치기'}</button></div>` : ''}</section>`;
}
function doneBook(p, c) {
  const wpm = book.wpm; return `<div class="page fin"><div class="finart" style="background:${c.bg}">${c.svg}</div><h1>${esc(p.t)}</h1><p class="lead">${p.q.length}문제 중 ${book.ok}문제를 맞혔고, ${book.xp}점을 얻었어요.${wpm ? ` 읽은 속도는 1분에 약 ${wpm}${JA ? '글자' : '단어'}예요.` : ''}</p>${book.saved.length ? `<p>누른 단어 ${book.saved.length}개를 복습에 넣었어요: <span ${LN}>${book.saved.map(T).join(', ')}</span></p>` : ''}<div class="acts"><button class="soft" data-a="again">다시 읽기</button><button class="main" data-a="shelf">다른 글 보기</button></div></div>`;
}
function openBook(id) { const p = READING.find(x => x.id === id); book = { id, step: 'text', cut: false, ko: false, q: 0, pick: null, ok: 0, ev: null, saved: [], t0: Date.now(), order: p.q.map(q => E.shuffle(q[1].map((_, i) => i))) }; render(); scrollTo(0, 0); }

/* ---------- 복습, 단어장, 기록 ---------- */
function revView() {
  const due = E.dueList(S.s.box, ix), all = Object.entries(S.s.box).filter(([id]) => E.item(ix, id)), hard = all.filter(([, b]) => b.x >= 2).sort((a, b) => b[1].x - a[1].x).slice(0, 8);
  const soon = [1, 2, 3, 4, 5, 6, 7].map(n => { const k = E.addDays(E.dayKey(), n); return [n === 1 ? '내일' : new Date(k + 'T12:00').toLocaleDateString('ko', { weekday: 'long' }), all.filter(([, b]) => b.d > Date.now() && E.dayKey(b.d) === k).length]; }), mx = Math.max(1, ...soon.map(x => x[1]));
  return `<div class="page"><section class="hero">${A.boat(due.length ? 'calm' : 'joy', 'float')}<div><h1>${due.length ? `오늘 복습할 표현 ${due.length}개` : all.length ? '오늘 복습은 다 했어요' : '아직 복습할 것이 없어요'}</h1><p>${all.length ? '맞힐수록 1일, 3일, 7일, 14일, 30일, 60일로 간격이 벌어져요.' : TK ? '장면을 연습하면 배운 말이 여기에 모여요.' : '첫 레슨을 마치면 배운 말이 여기에 모여요.'}</p>${due.length ? `<button class="main" data-a="review">${Math.min(15, due.length)}문제 복습하기</button>` : all.length ? '<button class="soft" data-a="extra">약한 표현 더 연습하기</button>' : `<button class="main" data-a="tab" data-t="map">${TK ? '회화 고르기' : '뱃길로 가기'}</button>`}</div></section>
  ${all.length ? `<h2>앞으로 돌아올 복습</h2><ul class="bars">${soon.map(([d, n]) => `<li><span>${d}</span><i><b style="width:${100 * n / mx}%"></b></i><em>${n}개</em></li>`).join('')}</ul>` : ''}${hard.length ? `<h2>자주 틀리는 표현</h2>${rows(hard.map(([id]) => E.item(ix, id)))}` : ''}</div>`;
}
const rows = l => `<ul class="rows">${l.map(w => { const b = S.s.box[w.id]; return `<li><button class="say" data-a="speak" data-id="${esc(w.id)}" aria-label="${esc(LANG.plain(w.en))} 듣기"${Voice.can ? '' : ' hidden'}>${A.icon('sp')}</button><div><b ${LN}>${T(w.en)}</b><span>${esc(w.ko)}</span></div>${b ? A.lamps(b.b >= 4 ? 3 : b.b >= 2 ? 2 : 1).replace('세 단계 중', '기억 세기 세 단계 중').replace(' 마침', '') : ''}</li>`; }).join('')}</ul>`;
function wordList() { const k = wordQ.trim().toLowerCase(), src = (wordAll ? [...Object.values(ix.words), ...Object.values(ix.sents)] : words()).filter(w => !k || (JA ? LANG.plain(w.en).includes(k) || LANG.fold(LANG.read(w.en)).includes(LANG.fold(k) || '없음') : w.en.toLowerCase().includes(k)) || w.ko.includes(k)); const ws = src.filter(w => w.id[0] !== 's').sort((a, b) => JA ? LANG.read(a.en).localeCompare(LANG.read(b.en), 'ja') : a.en.localeCompare(b.en)), ss = src.filter(w => w.id[0] === 's'); return src.length ? (ws.length ? `<h2>단어 ${ws.length}개</h2>${rows(ws)}` : '') + (ss.length ? `<h2>문장 ${ss.length}개</h2>${rows(ss)}` : '') : `<p class="lead">${k ? '찾는 말이 없어요.' : '레슨에서 만난 단어와 문장이 여기에 쌓여요.'}</p>`; }
const wordView = () => `<div class="page"><h1>단어장</h1><div class="find"><label class="vh" for="wq">단어 찾기</label><input id="wq" type="search" placeholder="${LANG.name}나 한국어로 찾기" value="${esc(wordQ)}"><button data-a="wall" aria-pressed="${wordAll}">코스 전체 보기</button></div><div id="wl">${wordList()}</div></div>`;

const SYNC = { off: '연결 안 됨', busy: '맞추는 중', ok: '모두 저장됨', auth: '다시 연결이 필요해요', offline: '인터넷이 끊겨 기기에만 저장 중', error: '잠시 뒤 다시 시도해요', denied: '연결이 취소됐어요', noid: '클라이언트 ID가 필요해요' };
const syncText = () => Sync.cloud ? (Sync.state === 'error' ? SYNC.error : Sync.state === 'busy' ? SYNC.busy : '모두 저장됨') : SYNC[Sync.state];
function syncBox() {
  if (inClaude) return `<p id="syncline">${Sync.cloud ? '미리보기에서는 claude.ai 계정에 저장돼요. 같은 계정으로 열면 다른 기기에서도 이어져요. 구글 드라이브 연결은 앱을 웹 주소에 올린 뒤 쓸 수 있어요.' : '지금은 이 기기에만 저장돼요.'}</p>`;
  const id = Sync.clientId();
  return `<p id="syncline" role="status">구글 드라이브: <b>${syncText()}</b></p>${Sync.linked() ? `<div class="acts l"><button class="${Sync.state === 'auth' ? 'main' : 'soft'}" data-a="${Sync.state === 'auth' ? 'connect' : 'syncnow'}">${Sync.state === 'auth' ? '다시 연결' : '지금 맞추기'}</button><button class="text" data-a="unlink">연결 끊기</button></div>` : `${window.MALNARU_CONFIG.googleClientId ? '' : `<label for="gid">구글 클라이언트 ID</label><input id="gid" value="${esc(id)}" placeholder="….apps.googleusercontent.com" autocomplete="off" spellcheck="false">`}<div class="acts l"><button class="main" data-a="connect">구글 드라이브 연결</button></div>`}`;
}
const seg = (k, list, cur) => `<div class="seg" role="group">${list.map(([v, t]) => `<button data-a="set" data-k="${k}" data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
const ruby = () => S.ls.get('malnaru:ruby') !== '0', setRuby = () => document.body.classList.toggle('noruby', !ruby());
const voiceRow = () => { const l = Voice.list; return `<div id="voice"><span>${LANG.name} 목소리</span>${l.length ? `<div class="seg"><select id="vs" aria-label="목소리 고르기">${l.map(([u, n]) => `<option value="${esc(u)}">${esc(n)}</option>`).join('')}</select><button data-a="hello">${A.icon('sp')}들어 보기</button></div>` : `<small>${Voice.can ? '기본 목소리' : `이 기기에 ${LANG.name} 목소리가 없어요. Chrome이나 Edge로 열거나, 기기의 언어 설정에서 ${LANG.name} 음성을 추가해 주세요.`}</small>`}</div>`; };
Voice.onVoices(() => { const v = $('#voice'); if (v && document.activeElement?.id !== 'vs') v.outerHTML = voiceRow(); });
/* ---------- 언어 바꾸기 ---------- */
const pickLang = (c = '') => `<button class="lang ${c}" data-a="lang" aria-label="배우는 언어 바꾸기, 지금은 ${LANG.title}">${LANG.title}${A.icon('swap')}</button>`;
function langSheet() {
  modal(`<h2>무엇을 배울까요?</h2><p>진도와 복습은 과정마다 따로 저장돼요.</p><div class="levels">${Object.values(LANGS).map(l => { const st = l.id === LANG.id ? S.s : S.peek(l.id), n = st ? Object.values(st.les).filter(Boolean).length : 0; return `<button data-m="to" data-l="${l.id}" class="${l.id === LANG.id ? 'main' : 'soft'}">${l.title} <small>${n ? l.id === 'talk' ? `장면 ${n}개 연습` : `레슨 ${n}개 마침` : '새로 시작'}${l.id === LANG.id ? ', 지금 배우는 중' : ''}</small></button>`; }).join('')}</div>`, { async to(b) { if (b.dataset.l === LANG.id) { sheet.close(); return; } sheet.querySelectorAll('button').forEach(x => { x.disabled = true; }); Voice.stop(); await Sync.flush().catch(() => {}); S.ls.set('malnaru:lang', b.dataset.l); history.replaceState(null, '', location.pathname + location.search); location.reload(); } });
}
function meView() {
  const st = E.streak(S.s), T = E.dayKey(), week = [6, 5, 4, 3, 2, 1, 0].map(n => { const k = E.addDays(T, -n); return [n ? new Date(k + 'T12:00').toLocaleDateString('ko', { weekday: 'long' }) : '오늘', E.dayStat(S.s, k).xp]; }), mx = Math.max(S.s.set.goal, ...week.map(x => x[1]));
  const tot = Object.keys(S.s.days).reduce((a, d) => { const x = E.dayStat(S.s, d); a.xp += x.xp; a.n += x.n; a.ok += x.ok; return a; }, { xp: 0, n: 0, ok: 0 }), set = S.s.set, theme = S.ls.get('malnaru:theme') || 'auto';
  return `<div class="page"><h1>기록</h1><dl class="nums"><div><dt>연속 학습</dt><dd>${st.n}일</dd></div><div><dt>모은 점수</dt><dd>${tot.xp}</dd></div><div><dt>배운 표현</dt><dd>${words().length}</dd></div><div><dt>정답률</dt><dd>${tot.n ? Math.round(100 * tot.ok / tot.n) + '%' : '없음'}</dd></div></dl>
  <h2>이번 주 점수</h2><ul class="bars">${week.map(([d, n]) => `<li><span>${d}</span><i><b style="width:${100 * n / mx}%"></b></i><em>${n}점</em></li>`).join('')}</ul><p class="note">이레에 하루는 쉬어도 연속 학습이 이어져요.</p>
  <h2>배지</h2><ul class="badges">${badges().map(([t, d, a, b]) => `<li class="${a >= b ? 'on' : ''}">${A.icon('star')}<b>${t}</b><span>${a >= b ? d + ' 달성' : `${d}, 지금 ${a}`}</span></li>`).join('')}</ul>
  <h2>설정</h2><div class="sets">${voiceRow()}${TK ? `<div><span>한글 발음</span>${seg('hangul', [[true, '보이기'], [false, '숨기기']], Talk.hangul())}</div>` : ''}${JA ? `<div><span>한자 위 읽는 법</span>${seg('ruby', [[true, '보이기'], [false, '숨기기']], ruby())}</div>` : ''}<div><span>하루 목표</span>${seg('goal', [[10, '10점'], [20, '20점'], [30, '30점'], [50, '50점']], set.goal)}</div><div><span>읽는 속도</span>${seg('rate', [[0.75, '느리게'], [1, '보통']], set.rate)}</div><div><span>효과음</span>${seg('sound', [[true, '켜기'], [false, '끄기']], set.sound)}</div><div><span>말하기 문제</span>${seg('speak', [[true, '켜기'], [false, '끄기']], set.speak)}</div>${inClaude ? '' : `<div><span>화면</span>${seg('theme', [['auto', '기기 설정'], ['light', '밝게'], ['dark', '어둡게']], theme)}</div>`}</div><p class="note">말하기는 브라우저의 음성 인식을 써요. 브라우저에 따라 목소리가 구글이나 애플 같은 외부 서버로 보내져 처리될 수 있어요.</p>
  <div class="acts l">${TK ? '' : '<button class="soft" data-a="place">배치 시험 보기</button>'}${installer ? '<button class="soft" data-a="install">앱으로 설치하기</button>' : ''}</div>${inClaude || installer || matchMedia('(display-mode: standalone)').matches ? '' : '<p class="note">브라우저 메뉴의 「홈 화면에 추가」나 「앱 설치」를 누르면 앱처럼 쓸 수 있어요.</p>'}
  <h2>저장과 동기화</h2><div id="sync">${syncBox()}</div>${S.persisted ? '' : '<p class="note">이 브라우저가 저장을 막고 있어 창을 닫으면 기록이 사라질 수 있어요.</p>'}
  <div class="acts l"><button class="soft" data-a="export">${inClaude ? '기록 복사하기' : '기록 파일로 받기'}</button><label class="soft filebtn">기록 불러오기<input id="imp" type="file" accept=".json,application/json"></label><button class="text" data-a="reset">처음부터 다시</button></div></div>`;
}

/* ---------- 틀 ---------- */
function side() {
  const T = E.dayKey(), d = E.dayStat(S.s, T), st = E.streak(S.s), goal = S.s.set.goal, due = E.dueList(S.s.box, ix).length;
  const Q = [['점수 ' + goal + '점 모으기', d.xp, goal], ['복습 한 번 하기', d.rev, 1], ['글이나 드라마 한 편', d.read, 1]].slice(0, READING.length ? 3 : 2);
  $('#side').innerHTML = `<div><p>쉬지 않고 배운 날</p><strong>${st.n}일</strong></div><div class="week">${[6, 5, 4, 3, 2, 1, 0].map(n => { const k = E.addDays(T, -n), on = E.dayStat(S.s, k).xp > 0, r = st.rest.includes(k); return `<span><i class="${on ? 'on' : r ? 'rest' : ''}"></i>${new Date(k + 'T12:00').toLocaleDateString('ko', { weekday: 'short' })}<span class="vh">${on ? '학습함' : r ? '쉼' : '안 함'}</span></span>`; }).join('')}</div><h2>오늘의 짐</h2>${Q.map(([t, a, b]) => `<div class="quest"><span>${t}</span><span>${a >= b ? '다 했어요' : a + ' / ' + b}</span><i><b style="width:${Math.min(100, 100 * a / b)}%"></b></i></div>`).join('')}<button class="main" data-a="cont">${due >= 15 ? '복습부터 하기' : '이어서 배우기'}</button>${!inClaude && Sync.linked() ? `<p class="sy">구글 드라이브: ${syncText()}</p>` : ''}`;
}
function nav() {
  const due = E.dueList(S.s.box, ix).length; $('#nav').innerHTML = `<span class="logo">말나루</span>${pickLang()}${TABS.map(([k, t]) => `<button data-a="tab" data-t="${k}"${k === tab ? ' aria-current="page"' : ''}>${A.icon(k)}<span>${t}</span>${k === 'rev' && due ? `<em aria-label="${due}개">${due > 99 ? '99+' : due}</em>` : ''}</button>`).join('')}`;
}
function top() { const d = E.dayStat(S.s, E.dayKey()).xp; return `<div class="top"><span class="logo">말나루${pickLang()}</span><span><b>${E.streak(S.s).n}일째</b><b class="dk">${d} / ${S.s.set.goal}점</b></span></div>`; }
function render() {
  nav(); side(); main.className = tab; main.innerHTML = (tab === 'map' && !(TK && Talk.on) ? top() : '') + { map: mapView, play: playView, read: readView, rev: revView, word: wordView, me: meView }[tab]();
  if (tab === 'map' && !scrolled && !TK) { scrolled = true; const h = $('#here'); if (h && (E.openTo(ix, S.s).now !== ix.lessons[0].id)) requestAnimationFrame(() => h.scrollIntoView({ block: 'center' })); }
}
const go = t => { if (TK && Talk.on) Talk.close(); else if (t === tab && !book && !show) { if (t === 'map' && sec !== null) { sec = null; render(); } if (t === 'map') $('#here')?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; } Voice.stop(); tab = t; book = null; show = null; sec = null; scrolled = t !== 'map'; render(); if (t !== 'map') scrollTo(0, 0); if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t); };
function review(extra) { let ids = E.dueList(S.s.box, ix); if (extra) ids = Object.keys(S.s.box).filter(id => E.item(ix, id)).sort((a, b) => S.s.box[a].b - S.s.box[b].b || S.s.box[b].x - S.s.box[a].x); if (ids.length) Runner.review(E.shuffle(ids.slice(0, 15))); }
function cont() { if (E.dueList(S.s.box, ix).length >= 15) return review(); if (TK) { if (tab !== 'map') go('map'); return Talk.next(); } const o = E.openTo(ix, S.s); if (o.now) { const x = o.list.find(v => v.L.id === o.now); return Runner.lesson(x.L, 1); } const u = COURSE.units.findIndex((u, i) => o.unitOpen[i] && !S.s.test[u.id]); if (u >= 0) return Runner.test(u); const w = o.list.find(x => x.lv < 3); w ? Runner.lesson(w.L, w.lv + 1) : review(true); }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a !== 'gloss') $('#toast').classList.remove('on'); const d = b.dataset; if (TK && d.a.startsWith('t-')) { Talk.act(d.a.slice(2), d); return; }
  switch (d.a) {
    case 'tab': go(d.t); break; case 'lang': langSheet(); break; case 'hello': Voice.say(LANG.hello, S.s.set.rate).then(r => { if (r === 'mute') toast('소리가 나오지 않아요. 다른 목소리를 골라 보세요.'); }); break; case 'stop': stopSheet(d.id); break; case 'review': review(); break; case 'extra': review(true); break; case 'cont': cont(); break;
    case 'tip': { const u = COURSE.units[d.u]; modal(`<h2>${esc(u.tip[0])}</h2><p>${esc(u.tip[1])}</p><p class="eg" ${LN}>${JA ? u.tip[2].split(/([가-힣][^/]*)/).map(x => /[가-힣]/.test(x) ? `<span lang="ko">${esc(x)}</span>` : T(x) + (x.includes("/") ? " " : "")).join(" ") : esc(u.tip[2])}</p><div class="acts"><button class="main" data-m="x">알겠어요</button></div>`); break; }
    case 'test': { const ui = +d.u, u = COURSE.units[ui]; ask(esc(u.t) + ' 시험', '열 문제 중 여덟 문제를 맞히면 다음 단원이 열려요. 틀려도 다시 볼 수 있어요.', '시험 보기', () => Runner.test(ui)); break; }
    case 'sec': sec = +d.i; render(); scrollTo(0, 0); $(`.secs [data-i="${sec}"]`)?.focus({ preventScroll: true }); break;
    case 'place': ask('배치 시험을 볼까요?', `많아야 ${3 * Math.ceil(Math.log2(COURSE.units.length + 1))}문제예요. 모르는 문제는 찍지 말고 「모르겠어요」를 눌러 주세요. 점수나 복습 기록에는 남지 않아요.`, '시작하기', () => Runner.place()); break;
    case 'install': installer?.prompt(); installer = null; render(); break;
    case 'ep': openEp(d.id); break; case 'curtain': curtain(); break; case 'line': hearLine(+d.i); break; case 'subs': show.ko = !show.ko; redraw('.tog'); break; case 'nextline': stepEp(); break;
    case 'fillin': { const x = +d.i; if (x === 0) { show.pick = 0; Voice.fx('ok'); } else { show.tried.push(x); if (show.tried.length === 1) show.miss++; Voice.fx('no'); } stage(); break; }
    case 'reply': show.pick = +d.i; if (show.pick) show.miss++; Voice.fx(show.pick ? 'no' : 'ok'); stage(); break;
    case 'lines': { const ls = epOf(show.id).l.filter(x => typeof x === 'string').map(cue).filter(c => c.who === DRAMA.me && !/["-]/.test(c.en) && bare(c.en).split(' ').length < 13); Voice.stop(); Runner.drama(show.id, ls.map(c => [bare(c.en), c.ko]).slice(0, 7)); break; }
    case 'book': openBook(d.id); break; case 'shelf': Voice.stop(); book = null; render(); scrollTo(0, 0); break; case 'again': openBook(book.id); break;
    case 'cut': case 'ko': book[d.a] = !book[d.a]; redraw(`[data-a=${d.a}]`); break;
    case 'listen': Voice.read(plain(READING.find(x => x.id === book.id)), S.s.set.rate); break;
    case 'gloss': { const p = READING.find(x => x.id === book.id), id = 'g:' + p.id + ':' + d.w; if (!book.saved.includes(d.w)) { book.saved.push(d.w); S.addWord(id); } if (Voice.can) Voice.say(d.w, S.s.set.rate); toastWord(d.w, p.g[d.w]); break; }
    case 'quiz': { Voice.stop(); const n = count(READING.find(x => x.id === book.id)), m = (Date.now() - book.t0) / 6e4, w = Math.round(n / m); book.wpm = w >= 20 && w <= (JA ? 900 : 400) ? w : 0; book.step = 'quiz'; render(); $('.rq').scrollIntoView({ block: 'start' }); $('.rq h2').focus({ preventScroll: true }); break; }
    case 'ans': { const p = READING.find(x => x.id === book.id); book.pick = +d.i; book.ev = p.q[book.q][2]; if (!book.pick) book.ok++; Voice.fx(book.pick ? 'no' : 'ok'); redraw('[data-a=nextq]'); $('.why').scrollIntoView({ block: 'nearest' }); break; }
    case 'nextq': { const p = READING.find(x => x.id === book.id); book.pick = null; book.ev = null; if (++book.q < p.q.length) { redraw('.rq h2'); } else { book.xp = S.s.read[p.id] ? 5 : 15; book.step = 'done'; S.raise('read', p.id, book.ok + 1); S.bump({ xp: book.xp, read: 1, n: p.q.length, ok: book.ok }); Voice.fx('win'); render(); scrollTo(0, 0); } break; }
    case 'speak': Voice.say(E.item(ix, d.id).en, S.s.set.rate); break; case 'wall': wordAll = !wordAll; render(); break;
    case 'set': { const v = { true: true, false: false }[d.v] ?? (isNaN(d.v) ? d.v : +d.v); if (d.k === 'hangul') { S.ls.set('malnaru:hangul', v ? '1' : '0'); render(); } else if (d.k === 'ruby') { S.ls.set('malnaru:ruby', v ? '1' : '0'); setRuby(); render(); } else if (d.k === 'theme') { S.ls.set('malnaru:theme', v); theme(); render(); } else S.setting(d.k, v); $(`[data-k="${d.k}"][data-v="${d.v}"]`)?.focus({ preventScroll: true }); break; }
    case 'connect': { const g = $('#gid'); if (g) S.ls.set('malnaru:gid', g.value.trim()); Sync.connect(); break; } case 'syncnow': Sync.now(); break;
    case 'unlink': ask('구글 드라이브 연결을 끊을까요?', '이 기기의 기록은 그대로 남고, 드라이브에 저장된 기록도 지우지 않아요.', '연결 끊기', Sync.disconnect); break;
    case 'export': if (inClaude) navigator.clipboard.writeText(S.export()).then(() => toast('기록을 복사했어요. 메모장에 붙여 .json 파일로 저장해 두세요.'), () => toast('복사하지 못했어요.')); else { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([S.export()], { type: 'application/json' })); a.href = u; a.download = `malnaru-${LANG.id}-${E.dayKey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); } break;
    case 'reset': ask('기록을 모두 지울까요?', LANG.title + ' 기록만 지워요. 연결된 모든 기기에서 진도와 복습 기록이 사라지고, 되돌릴 수 없어요.', '모두 지우기', () => { S.reset(); render(); toast('처음 상태로 돌아왔어요.'); }); break;
  }
});
function toastWord(w, ko) { const e = $('#toast'); e.innerHTML = `<b ${LN}>${T(w)}</b> ${esc(ko)}`; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 4500); }
function redraw(focus) { const y = scrollY; render(); scrollTo(0, y); $(focus)?.focus({ preventScroll: true }); }
main.addEventListener('input', e => { if (e.target.id === 'wq') { wordQ = e.target.value; $('#wl').innerHTML = wordList(); } });
main.addEventListener('change', async e => { if (e.target.id === 'vs') { Voice.choose(e.target.value); Voice.say(LANG.hello, S.s.set.rate); return; } if (e.target.id !== 'imp') return; const f = e.target.files[0]; if (!f) return; let ok = false, other = false; try { const x = JSON.parse(await f.text()); other = !S.fits(x); ok = !other && S.absorb(x); } catch {} toast(other ? '다른 과정의 기록이에요. 그 과정으로 바꾼 뒤 불러와 주세요.' : ok ? '기록을 불러와 지금 기록과 합쳤어요.' : '말나루 기록 파일이 아니에요.'); if (ok) Sync.now(); e.target.value = ''; });
const theme = () => { if (inClaude) return; const t = S.ls.get('malnaru:theme') || 'auto'; t === 'auto' ? document.documentElement.removeAttribute('data-theme') : document.documentElement.setAttribute('data-theme', t); };
/* 다른 기기의 기록이 들어와도 입력 중이거나 글을 읽는 중이면 화면을 다시 그리지 않습니다. */
let q = 0; S.on(() => { cancelAnimationFrame(q); q = requestAnimationFrame(() => { if (!$('#run').hidden) return; if (book || show || TK && Talk.on || main.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) { nav(); side(); } else { const y = scrollY, f = document.activeElement?.dataset?.v != null ? `[data-k="${document.activeElement.dataset.k}"][data-v="${document.activeElement.dataset.v}"]` : null; render(); scrollTo(0, y); if (f) $(f)?.focus({ preventScroll: true }); } }); });
Sync.on(() => { side(); const s = $('#sync'); if (s && document.activeElement?.id !== 'gid') s.innerHTML = syncBox(); });
Runner.done = () => { scrolled = false; if (!show) sec = null; render(); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; if (tab === 'me') render(); });
addEventListener('appinstalled', () => { installer = null; if (tab === 'me') render(); });
window.App = { toast, ask, go, render, review };
addEventListener('hashchange', () => { const t = location.hash.slice(1); if (TABS.some(x => x[0] === t) && t !== tab) go(t); });
setRuby(); theme(); const h = location.hash.slice(1); if (TABS.some(x => x[0] === h)) tab = h;
render(); Runner.resume();
if ('serviceWorker' in navigator && !inClaude && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
