/* 기기에 먼저 저장합니다. 다른 탭과 다른 기기의 기록은 덮어쓰지 않고 합칩니다. */
(function () {
const E = window.Engine, KEY = 'malnaru:' + LANG.id, mem = {};
const ls = { get(k) { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } }, set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); return true; } catch { return false; } }, del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch {} } };
const parse = t => { try { return E.clean(JSON.parse(t)); } catch { return null; } };
let st = parse(ls.get(KEY)) || E.blank();
let dev = ls.get('malnaru:dev'); if (!dev) { dev = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); ls.set('malnaru:dev', dev); }
const subs = new Set(); let onLocal = () => {};
const emit = () => subs.forEach(f => f());
const save = () => { Store.persisted = ls.set(KEY, JSON.stringify(st)); };
const change = f => { f(st); save(); onLocal(); emit(); };
const Store = window.Store = {
  ls, dev, persisted: true, get s() { return st; },
  on: f => subs.add(f), onLocalChange(f) { onLocal = f; },
  bump(o) { change(s => { const d = E.dayKey(), day = s.days[d] = s.days[d] || {}, c = day[dev] = day[dev] || {}; for (const k in o) c[k] = (c[k] || 0) + o[k]; }); },
  grade(id, ok) { change(s => { s.box[id] = E.grade(s.box[id], ok); }); },
  addWord(id) { change(s => { if (!s.box[id]) s.box[id] = { b: 0, d: Date.now(), t: Date.now(), n: 0, x: 0 }; }); },
  raise(f, k, v) { change(s => { s[f][k] = Math.max(s[f][k] || 0, v); }); },
  setting(k, v) { change(s => { s.set = { ...s.set, [k]: v, t: Date.now() }; }); },
  reset() { const e = st.epoch + 1, set = st.set; st = E.blank(); st.epoch = e; st.set = set; save(); onLocal(); emit(); },
  absorb(x) { const c = E.clean(x); if (!c) return false; const before = JSON.stringify(st); st = E.clean(E.merge(st, c)); if (JSON.stringify(st) !== before) { save(); emit(); } return true; },
  /* 파일에는 언어를 적어 두어, 다른 언어의 기록과 섞이지 않게 합니다. */
  export: () => JSON.stringify({ ...st, lang: LANG.id }), fits: x => ((x && x.lang) || 'en') === LANG.id,
  peek(id) { return parse(ls.get('malnaru:' + id)); }
};
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { const c = parse(e.newValue); if (c) { st = E.merge(st, c); emit(); } } });
})();
