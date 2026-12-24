/* 일본어 회화 화면. 장면 하나를 네 걸음으로 익힙니다: 듣기, 따라 말하기, 바꿔 말하기, 역할 대화. */
(function () {
const E = Engine, A = Art, S = Store, $ = s => document.querySelector(s), esc = Runner.esc, T = s => LANG.html(s), JP = 'lang="ja"';
const STEPS = [['듣기', '대화를 듣고 무슨 이야기인지 알아봐요'], ['따라 말하기', '내 대사를 한 줄씩 듣고 그대로 말해요'], ['바꿔 말하기', '한 군데만 바꿔 네 가지로 말해요'], ['역할 대화', '일본어를 보지 않고 상대와 이야기해요']];
let t = null, ear = null, run = 0;
const L = x => { const [who, en, ko, alt] = x.split('|'); return { who, en, ko, ans: [en, ...(alt ? alt.split(';') : [])] }; };
const sc = id => TALK.scenes.find(x => x.id === id), num = s => TALK.scenes.indexOf(s) + 1, did = (id, k) => !!S.s.read[id + '.' + k], steps = id => [1, 2, 3, 4].filter(k => did(id, k)).length;
const lesson = id => { for (const u of TALK.themes) { const i = u.l.findIndex(x => x.id === id); if (i >= 0) return u.id + '.' + i; } };
const hangul = () => S.ls.get('malnaru:hangul') !== '0', speaks = () => S.s.set.speak && Voice.mic;
const nextStep = id => [1, 2, 3, 4].find(k => !did(id, k)) || 4, upcoming = () => TALK.scenes.find(s => steps(s.id) < 4) || TALK.scenes[0];
const lamps = n => `<span class="lamps" role="img" aria-label="네 걸음 중 ${n}걸음 마침">${[1, 2, 3, 4].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const cards = () => { const s = sc(t.id); return t.step === 2 ? s.l.map((x, i) => ({ ...L(x), i })).filter(x => x.who === 'B') : TALK.fill(s.v).map((x, i) => { const [en, ko] = x.split('|'); return { en, ko, ans: [en], slot: s.v.x[i].split('=')[0] }; }); };

/* ---------- 목록 ---------- */
function home() {
  const s = upcoming(), all = TALK.scenes.every(x => steps(x.id) === 4), due = E.dueList(S.s.box, Runner.index).length;
  return `<div class="page talkhome"><section class="hero">${A.boat('joy', 'float')}<div><h1>${all ? '모든 장면을 해냈어요' : esc(s.t)}</h1><p>${all ? '마음에 드는 장면을 골라 다시 이야기해요.' : `${esc(s.at)}. ${steps(s.id) ? `다음은 「${STEPS[nextStep(s.id) - 1][0]}」이에요.` : ''}`}</p><button class="main" data-a="t-open" data-id="${s.id}">${steps(s.id) && !all ? '이어서 하기' : '대화 시작하기'}</button></div></section>
  ${due ? `<button class="soft duerow" data-a="review">복습할 표현 ${due}개</button>` : ''}
  ${TALK.themes.map(u => `<h2>${esc(u.t)}</h2><p class="lead">${esc(u.goal)}</p><ol class="eps">${u.l.map(x => { const n = steps(x.id); return `<li><button data-a="t-open" data-id="${x.id}" class="${x === s && !all ? 'next' : ''}"><i>${num(x)}</i><span><b>${esc(x.t)}</b><small>${esc(x.at)}</small></span>${lamps(n)}</button></li>`; }).join('')}</ol>`).join('')}</div>`;
}
/* ---------- 장면 ---------- */
const bar = (s, p) => `<header><div class="wrap"><button class="ghost" data-a="${t.step ? 't-menu' : 't-home'}" aria-label="${t.step ? '장면 소개로' : '장면 목록으로'}">${A.icon('x')}</button><div><h1>${esc(s.t)}</h1><p>${t.step ? STEPS[t.step - 1][0] + (t.swap ? ', 역할 바꿈' : '') : esc(s.at)}</p></div>${t.step ? `<button class="tog" data-a="t-hg" aria-pressed="${hangul()}">한글 발음</button>` : ''}</div><i class="epbar"><b style="width:${p}%"></b></i></header>`;
const say2 = en => hangul() ? `<span class="hg">${esc(LANG.hangul(en))}</span>` : '';
const bub = (s, l, i, isNew, me) => `<div class="bub ${me ? 'me' : ''} ${isNew ? 'new' : ''}"><span class="face" style="background:${me ? '#ffb59c' : '#a9dfea'}" aria-hidden="true">${(l.who === 'B' ? s.me : s.you)[0]}</span><div><small>${esc(l.who === 'B' ? s.me : s.you)}</small><button data-a="t-line" data-i="${i}" aria-label="다시 듣기"><span ${JP}>${T(l.en)}</span>${say2(l.en)}<em>${esc(l.ko)}</em></button></div></div>`;
function menu(s) {
  const w = s.w.map(x => x.split('=')), nx = nextStep(s.id);
  return `<article class="scene">${bar(s, 25 * steps(s.id))}<div class="talks"><ol class="eps steps">${STEPS.map(([a, b], i) => `<li><button data-a="t-step" data-k="${i + 1}" class="${i + 1 === nx && !did(s.id, 4) ? 'next' : ''}"><i>${i + 1}</i><span><b>${a}</b><small>${b}</small></span><em>${did(s.id, i + 1) ? '마쳤어요' : ''}</em></button></li>`).join('')}</ol>
  <h2>이 장면의 단어</h2><ul class="rows">${w.map(([en, ko]) => `<li>${Voice.can ? `<button class="say" data-a="t-word" data-w="${esc(en)}" aria-label="${esc(LANG.plain(en))} 듣기">${A.icon('sp')}</button>` : ''}<div><b ${JP}>${T(en)}</b><span>${hangul() ? esc(LANG.hangul(en)) + ', ' : ''}${esc(ko)}</span></div></li>`).join('')}</ul><h2>알아 두면 좋아요</h2><p>${esc(s.tip)}</p></div></article>`;
}
const typeBox = () => `<div class="typed"><label class="vh" for="tin">일본어로 쓰기</label><input id="tin" ${JP} autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="로마자로 쳐도 돼요" value="${esc(t.val || '')}"><button class="main" data-a="t-check">확인</button></div>`;
const micBox = () => `<button class="mic" data-a="t-mic">${A.icon('mic')}<span id="tm">${t.note || '누르고 말하기'}</span></button>`;
const heard = () => `<p class="heard" id="theard" role="status">${t.said ? '이렇게 들렸어요: ' + esc(t.said) : ''}</p>`;
/* 내가 말할 차례의 아래쪽. 마이크가 없거나 끄면 글로 답합니다. */
const turn = (l, showText) => `${t.typing ? typeBox() : micBox()}${heard()}<div class="acts mid">${speaks() ? `<button class="text" data-a="t-typing">${t.typing ? '말로 답하기' : '글로 답하기'}</button>` : ''}${showText ? '' : t.hint < 2 ? `<button class="text" data-a="t-hint">${t.hint ? '정답 보기' : '힌트 보기'}</button>` : ''}<button class="text" data-a="t-pass">넘어가기</button></div>`;
function card(s) {
  const c = cards(), l = c[t.i], open = t.step === 2 || t.hint === 2 || t.ok, prev = t.step === 2 && l.i ? L(s.l[l.i - 1]) : null, marks = t.words && !t.ok;
  const text = open ? `<strong ${JP}>${marks ? t.words.map(([w, y]) => y ? T(w) : `<mark>${T(w)}</mark>`).join('') : T(l.en)}</strong>${say2(l.en)}` : `<strong ${JP}>${T(s.v.p).replace('{}', '<u class="slot2">&nbsp;</u>')}</strong>${t.hint ? `<span class="hint2">넣을 말: <b ${JP}>${T(l.slot)}</b>${hangul() ? ` (${esc(LANG.hangul(l.slot))})` : ''}</span>` : ''}`;
  return `<article class="scene">${bar(s, 100 * t.i / c.length)}<div class="talks">${prev && prev.who === 'A' ? bub(s, prev, l.i - 1, false, false) : ''}<section class="saycard ${t.ok ? 'good' : ''}"><small>${c.length}개 중 ${t.i + 1}번째</small><p class="kq">${esc(l.ko)}</p>${text}${open && Voice.can ? `<div class="acts mid"><button class="soft" data-a="t-hear">${A.icon('sp')}듣기</button><button class="soft" data-a="t-slow">천천히</button></div>` : ''}</section></div>
  <footer id="cue">${t.ok ? `<h2 class="yes">${t.ok === 'pass' ? '괜찮아요, 다음에 또 만나요' : '잘했어요!'}</h2>${heard()}<button class="main wide" data-a="t-go">계속</button>` : t.step === 2 && !speaks() ? '<button class="main wide" data-a="t-self">따라 말했어요</button>' : turn(l, open)}</footer></article>`;
}
function chat(s) {
  const mine = t.swap ? 'A' : 'B', n = s.l.length, l = t.i < n ? L(s.l[t.i]) : null, wait = t.step === 4 && l && l.who === mine && !t.ok, upto = Math.min(n - 1, wait ? t.i - 1 : t.i);
  const list = s.l.slice(0, upto + 1).map((x, i) => bub(s, L(x), i, i === upto, L(x).who === mine)).join(''); let foot;
  if (t.quiz) { const [q, ...o] = s.q; foot = `<h2>${esc(q)}</h2><div class="opts one">${t.order.map(x => `<button class="opt ${t.pick != null && x === 0 ? 'right' : t.pick === x ? 'wrong' : ''}" data-a="t-ans" data-i="${x}" ${t.pick != null ? 'disabled' : ''}><span>${esc(o[x])}</span></button>`).join('')}</div>${t.pick != null ? `<div class="why" role="status"><b>${t.pick ? '아쉬워요' : '맞았어요'}</b><p>정답은 「${esc(o[0])}」이에요.</p></div><button class="main wide" data-a="t-finish">계속</button>` : ''}`; }
  else if (wait) foot = `<section class="saycard mineturn"><small>내 차례예요</small><p class="kq">${esc(l.ko)}</p>${t.hint === 1 ? `<span class="hint2">첫마디: <b ${JP}>${T(l.en.split(' ')[0])}</b> (${esc(LANG.hangul(l.en.split(' ')[0]))})</span>` : t.hint === 2 ? `<strong ${JP}>${T(l.en)}</strong><span class="hg">${esc(LANG.hangul(l.en))}</span>` : ''}</section>${turn(l, false)}`;
  else if (t.ok) foot = `<h2 class="yes" tabindex="-1">${t.ok === 'pass' ? '괜찮아요, 이어 가요' : '통했어요!'}</h2>${heard()}<button class="main wide" data-a="t-go">계속</button>`;
  else foot = `<div class="acts mid">${t.step === 1 && Voice.can ? `<button class="soft" data-a="t-auto">${t.auto ? '잠깐 멈추기' : '이어 듣기'}</button>` : ''}<button class="main" data-a="t-go">다음</button></div>`;
  return `<article class="scene">${bar(s, 100 * (t.quiz ? 1 : t.i / n))}<div class="talks">${list || '<p class="lead">먼저 말을 걸어 보세요.</p>'}</div><footer id="cue">${foot}</footer></article>`;
}
function done(s) {
  const nx = nextStep(s.id), all = steps(s.id) === 4, up = upcoming();
  return `<article class="scene">${bar(s, 100)}<div class="talks"><section class="epend">${A.boat('joy', 'hop')}<h2 tabindex="-1">${t.step === 4 ? '대화를 끝까지 이어 갔어요!' : `「${STEPS[t.step - 1][0]}」를 마쳤어요`}</h2><p>${t.xp}점을 얻었어요.${t.step > 2 ? ` ${t.total}번 가운데 ${t.right}번을 힌트 없이 말했어요.` : ''}</p>${lamps(steps(s.id))}<div class="acts mid"><button class="soft" data-a="t-home">목록으로</button>${t.step === 4 ? `<button class="soft" data-a="t-swap">${t.swap ? '다시 내 역할로' : '역할 바꿔 하기'}</button>` : ''}${!all ? `<button class="main" data-a="t-step" data-k="${nx}">${STEPS[nx - 1][0]}</button>` : up.id !== s.id && steps(up.id) < 4 ? `<button class="main" data-a="t-open" data-id="${up.id}">다음 장면</button>` : ''}</div></section></div></article>`;
}
function view() { if (!t) return home(); const s = sc(t.id); return !t.step ? menu(s) : t.done ? done(s) : t.step === 2 || t.step === 3 ? card(s) : chat(s); }

/* ---------- 움직임 ---------- */
function draw(focus) {
  const typing = document.activeElement?.id === 'tin'; App.render(); const c = $('#cue'); if (c && t.step !== 2 && t.step !== 3) c.scrollIntoView({ block: 'end' });
  const f = typing && $('#tin') || $(focus || '#cue .mic, #cue #tin, #cue .main, #cue .opt:not(:disabled), .epend h2'); f?.focus({ preventScroll: true });
}
const hush = () => { run++; ear?.cancel(); ear = null; Voice.stop(); };
const voice = (l, rate) => Voice.say(l.en, rate || S.s.set.rate, l.who === 'A' ? 1.12 : 1, l.who === 'A');
const turnOver = () => Object.assign(t, { hint: 0, tries: 0, ok: null, said: '', words: null, note: '', val: '' });
function open(id) { hush(); t = { id, step: 0 }; App.render(); scrollTo(0, 0); }
function start(k, swap = false) { hush(); t = { id: t.id, step: k, i: 0, swap, right: 0, total: 0, auto: true, typing: !speaks() }; turnOver(); App.render(); scrollTo(0, 0); draw(); sound(); }
/* 지금 줄의 소리를 냅니다. 듣기에서는 끝나면 다음 줄로 저절로 넘어갑니다. */
async function sound() {
  const me = ++run, s = sc(t.id); if (!Voice.can) { t.auto = false; return; }
  if (t.step === 2) { voice(cards()[t.i]); return; } if (t.step === 3) return;
  const l = L(s.l[t.i]), mine = t.step === 4 && l.who === (t.swap ? 'A' : 'B'); if (mine) return;
  const r = await voice(l); if (me !== run || !t) return;
  if (r === 'mute') { t.auto = false; App.toast('소리가 나오지 않아요. 기기 음량을 확인하거나 「다음」으로 읽어 가요.'); draw(); return; }
  if (r !== 'done' || (t.step === 1 && !t.auto)) return;
  await new Promise(x => setTimeout(x, 450)); if (me === run && t) go();
}
function go() {
  hush(); const s = sc(t.id), n = t.step === 2 || t.step === 3 ? cards().length : s.l.length; turnOver();
  if (t.i + 1 < n) { t.i++; draw(); sound(); return; }
  if (t.step === 1) { t.quiz = true; t.pick = null; t.order = E.shuffle([0, 1, 2]); draw(); return; }
  finish();
}
function finish() {
  hush(); const first = !did(t.id, t.step), perf = t.step === 4 && t.total && t.right === t.total; t.xp = (first ? [5, 10, 10, 15] : [2, 5, 5, 10])[t.step - 1]; t.done = true;
  if (t.step === 1 && first) sc(t.id).w.forEach(w => S.grade('w:' + w.split('=')[0], true));
  S.raise('read', t.id + '.' + t.step, 1); S.raise('les', lesson(t.id), steps(t.id));
  S.bump({ xp: t.xp, les: 1, perf: perf ? 1 : 0, n: t.step === 1 ? 1 : t.total, ok: t.step === 1 ? +(t.pick === 0) : t.right }); Voice.fx('win'); draw('.epend h2'); scrollTo(0, 0);
}
const now = () => t.step === 2 || t.step === 3 ? cards()[t.i] : L(sc(t.id).l[t.i]);
/* 답을 받아들입니다. 힌트를 정답까지 봤거나 넘어갔으면 내일 다시 묻습니다. */
function settle(kind) {
  const l = now(); hush(); t.ok = kind; t.total++; const clean = kind === 'ok' && t.hint === 0 && t.tries < 3; if (clean) t.right++;
  if (t.step > 2 && Runner.index.sents['s:' + l.en]) S.grade('s:' + l.en, kind === 'ok' && t.hint < 2); Voice.fx(kind === 'ok' ? 'ok' : 'tap'); draw(); if (t.step > 2) voice(l);
}
function miss(said, words) { t.said = said; t.words = words; t.tries++; t.note = t.step === 2 ? '표시된 말을 또렷하게, 한 번 더' : '조금 달라요. 한 번 더'; if (t.step !== 2 && t.tries >= 2 && t.hint < 2) t.hint = t.tries >= 3 ? 2 : Math.max(1, t.hint); Voice.fx('no'); draw(); }
async function mic() {
  if (ear) { ear.stop(); return; } run++; Voice.stop(); const l = now(), me = t, at = t.i, b = $('[data-a=t-mic]'), tx = $('#tm');
  const e = ear = Voice.listen(() => { tx.textContent = '듣고 있어요'; b.classList.add('on'); }), h = await e; if (ear === e) ear = null;
  if (t !== me || t.i !== at || t.ok || h === 'cancel') return;
  if (h === 'blocked') { t.typing = true; App.toast('이 기기에서는 말하기 인식을 쓸 수 없어 글로 답해요.'); draw(); return; }
  if (!h.length) { t.note = '잘 안 들렸어요. 다시 누르기'; draw(); return; }
  const best = h.flatMap(x => l.ans.map(a => ({ said: x, a, ...LANG.spoken(x, a) }))).sort((a, b) => b.rate - a.rate)[0];
  if (best.rate >= LANG.pass && (t.step !== 3 || LANG.spoken(best.said, l.slot).rate >= .5)) { t.said = best.said; settle('ok'); } else miss(best.said, LANG.spoken(best.said, l.en).words);
}
function check() { const v = $('#tin').value.trim(), l = now(); if (!v) return; t.val = v; if (E.check(v, l.ans).ok) settle('ok'); else { miss('', LANG.diff(v, l.en)); App.toast('조금 달라요. 힌트를 보고 다시 써 볼까요?'); } }
function act(k, d) {
  switch (k) {
    case 'open': open(d.id); break; case 'home': close(); App.render(); scrollTo(0, 0); break; case 'menu': open(t.id); break; case 'step': start(+d.k); break; case 'swap': start(4, !t.swap); break;
    case 'word': hush(); Voice.say(d.w, S.s.set.rate); break;
    case 'line': { run++; ear?.cancel(); if (t.step === 1) t.auto = false; voice(L(sc(t.id).l[+d.i])); if (t.step === 1) draw(`[data-a=t-line][data-i="${d.i}"]`); break; }
    case 'hear': case 'slow': ear?.cancel(); run++; Voice.say(now().en, k === 'slow' ? .65 : S.s.set.rate); break;
    case 'auto': t.auto = !t.auto; if (t.auto) { draw('[data-a=t-auto]'); sound(); } else { hush(); draw('[data-a=t-auto]'); } break;
    case 'go': go(); break; case 'self': go(); break; case 'mic': mic(); break; case 'check': check(); break;
    case 'typing': hush(); t.typing = !t.typing; t.note = ''; draw(t.typing ? '#tin' : '.mic'); break;
    case 'hint': ear?.cancel(); t.hint++; if (t.hint === 2) voice(now()); draw(); break;
    case 'pass': t.hint = 2; settle('pass'); break;
    case 'ans': t.pick = +d.i; Voice.fx(t.pick ? 'no' : 'ok'); draw(); break; case 'finish': finish(); break;
    case 'hg': S.ls.set('malnaru:hangul', hangul() ? '0' : '1'); draw('.tog'); break;
  }
}
function close() { hush(); t = null; }
document.addEventListener('input', e => { if (e.target.id !== 'tin') return; const a = e.target; if (!e.isComposing && /[a-z]/i.test(a.value) && a.selectionStart === a.value.length) a.value = LANG.toKana(a.value, false); if (t) t.val = a.value; });
document.addEventListener('keydown', e => { if (e.target.id === 'tin' && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); check(); } else if (e.key === 'Escape' && t && $('#run').hidden && !$('#sheet').open) act(t.step ? 'menu' : 'home', {}); });
window.Talk = { get on() { return !!t; }, get state() { return t; }, view, act, close, hangul, count: n => TALK.scenes.filter(s => steps(s.id) >= n).length, next() { const s = upcoming(); open(s.id); start(nextStep(s.id)); } };
})();
