/* 소리: 문장 읽어 주기, 효과음, 말하기 인식 */
(function () {
let tts = null, voices = [], ctx = null, off = false, cur = 0, quiet = 0, keep = null; const mute = new Set();
const syn = window.speechSynthesis, inClaude = !!window.claude?.use;
const load = () => { voices = syn ? syn.getVoices().filter(v => LANG.re.test(v.lang)) : []; };
if (syn) { load(); syn.addEventListener?.('voiceschanged', load); }
if (inClaude) claude.use('tts').then(t => { tts = t; }).catch(() => {});
const VKEY = 'malnaru:voice:' + LANG.code, score = v => (Store.ls.get(VKEY) === v.voiceURI ? 99 : 0) + (/natural|neural|premium|enhanced/i.test(v.name) ? 6 : 0) + LANG.voices(v);
const ranked = () => voices.slice().sort((a, b) => (mute.has(a.voiceURI) - mute.has(b.voiceURI)) || score(b) - score(a));
const talking = on => document.body.classList.toggle('talking', on);
/* 멈춘 직후에 바로 말하면 소리가 빠지는 브라우저가 있어 잠깐 쉽니다. */
const hush = () => { if (!syn) return; if (syn.speaking || syn.pending) quiet = Date.now() + 90; syn.cancel(); };
/* 한 목소리로 읽습니다. 'done' 다 읽음, 'cut' 다른 소리나 멈춤으로 끊김, 'mute' 소리가 안 남 */
const speak = (text, rate, pitch, v, me) => new Promise(ok => {
  const u = keep = new SpeechSynthesisUtterance(text); let t = 0; const end = r => { clearTimeout(t); ok(me === cur ? r : 'cut'); };
  u.voice = v; u.lang = v.lang; u.rate = rate; u.pitch = pitch;
  u.onstart = () => { clearTimeout(t); if (me === cur) talking(true); }; u.onend = () => end('done');
  u.onerror = e => end(['interrupted', 'canceled', 'not-allowed'].includes(e.error) ? 'cut' : 'mute');
  t = setTimeout(() => end('mute'), 2500); syn.resume?.(); syn.speak(u);
});
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let noMic = false;
window.Voice = {
  get can() { return !off && (!!tts || voices.length > 0); },
  get list() { return ranked().map(v => [v.voiceURI, v.name]); }, choose(uri) { Store.ls.set(VKEY, uri); }, onVoices(f) { syn?.addEventListener?.('voiceschanged', f); },
  get mic() { return !!SR && !noMic; },
  /* 소리가 안 나면 다른 목소리로 바꿔 가며 읽고, 끝내 안 나면 'mute'를 돌려줍니다. */
  async say(text, rate = 1, pitch = 1, other = false) {
    const me = ++cur; talking(false); text = LANG.say(text);
    if (tts) { try { talking(true); await tts.speak(text, { rate: Math.max(.7, rate), language: LANG.code }); return 'done'; } catch (e) { if (e?.code === 'not_granted') tts = null; return me === cur ? 'mute' : 'cut'; } finally { if (me === cur) talking(false); } }
    if (!syn || !voices.length) return 'mute';
    hush(); const wait = quiet - Date.now(); if (wait > 0) { await new Promise(r => setTimeout(r, wait)); if (me !== cur) return 'cut'; }
    let r = 'mute'; const line = ranked(); if (other && line[1] && !mute.has(line[1].voiceURI)) line.unshift(...line.splice(1, 1)); /* 대화 상대는 되도록 다른 목소리로 */
    for (const v of line.slice(0, 3)) { r = await speak(text, rate, pitch, v, me); if (r !== 'mute') { if (r === 'done') mute.delete(v.voiceURI); break; } mute.add(v.voiceURI); syn.cancel(); }
    if (me === cur) talking(false); return r;
  },
  /* 긴 글은 문장마다 나눠 읽습니다. 한 번에 넘기면 중간에 끊기는 브라우저가 있습니다. */
  async read(list, rate) { for (const s of list) { const r = await this.say(s, rate); if (r !== 'done') return r; } return 'done'; },
  stop() { cur++; talking(false); try { tts?.stop(); } catch {} hush(); },
  fx(kind) {
    if (!Store.s.set.sound) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
      const N = { tap: [[520, 0, .05, .05]], ok: [[587, 0, .13, .13], [880, .09, .24, .13]], no: [[247, 0, .16, .1], [208, .12, .24, .1]], pair: [[784, 0, .12, .1]], win: [[523, 0, .16, .13], [659, .12, .16, .13], [784, .24, .16, .13], [1047, .36, .5, .14]] }[kind] || [];
      for (const [f, at, len, vol] of N) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .03); }
    } catch {}
  },
  /* 들린 말들을 돌려줍니다. 못 쓰는 기기면 'blocked', 도중에 그만두면 'cancel' */
  listen(onState) {
    const r = new SR(); r.lang = LANG.speech; r.interimResults = false; r.maxAlternatives = 4; let done = false;
    let end; const p = new Promise(ok => { end = v => { if (!done) { done = true; ok(v); } };
      r.onresult = e => end([...e.results[0]].map(a => a.transcript)); r.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) { noMic = true; end('blocked'); } else end([]); }; r.onend = () => end([]); r.onstart = () => onState?.(); try { r.start(); } catch { end([]); } });
    p.stop = () => { try { r.stop(); } catch {} }; p.cancel = () => { end('cancel'); try { r.abort(); } catch {} }; return p;
  }
};
})();
