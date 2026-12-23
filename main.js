// A window for the game. The game itself always comes from the site, so the program never needs an update of its own.
const { app, BrowserWindow, Menu, shell, session, systemPreferences } = require('electron'), path = require('path');
const HOME = 'https://gradinarnick.github.io/bratva/', START = HOME + '?app=1', mac = process.platform === 'darwin';
let win = null, waiting = null;

app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (process.defaultApp) app.setAsDefaultProtocolClient('bratva', process.execPath, [path.resolve(process.argv[1])]);
else app.setAsDefaultProtocolClient('bratva');

const inside = u => { try { const v = new URL(u); return v.origin === 'https://gradinarnick.github.io' && /^\/bratva\/(index\.html)?$/.test(v.pathname); } catch { return false; } };
const outside = u => { if (/^https:\/\//.test(u)) shell.openExternal(u); };

/** The browser brings the player back from Google: bratva://login?s=(our number)&t=(his token). */
function back(link) {
  let u; try { u = new URL(link); } catch { return; }
  if (u.protocol !== 'bratva:' || u.host !== 'login') return;
  const s = u.searchParams.get('s') || '', t = u.searchParams.get('t') || '';
  if (!/^[0-9a-f]{8,64}$/.test(s) || !/^[\w.-]{20,6000}$/.test(t)) return;
  if (!win || win.webContents.isLoading()) { waiting = link; return; }
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
  if (inside(win.webContents.getURL())) win.webContents.executeJavaScript(`window.regToken&&regToken(${JSON.stringify(s)},${JSON.stringify(t)});0`).catch(() => {});
}
const linkOf = args => args.find(a => a.startsWith('bratva://'));

function open() {
  win = new BrowserWindow({ width: 1280, height: 760, minWidth: 720, minHeight: 420, show: false, backgroundColor: '#0b1720', title: 'Братва', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: true } });
  const w = win.webContents;
  w.setUserAgent(w.getUserAgent().replace(/(like Gecko\)).*?( Chrome\/)/, '$1$2').replace(/ Electron\/\S+/, '') + ' BratvaDesk');
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  w.setWindowOpenHandler(({ url }) => { outside(url); return { action: 'deny' }; });
  w.on('will-navigate', (e, url) => { if (!inside(url)) { e.preventDefault(); outside(url); } });
  w.on('did-fail-load', (e, code, text, url, main) => { if (main && code !== -3) win.loadFile('offline.html'); });
  w.on('did-finish-load', () => { if (waiting && inside(w.getURL())) { const l = waiting; waiting = null; setTimeout(() => back(l), 2500); } });
  w.on('render-process-gone', (e, d) => { if (d.reason !== 'clean-exit') win.loadURL(START); });
  w.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.on('closed', () => { win = null; });
  win.loadURL(START);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', (e, args) => { const l = linkOf(args); if (l) back(l); else if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('open-url', (e, url) => { e.preventDefault(); if (app.isReady() && !win) open(); back(url); });
  app.whenReady().then(() => {
    const ours = ['media', 'fullscreen', 'pointerLock', 'clipboard-sanitized-write'];
    session.defaultSession.setPermissionRequestHandler(async (c, what, answer, d) => {
      if (!ours.includes(what) || !inside(c.getURL())) return answer(false);
      if (what === 'media' && mac) for (const k of d.mediaTypes || []) if (!await systemPreferences.askForMediaAccess(k === 'video' ? 'camera' : 'microphone')) return answer(false);
      answer(true);
    });
    session.defaultSession.setPermissionCheckHandler((c, what, origin) => ours.includes(what) && /^https:\/\/gradinarnick\.github\.io\/?$/.test(origin));
    Menu.setApplicationMenu(mac ? Menu.buildFromTemplate([
      { label: 'Братва', submenu: [{ role: 'hide', label: 'Скрыть' }, { type: 'separator' }, { role: 'quit', label: 'Выйти из игры' }] },
      { label: 'Правка', submenu: [{ role: 'cut', label: 'Вырезать' }, { role: 'copy', label: 'Копировать' }, { role: 'paste', label: 'Вставить' }, { role: 'selectAll', label: 'Выбрать всё' }] },
      { label: 'Вид', submenu: [{ role: 'togglefullscreen', label: 'На весь экран' }] }]) : null);
    waiting = linkOf(process.argv) || waiting;
    open();
    app.on('activate', () => { if (!win) open(); });
  });
  app.on('window-all-closed', () => app.quit());
}
