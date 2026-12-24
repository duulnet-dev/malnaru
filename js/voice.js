/* 소리: 문장 읽어 주기, 효과음, 말하기 인식 */
(function () {
let tts = null, voices = [], ctx = null, off = false, cur = 0;
const syn = window.speechSynthesis, inClaude = !!window.claude?.use;
const load = () => { voices = syn ? syn.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang)) : []; };
if (syn) { load(); syn.addEventListener?.('voiceschanged', load); }
if (inClaude) claude.use('tts').then(t => { tts = t; }).catch(() => {});
const score = v => (/en[-_]US/i.test(v.lang) ? 4 : 0) + (/natural|neural|premium|enhanced/i.test(v.name) ? 6 : 0) + (/google|samantha|aria|jenny|ava/i.test(v.name) ? 3 : 0);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let noMic = false;
window.Voice = {
  get can() { return !off && (!!tts || voices.length > 0); },
  get mic() { return !!SR && !noMic; },
  async say(text, rate = 1) {
    const me = ++cur;
    if (tts) { try { await tts.speak(text, { rate: Math.max(.7, rate), language: 'en' }); return true; } catch (e) { if (e?.code === 'not_granted') tts = null; return false; } }
    if (!syn || !voices.length) return false;
    syn.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = voices.slice().sort((a, b) => score(b) - score(a))[0]; u.lang = u.voice.lang; u.rate = rate;
    return new Promise(ok => { u.onend = () => ok(true); u.onerror = () => ok(false); setTimeout(() => ok(me === cur), 15000); syn.speak(u); });
  },
  stop() { cur++; try { tts?.stop(); } catch {} syn?.cancel(); },
  fx(kind) {
    if (!Store.s.set.sound) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
      const N = { tap: [[520, 0, .05, .05]], ok: [[587, 0, .13, .13], [880, .09, .24, .13]], no: [[247, 0, .16, .1], [208, .12, .24, .1]], pair: [[784, 0, .12, .1]], win: [[523, 0, .16, .13], [659, .12, .16, .13], [784, .24, .16, .13], [1047, .36, .5, .14]] }[kind] || [];
      for (const [f, at, len, vol] of N) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .03); }
    } catch {}
  },
  /* 들린 말들을 돌려줍니다. 못 쓰는 기기면 'blocked' */
  listen(onState) {
    const r = new SR(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 4; let done = false;
    const p = new Promise(ok => { const end = v => { if (!done) { done = true; ok(v); } };
      r.onresult = e => end([...e.results[0]].map(a => a.transcript)); r.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) { noMic = true; end('blocked'); } else end([]); }; r.onend = () => end([]); r.onstart = () => onState?.(); try { r.start(); } catch { end([]); } });
    p.stop = () => { try { r.stop(); } catch {} }; return p;
  }
};
})();
