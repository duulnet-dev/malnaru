/* 문제 풀이 화면. R은 순수한 JSON이라 새로 고쳐도 이어집니다. */
(function () {
const E = Engine, A = Art, $ = s => document.querySelector(s), box = $('#run');
const T = s => LANG.html(s), JA = LANG.code === 'ja', LN = `lang="${LANG.code}"`, RUN = 'malnaru:run' + (JA ? ':' + LANG.id : ''), QUIET = ['say', 'trace'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let R = null, ix = null, sel = null, fb = null, mt = null, hearing = null, onEnd = () => {};
const rate = () => Store.s.set.rate, q = () => R.qs[R.i];
const TITLE = { mean: '무슨 뜻일까요?', hearWord: '들리는 단어의 뜻을 골라요', pick: LANG.name + '로 어떻게 말할까요?', sent: '문장의 뜻을 골라요', build: LANG.name + ' 문장을 만들어요', hear: '들리는 대로 문장을 만들어요', blank: '빈칸에 들어갈 말을 골라요', fill: '빈칸을 직접 채워요', write: LANG.name + '로 써 보세요', dict: '들리는 대로 써 보세요', match: '짝을 찾아 눌러요', say: '소리 내어 말해 보세요', tell: LANG.name + '로 말해 보세요', trace: '손가락이나 마우스로 따라 써요', read: '어떻게 읽을까요?', hearKana: '들리는 글자를 골라요' };
const KANA = { mean: '어떻게 읽을까요?', pick: '어느 글자일까요?', build: '글자를 이어 낱말을 만들어요', hear: '들리는 대로 글자를 이어요', write: '가나로 써 보세요' };
const title = k => k.kana && KANA[k.type] || TITLE[k.type];
const PRAISE = ['물살 탔어요!', '좋아요, 그대로!', '정확해요!', '순풍이에요!'];
const keep = () => Store.ls.set(RUN, JSON.stringify({ at: Date.now(), R }));
const spk = (cls = '') => `<button class="say ${cls}" data-r="say" aria-label="듣기">${A.icon('sp')}</button>`;
const ears = `<div class="ears">${spk('big')}<button class="slow" data-r="slow">천천히 듣기</button></div>`;
const bubble = (t, m = 'calm') => `<div class="talk">${A.boat(m)}<p>${esc(t)}</p></div>`;

function body(k) {
  const opts = () => `<div class="opts ${k.type === 'sent' ? 'one' : ''}">${k.opts.map((o, i) => `<button class="opt" data-r="opt" data-i="${i}" aria-pressed="false"><kbd>${i + 1}</kbd><span${['pick', 'blank', 'hearKana'].includes(k.type) ? ' ' + LN : ''}>${['pick', 'blank', 'hearKana'].includes(k.type) ? T(o) : esc(o)}</span></button>`).join('')}</div>`;
  const tiles = `<div class="line" id="line" aria-label="만든 문장"></div><div class="bank" id="bank">${(k.tiles || []).map((t, i) => `<button class="tile" ${LN} data-r="tile" data-i="${i}">${T(t)}</button>`).join('')}</div>`;
  const area = `<label class="vh" for="ans">${LANG.name} 답</label><textarea id="ans" rows="3" ${LN} autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${LANG.type}"></textarea><p class="ro" id="ro" ${LN}></p>`;
  switch (k.type) {
    case 'hearKana': return ears + opts();
    case 'read': return `<div class="word"><strong ${LN}>${T(k.en)}</strong></div>${opts()}`;
    case 'trace': return `<div class="word">${Voice.can ? spk() : ''}<em>${esc(k.ko)}</em></div><div class="pad"><canvas id="pad" width="560" height="560" role="img" aria-label="${esc(k.en)} 따라 쓰는 곳"></canvas></div><p class="heard" id="heard" role="status"></p>`;
    case 'mean': return `<div class="word${k.kana ? ' kana' : ''}">${Voice.can ? spk() : ''}<strong ${LN}>${T(k.en)}</strong></div>${opts()}`;
    case 'hearWord': return ears + opts();
    case 'pick': return bubble(k.ko) + opts();
    case 'sent': return `<div class="word long">${Voice.can ? spk() : ''}<strong ${LN}>${T(k.en)}</strong></div>${opts()}`;
    case 'build': return bubble(k.ko) + tiles;
    case 'hear': return ears + tiles;
    case 'blank': return `${bubble(k.ko)}<p class="gap" ${LN}>${T(k.pre)}${LANG.sep}<b id="hole"></b>${T(k.post)}</p>${opts()}`;
    case 'fill': return `${bubble(k.ko)}<p class="gap" ${LN}>${T(k.pre)}${LANG.sep}<input id="ans" aria-label="빈칸" ${LN} autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${esc((JA ? LANG.read(k.word) : k.word)[0])}…" style="width:${JA ? Math.max(6, LANG.read(k.word).length * 2 + 4) : Math.max(5, k.word.length + 3)}ch">${T(k.post)}</p><p class="ro" id="ro" ${LN}></p>`;
    case 'write': return bubble(k.ko) + area;
    case 'dict': return ears + area;
    case 'match': return `<div class="pairs">${['L', 'R'].map(s => `<div>${k[s].map((t, i) => `<button class="opt" data-r="pair" data-s="${s}" data-i="${i}"${s === 'L' ? ' ' + LN : ''}><span>${s === 'L' ? T(t) : esc(t)}</span></button>`).join('')}</div>`).join('')}</div>`;
    case 'tell': return `${bubble(k.ko)}<button class="mic" data-r="mic">${A.icon('mic')}<span id="mict">누르고 말하기</span></button><p class="heard" id="heard" role="status"></p>`;
    case 'say': return `<div class="word long">${Voice.can ? spk() : ''}<strong ${LN} id="spoken">${T(k.en)}</strong><em>${esc(k.ko)}</em></div><button class="mic" data-r="mic">${A.icon('mic')}<span id="mict">누르고 말하기</span></button><p class="heard" id="heard" role="status"></p>`;
  }
}
function draw() {
  const k = q(); sel = null; fb = null; mt = { L: null, R: null, done: [], bad: [] };
  const p = Math.round(100 * R.done / R.total), again = R.i >= R.total;
  box.innerHTML = `<header class="bar"><button class="ghost" data-r="quit" aria-label="레슨 닫기">${A.icon('x')}</button><div class="prog" role="progressbar" aria-label="진행" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}"><i style="width:${p}%"></i><span style="left:${p}%">${A.boat()}</span></div></header>
  <section class="q ${k.type}"><h1 tabindex="-1">${title(k)}</h1>${again ? '<p class="again">아까 틀린 문제예요. 한 번 더 해 봐요.</p>' : ''}${body(k)}</section>
  <footer class="foot" id="foot">${foot(k)}</footer>`;
  if (['mean', 'sent', 'hearWord', 'hear', 'dict', 'say', 'hearKana', 'trace'].includes(k.type)) Voice.say(k.en, rate());
  if (k.type === 'trace') pad(k);
  const a = $('#ans'); if (a) a.focus({ preventScroll: true }); else box.querySelector('h1').focus({ preventScroll: true });
  keep();
}
const foot = k => k.type === 'match' ? '<p class="hint">' + (q().pairs.some(p => /\(/.test(p[1])) && JA ? '글자와 소리를' : LANG.name + '와 뜻을') + ' 하나씩 눌러 짝지어요.</p>' : `${k.type === 'trace' ? '<button class="text" data-r="notrace">넘어가기</button><button class="soft" data-r="wipe">지우기</button>' : ['hear', 'dict', 'hearWord', 'hearKana'].includes(k.type) ? '<button class="text" data-r="noear">지금은 못 들어요</button>' : k.type === 'tell' ? '<button class="text" data-r="nosay">지금은 못 말해요</button><button class="text" data-r="skip">모르겠어요</button>' : k.type === 'say' ? '<button class="text" data-r="nosay">지금은 못 말해요</button>' : '<button class="text" data-r="skip">모르겠어요</button>'}<button class="main" id="go" data-r="check" disabled>확인</button>`;
const val = () => { const k = q(); if (k.type === 'trace') return ink?.good ? 'ok' : ''; if (k.opts) return sel == null ? '' : k.opts[sel]; if (k.tiles) return [...document.querySelectorAll('#line .tile')].map(b => k.tiles[b.dataset.i]).join(' '); return $('#ans')?.value.trim() || ''; };
const ready = () => { const g = $('#go'); if (g) g.disabled = !val(); };

function judge(skip) {
  const k = q(), v = skip ? '' : val(); let r;
  if (k.type === 'trace') r = { ok: !skip, typo: [] }; else if (k.opts) r = { ok: v === k.a, typo: [] }; else r = E.check(v, k.ans, ix.known, ['hear', 'dict', 'fill'].includes(k.type));
  finish(r.ok, { v, typo: r.typo });
}
function finish(ok, { v = '', typo = [], soft = false } = {}) {
  const k = q(); if (fb) return; Voice.fx(ok ? 'ok' : 'no'); Voice.stop();
  const first = !(k.id in R.first), kind = k.type;
  if (first && !QUIET.includes(kind)) { R.first[k.id] = ok; R.n++; if (ok) R.ok++; if (R.kind !== 'place' && E.item(ix, k.id)) Store.grade(k.id, ok); }
  else if (!QUIET.includes(kind) && R.i < R.total) { R.n++; if (ok) R.ok++; }
  R.combo = ok ? R.combo + 1 : 0; R.best = Math.max(R.best, R.combo);
  if (R.kind === 'place' && ok) R.hit++;
  const re = !ok && R.kind !== 'test' && R.kind !== 'place' && !soft;
  if (re) R.qs.push({ ...k }); if (!re) R.done++;
  if (!ok && !R.miss.some(m => m[0] === k.en)) R.miss.push([k.en, k.ko]);
  fb = { ok, re, first, counted: R.i < R.total };
  const showEn = !(kind === 'mean' || kind === 'hearWord') , wrote = !ok && v && ['write', 'dict', 'build', 'hear'].includes(kind);
  const best = k.ans ? k.ans[0] : k.en, ans = kind === 'fill' || kind === 'blank' ? k.en : showEn ? best : k.en;
  const line = wrote ? E.diff(v, ans).map(([w, y]) => y ? T(w) : `<mark>${T(w)}</mark>`).join(LANG.sep) : T(ans);
  box.querySelectorAll('.opt').forEach(b => { b.disabled = true; if (k.opts) { if (k.opts[b.dataset.i] === k.a) b.classList.add('right'); else if (+b.dataset.i === sel) b.classList.add('wrong'); } });
  box.querySelectorAll('.tile,#ans,.mic').forEach(b => { b.disabled = true; });
  box.querySelectorAll('.q .boat').forEach(b => { b.outerHTML = A.boat(ok ? 'joy' : 'oops', 'hop'); });
  const head = ok ? (R.combo > 0 && R.combo % 5 === 0 ? `${R.combo}개 연속 정답!` : typo.length ? JA ? '맞았어요, 조사 글자만 살짝!' : '맞았어요, 철자만 살짝!' : PRAISE[(R.i + R.done) % PRAISE.length]) : soft ? '괜찮아요, 넘어가요' : '정답을 보고 가요';
  $('#foot').outerHTML = `<footer class="foot fb ${ok ? 'good' : 'bad'}" id="foot"><div role="status"><h2>${head}</h2><p class="en" ${LN}>${line}</p><p>${esc(k.ko)}</p>${typo.length ? `<p>바른 철자: <b ${LN}>${typo.map(esc).join(', ')}</b></p>` : ''}</div><div class="acts">${wrote && kind !== 'dict' && kind !== 'hear' ? '<button class="text" data-r="mine">내 답도 맞아요</button>' : ''}${Voice.can ? spk() : ''}<button class="main" id="go" data-r="next">계속</button></div></footer>`;
  $('#go').focus({ preventScroll: true });
  if ((!['mean', 'sent', 'say', 'trace'].includes(kind) || kind === 'say' && !ok) && Voice.can) Voice.say(k.en, rate());
  const pg = box.querySelector('.prog'), p = Math.round(100 * R.done / R.total); pg.firstElementChild.style.width = p + '%'; pg.lastElementChild.style.left = p + '%';
}
/* 채점이 놓친 다른 표현이면 스스로 맞은 것으로 바꿉니다. */
function mine() { const k = q(); if (R.kind === 'place') { R.hit++; next(); return; } if (fb.re) { R.qs.pop(); R.done++; } if (fb.first || fb.counted) R.ok++; R.first[k.id] = true; R.miss = R.miss.filter(m => m[0] !== k.en); Store.grade(k.id, true); next(); }
function next() { Voice.stop(); hearing?.cancel(); R.i++;
  if (R.kind === 'place' && R.i >= R.qs.length) { R.p = E.placeNext(R.p, R.hit >= 2); R.hit = 0; if (R.p.lo < R.p.hi) R.qs.push(...E.placeSet(ix, E.placeUnit(R.p))); else { placed(); return; } }
  R.i >= R.qs.length ? end() : draw(); }
/* 배치 시험 결과: 앞 단원을 통과한 것으로 둘지 직접 고릅니다. */
function placed() {
  const n = R.p.lo, us = ix.course.units, u = us[n]; Store.ls.del(RUN); Voice.fx('win'); R = null;
  box.innerHTML = `<section class="end">${A.boat('joy', 'hop')}<h1 tabindex="-1">${!u ? '모든 단원을 통과했어요' : n ? `${n + 1}단원부터 시작하면 좋아요` : '첫 단원부터 차근차근 가요'}</h1><p>${!u ? '마지막 구간에서 마음껏 연습해요.' : `「${esc(u.t)}」 단원이 지금 실력에 맞아요.`}${n ? ' 앞 단원은 언제든 돌아가서 복습할 수 있어요.' : ''}</p><div class="acts mid">${n ? `<button class="soft" data-r="close">처음부터 할래요</button><button class="main" data-r="place" data-n="${n}">여기서 시작하기</button>` : '<button class="main" data-r="close">시작하기</button>'}</div></section>`;
  box.querySelector('h1').focus({ preventScroll: true }); box.scrollTop = 0;
}
function end() {
  Store.ls.del(RUN); const acc = R.n ? R.ok / R.n : 1, sec = Math.round((Date.now() - R.t0) / 1000), perfect = R.miss.length === 0, pass = R.kind !== 'test' || acc >= .8;
  let xp = 0;
  if (R.kind === 'lesson') xp = 10 + 2 * (R.lv - 1) + (perfect ? 5 : 0); if (R.kind === 'review') xp = Math.min(10, Math.max(3, R.total)); if (R.kind === 'test') xp = pass ? 20 : 5; if (R.kind === 'drama') xp = 5;
  const before = E.dayStat(Store.s, E.dayKey()).xp;
  Store.bump({ xp, les: R.kind === 'lesson' ? 1 : 0, perf: perfect ? 1 : 0, rev: R.kind === 'review' ? 1 : 0, n: R.n, ok: R.ok });
  if (R.kind === 'lesson') Store.raise('les', R.ref, Math.min(3, R.lv)); if (R.kind === 'test' && pass) Store.raise('test', R.ref, 1);
  const st = E.streak(Store.s), goal = Store.s.set.goal; Voice.fx(pass ? 'win' : 'no');
  box.innerHTML = `<section class="end ${pass ? '' : 'retry'}">${A.boat(pass ? 'joy' : 'oops', 'hop')}<h1 tabindex="-1">${!pass ? '조금만 더 연습해요' : R.kind === 'test' ? '다음 뱃길이 열렸어요!' : R.kind === 'drama' ? '대사가 입에 붙었어요!' : perfect ? '한 번도 안 틀렸어요!' : '나루를 건넜어요!'}</h1>
  <p>${!pass ? '열 문제 중 여덟 문제를 맞히면 통과예요. 틀린 문장은 복습에 넣어 뒀어요.' : before < goal && before + xp >= goal ? '오늘 목표를 채웠어요.' : `오늘 ${before + xp}점, 목표는 ${goal}점이에요.`}</p>
  <dl><div><dt>점수</dt><dd>+${xp}</dd></div><div><dt>정답률</dt><dd>${Math.round(acc * 100)}%</dd></div><div><dt>걸린 시간</dt><dd>${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}</dd></div><div><dt>연속 학습</dt><dd>${st.n}일</dd></div></dl>
  ${R.miss.length ? `<h2>다시 볼 표현</h2><ul>${R.miss.slice(0, 6).map(([a, b]) => `<li><b ${LN}>${T(a)}</b><span>${esc(b)}</span></li>`).join('')}</ul>` : ''}<button class="main" data-r="close">계속</button></section>`;
  box.querySelector('h1').focus({ preventScroll: true }); box.scrollTop = 0; R = null;
}
function close() { Voice.stop(); hearing?.cancel(); hearing = null; R = null; fb = null; Store.ls.del(RUN); box.hidden = true; box.innerHTML = ''; document.body.classList.remove('busy'); $('#app').inert = false; onEnd(); }
function open(r) { R = r; box.hidden = false; $('#app').inert = true; document.body.classList.add('busy'); draw(); }

/* 듣기나 말하기를 못 하는 상황이면 이번 레슨의 남은 문제를 글자 문제로 바꿉니다. */
function noEar() { const map = { hear: 'build', dict: 'write', hearWord: 'mean', hearKana: 'pick' }; R.qs = R.qs.map((k, i) => i >= R.i && map[k.type] ? E.make(ix, map[k.type], E.item(ix, k.id)) : k); Voice.stop(); draw(); }
function noSay() { R.qs = R.qs.map((k, i) => i >= R.i && k.type === 'tell' ? E.make(ix, 'build', E.item(ix, k.id)) : k); if (q().type === 'build') { hearing?.cancel(); hearing = null; draw(); return; } const rest = R.qs.slice(R.i).filter(k => k.type !== 'say'), cut = R.qs.slice(R.i, R.total).filter(k => k.type === 'say').length; R.qs = R.qs.slice(0, R.i).concat(rest); R.total -= cut; hearing?.cancel(); hearing = null; R.i >= R.qs.length ? end() : draw(); }
/* 스피커 단추: 마이크가 켜져 있으면 먼저 끄고 들려줍니다. */
async function play(r) { hearing?.cancel(); if (await Voice.say(q().en, r) === 'mute' && R) App.toast('소리가 나오지 않아요. 기기 음량과 브라우저 탭의 음소거를 확인해 주세요.'); }
async function mic() {
  if (hearing) { hearing.stop(); return; } Voice.stop(); const me = q(), t = $('#mict');
  hearing = Voice.listen(() => { t.textContent = '듣고 있어요'; box.querySelector('.mic')?.classList.add('on'); }); const h = await hearing; hearing = null;
  if (!R || q() !== me || fb) return; box.querySelector('.mic').classList.remove('on'); t.textContent = '누르고 말하기'; if (h === 'cancel') return;
  if (h === 'blocked') { App.toast('이 기기에서는 말하기 인식을 쓸 수 없어 건너뛰어요.'); noSay(); return; }
  if (!h.length) { t.textContent = '잘 안 들렸어요. 다시 누르기'; return; }
  const best = h.flatMap(x => (me.ans || [me.en]).map(a => ({ said: x, ...E.spoken(x, a) }))).sort((a, b) => b.rate - a.rate)[0];
  if (me.type === 'say') $('#spoken').innerHTML = best.words.map(([w, y]) => y ? T(w) : `<mark>${T(w)}</mark>`).join(LANG.sep);
  $('#heard').textContent = `이렇게 들렸어요: ${best.said}`; if (best.rate >= LANG.pass) finish(true); else if ((me.tries = (me.tries || 0) + 1) >= 3) finish(false, { soft: true }); else t.textContent = me.type === 'tell' ? '조금 달라요. 한 번 더' : '표시된 단어를 또렷하게, 한 번 더';
}
function pair(b) {
  const k = q(), s = b.dataset.s; if (mt.busy) return; Voice.fx('tap');
  box.querySelectorAll(`[data-s=${s}]`).forEach(x => x.classList.toggle('sel', x === b)); mt[s] = b; if (s === 'L') Voice.say(k.L[b.dataset.i], rate()); if (!mt.L || !mt.R) return;
  const l = mt.L, r = mt.R, en = k.L[l.dataset.i], hit = k.pairs.find(p => p[0] === en), ok = hit[1] === k.R[r.dataset.i]; mt.L = mt.R = null;
  [l, r].forEach(x => { x.classList.remove('sel'); x.classList.add(ok ? 'right' : 'wrong'); });
  if (ok) { Voice.fx('pair'); l.disabled = r.disabled = true; mt.done.push(en); if (mt.done.length === k.pairs.length) {
      k.pairs.forEach(p => { const bad = mt.bad.includes(p[0]); if (bad || !Store.s.box[p[2]]) Store.grade(p[2], !bad); if (bad && !R.miss.some(m => m[0] === p[0])) R.miss.push([p[0], p[1]]); });
      R.n++; if (!mt.bad.length) R.ok++; R.done++; const me = R; setTimeout(() => { if (R === me) next(); }, 650); } }
  else { Voice.fx('no'); mt.bad.push(en); mt.busy = true; setTimeout(() => { [l, r].forEach(x => x.classList.remove('wrong')); mt.busy = false; }, 550); }
}
box.addEventListener('click', e => {
  const b = e.target.closest('[data-r]'); if (!b) return; const k = R && q();
  switch (b.dataset.r) {
    case 'say': play(rate()); break; case 'slow': play(.7); break;
    case 'opt': choose(+b.dataset.i); break;
    case 'tile': { if (fb) return; Voice.fx('tap'); const line = $('#line');
      if (b.parentNode === line) { $('#bank').querySelector(`.slot[data-i="${b.dataset.i}"]`).replaceWith(b); } else { const s = document.createElement('span'); s.className = 'slot'; s.dataset.i = b.dataset.i; s.style.width = b.offsetWidth + 'px'; b.replaceWith(s); line.append(b); } b.focus({ preventScroll: true }); ready(); break; }
    case 'pair': pair(b); break; case 'mic': mic(); break; case 'check': judge(); break; case 'skip': judge(true); break; case 'next': next(); break; case 'mine': mine(); break;
    case 'noear': noEar(); break; case 'nosay': noSay(); break; case 'wipe': ink?.wipe(); break; case 'notrace': finish(false, { soft: true }); break; case 'place': ix.course.units.slice(0, +b.dataset.n).forEach(u => Store.raise('test', u.id, 1)); close(); break; case 'close': close(); break;
    case 'quit': if (R.kind === 'place') { App.ask('배치 시험을 그만둘까요?', '지금까지 푼 답은 저장하지 않아요.', '그만두기', close, '계속 풀기'); break; } App.ask('레슨을 그만둘까요?', '이번 레슨은 처음부터 다시 해야 해요. 푼 문제의 복습 기록은 남아요.', '그만두기', close, '계속 풀기'); break;
  }
});
function choose(i) { if (fb || !q().opts || i >= q().opts.length) return; sel = i; Voice.fx('tap'); box.querySelectorAll('.opt').forEach(b => { const y = +b.dataset.i === i; b.classList.toggle('sel', y); b.setAttribute('aria-pressed', y); }); const h = $('#hole'); if (h) h.innerHTML = T(q().opts[i]); if (q().type === 'pick' && !q().kana) Voice.say(q().opts[i], rate()); ready(); }
/* 로마자는 치는 대로 가나로 바꿉니다. 휴대폰 자판처럼 조합 중이면 아래에 미리 보여 줍니다. */
box.addEventListener('input', e => { const a = e.target, p = $('#ro');
  if (JA && a.id === 'ans') { if (!e.isComposing && /[a-z]/i.test(a.value) && a.selectionStart === a.value.length) a.value = LANG.toKana(a.value, false); if (p) p.textContent = /[ㄱ-힣]/.test(a.value) ? '한/영 키를 눌러 영문 자판으로 바꿔 주세요.' : /[a-z]/i.test(a.value) ? LANG.toKana(a.value) : ''; }
  ready(); });
/* 따라 쓰기: 옅은 글자를 얼마나 덮었고 얼마나 벗어났는지 봅니다. */
let ink = null;
function pad(k) {
  const c = $('#pad'), g = c.getContext('2d'), N = 560, css = getComputedStyle(document.body), size = k.en.length > 1 ? 270 : 440, strokes = []; let cur = null; ink = { good: false };
  const glyph = (x, col) => { x.fillStyle = col; x.font = `600 ${size}px "Klee One","IBM Plex Sans JP","Yu Kyokasho",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k.en, N / 2, N / 2 + 10); };
  const lines = (x, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; for (const s of strokes) { x.beginPath(); s.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); if (s.length === 1) x.lineTo(s[0][0] + .1, s[0][1]); x.stroke(); } };
  const paint = () => { if (!c.isConnected) return; g.clearRect(0, 0, N, N); g.strokeStyle = '#8fb3bd'; g.lineWidth = 3; g.setLineDash([12, 12]); g.beginPath(); g.moveTo(N / 2, 20); g.lineTo(N / 2, N - 20); g.moveTo(20, N / 2); g.lineTo(N - 20, N / 2); g.stroke(); g.setLineDash([]); g.globalAlpha = .28; glyph(g, css.color); g.globalAlpha = 1; lines(g, '#ff6238', 30); };
  const layer = f => { const o = document.createElement('canvas'); o.width = o.height = N; const x = o.getContext('2d', { willReadFrequently: true }); f(x); return x.getImageData(0, 0, N, N).data; };
  const judgeInk = () => { const G = layer(x => glyph(x, '#000')), F = layer(x => { glyph(x, '#000'); x.strokeStyle = '#000'; x.lineWidth = 62; x.lineJoin = 'round'; x.strokeText(k.en, N / 2, N / 2 + 10); }), I = layer(x => lines(x, '#000', 44)), T1 = layer(x => lines(x, '#000', 10)); let a = 0, b = 0, t = 0, out = 0;
    for (let i = 3; i < G.length; i += 16) { if (G[i] > 127) { a++; if (I[i] > 127) b++; } if (T1[i] > 127) { t++; if (F[i] < 128) out++; } } const cover = b / a, off = t ? out / t : 0; ink.good = cover > .76 && off < .25; $('#heard').textContent = ink.good ? '잘 썼어요!' : off >= .25 ? '선이 글자를 벗어났어요. 지우고 다시 써 볼까요?' : cover > .45 ? '조금만 더! 빈 곳을 마저 따라 써요.' : ''; ready(); };
  const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * N / r.width, (e.clientY - r.top) * N / r.height]; };
  c.onpointerdown = e => { if (fb) return; e.preventDefault(); c.setPointerCapture(e.pointerId); cur = [pos(e)]; strokes.push(cur); paint(); };
  c.onpointermove = e => { if (!cur || fb) return; const more = e.getCoalescedEvents?.() || []; (more.length ? more : [e]).forEach(v => cur.push(pos(v))); paint(); };
  c.onpointerup = c.onpointercancel = () => { if (cur) { cur = null; judgeInk(); } };
  ink.wipe = () => { strokes.length = 0; ink.good = false; $('#heard').textContent = ''; paint(); ready(); }; paint(); document.fonts?.load(`600 40px "Klee One"`, k.en).then(paint, () => {});
}
document.addEventListener('keydown', e => {
  if (!R || box.hidden || $('#sheet').open || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Enter') { if (e.repeat) { e.preventDefault(); return; } if (fb && !e.target.closest?.('.text')) { e.preventDefault(); next(); } else if (!fb && $('#go') && !$('#go').disabled && !e.target.closest?.('.text,.ghost')) { e.preventDefault(); judge(); } else if (e.target.id === 'ans') e.preventDefault(); }
  else if (/^[1-4]$/.test(e.key) && q().opts) choose(+e.key - 1);
  else if (e.key === 'Escape') box.querySelector('[data-r=quit]')?.click();
});
const fresh = (kind, qs, x = {}) => ({ kind, qs, i: 0, done: 0, total: qs.length, n: 0, ok: 0, combo: 0, best: 0, first: {}, miss: [], t0: Date.now(), ...x });
window.Runner = { esc, get index() { return ix; }, set index(v) { ix = v; }, set done(f) { onEnd = f; }, opts: () => ({ sound: Voice.can, speak: Store.s.set.speak && Voice.mic }),
  lesson(L, lv) { open(fresh('lesson', E.lesson(ix, L, lv, this.opts()), { ref: L.id, lv })); },
  test(ui) { open(fresh('test', E.unitTest(ix, ui, this.opts()), { ref: ix.course.units[ui].id })); },
  review(ids) { open(fresh('review', E.reviewSet(ix, ids, Store.s.box, this.opts()))); },
  place() { const p = E.placeStart(ix.course.units.length), r = fresh('place', E.placeSet(ix, E.placeUnit(p)), { p, hit: 0 }); r.total = 3 * Math.ceil(Math.log2(ix.course.units.length + 1)); open(r); },
  /* 드라마 대사 연습: 마이크를 쓸 수 있으면 말하고, 아니면 단어로 만듭니다. */
  drama(id, lines) { const o = this.opts(); open(fresh('drama', lines.map(([en, ko], i) => { const it = { id: 'd:' + id + i, en, ko, unit: 0, ans: [en] }; return E.make(ix, o.speak && i % 3 !== 2 ? 'say' : o.sound && i % 2 ? 'hear' : 'build', it); }), { ref: id })); },
  resume() { try { const o = JSON.parse(Store.ls.get(RUN)); if (o && Date.now() - o.at < 6e5 && o.R.i < o.R.qs.length) { o.R.t0 += Date.now() - o.at; open(o.R); return true; } } catch {} return false; } };
})();
