// Umbra - PolyForm Noncommercial License 1.0.0, see LICENSE.md and NOTICE.md.
// Desktop shell: serves the built web client (tweb) on 127.0.0.1 and opens it in a window.
// The client is built with placeholder Telegram API credentials; this server swaps them for the person's
// own api_id / api_hash (typed on the first screen, stored in the user's config folder), so no key ships in the app.
const { app, BrowserWindow, Menu, shell } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 47831; // fixed: the web client's login data belongs to this address
const SENTINEL_ID = '90000001';
const SENTINEL_HASH = 'umbra00000000000000000000000000x';
const WEB = path.join(__dirname, 'web');

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg', '.mp4': 'video/mp4', '.txt': 'text/plain', '.map': 'application/json', '.tgs': 'application/octet-stream'
};
const TEXTUAL = new Set(['.html', '.js', '.mjs', '.json', '.webmanifest']);

const SETUP = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Umbra</title>
<style>body{font:18px system-ui;background:#fdf0f6;color:#3a1226;display:grid;place-items:center;height:100vh;margin:0}
form{background:#fff;padding:32px 36px;border-radius:24px;box-shadow:0 8px 40px #e8a0c040;width:min(440px,90vw)}
h1{margin:0 0 6px}input{width:100%;box-sizing:border-box;font-size:18px;padding:12px;margin:6px 0 14px;border:1px solid #e0b0c8;border-radius:12px}
button{font-size:18px;padding:12px 22px;border:0;border-radius:12px;background:#e0558f;color:#fff;width:100%}small{color:#7a5568}</style>
<form method=post action=/umbra-setup><h1>Umbra</h1>
<small>Нужны твои собственные ключи Telegram API: my.telegram.org → API development tools.</small><br><br>
api_id<input name=api_id inputmode=numeric required>
api_hash<input name=api_hash required>
<button>Войти</button></form>`;

const keysPath = () => path.join(app.getPath('userData'), 'keys.json');
const statePath = () => path.join(app.getPath('userData'), 'window.json');

function loadKeys() {
  try {
    const k = JSON.parse(fs.readFileSync(keysPath(), 'utf8'));
    if (/^\d+$/.test(String(k.api_id)) && String(k.api_hash).length === 32) return k;
  } catch (e) { /* no keys yet */ }
  return null;
}

function loadState() {
  try {
    const s = JSON.parse(fs.readFileSync(statePath(), 'utf8'));
    return {
      width: Math.max(480, Number(s.width) || 1100),
      height: Math.max(400, Number(s.height) || 760),
      x: typeof s.x === 'number' ? s.x : undefined,
      y: typeof s.y === 'number' ? s.y : undefined,
      alwaysOnTop: !!s.alwaysOnTop,
      zoomFactor: Math.min(2, Math.max(0.5, Number(s.zoomFactor) || 1))
    };
  } catch (e) {
    return { width: 1100, height: 760, alwaysOnTop: false, zoomFactor: 1 };
  }
}

function saveState(w) {
  if (!w || w.isDestroyed()) return;
  try {
    const b = w.getBounds();
    const data = { width: b.width, height: b.height, x: b.x, y: b.y, alwaysOnTop: w.isAlwaysOnTop(), zoomFactor: w.webContents.getZoomFactor() };
    fs.mkdirSync(path.dirname(statePath()), { recursive: true });
    fs.writeFileSync(statePath(), JSON.stringify(data));
  } catch (e) { /* ignore */ }
}

function send(res, code, body, type, extra) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.writeHead(code, Object.assign({ 'Content-Type': type, 'Content-Length': buf.length, 'Cache-Control': 'no-store' }, extra || {}));
  res.end(buf);
}

function handle(req, res) {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname === '/umbra-ping') {
    return send(res, 200, 'ok', 'text/plain');
  }
  if (url.pathname === '/umbra-reset') {
    try { fs.unlinkSync(keysPath()); } catch (e) { /* already gone */ }
    return send(res, 303, '', 'text/plain', { Location: '/umbra-setup' });
  }
  if (req.method === 'POST' && url.pathname === '/umbra-setup') {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 4096) req.destroy(); });
    req.on('end', () => {
      const p = new URLSearchParams(data);
      const id = (p.get('api_id') || '').trim();
      const hash = (p.get('api_hash') || '').trim();
      if (!/^\d+$/.test(id) || hash.length !== 32) {
        return send(res, 400, 'api_id — число, api_hash — 32 символа', 'text/plain; charset=utf-8');
      }
      fs.mkdirSync(path.dirname(keysPath()), { recursive: true });
      fs.writeFileSync(keysPath(), JSON.stringify({ api_id: id, api_hash: hash }), { mode: 0o600 });
      send(res, 303, '', 'text/plain', { Location: '/' });
    });
    return;
  }
  const keys = loadKeys();
  if (url.pathname === '/umbra-setup' || !keys) {
    return send(res, 200, SETUP, 'text/html; charset=utf-8');
  }
  let rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
  let full = path.normalize(path.join(WEB, rel));
  if (!full.startsWith(WEB) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    full = path.join(WEB, 'index.html');
  }
  const ext = path.extname(full).toLowerCase();
  let body = fs.readFileSync(full);
  if (TEXTUAL.has(ext)) {
    body = Buffer.from(body.toString('utf8').split(SENTINEL_ID).join(keys.api_id).split(SENTINEL_HASH).join(keys.api_hash));
  }
  let type = MIME[ext] || 'application/octet-stream';
  if (type.startsWith('text/') || type.includes('javascript') || type.includes('json')) type += '; charset=utf-8';
  send(res, 200, body, type, { 'Service-Worker-Allowed': '/' });
}

function buildMenu(w) {
  return Menu.buildFromTemplate([
    {
      label: 'Umbra',
      submenu: [
        { label: 'Панель Umbra', accelerator: 'Alt+U', click: () => w.webContents.executeJavaScript('window.__umbra && window.__umbra.togglePanel && window.__umbra.togglePanel()', true).catch(() => {}) },
        { label: 'Спрятать экран', accelerator: 'Alt+P', click: () => w.webContents.executeJavaScript('window.__umbraPlus && window.__umbraPlus.toggleHide && window.__umbraPlus.toggleHide()', true).catch(() => {}) },
        { type: 'separator' },
        { label: 'Поверх всех окон', type: 'checkbox', checked: w.isAlwaysOnTop(), click: (item) => { w.setAlwaysOnTop(item.checked); saveState(w); } },
        { label: 'Перезагрузить', accelerator: 'CmdOrCtrl+R', click: () => w.reload() },
        { label: 'Сбросить ключи API', click: () => w.loadURL('http://127.0.0.1:' + PORT + '/umbra-reset') },
        { type: 'separator' },
        { label: 'Выход', role: 'quit' }
      ]
    },
    {
      label: 'Вид',
      submenu: [
        { label: 'Увеличить масштаб', accelerator: 'CmdOrCtrl+=', click: () => { w.webContents.setZoomFactor(Math.min(2, w.webContents.getZoomFactor() + 0.1)); saveState(w); } },
        { label: 'Уменьшить масштаб', accelerator: 'CmdOrCtrl+-', click: () => { w.webContents.setZoomFactor(Math.max(0.5, w.webContents.getZoomFactor() - 0.1)); saveState(w); } },
        { label: 'Сбросить масштаб', accelerator: 'CmdOrCtrl+0', click: () => { w.webContents.setZoomFactor(1); saveState(w); } },
        { type: 'separator' },
        { label: 'Во весь экран', role: 'togglefullscreen' },
        { label: 'Инструменты разработчика', accelerator: 'F12', click: () => w.webContents.toggleDevTools() }
      ]
    }
  ]);
}

if (process.env.APPIMAGE) app.commandLine.appendSwitch('no-sandbox');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let win;
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    const server = http.createServer(handle);
    server.on('error', (e) => { console.error('umbra server', e); app.quit(); });
    server.listen(PORT, '127.0.0.1', () => {
      const st = loadState();
      win = new BrowserWindow({
        width: st.width, height: st.height, x: st.x, y: st.y,
        alwaysOnTop: st.alwaysOnTop, title: 'Umbra', autoHideMenuBar: true, backgroundColor: '#fdf0f6'
      });
      win.webContents.setZoomFactor(st.zoomFactor);
      Menu.setApplicationMenu(buildMenu(win));
      win.on('resize', () => saveState(win));
      win.on('move', () => saveState(win));
      win.on('close', () => saveState(win));
      win.webContents.setWindowOpenHandler(({ url }) => {
        if (!url.startsWith('http://127.0.0.1')) { shell.openExternal(url); return { action: 'deny' }; }
        return { action: 'allow' };
      });
      win.loadURL('http://127.0.0.1:' + PORT + '/');
    });
  });
  app.on('window-all-closed', () => app.quit());
}
