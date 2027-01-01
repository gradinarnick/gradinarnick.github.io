const prefsKey = "b365.view.2",
  prefs = JSON.parse(localStorage.getItem(prefsKey) || "{}");
let ro = (prefs.lang || navigator.language.slice(0, 2)) === "ro",
  version = prefs.version || (ro ? "VDCL" : "RST");
const L = (ru, rom) => (ro ? rom : ru);
const ruBooks = books.map((b) => b[0]);
const roBooks =
  "Geneza|Exodul|Leviticul|Numeri|Deuteronomul|Iosua|Judecători|Rut|1 Samuel|2 Samuel|1 Împărați|2 Împărați|1 Cronici|2 Cronici|Ezra|Neemia|Estera|Iov|Psalmii|Proverbele|Eclesiastul|Cântarea cântărilor|Isaia|Ieremia|Plângerile lui Ieremia|Ezechiel|Daniel|Osea|Ioel|Amos|Obadia|Iona|Mica|Naum|Habacuc|Țefania|Hagai|Zaharia|Maleahi|Matei|Marcu|Luca|Ioan|Faptele apostolilor|Iacov|1 Petru|2 Petru|1 Ioan|2 Ioan|3 Ioan|Iuda|Romani|1 Corinteni|2 Corinteni|Galateni|Efeseni|Filipeni|Coloseni|1 Tesaloniceni|2 Tesaloniceni|1 Timotei|2 Timotei|Tit|Filimon|Evrei|Apocalipsa".split(
    "|",
  );
const usfm =
  "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT JAS 1PE 2PE 1JN 2JN 3JN JUD ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB REV".split(
    " ",
  );
const bolls = (b) => (b < 44 || b === 65 ? b + 1 : b < 51 ? b + 15 : b - 6);
function savePrefs() {
  localStorage.setItem(prefsKey, JSON.stringify(prefs));
}
function language() {
  ro = !ro;
  prefs.lang = ro ? "ro" : "ru";
  if (!prefs.lock) version = prefs.version = ro ? "VDCL" : "RST";
  savePrefs();
  if (chapter >= 0) read(chapter);
  else draw();
}
function changeVersion(v) {
  prefs.lock = true;
  version = prefs.version = v;
  savePrefs();
  if (chapter >= 0) read(chapter);
  else draw();
}
const edition = (v) =>
  v !== "RST" && installed(v)?.name
    ? esc(installed(v).name)
    : {
        RST: L("Синодальный", "Sinodală rusă"),
        BTI: L("Кулаков · 2015", "Kulakov · 2015"),
        VDCL: "D. Cornilescu · 1931",
      }[v];
function selector() {
  return (
    '<label class="selector">' +
    ic("book", 19) +
    '<select aria-label="' +
    L("Перевод Библии", "Traducerea Bibliei") +
    '" onchange="changeVersion(this.value)">' +
    ["RST", "BTI", "VDCL"]
      .map(
        (v) =>
          '<option value="' +
          v +
          '" ' +
          (version === v ? "selected" : "") +
          ">" +
          edition(v) +
          " · " +
          (v === "VDCL" ? "RO" : "RU") +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
const themes = [
  ["Бумага", "Hârtie", "#fbf9f4", "#fff", "#202e2d", "#14574a"],
  ["Песок", "Nisip", "#e3cfa9", "#efdfc1", "#32271d", "#704227"],
  ["Сепия", "Sepia", "#f6efdf", "#fbf6ea", "#3a2e20", "#85481c"],
  ["Облако", "Nor", "#f3f6fa", "#fff", "#1d2733", "#285d91"],
  ["Мята", "Mentă", "#f2f8f5", "#fbfefc", "#17302a", "#166955"],
  ["Чернила", "Cerneală", "#fff", "#fff", "#101010", "#292929"],
  ["Ночь", "Noapte", "#14161b", "#1c1f26", "#e4e6ea", "#93abff"],
  ["Полночь", "Miezul nopții", "#0f1a2b", "#16233a", "#e3e9f3", "#f2c36b"],
  ["Чёрный", "Negru", "#000", "#101010", "#eee", "#79b8ff"],
];
const fonts = [
  "Georgia,serif",
  "system-ui,sans-serif",
  "Palatino,Palatino Linotype,serif",
  "Verdana,sans-serif",
  "Times New Roman,serif",
];
const themeIndex = () => prefs.theme ?? (s.dark ? 6 : 0);
function stylePage() {
  let i = themeIndex(),
    t = themes[i],
    dark = i >= 6,
    acc = prefs.accent || t[5],
    b = document.body;
  b.classList.toggle("dark", dark);
  for (let [k, v] of Object.entries({
    paper: t[2],
    card: t[3],
    ink: t[4],
    accent: acc,
    green: dark
      ? "color-mix(in srgb,var(--accent) 55%,white)"
      : "color-mix(in srgb,var(--accent) 78%,black)",
    deep: "color-mix(in srgb,var(--accent) 56%,#10191c)",
    mute: "color-mix(in srgb,var(--ink) 72%,var(--paper))",
    line: "color-mix(in srgb,var(--ink) 17%,var(--paper))",
    tint: "color-mix(in srgb,var(--accent) 13%,var(--card))",
    reading: prefs.ink || t[4],
    font: fonts[prefs.font ?? (s.serif ? 0 : 1)],
    leading: prefs.leading || 1.72,
    padding: (prefs.margin || 0) + "px",
  }))
    b.style.setProperty("--" + k, v);
  b.classList.toggle("continuous", !!prefs.continuous);
  b.classList.toggle("nonum", !!prefs.nonum);
  document.documentElement.lang = ro ? "ro" : "ru";
  document.title = L("Библия", "Biblia") + " 365";
  books.forEach((b, j) => (b[0] = (ro ? roBooks : ruBooks)[j]));
  $("#logo img").src = ro ? "logo-ro.svg" : "logo.svg";
  $("#logo").ariaLabel = document.title;
  $("#brandText").innerHTML =
    "<strong>" +
    L("БИБЛИЯ", "BIBLIA") +
    " 365<span>✦</span></strong><div>" +
    L("Прочитай Слово Божье за 1 год", "Citește Biblia într-un an") +
    "</div>";
  $("#lang").textContent = ro ? "RU" : "RO";
  $("#lang").ariaLabel = ro ? "Русский" : "Română";
  $("#qr").ariaLabel = L("QR-код Telegram", "Cod QR Telegram");
}
function pref(k, v) {
  prefs[k] = v;
  if (k === "theme") {
    delete prefs.accent;
    delete prefs.ink;
    s.dark = v >= 6;
    save();
  }
  savePrefs();
  draw();
}
function resetStyle() {
  for (let k of [
    "theme",
    "accent",
    "ink",
    "font",
    "leading",
    "margin",
    "continuous",
    "nonum",
  ])
    delete prefs[k];
  s.dark = false;
  s.serif = true;
  s.size = 21;
  save();
  savePrefs();
  draw();
}
function look() {
  let t = themes[themeIndex()];
  return (
    '<div class="list"><button class="line row" onclick="language()">' +
    L("Язык интерфейса", "Limba interfeței") +
    "<b>" +
    L("Русский / RO", "Română / RU") +
    "</b></button>" +
    selector() +
    '</div><h3 class="section">' +
    L("Оформление", "Aspect") +
    '</h3><div class="swatches">' +
    themes
      .map(
        ([r, m, p, b, i, a], j) =>
          '<button aria-pressed="' +
          (themeIndex() === j) +
          '" style="background:' +
          p +
          ";color:" +
          i +
          "\" onclick=\"pref('theme'," +
          j +
          ')"><span style="color:' +
          a +
          '">Aa</span>' +
          L(r, m) +
          "</button>",
      )
      .join("") +
    '</div><div class="list">' +
    [
      ["accent", L("Цвет оформления", "Culoare principală"), t[5]],
      ["ink", L("Цвет текста", "Culoarea textului"), t[4]],
    ]
      .map(
        ([k, n, v]) =>
          '<label class="line row">' +
          n +
          '<input type="color" value="' +
          (prefs[k] || v) +
          '" onchange="pref(\'' +
          k +
          "',this.value)\"></label>",
      )
      .join("") +
    '<label class="line row">' +
    L("Шрифт", "Font") +
    "<select onchange=\"pref('font',+this.value)\">" +
    ["Georgia", L("Системный", "Sistem"), "Palatino", "Verdana", "Times"]
      .map(
        (f, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === (prefs.font ?? (s.serif ? 0 : 1)) ? "selected" : "") +
          ">" +
          f +
          "</option>",
      )
      .join("") +
    "</select></label>" +
    [
      ["leading", L("Интервал", "Spațiere"), 1.3, 2.2, 0.1, 1.7],
      ["margin", L("Поля", "Margini"), 0, 32, 2, 0],
    ]
      .map(
        ([k, n, min, max, step, v]) =>
          '<label class="line row">' +
          n +
          '<input type="range" min="' +
          min +
          '" max="' +
          max +
          '" step="' +
          step +
          '" value="' +
          (prefs[k] ?? v) +
          '" onchange="pref(\'' +
          k +
          "',+this.value)\"></label>",
      )
      .join("") +
    [
      ["continuous", L("Сплошной текст", "Text continuu")],
      ["nonum", L("Скрыть номера стихов", "Ascunde numerele versetelor")],
    ]
      .map(
        ([k, n]) =>
          '<button class="line" onclick="pref(\'' +
          k +
          "',!prefs." +
          k +
          ')">' +
          check(prefs[k]) +
          n +
          "</button>",
      )
      .join("") +
    '</div><button class="chip" onclick="resetStyle()">' +
    L("Сбросить оформление", "Restabilește aspectul") +
    "</button>"
  );
}

const mb = [
  10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 190,
  220, 230, 240, 250, 260, 290, 300, 310, 330, 340, 350, 360, 370, 380, 390,
  400, 410, 420, 430, 440, 450, 460, 470, 480, 490, 500, 510, 660, 670, 680,
  690, 700, 710, 720, 520, 530, 540, 550, 560, 570, 580, 590, 600, 610, 620,
  630, 640, 650, 730,
];
const loaded = {},
  remote = {},
  sources = {};
function installed(v) {
  let list = JSON.parse(localStorage.getItem("slovo.mods") || "[]");
  return list.find(
    (m) =>
      m.type === "bible" &&
      (v === "BTI"
        ? /\bbti\b|кулаков|kulakov|ипб/i
        : /corniles|корнил|\b(vdc[lс]?|rmnn|vdcc)\b/i
      ).test([m.id, m.name, m.file].join(" ")),
  );
}
function storage(db, id, bytes) {
  return new Promise((res, rej) => {
    let req = indexedDB.open(db);
    req.onupgradeneeded = () => {
      if (db === "slovo") req.transaction.abort();
      else req.result.createObjectStore("mods");
    };
    req.onerror = () => rej(req.error);
    req.onsuccess = () => {
      let d = req.result;
      try {
        let t = d.transaction("mods", bytes ? "readwrite" : "readonly"),
          o = t.objectStore("mods"),
          q = bytes ? o.put(bytes, id) : o.get(id);
        t.oncomplete = () => res(q.result);
        t.onabort = () => rej(t.error);
      } catch (e) {
        rej(e);
      } finally {
        d.close();
      }
    };
  });
}
async function openMod(buf) {
  let SQL = await initSqlJs({ locateFile: () => "sql/sql-wasm.wasm" });
  let db = new SQL.Database(new Uint8Array(buf));
  if (
    !db.exec("SELECT verse,text,chapter,book_number FROM verses LIMIT 1").length
  )
    throw Error();
  return db;
}
async function install(f, v) {
  if (!f) return;
  try {
    let data = await f.arrayBuffer(),
      db = await openMod(data);
    await storage("bible365-local", v, data);
    loaded[v] = db;
    remote[v] = [];
    sources[v] = "MyBible";
    changeVersion(v);
    alert(L("Перевод подключён", "Traducerea a fost adăugată"));
  } catch {
    alert(
      L("Нужен модуль MyBible .SQLite3", "Alege un modul MyBible .SQLite3"),
    );
  }
}
async function local(v, b, n) {
  if (!loaded[v]) {
    let m = installed(v),
      buf = await storage("bible365-local", v);
    if (!buf && m) {
      buf = await storage("slovo", m.id);
      sources[v] = m.name || m.id;
    }
    if (!buf) return;
    loaded[v] = await openMod(buf);
  }
  let rows = loaded[v].exec(
    "SELECT verse,text FROM verses WHERE book_number=? AND chapter=? ORDER BY verse",
    [mb[b], n],
  )[0]?.values;
  if (rows?.length) return rows;
}
function plain(t) {
  return String(t)
    .replace(/<(sup|f|n)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&amp;", "&")
    .trim();
}
function passage(i) {
  let b = books.indexOf(book(i)),
    n = i - books[b][1] + 1;
  return { b, n };
}
function sourceLink(i, v) {
  let { b, n } = passage(i);
  return (
    "https://www.bible.com/" +
    (v === "BTI" ? "ru/bible/313/" : "ro/bible/191/") +
    usfm[b] +
    "." +
    n +
    "." +
    (v === "BTI" ? "BTI" : "VDC")
  );
}
let request = 0,
  failed = false;
async function read(i) {
  if (chapter < 0) scrollBack = scrollY;
  chapter = i;
  bookOpen = book(i)[1];
  day = of(i);
  let v = version,
    id = ++request,
    { b, n } = passage(i);
  texts = remote[v] ??= [];
  failed = false;
  draw();
  scrollTo(0, 0);
  if (texts[i]) return;
  try {
    let part = remote[v];
    if (v === "RST") {
      let r = await fetch("text/" + Math.floor(i / 100) + ".json");
      if (!r.ok) throw Error();
      (await r.json()).forEach(
        (item, j) => (part[100 * Math.floor(i / 100) + j] = item),
      );
    } else {
      let rows = await local(v, b, n).catch(() => null);
      if (rows) sources[v + i] = sources[v] || "MyBible";
      else {
        let ctrl = new AbortController(),
          timeout = setTimeout(() => ctrl.abort(), 11000);
        try {
          let r = await fetch(
            "https://bolls.life/get-text/" + v + "/" + bolls(b) + "/" + n + "/",
            { signal: ctrl.signal, referrerPolicy: "no-referrer" },
          );
          if (!r.ok) throw Error();
          rows = (await r.json()).map((x) => [x.verse, x.text]);
          if (!rows.length) throw Error();
          sources[v + i] = "Bolls Bible";
        } finally {
          clearTimeout(timeout);
        }
      }
      part[i] = Object.fromEntries(
        rows.map(([num, t]) => [Number(num), plain(t)]),
      );
    }
  } catch {
    if (id === request) failed = true;
  }
  if (id === request && chapter === i) draw();
}
function references(i) {
  if (version === "RST") return "";
  let v = version;
  return (
    '<div class="space muted">' +
    (failed ? "" : esc(sources[v + i] || "") + " · ") +
    (v === "BTI" ? "© ИПБ им. М. П. Кулакова" : "Dumitru Cornilescu") +
    '<br><a target="_blank" rel="noopener" href="' +
    sourceLink(i, v) +
    '">' +
    (v === "BTI"
      ? L("Кулаков на Bible.com", "Kulakov pe Bible.com")
      : "D. Cornilescu 1924 · Bible.com") +
    "</a></div>"
  );
}
function imports() {
  return (
    '<details class="list space"><summary>' +
    L("Модули «Слова» и MyBible", "Module Slovo și MyBible") +
    '</summary><p class="muted space">' +
    L(
      "Переводы из «Слова» в этом браузере читаются автоматически. Можно подключить свой файл .SQLite3. Он остаётся на устройстве.",
      "Traducerile din Slovo din acest browser sunt detectate automat. Poți adăuga un fișier .SQLite3. Acesta rămâne pe dispozitiv.",
    ) +
    "</p>" +
    ["BTI", "VDCL"]
      .map(
        (v) =>
          '<label class="space" style="display:block">' +
          (v === "BTI" ? L("Кулаков", "Kulakov") : "D. Cornilescu") +
          " · " +
          esc(installed(v)?.name || "MyBible") +
          '<input class="wide" type="file" accept=".sqlite3,.sqlite,.db" onchange="install(this.files[0],\'' +
          v +
          "')\"></label>",
      )
      .join("") +
    "</details>"
  );
}
function progress() {
  let count = total(),
    p = (count * 100) / 1189;
  return (
    '<section class="meter"><div class="row"><strong>' +
    L("Прочитано", "Citit") +
    " · " +
    count +
    L(" из 1 189 глав", " din 1 189 capitole") +
    "</strong><b>" +
    p.toLocaleString(ro ? "ro" : "ru", { maximumFractionDigits: 2 }) +
    '%</b></div><div class="scale"><div style="width:' +
    p +
    '%"></div></div><div class="row muted"><span>' +
    L("День ", "Ziua ") +
    '<b id="dest">' +
    (day + 1) +
    '</b> / 365</span><span id="preview">' +
    title(day) +
    '</span></div><input class="seek" aria-label="' +
    L("Перейти к дню", "Alege ziua") +
    '" type="range" min="1" max="365" value="' +
    (day + 1) +
    '" style="--pos:' +
    (day / 364) * 100 +
    '%" oninput="seek(this)" onchange="selectDay(+this.value-1)"></section>'
  );
}
function seek(e) {
  $("#dest").textContent = e.value;
  $("#preview").textContent = title(+e.value - 1);
  e.style.setProperty("--pos", ((e.value - 1) / 364) * 100 + "%");
}

const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog"),
  key = "b365.v1",
  tg = "https://t.me/+4QFMwOuRZSIwMjcy";
const icons = {
  home: "M3 10L12 3L21 10V21H15V14H9V21H3Z",
  cal: "M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M7 15L10 18L16 13",
  book: "M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21",
  note: "M20 13V21H3V4H12M9 15L10 11L19 2L22 5L13 14Z",
  tune: "M3 6H8M12 6H21M3 17H14M18 17H21M8 3H12V9H8ZM14 14H18V20H14Z",
  check: "M5 12L10 17L20 6",
  close: "M6 6L18 18M6 18L18 6",
  next: "M9 6L15 12L9 18",
  prev: "M15 6L9 12L15 18",
};
const ic = (name, n = 22) =>
  '<svg width="' +
  n +
  '" height="' +
  n +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  icons[name] +
  '"/></svg>';
const esc = (t) =>
    String(t)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;"),
  range = (n) => Array.from({ length: n }, (_, i) => i),
  pad = (n) => String(n).padStart(2, 0);
const today = () => {
  let d = new Date();
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
};
let s = JSON.parse(localStorage.getItem(key) || "null") || {
    start: "2027-01-01",
    done: {},
    notes: {},
    size: 21,
    dark: false,
    serif: true,
  },
  page = 0,
  chapter = -1,
  texts = [],
  bookOpen = -1,
  offset = 0;
const current = () =>
    Math.max(
      0,
      Math.min(364, (Date.parse(today()) - Date.parse(s.start)) / 86400000),
    ),
  date = (i, long = false) =>
    new Date(Date.parse(s.start) + 86400000 * i)
      .toLocaleDateString(ro ? "ro-RO" : "ru-RU", {
        timeZone: "UTC",
        day: "numeric",
        month: long ? "long" : "short",
        year: "numeric",
      })
      .replace(" г.", "");
let day = current();
const first = (d) => Math.floor((d * 1189) / 365),
  days = range(365).map((d) =>
    range(first(d + 1) - first(d)).map((i) => i + first(d)),
  ),
  of = (c) => Math.ceil(((c + 1) * 365) / 1189) - 1,
  book = (c) => books.findLast((b) => b[1] <= c),
  ref = (c) => book(c)[0] + " " + (c - book(c)[1] + 1),
  done = (d) => days[d].every((c) => s.done[c]),
  total = () => Object.keys(s.done).length;
function title(d) {
  let a = days[d],
    b = a.at(-1);
  return a
    .reduce((groups, c) => {
      if (!groups.length || book(groups.at(-1)[0]) !== book(c)) groups.push([]);
      groups.at(-1).push(c);
      return groups;
    }, [])
    .map(
      (g) =>
        ref(g[0]) + (g.length > 1 ? "–" + (g.at(-1) - book(g[0])[1] + 1) : ""),
    )
    .join(", ");
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    alert(
      L(
        "Не удалось сохранить изменения. Выгрузите копию в настройках.",
        "Modificările nu au fost salvate. Exportă o copie din setări.",
      ),
    );
  }
}
function go(p) {
  page = p;
  chapter = -1;
  draw();
  scrollTo(0, 0);
}
function selectDay(i) {
  day = i;
  go(0);
}
function tick(c) {
  if (s.done[c]) delete s.done[c];
  else s.done[c] = today();
  save();
  draw();
}
function finish(d) {
  let remove = done(d);
  for (let c of days[d])
    if (remove) delete s.done[c];
    else s.done[c] ||= today();
  save();
  draw();
}
function check(y) {
  return (
    '<span class="check ' +
    (y ? "yes" : "") +
    '">' +
    (y ? ic("check", 19) : "") +
    "</span>"
  );
}
function popup(h, b) {
  modal.innerHTML =
    '<div class="row"><h3>' +
    h +
    L(
      '</h3><button aria-label="Закрыть" onclick="modal.close()">',
      '</h3><button aria-label="Închide" onclick="modal.close()">',
    ) +
    ic("close") +
    "</button></div>" +
    b;
  modal.showModal();
}
function sharePlan() {
  popup(
    L("Библия 365 в Telegram", "Biblia 365 pe Telegram"),
    L(
      '<img src="qr.png" alt="QR-код приглашения"><a class="btn" href="',
      '<img src="qr.png" alt="Cod QR de invitație"><a class="btn" href="',
    ) +
      tg +
      L(
        '" target="_blank" rel="noopener">Открыть Telegram</a><p class="space center"><small>Отдел молодёжного служения<br>Унион Церквей Молдовы</small></p>',
        '" target="_blank" rel="noopener">Deschide Telegram</a><p class="space center"><small>Departamentul de Tineret<br>Uniunea de Biserici din Moldova</small></p>',
      ),
  );
}
function dates() {
  popup(
    L("Даты чтения", "Perioada de lectură"),
    L(
      '<label class="row space">Начало<input id="start" type="date" min="1900-01-01" max="9998-12-31" value="',
      '<label class="row space">Început<input id="start" type="date" min="1900-01-01" max="9998-12-31" value="',
    ) +
      s.start +
      L(
        '" onchange="previewDate()"></label><div class="row space">Завершение<b id="end">',
        '" onchange="previewDate()"></label><div class="row space">Sfârșit<b id="end">',
      ) +
      date(364, true) +
      L(
        '</b></div><p class="muted space">План займёт 365 дней. Отметки и заметки сохранятся за своими главами.</p><button class="btn wide" onclick="changeDate()">Сохранить</button>',
        '</b></div><p class="muted space">Planul durează 365 de zile. Marcajele și notițele rămân la aceleași capitole.</p><button class="btn wide" onclick="changeDate()">Salvează</button>',
      ),
  );
}
function previewDate(apply = false) {
  let input = $("#start"),
    old = s.start;
  if (!input.value || !input.reportValidity()) return;
  s.start = input.value;
  $("#end").textContent = date(364, true);
  if (!apply) s.start = old;
  else {
    save();
    modal.close();
    day = current();
    draw();
  }
}
function changeDate() {
  previewDate(true);
}
function note(d) {
  popup(
    title(d),
    L("<small>Личная заметка · День ", "<small>Notiță personală · Ziua ") +
      (d + 1) +
      L(
        '</small><textarea maxlength="30000" rows="7" placeholder="Что запомнилось из прочитанного?">',
        '</small><textarea maxlength="30000" rows="7" placeholder="Ce ai reținut din lectură?">',
      ) +
      esc(s.notes[d] || "") +
      L(
        '</textarea><div class="row"><button onclick="modal.close()">Отмена</button><button class="btn" onclick="writeNote(',
        '</textarea><div class="row"><button onclick="modal.close()">Anulează</button><button class="btn" onclick="writeNote(',
      ) +
      d +
      L(')">Сохранить</button></div>', ')">Salvează</button></div>'),
  );
  $("textarea").focus();
}
function writeNote(d) {
  let t = $("textarea").value.trim();
  if (t) s.notes[d] = t;
  else delete s.notes[d];
  save();
  modal.close();
  draw();
}
function comment(d) {
  return (
    '<button class="line" onclick="note(' +
    d +
    ')">' +
    ic("note") +
    '<div class="grow">' +
    (s.notes[d]
      ? "<b>" +
        title(d) +
        '</b><p class="note">' +
        esc(s.notes[d]) +
        L("</p><small>День ", "</p><small>Ziua ") +
        (d + 1) +
        L(" · Изменить</small>", " · Editează</small>")
      : L("Добавить заметку", "Adaugă o notiță")) +
    "</div></button>"
  );
}

function home() {
  let c = days[day].find((i) => !s.done[i]) ?? first(day);
  return (
    L(
      '<button class="dates row wide" onclick="dates()"><div class="row"><div><small>Дата начала</small><b>',
      '<button class="dates row wide" onclick="dates()"><div class="row"><div><small>Data începerii</small><b>',
    ) +
    date(0) +
    L(
      "</b></div></div><i></i><div><small>Дата завершения</small><b>",
      "</b></div></div><i></i><div><small>Data încheierii</small><b>",
    ) +
    date(364) +
    "</b></div>" +
    ic("cal", 21) +
    "</button>" +
    '<div class="hero">' +
    engraving() +
    L('<div class="tag">День ', '<div class="tag">Ziua ') +
    (day + 1) +
    L(" из 365</div><h1>", " din 365</div><h1>") +
    title(day) +
    '</h1><button class="btn" onclick="read(' +
    c +
    ')">' +
    ic("book", 20) +
    (done(day)
      ? L("Перечитать", "Recitește")
      : c === first(day)
        ? L("Читать", "Citește")
        : L("Продолжить", "Continuă")) +
    "</button></div>" +
    progress() +
    selector() +
    L(
      '<section class="row"><button aria-label="Предыдущий день" ',
      '<section class="row"><button aria-label="Ziua precedentă" ',
    ) +
    (!day ? "disabled" : "") +
    ' onclick="selectDay(day-1)">' +
    ic("prev") +
    '</button><button onclick="showPlan()"><h3>' +
    (Date.parse(s.start) + day * 86400000 === Date.parse(today())
      ? L("Сегодня, ", "Astăzi, ")
      : "") +
    date(day, true).replace(/ [0-9]{4}$/, "") +
    L(
      '</h3></button><button aria-label="Следующий день" ',
      '</h3></button><button aria-label="Ziua următoare" ',
    ) +
    (day === 364 ? "disabled" : "") +
    ' onclick="selectDay(day+1)">' +
    ic("next") +
    "</button></section>" +
    '<div class="list">' +
    days[day]
      .map(
        (i) =>
          L(
            '<div class="line"><button aria-label="Отметить ',
            '<div class="line"><button aria-label="Marchează ',
          ) +
          ref(i) +
          '" aria-pressed="' +
          !!s.done[i] +
          '" onclick="tick(' +
          i +
          ')">' +
          check(s.done[i]) +
          '</button><button class="row grow" onclick="read(' +
          i +
          ')">' +
          ref(i) +
          ic("next", 18) +
          "</button></div>",
      )
      .join("") +
    '</div><div class="row"><small>' +
    days[day].filter((i) => s.done[i]).length +
    L(" из ", " din ") +
    days[day].length +
    '</small><button class="chip" onclick="finish(day)">' +
    ic("check", 18) +
    (done(day)
      ? L("Снять отметки за день", "Șterge marcajele zilei")
      : L("Отметить весь день", "Marchează toată ziua")) +
    '</button></div><div class="list">' +
    comment(day) +
    "</div>" +
    L(
      '<footer class="center">Отдел молодёжного служения<br>Унион Церквей Молдовы<button class="chip" onclick="sharePlan()">Группа в Telegram</button><p>Прочитай Библию за год и получи памятный значок у лидера молодёжи.</p></footer>',
      '<footer class="center">Departamentul de Tineret<br>Uniunea de Biserici din Moldova<button class="chip" onclick="sharePlan()">Grupul Telegram</button><p>Citește Biblia într-un an și primești o insignă de la liderul de tineret.</p></footer>',
    )
  );
}
function showPlan() {
  offset = Math.floor(day / 30) * 30;
  go(1);
}
function plan() {
  return (
    L("<section><h2>План чтения</h2>", "<section><h2>Plan de lectură</h2>") +
    progress() +
    L(
      '<div class="row space"><button aria-label="Назад" ',
      '<div class="row space"><button aria-label="Înapoi" ',
    ) +
    (!offset ? "disabled" : "") +
    ' onclick="offset-=30;draw()">' +
    ic("prev") +
    L(
      '</button><select aria-label="Дни плана" onchange="offset=+this.value;draw()">',
      '</button><select aria-label="Zilele planului" onchange="offset=+this.value;draw()">',
    ) +
    range(13)
      .map(
        (i) =>
          '<option value="' +
          i * 30 +
          '" ' +
          (offset === i * 30 ? "selected" : "") +
          L(">Дни ", ">Zilele ") +
          (i * 30 + 1) +
          "–" +
          Math.min(365, i * 30 + 30) +
          "</option>",
      )
      .join("") +
    L(
      '</select><button aria-label="Далее" ',
      '</select><button aria-label="Înainte" ',
    ) +
    (offset >= 360 ? "disabled" : "") +
    ' onclick="offset+=30;draw()">' +
    ic("next") +
    '</button></div><div class="list">' +
    range(Math.min(30, 365 - offset))
      .map((i) => i + offset)
      .map(
        (d) =>
          '<button class="line ' +
          (d === day ? "soft" : "") +
          '" onclick="selectDay(' +
          d +
          ')">' +
          check(done(d)) +
          L(
            '<div class="grow"><small>День ',
            '<div class="grow"><small>Ziua ',
          ) +
          (d + 1) +
          " · " +
          date(d) +
          "</small><br>" +
          title(d) +
          "</div>" +
          days[d].filter((c) => s.done[c]).length +
          "/" +
          days[d].length +
          "</button>",
      )
      .join("") +
    "</div></section>"
  );
}
function bible() {
  return (
    L("<section><h2>Библия</h2>", "<section><h2>Biblia</h2>") +
    selector() +
    features() +
    "" +
    [books.slice(0, 39), books.slice(39)]
      .map(
        (a, i) =>
          '<h3 class="section">' +
          (i ? L("Новый", "Noul") : L("Ветхий", "Vechiul")) +
          L(
            ' Завет</h3><div class="list">',
            ' Testament</h3><div class="list">',
          ) +
          a
            .map(
              ([n, j, k]) =>
                "<details " +
                (bookOpen === j ? "open" : "") +
                "><summary>" +
                n +
                "<small>" +
                range(k).filter((x) => s.done[j + x]).length +
                " / " +
                k +
                '</small></summary><div class="grid">' +
                range(k)
                  .map(
                    (x) =>
                      '<button class="' +
                      (s.done[j + x] ? "yes" : "") +
                      '" onclick="read(' +
                      (j + x) +
                      ')">' +
                      (x + 1) +
                      "</button>",
                  )
                  .join("") +
                "</div></details>",
            )
            .join("") +
          "</div>",
      )
      .join("") +
    "</section>"
  );
}
let scrollBack = 0;

function back() {
  chapter = -1;
  draw();
  scrollTo(0, scrollBack);
}
function reader() {
  let c = chapter;
  return (
    L(
      '<div class="row section"><button class="chip" onclick="back()">Закрыть</button><button class="chip" onclick="go(2)">Все книги</button><button class="chip" onclick="fontSize(-1)">А−</button><button class="chip" onclick="fontSize(1)">А+</button></div><h2>',
      '<div class="row section"><button class="chip" onclick="back()">Închide</button><button class="chip" onclick="go(2)">Toate cărțile</button><button class="chip" onclick="fontSize(-1)">A−</button><button class="chip" onclick="fontSize(1)">A+</button></div><h2>',
    ) +
    ref(c) +
    "</h2>" +
    selector() +
    features() +
    L("<small>День ", "<small>Ziua ") +
    (day + 1) +
    '</small><article id="verses" style="font-size:' +
    s.size +
    "px;font-family:" +
    (s.serif ? "Georgia,serif" : "system-ui") +
    '">' +
    (texts[c] ? verses(c) : failed ? retry() : L("Загрузка…", "Se încarcă…")) +
    "</article>" +
    references(c) +
    '<button class="btn wide ' +
    (s.done[c] ? "soft" : "") +
    '" onclick="tick(chapter)">' +
    ic("check") +
    (s.done[c]
      ? L("Прочитано · Снять отметку", "Citit · Demarchează")
      : L("Отметить прочитанным", "Marchează drept citit")) +
    '</button><div class="list">' +
    comment(day) +
    '</div><div class="row space">' +
    (c
      ? '<button class="chip" onclick="read(chapter-1)">' +
        ref(c - 1) +
        "</button>"
      : "") +
    (c === days[day].at(-1)
      ? L(
          '<button class="btn soft" onclick="selectDay(day)">К плану дня</button>',
          '<button class="btn soft" onclick="selectDay(day)">Planul zilei</button>',
        ) + nextChapter(c)
      : '<button class="btn soft" onclick="read(chapter+1)">' +
        ref(c + 1) +
        "</button>") +
    "</div>"
  );
}
function notes() {
  let a = Object.keys(s.notes).reverse();
  return (
    L("<section><h2>Заметки</h2>", "<section><h2>Notițe</h2>") +
    savedList() +
    L(
      '<p class="muted space">Видны только на этом устройстве.</p><button class="btn" onclick="note(day)">',
      '<p class="muted space">Vizibile doar pe acest dispozitiv.</p><button class="btn" onclick="note(day)">',
    ) +
    ic("note") +
    title(day) +
    "</button>" +
    (a.length
      ? '<div class="list">' + a.map(comment).join("") + "</div>"
      : L(
          '<p class="space">Здесь появятся ваши мысли о прочитанных главах.</p>',
          '<p class="space">Aici vor apărea notițele tale despre capitolele citite.</p>',
        )) +
    "</section>"
  );
}
function fontSize(i) {
  s.size = Math.min(34, Math.max(16, s.size + i));
  save();
  draw();
}
function settings() {
  return (
    L(
      '<section><h2>Настройки</h2><div class="list"><button class="line" onclick="dates()">Даты чтения ',
      '<section><h2>Setări</h2><div class="list"><button class="line" onclick="dates()">Perioada de lectură ',
    ) +
    ic("cal") +
    "</button></div>" +
    look() +
    imports() +
    L(
      '<div class="list"><div class="line"><span class="grow">Размер текста</span><button class="btn soft" onclick="fontSize(-1)">−</button>',
      '<div class="list"><div class="line"><span class="grow">Mărime text</span><button class="btn soft" onclick="fontSize(-1)">−</button>',
    ) +
    s.size +
    '<button class="btn soft" onclick="fontSize(1)">+</button></div></div><article style="font-size:' +
    s.size +
    "px;font-family:" +
    (s.serif ? "Georgia,serif" : "system-ui") +
    L(
      '">В начале сотворил Бог небо и землю.</article><h3>Мои данные</h3><p class="muted space">Данные хранятся в этом браузере. Перед очисткой или сменой телефона сохраните копию.</p><button class="btn wide" onclick="backup()">Сохранить копию</button><button class="chip space" onclick="document.querySelector(&quot;#file&quot;).click()">Восстановить из файла</button><input hidden type="file" id="file" accept=".json" onchange="restore(this.files[0])"><footer>Синодальный перевод · <a href="https://github.com/scrollmapper/bible_databases/blob/master/formats/csv/RusSynodal.csv" target="_blank" rel="noopener">RusSynodal</a><button class="chip" onclick="sharePlan()">Telegram и QR-код</button></footer></section>',
      '">La început, Dumnezeu a făcut cerurile și pământul.</article><h3>Datele mele</h3><p class="muted space">Datele sunt păstrate în acest browser. Salvează o copie înainte de a șterge datele sau de a schimba telefonul.</p><button class="btn wide" onclick="backup()">Salvează o copie</button><button class="chip space" onclick="document.querySelector(&quot;#file&quot;).click()">Restabilește din fișier</button><input hidden type="file" id="file" accept=".json" onchange="restore(this.files[0])"><footer>Traducerea sinodală rusă · <a href="https://github.com/scrollmapper/bible_databases/blob/master/formats/csv/RusSynodal.csv" target="_blank" rel="noopener">RusSynodal</a><button class="chip" onclick="sharePlan()">Telegram și QR-cod</button></footer></section>',
    )
  );
}
function backup() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ ...s, marks, prefs })], {
      type: "application/json",
    }),
  );
  a.download = "Bible365-" + today() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function restore(f) {
  if (!f) return;
  try {
    let {
        start,
        done,
        notes,
        size,
        serif,
        dark,
        marks: ms,
        prefs: pr,
      } = JSON.parse(await f.text()),
      valid = (t) =>
        typeof t === "string" &&
        /^\d{4}-\d\d-\d\d$/.test(t) &&
        Number.isFinite(Date.parse(t)),
      ok = (o, n, test) =>
        o &&
        o.constructor === Object &&
        Object.entries(o).every(
          ([k, v]) => /^(0|[1-9]\d*)$/.test(k) && +k < n && test(v),
        );
    if (
      !valid(start) ||
      !ok(done, 1189, valid) ||
      !ok(notes, 365, (t) => typeof t === "string" && t.length <= 30000) ||
      !Number.isInteger(size) ||
      size < 16 ||
      size > 34 ||
      typeof dark !== "boolean" ||
      typeof serif !== "boolean"
    )
      throw Error();
    if (
      confirm(
        L(
          "Заменить отметки, заметки и настройки данными из файла?",
          "Înlocuiești marcajele, notițele și setările cu datele din fișier?",
        ),
      )
    ) {
      if (
        ms &&
        ms.constructor === Object &&
        Object.entries(ms).every(
          ([k, m]) =>
            /^\d{1,4}:\d{1,3}$/.test(k) &&
            +k.split(":")[0] < 1189 &&
            typeof m.note === "string" &&
            typeof m.pin === "boolean" &&
            Number.isInteger(m.color) &&
            m.color >= 0 &&
            m.color <= 4,
        )
      ) {
        for (let k in marks) delete marks[k];
        Object.assign(marks, ms);
        localStorage.setItem("b365.marks", JSON.stringify(marks));
      }
      if (pr) {
        for (let k of ["accent", "ink"])
          if (/^#[a-f0-9]{6}$/i.test(pr[k])) prefs[k] = pr[k];
        for (let k of [
          "theme",
          "font",
          "leading",
          "margin",
          "nonum",
          "continuous",
        ])
          if (
            (typeof pr[k] === "boolean" &&
              ["nonum", "continuous"].includes(k)) ||
            (Number.isFinite(pr[k]) &&
              pr[k] >= 0 &&
              pr[k] <= 32 &&
              (!["theme", "font"].includes(k) ||
                (Number.isInteger(pr[k]) && pr[k] < (k === "theme" ? 9 : 5))))
          )
            prefs[k] = pr[k];
        savePrefs();
      }
      s = { start, done, notes, size, serif, dark };
      save();
      selectDay(current());
    }
  } catch {
    alert(
      L(
        "Файл не подходит для Библии 365.",
        "Fișier incompatibil cu Biblia 365.",
      ),
    );
  }
}
function draw() {
  stylePage();
  main.innerHTML =
    chapter >= 0 ? reader() : [home, plan, bible, notes, settings][page]();
  $("nav").innerHTML = [
    L("Сегодня", "Astăzi"),
    L("План", "Plan"),
    L("Библия", "Biblia"),
    L("Заметки", "Notițe"),
    L("Настройки", "Setări"),
  ]
    .map(
      (n, i) =>
        '<button class="' +
        ((chapter >= 0 ? 2 : page) === i ? "on" : "") +
        '" onclick="' +
        ["selectDay(current())", "showPlan()", "go(2)", "go(3)", "go(4)"][i] +
        '">' +
        ic(["home", "cal", "book", "note", "tune"][i]) +
        n +
        "</button>",
    )
    .join("");
}
const marks = JSON.parse(localStorage.getItem("b365.marks") || "{}");
function engraving() {
  return (
    '<svg class="engrave" aria-hidden="true" viewBox="0 0 190 150" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="99" cy="75" r="66" stroke-dasharray="1 4"/><g transform="rotate(-10 90 75)"><path d="M15 50Q60 39 95 62Q130 39 175 50L183 121Q130 110 95 132Q60 110 7 121Z"/>' +
    [1, -1]
      .map(
        (d) =>
          '<g transform="translate(95 0) scale(' +
          d +
          ' 1)"><path d="M0 57Q28 33 73 43L81 112Q36 102 0 126ZM0 129Q28 109 84 116M0 57V124"/>' +
          range(10)
            .map(
              (j) =>
                '<path transform="translate(0 ' +
                j * 5.4 +
                ')" d="M10 62Q35 47 64 52" stroke-width=".9"/>',
            )
            .join("") +
          "</g>",
      )
      .join("") +
    '<path fill="currentColor" d="M120 45L123 133L129 127L136 130L130 42Z"/></g></svg>'
  );
}
function nextChapter(c) {
  return c < 1188
    ? '<button class="chip" onclick="read(chapter+1)">' +
        ref(c + 1) +
        "</button>"
    : "";
}
function retry() {
  return (
    '<button class="btn" onclick="read(chapter)">' +
    L("Загрузить снова", "Reîncearcă") +
    "</button>"
  );
}
function features() {
  return (
    '<div class="row tools"><button class="chip" onclick="searchBox()">' +
    L("Поиск", "Caută") +
    '</button><button class="chip" onclick="shelf()">' +
    L("Закладки", "Semne") +
    "</button>" +
    (chapter >= 0
      ? '<button class="chip" onclick="go(2)">' +
        L("Книги", "Cărți") +
        "</button>"
      : '<button class="chip" onclick="read(+(localStorage.getItem(\'b365.last\')||0))">' +
        L("Продолжить", "Continuă") +
        "</button>") +
    "</div>"
  );
}
function verses(c) {
  localStorage.setItem("b365.last", c);
  return Object.entries(texts[c])
    .map(([n, t]) => {
      let m = marks[c + ":" + n] || {};
      return (
        '<p id="v' +
        n +
        '" role="button" tabindex="0" onclick="verseMenu(' +
        c +
        "," +
        n +
        ')" onkeydown="if(event.key===\'Enter\')this.click()" style="background:' +
        ["transparent", "#edbb4966", "#79c69066", "#8bb2f366", "#ed8d9966"][
          m.color || 0
        ] +
        '"><sup>' +
        n +
        "</sup>" +
        (m.pin ? "⚑ " : "") +
        esc(t) +
        (m.note ? " ✎" : "") +
        "</p>"
      );
    })
    .join("");
}
function verseMenu(c, n) {
  let m = marks[c + ":" + n] || {};
  popup(
    ref(c) + ":" + n,
    '<p class="space">' +
      esc(texts[c][n]) +
      '</p><label><input type="checkbox" id="pin" ' +
      (m.pin ? "checked" : "") +
      "> " +
      L("Закладка", "Semn de carte") +
      '</label><div class="row space">' +
      ["transparent", "#edbb49", "#79c690", "#8bb2f3", "#ed8d99"]
        .map(
          (color, j) =>
            '<input type="radio" class="paint" name="paint" style="background:' +
            color +
            '" value="' +
            j +
            '" aria-label="' +
            (j || L("Без цвета", "Fără culoare")) +
            '" ' +
            ((m.color || 0) === j ? "checked" : "") +
            ">",
        )
        .join("") +
      '</div><textarea placeholder="' +
      L("Добавить заметку", "Adaugă o notiță") +
      '">' +
      esc(m.note || "") +
      '</textarea><div class="row"><button class="chip" onclick="compare(' +
      c +
      "," +
      n +
      ')">' +
      L("Сравнить", "Compară") +
      '</button><button class="btn" onclick="saveVerse(' +
      c +
      "," +
      n +
      ')">' +
      L("Сохранить", "Salvează") +
      '</button></div><div id="parallel"></div>',
  );
}
function saveVerse(c, n) {
  let k = c + ":" + n,
    m = {
      pin: $("#pin").checked,
      color: +$("input[name=paint]:checked").value,
      note: $("textarea").value.trim(),
    };
  if (m.pin || m.color || m.note) marks[k] = m;
  else delete marks[k];
  localStorage.setItem("b365.marks", JSON.stringify(marks));
  modal.close();
  draw();
}
function savedList(pins = false) {
  let a = Object.entries(marks).filter(([k, m]) => (pins ? m.pin : true));
  return a.length
    ? '<div class="list">' +
        a
          .map(([k, m]) => {
            let [c, n] = k.split(":").map(Number);
            return (
              '<button class="line" onclick="jump(' +
              c +
              "," +
              n +
              ')"><div class="grow"><b>' +
              ref(c) +
              ":" +
              n +
              "</b> " +
              (m.pin ? "⚑ " : "") +
              esc(m.note) +
              "</div></button>"
            );
          })
          .join("") +
        "</div>"
    : "";
}
function shelf() {
  popup(
    L("Закладки", "Semne de carte"),
    savedList(true) ||
      '<p class="space">' +
        L(
          "Нажмите на стих, чтобы добавить закладку.",
          "Apasă pe un verset pentru a adăuga un semn de carte.",
        ) +
        "</p>",
  );
}
async function jump(c, n) {
  modal.close();
  await read(c);
  $("#v" + n)?.scrollIntoView({ block: "center" });
}
async function compare(c, n) {
  let out = $("#parallel"),
    { b, n: ch } = passage(c);
  out.textContent = "…";
  let parts = await Promise.all(
    ["RST", "BTI", "VDCL"]
      .filter((v) => v !== version)
      .map(async (v) => {
        let t;
        try {
          if (v === "RST")
            t = (
              await (
                await fetch("text/" + Math.floor(c / 100) + ".json")
              ).json()
            )[c % 100][n];
          else {
            let rows = await local(v, b, ch).catch(() => null);
            t = rows
              ? rows.find((a) => +a[0] === n)?.[1]
              : (
                  await (
                    await fetch(
                      "https://bolls.life/get-text/" +
                        v +
                        "/" +
                        bolls(b) +
                        "/" +
                        ch +
                        "/",
                      { signal: AbortSignal.timeout(9000) },
                    )
                  ).json()
                ).find((x) => +x.verse === n)?.text;
          }
        } catch {}
        return (
          '<p class="space"><b>' +
          edition(v) +
          "</b><br>" +
          esc(t ? plain(t) : L("Стих недоступен", "Verset indisponibil")) +
          "</p>"
        );
      }),
  );
  out.innerHTML = parts.join("");
}
function searchBox() {
  popup(
    L("Поиск · ", "Căutare · ") + edition(version),
    '<form class="row space" onsubmit="event.preventDefault();findText()"><input id="query" class="grow" required minlength="2" placeholder="' +
      L("Слово или фраза", "Cuvânt sau expresie") +
      '"><button class="btn">' +
      L("Найти", "Caută") +
      '</button></form><div id="found"></div>',
  );
  $("#query").focus();
}
async function findText() {
  let q = $("#query").value.trim().toLowerCase(),
    out = $("#found");
  out.textContent = "…";
  try {
    let a = [];
    if (version !== "RST") {
      let r = await fetch(
        "https://bolls.life/v2/find/" +
          version +
          "?match_whole=true&limit=100&page=1&search=" +
          encodeURIComponent(q),
      );
      if (!r.ok) throw Error();
      let data = await r.json();
      for (let x of data.results || data.data || data) {
        let index = books.findIndex((_, i) => bolls(i) === +x.book);
        if (index < 0) continue;
        let c = books[index][1] + Number(x.chapter) - 1,
          n = Number(x.verse);
        if (!Number.isInteger(n) || !(c >= 0 && c < 1189)) continue;
        a.push(
          '<button class="line" onclick="jump(' +
            c +
            "," +
            n +
            ')"><span class="grow"><b>' +
            ref(c) +
            ":" +
            n +
            "</b> " +
            esc(plain(x.text)) +
            "</span></button>",
        );
      }
    } else
      for (let i = 0; i < 12 && a.length < 100; i++) {
        if (!out.isConnected || !modal.open) return;
        let part = await (await fetch("text/" + i + ".json")).json();
        part.forEach((vers, j) =>
          Object.entries(vers).forEach(([n, t]) => {
            let c = i * 100 + j;
            if (t.toLowerCase().includes(q) && a.length < 100)
              a.push(
                '<button class="line" onclick="version=\'RST\';jump(' +
                  c +
                  "," +
                  n +
                  ')"><span class="grow"><b>' +
                  ref(c) +
                  ":" +
                  n +
                  "</b> " +
                  esc(t) +
                  "</span></button>",
              );
          }),
        );
      }
    out.innerHTML = a.join("") || L("Ничего не найдено", "Nu s-a găsit nimic");
  } catch {
    out.textContent = L("Проверьте подключение", "Verifică conexiunea");
  }
}

draw();
async function setup() {
  let hash = location.hash.slice(1),
    k = hash || localStorage.getItem("personal365");
  if (!k || !/^([0-9a-f]{64})$/.test(k)) return;
  history.replaceState(null, "", location.pathname);
  try {
    let b = Uint8Array.from(
        atob(
          "pz4kCGSfN8iqcy5zxi0dwG8uQ4TIHCg2npkln5AOD74R26TQ2QlmfUl2b4XT8pFKpdJLmSPP7l5BxNKLAgkro1w=",
        ),
        (c) => c.charCodeAt(0),
      ),
      secret = await crypto.subtle.importKey(
        "raw",
        Uint8Array.from(k.match(/../g), (x) => parseInt(x, 16)),
        "AES-GCM",
        false,
        ["decrypt"],
      );
    let url = new TextDecoder().decode(
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: b.slice(0, 12) },
        secret,
        b.slice(12),
      ),
    );
    localStorage.setItem("personal365", k);
    let count = 0,
      last = 0;
    $("#logo").onclick = () => {
      if (Date.now() - last > 900) count = 0;
      last = Date.now();
      if (++count === 5) {
        count = 0;
        popup(
          L("Личный раздел", "Secțiune personală"),
          '<a class="btn space" href="' +
            url +
            L(
              '">Открыть «Слово»</a><button class="chip" onclick="localStorage.removeItem(&quot;personal365&quot;);location.reload()">Скрыть на этом устройстве</button>',
              '">Deschide Slovo</a><button class="chip" onclick="localStorage.removeItem(&quot;personal365&quot;);location.reload()">Ascunde pe acest dispozitiv</button>',
            ),
        );
      }
    };
    if (hash)
      popup(
        L("Личный вход включён", "Acces personal activat"),
        L(
          '<p class="space">Нажмите пять раз подряд на логотип книги, чтобы открыть «Слово».</p>',
          '<p class="space">Apasă de cinci ori pe sigla cărții pentru a deschide Slovo.</p>',
        ),
      );
  } catch {}
}
setup();
