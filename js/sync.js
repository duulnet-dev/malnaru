/* 구글 드라이브 동기화. 내 드라이브의 「말나루영어」 폴더를 쓰고, 권한(drive.file)은 앱이 만든 파일에만 미칩니다.
   기기마다 자기 파일 하나만 쓰고 나머지는 읽어서 합치므로, 동시에 써도 서로 지우지 않습니다. */
(function () {
const S = window.Store, POLL = 15000, API = 'https://www.googleapis.com', SCOPE = 'https://www.googleapis.com/auth/drive.file', FOLDER = '말나루영어';
/* 언어마다 파일이 따로여서 영어와 일본어 기록이 섞이지 않습니다. */
const PRE = 'malnaru-' + LANG.id + '-', mine = PRE + S.dev + '.json', seen = {};
let token = null, client = null, myId = null, folders = null, state = 'off', dirty = true, running = null, again = false, timer = 0, last = 0, cloud = null;
const subs = new Set(), set = (s) => { state = s; subs.forEach(f => f()); };
try { const t = JSON.parse(sessionStorage.getItem('malnaru:tok')); if (t && t.exp > Date.now() + 60000) token = t; } catch {}
/* 같은 주소(github.io)의 「정보, 창조 그리고 실천」 앱에 넣어 둔 클라이언트 ID가 있으면 그대로 씁니다. */
const sibling = () => { try { return JSON.parse(S.ls.get('ict-sync') || '{}').clientId || ''; } catch { return ''; } };
const clientId = () => S.ls.get('malnaru:gid') || window.MALNARU_CONFIG.googleClientId || sibling();
const linked = () => S.ls.get('malnaru:drive') === '1';
async function api(path, opt = {}) {
  if (!token || token.exp < Date.now() + 30000) throw Object.assign(new Error('auth'), { auth: true });
  const r = await fetch(API + path, { ...opt, headers: { Authorization: 'Bearer ' + token.v, ...(opt.headers || {}) } });
  if (r.status === 401) { token = null; try { sessionStorage.removeItem('malnaru:tok'); } catch {} throw Object.assign(new Error('auth'), { auth: true }); }
  if (!r.ok) throw Object.assign(new Error('http ' + r.status), { status: r.status });
  return r;
}
async function list(q, fields) {
  let page = '', files = [];
  do { const j = await (await api('/drive/v3/files?spaces=drive&pageSize=100&orderBy=createdTime&fields=nextPageToken,files(' + fields + ')&q=' + encodeURIComponent(q + ' and trashed = false') + (page ? '&pageToken=' + encodeURIComponent(page) : ''))).json(); files = files.concat(j.files || []); page = j.nextPageToken || ''; } while (page);
  return files;
}
/* 두 기기가 동시에 폴더를 만들어 둘이 되어도, 쓰기는 먼저 만든 폴더에 하고 읽기는 모두에서 합니다. */
async function findFolders() {
  const q = `name = '${FOLDER}' and mimeType = 'application/vnd.google-apps.folder'`; folders = (await list(q, 'id')).map(f => f.id);
  if (!folders.length) { const f = await (await api('/drive/v3/files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: FOLDER, mimeType: 'application/vnd.google-apps.folder' }) })).json(); folders = [f.id]; }
}
async function pull() {
  if (!folders || !myId) await findFolders();
  const files = await list(`(${folders.map(id => `'${id}' in parents`).join(' or ')}) and name contains '${PRE}'`, 'id,name,md5Checksum');
  files.splice(0, files.length, ...files.filter(f => f.name.startsWith(PRE)));
  const own = files.find(f => f.name === mine); myId = own ? own.id : null; if (!own) dirty = true;
  for (const f of files) {
    if (seen[f.id] === f.md5Checksum) continue;
    const t = await (await api('/drive/v3/files/' + encodeURIComponent(f.id) + '?alt=media')).text();
    try { const x = JSON.parse(t); if (S.fits(x)) S.absorb(x); } catch {}
    seen[f.id] = f.md5Checksum;
  }
}
async function push() {
  const body = S.export(); let r; dirty = false;
  try {
    if (myId) r = await api('/upload/drive/v3/files/' + encodeURIComponent(myId) + '?uploadType=media&fields=id,md5Checksum', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body });
    else { const b = 'mn' + Math.random().toString(36).slice(2); r = await api('/upload/drive/v3/files?uploadType=multipart&fields=id,md5Checksum', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body: `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: mine, parents: [folders[0]], mimeType: 'application/json', description: '말나루 ' + LANG.title + ' 앱의 학습 기록이에요. 지우거나 고치지 마세요.' })}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--` }); }
    const j = await r.json(); myId = j.id; seen[j.id] = j.md5Checksum;
  } catch (e) { dirty = true; if (e.status === 404) { myId = null; folders = null; } throw e; }
}
async function run() {
  if (running) { again = true; return running; }
  running = (async () => {
    do {
      again = false; set('busy');
      try { await pull(); if (dirty) await push(); last = Date.now(); set('ok'); }
      catch (e) { if (e.status === 404) folders = null; set(e.auth ? 'auth' : navigator.onLine === false ? 'offline' : 'error'); break; }
    } while (again);
  })().finally(() => { running = null; });
  return running;
}
const go = () => { if (cloud) return cloud.push(); if (linked()) run(); };
const later = ms => { clearTimeout(timer); timer = setTimeout(go, ms); };
S.onLocalChange(() => { dirty = true; later(1200); });
setInterval(() => { if (document.visibilityState === 'visible' && !cloud && linked() && token) run(); }, POLL);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' || dirty) go(); });
addEventListener('online', go);
const loadGis = () => window.google?.accounts?.oauth2 ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('gis')); }; document.head.append(s); });
/* 버튼을 누른 그 순간에 불러야 팝업이 막히지 않으므로, 구글 스크립트는 미리 받아 둡니다. */
function prepare() { if (clientId() && !cloud) loadGis().catch(() => {}); }
const grant = r => {
  if (r.error || !google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) { set(linked() ? 'auth' : 'denied'); return; }
  token = { v: r.access_token, exp: Date.now() + Number(r.expires_in) * 1000 }; try { sessionStorage.setItem('malnaru:tok', JSON.stringify(token)); } catch {}
  S.ls.set('malnaru:drive', '1'); run();
};
const makeClient = id => google.accounts.oauth2.initTokenClient({ client_id: id, scope: SCOPE, callback: grant, error_callback: () => set(linked() ? 'auth' : 'denied') });
/* 로그인은 약 한 시간 뒤 끊깁니다. 화면을 누르는 순간 조용히 다시 이어 붙입니다. 레슨 중에는 방해하지 않습니다. */
let silentAt = 0;
function silent(e) {
  if (cloud || !linked() || (token && token.exp > Date.now() + 60000) || !window.google?.accounts?.oauth2 || Date.now() - silentAt < 60000 || document.body.classList.contains('busy') || e.target.closest?.('[data-a=connect],[data-a=unlink]')) return;
  silentAt = Date.now(); client = client || makeClient(clientId()); try { client.requestAccessToken({ prompt: '' }); } catch {}
}
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, silent, { capture: true, passive: true }));
async function connect() {
  const id = clientId(); if (!/\.apps\.googleusercontent\.com$/.test(id)) { set('noid'); return; }
  try { if (!window.google?.accounts?.oauth2) await loadGis(); } catch { set('offline'); return; }
  client = makeClient(id);
  client.requestAccessToken({ prompt: linked() ? '' : 'select_account' });
}
function disconnect() { token = null; myId = null; folders = null; client = null; dirty = true; for (const k in seen) delete seen[k]; try { sessionStorage.removeItem('malnaru:tok'); } catch {} S.ls.del('malnaru:drive'); set('off'); }
/* claude.ai 안에서 미리 볼 때만 쓰는 임시 저장소. 배포한 앱에서는 쓰지 않습니다. */
async function preview() {
  if (!window.claude?.use || LANG.id !== 'en') return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const col = db.collection('data/users/' + id); let busy = false, more = false;
    cloud = { async push() { if (busy) { more = true; return; } busy = true; set('busy'); try { do { more = false; dirty = false; await col.doc(S.dev).set({ json: S.export() }); } while (more); last = Date.now(); set('ok'); } catch { dirty = true; set('error'); } busy = false; } };
    col.onSnapshot(s => { s.docs.forEach(d => { try { S.absorb(JSON.parse(d.data().json)); } catch {} }); if (!dirty) set('ok'); }, () => set('error'));
    set('ok');
  } catch {}
}
/* 언어를 바꾸기 전에 아직 못 올린 기록을 올립니다. 오래 걸리면 기다리지 않고, 다음에 열 때 올립니다. */
const flush = () => dirty && linked() && token ? Promise.race([run(), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
window.Sync = { flush, on: f => subs.add(f), get state() { return state; }, get last() { return last; }, get cloud() { return !!cloud; }, linked, clientId, connect, disconnect, prepare, now: go };
if (linked()) set(token ? 'busy' : 'auth');
prepare(); preview(); if (linked() && token) run();
})();
