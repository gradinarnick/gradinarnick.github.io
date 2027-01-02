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
  const previous = version;
  ro = !ro;
  prefs.lang = ro ? "ro" : "ru";
  if (!prefs.lock) version = prefs.version = ro ? "VDCL" : "RST";
  savePrefs();
  if (chapter >= 0) keepReading(previous);
  else draw();
}
async function keepReading(previous) {
  const top =
    document.querySelector(".readingBar")?.getBoundingClientRect().bottom || 80;
  const a = [...document.querySelectorAll("#verses p")].find(
    (p) => p.getBoundingClientRect().bottom > top + 3,
  );
  const n = Number(a?.id.slice(1)) || bounds(chapter, readingDay)?.[0] || 1;
  const [c, k] = convert(chapter, n, previous, version);
  const targetDay = readingDay;
  await read(c, targetDay);
  if (chapter !== c) return;
  const node = $("#v" + k);
  if (node && k > 1) scrollBy(0, node.getBoundingClientRect().top - top - 8);
}
function changeVersion(v) {
  const previous = version;
  prefs.lock = true;
  version = prefs.version = v;
  savePrefs();
  if (chapter >= 0) keepReading(previous);
  else draw();
}
const edition = (v) =>
  v !== "RST" && installed(v)?.name
    ? esc(installed(v).name)
    : {
        RST: L("Синодальный", "Traducerea sinodală"),
        BTI: L("Кулаков · 2015", "Kulakov · 2015"),
        VDCL: "D. Cornilescu · 1931",
      }[v];
function versionTitle(v) {
  const mod = v === "RST" ? null : installed(v);
  if (mod?.name) return esc(mod.name);
  return v === "RST"
    ? L("Синодальный", "Sinodală")
    : v === "BTI"
      ? L("Кулаков", "Kulakov")
      : "D. Cornilescu";
}
function selector() {
  return (
    '<button class="selector" onclick="versionsMenu()">' +
    ic("book", 20) +
    "<span>" +
    versionTitle(version) +
    "</span><small>" +
    (version === "VDCL" ? "RO" : "RU") +
    "</small>" +
    ic("down", 18) +
    "</button>"
  );
}
function versionsMenu() {
  popup(
    L("Перевод Библии", "Traducerea Bibliei"),
    '<div class="editions">' +
      ["RST", "BTI", "VDCL"]
        .map(
          (v) =>
            '<button class="edition ' +
            (v === version ? "chosen" : "") +
            '" onclick="modal.close(); changeVersion(\'' +
            v +
            '\')"><span class="monogram">' +
            (v === "VDCL" ? "RO" : "RU") +
            '</span><span class="grow">' +
            edition(v) +
            "<small>" +
            (v === "RST"
              ? L("Классический · 66 книг", "Ediția clasică · 66 de cărți")
              : v === "BTI"
                ? L("Под редакцией Кулаковых", "În limba rusă")
                : L("На румынском языке", "În limba română")) +
            "</small></span>" +
            (v === version ? ic("check") : "") +
            "</button>",
        )
        .join("") +
      "</div>",
  );
}
function readingBar(c) {
  return (
    '<div class="readingBar"><button class="round" aria-label="' +
    L("Назад", "Înapoi") +
    '" onclick="back()">' +
    ic("prev", 25) +
    '</button><div class="refgroup"><button aria-label="' +
    L("Выбрать главу", "Alege capitolul") +
    '" onclick="chooseChapter()"><b>' +
    dailyRef(c, readingDay) +
    "</b>" +
    ic("down", 17) +
    '</button><button class="under" onclick="versionsMenu()"><span>' +
    versionTitle(version) +
    "</span>" +
    ic("down", 14) +
    '</button></div><button class="round" aria-label="' +
    L("Поиск", "Caută") +
    '" onclick="searchBox()">' +
    ic("search") +
    '</button><button class="round" aria-label="' +
    L("Закладки", "Semne de carte") +
    '" onclick="shelf()">' +
    ic("pin") +
    '</button><button class="round aa" onclick="typeSettings()" aria-label="' +
    L("Размер текста", "Mărimea textului") +
    '">Aa</button></div>'
  );
}
function chooseChapter() {
  let [name, start, count] = book(chapter);
  popup(
    name,
    '<button class="chip" onclick="modal.close();go(2)">' +
      ic("book") +
      L("Все книги", "Toate cărțile") +
      '</button><div class="grid">' +
      range(count)
        .map(
          (j) =>
            '<button class="' +
            (start + j === chapter ? "yes" : checked(start + j) ? "soft" : "") +
            '" onclick="modal.close();read(' +
            (start + j) +
            ')">' +
            (j + 1) +
            "</button>",
        )
        .join("") +
      "</div>",
  );
  modal.querySelector(".yes")?.scrollIntoView({ block: "nearest" });
}
function typeSettings() {
  popup(
    L("Размер текста", "Mărimea textului"),
    '<div class="sizeRow"><button class="btn soft" onclick="resizeText(s.size-1)">A−</button><b id="countSize">' +
      s.size +
      '</b><button class="btn soft" onclick="resizeText(s.size+1)">A+</button></div><p class="muted">' +
      L(
        "Двумя пальцами меняйте размер шрифта. Листайте главы одним пальцем влево и вправо.",
        "Depărtează două degete pe ecran ca să mărești textul. Apropie-le ca să-l micșorezi. Glisează spre stânga pentru capitolul următor sau spre dreapta pentru cel anterior.",
      ) +
      '</p><button class="chip space" onclick="modal.close();go(4)">' +
      L("Шрифты и темы", "Fonturi și teme") +
      "</button>",
  );
}
function resizeText(next, at) {
  const article = $("#verses");
  if (!article) return;
  const size = Math.max(16, Math.min(34, Math.round(next)));
  if (size === s.size) return;
  const anchor = at?.isConnected
    ? at
    : [...article.children].find(
        (el) => el.getBoundingClientRect().bottom > 95,
      );
  const y = anchor?.getBoundingClientRect().top;
  s.size = size;
  article.style.fontSize = size + "px";
  if (anchor) scrollBy(0, anchor.getBoundingClientRect().top - y);
  if ($("#countSize")) $("#countSize").textContent = size;
  if (!pinching) save();
}
let pinching = null,
  blockUntil = 0;
function distance(t) {
  return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
}
function pinchStart(e) {
  if (
    chapter < 0 ||
    modal.open ||
    e.touches.length !== 2 ||
    !e.target.closest("#verses")
  )
    return;
  let t = e.touches,
    anchor = document
      .elementFromPoint(
        (t[0].clientX + t[1].clientX) / 2,
        (t[0].clientY + t[1].clientY) / 2,
      )
      ?.closest("#verses p");
  pinching = { start: Math.max(1, distance(t)), size: s.size, anchor };
  if (e.cancelable) e.preventDefault();
}
function pinchMove(e) {
  if (!pinching || e.touches.length !== 2) return;
  if (e.cancelable) e.preventDefault();
  resizeText(
    (pinching.size * distance(e.touches)) / pinching.start,
    pinching.anchor,
  );
}
function pinchEnd(e) {
  if (pinching && e.touches.length < 2) {
    pinching = null;
    blockUntil = Date.now() + 450;
    save();
  }
}
function gestures() {
  document.addEventListener("touchstart", swipeStart, { passive: true });
  document.addEventListener("touchmove", swipeMove, { passive: false });
  document.addEventListener("touchend", swipeEnd, { passive: false });
  document.addEventListener("touchcancel", () => {
    swipe = null;
  });
  document.addEventListener(
    "click",
    (e) => {
      if (
        e.target.closest(
          ".edition,.swatches button,nav button,#lang,.grid button",
        )
      )
        buzz(7);
    },
    true,
  );
  document.addEventListener("touchstart", pinchStart, { passive: false });
  document.addEventListener("touchmove", pinchMove, { passive: false });
  for (let name of ["touchend", "touchcancel"])
    document.addEventListener(name, pinchEnd);
  for (let name of ["gesturestart", "gesturechange"])
    document.addEventListener(
      name,
      (e) => {
        if (pinching || e.target.closest?.("#verses")) e.preventDefault();
      },
      { passive: false },
    );
}
function features() {
  const saved = Number(localStorage.getItem("b365.last") || 0);
  const last = convert(
    saved,
    Number(localStorage.getItem("b365.lastVerse") || 1),
    localStorage.getItem("b365.lastEdition") || version,
    version,
  )[0];
  return (
    '<button class="findBox" onclick="searchBox()">' +
    ic("search") +
    "<span>" +
    L("Слово, фраза или Ин 3:16", "Cuvânt, expresie sau Ioan 3:16") +
    '</span></button><div class="quick"><button onclick="read(' +
    last +
    ')">' +
    ic("book") +
    "<span><small>" +
    L("Продолжить", "Continuă") +
    "</small><b>" +
    ref(last) +
    '</b></span></button><button onclick="shelf()">' +
    ic("pin") +
    L("Закладки", "Semne de carte") +
    "</button></div>"
  );
}
function parseLink(q) {
  let m = q.match(/^(.+?)\s*(\d{1,3})(?:\s*[:.,]\s*(\d{1,3}))?$/u);
  if (!m) return;
  const norm = (t) =>
    t
      .toLowerCase()
      .replace(/[.\s]/g, "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  let name = norm(m[1]),
    i = {
      ин: 42,
      иоан: 42,
      быт: 0,
      мф: 39,
      мк: 40,
      лк: 41,
      пс: 18,
      откр: 65,
      рим: 51,
      евр: 64,
      ioan: 42,
      gen: 0,
      ps: 18,
      psalmul: 18,
    }[name];
  if (i == null)
    i = books.findIndex((b, j) =>
      [ruBooks[j], roBooks[j], usfm[j]].some((t) => norm(t) === name),
    );
  if (i < 0 && name.length > 1)
    i = books.findIndex((b, j) =>
      [ruBooks[j], roBooks[j]].some((t) => norm(t).startsWith(name)),
    );
  if (i >= 0 && +m[2] >= 1 && +m[2] <= books[i][2])
    return [books[i][1] + Number(m[2]) - 1, Number(m[3] || 1)];
}
const entryKey = "b365.entry";
let entry = localStorage.getItem(entryKey) || "",
  readyAuth = null;
function welcome() {
  return (
    '<div class="intro"><div class="cover">' +
    engraving() +
    "</div><h1>" +
    L("Библия за год", "Biblia într-un an") +
    '</h1><div id="account">' +
    accountHTML() +
    '</div><button class="guest" onclick="enterApp(\'guest\')">' +
    L("Продолжить без входа", "Continuă fără cont") +
    "</button><small>" +
    L(
      "Заметки и прогресс остаются в этом браузере.",
      "Notițele și progresul se salvează doar în acest browser.",
    ) +
    "</small></div>"
  );
}
function enterApp(mode) {
  entry = mode;
  localStorage.setItem(entryKey, mode);
  go(0);
}
function restoreLogin() {
  if (entry === "guest") return;
  loadGoogle()
    .then(({ instance }) => {
      if (entry === "google" && !instance.currentUser) {
        entry = "";
        localStorage.removeItem(entryKey);
        draw();
      }
    })
    .catch(() => {});
}
let swipe = null;
function swipeStart(e) {
  swipe = null;
  if (
    e.touches.length !== 1 ||
    pinching ||
    chapter < 0 ||
    modal.open ||
    !e.target.closest("#verses") ||
    e.target.closest("button,a,input")
  )
    return;
  const t = e.touches[0];
  if (
    t.clientX < 23 ||
    t.clientX > innerWidth - 23 ||
    !window.getSelection().isCollapsed
  )
    return;
  swipe = {
    id: t.identifier,
    x: t.clientX,
    y: t.clientY,
    chapter,
    scroll: scrollY,
    start: e.timeStamp,
  };
}
function swipeMove(e) {
  if (!swipe) return;
  const t = e.touches[0];
  if (e.touches.length !== 1 || pinching || swipe.id !== t.identifier) {
    swipe = null;
    return;
  }
  const dx = Math.abs(t.clientX - swipe.x),
    dy = Math.abs(t.clientY - swipe.y);
  if (dy > 10 && dy >= dx * 0.75) {
    swipe = null;
    return;
  }
  if (dx > 12 && dx > 1.6 * dy && e.cancelable) e.preventDefault();
}
function swipeEnd(e) {
  const a = swipe;
  swipe = null;
  if (
    !a ||
    e.touches.length ||
    pinching ||
    chapter !== a.chapter ||
    modal.open ||
    Math.abs(scrollY - a.scroll) > 8 ||
    !window.getSelection().isCollapsed
  )
    return;
  const t = e.changedTouches[0];
  if (!t || t.identifier !== a.id || e.timeStamp - a.start > 1150) return;
  const dx = t.clientX - a.x,
    dy = Math.abs(t.clientY - a.y);
  if (
    Math.abs(dx) < Math.max(48, Math.min(96, innerWidth * 0.15)) ||
    Math.abs(dx) < dy * 1.65
  )
    return;
  if (e.cancelable) e.preventDefault();
  blockUntil = Date.now() + 350;
  const [next, d] = neighbor(dx < 0 ? 1 : -1);
  if (next < 0 || next >= 1189) {
    flash(
      next < 0
        ? L("Первая глава", "Primul capitol")
        : L("Последняя глава", "Ultimul capitol"),
    );
    return;
  }
  buzz(9);
  read(next, d);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    $("#verses")?.animate(
      [
        {
          opacity: 0.55,
          transform: "translateX(" + (dx < 0 ? 18 : -18) + "px)",
        },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: 190, easing: "ease-out" },
    );
}

let account,
  loginModule,
  loginBusy = false,
  authFailed = false;
function accountHTML() {
  return (
    '<div class="login"><button class="gbtn" onclick="googleLogin()" ' +
    (loginBusy ? "disabled" : "") +
    '><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke-width="4"><path stroke="#4285f4" d="M12 12H21Q21 17 17.5 19.5"/><path stroke="#34a853" d="M17.8 19.2A9 9 0 0 1 4 16"/><path stroke="#fbbc05" d="M4 16A9 9 0 0 1 4 8"/><path stroke="#ea4335" d="M4 8A9 9 0 0 1 18.4 5.7"/></svg><span>' +
    (loginBusy
      ? "…"
      : account
        ? esc(account.email || account.displayName || "Google") +
          " · " +
          L("Выйти", "Deconectează-te")
        : L("Войти через Google", "Conectează-te cu Google")) +
    "</span></button><small>" +
    L(
      "Вход по желанию. Заметки и прогресс хранятся только в этом браузере.",
      "Te poți conecta dacă dorești. Notițele și progresul se salvează doar în acest browser.",
    ) +
    "</small></div>"
  );
}
function refreshAccount() {
  if ($("#account")) $("#account").innerHTML = accountHTML();
}
function loadGoogle() {
  if (loginModule) return loginModule;
  const sdk = "https://www.gstatic.com/firebasejs/10.12.2/";
  return (loginModule = Promise.all([
    import("/slovo/config.js"),
    import(sdk + "firebase-app.js"),
    import(sdk + "firebase-auth.js"),
  ])
    .then(async ([config, app, auth]) => {
      const fb =
        app.getApps().find((a) => a.name === "bible365") ||
        app.initializeApp(config.firebaseConfig, "bible365");
      const instance = auth.getAuth(fb);
      auth.onAuthStateChanged(instance, (user) => {
        account = user;
        if (user && entry !== "google") enterApp("google");
        else if (!user && entry === "google" && !loginBusy) {
          entry = "";
          localStorage.removeItem(entryKey);
          go(0);
        }
        refreshAccount();
      });
      await instance.authStateReady();
      account = instance.currentUser;
      return (readyAuth = { instance, auth });
    })
    .catch((e) => {
      loginModule = null;
      throw e;
    }));
}
async function googleLogin() {
  const signingOut = !!account;
  if (loginBusy) return;
  loginBusy = true;
  refreshAccount();
  try {
    const { auth, instance } = readyAuth || (await loadGoogle());
    if (entry === "guest" && page !== 4) return;
    instance.languageCode = ro ? "ro" : "ru";
    if (signingOut) {
      await auth.signOut(instance);
      account = null;
      entry = "";
      localStorage.removeItem(entryKey);
      go(0);
    } else {
      if (instance.currentUser) {
        enterApp("google");
        return;
      }
      const google = new auth.GoogleAuthProvider();
      google.setCustomParameters({ prompt: "select_account" });
      const result = await auth.signInWithPopup(instance, google);
      account = result.user;
      if (entry !== "google") enterApp("google");
    }
  } catch (e) {
    if (!/popup-closed-by-user|cancelled-popup-request/.test(e.code || ""))
      popup(
        "Google",
        '<p class="space">' +
          L(
            "Не удалось войти. Откройте приложение в Safari или Chrome и разрешите всплывающие окна.",
            "Nu te-ai putut conecta. Deschide aplicația în Safari sau Chrome și permite deschiderea ferestrelor pop-up.",
          ) +
          "</p><small>" +
          esc(e.code || "offline") +
          "</small>",
      );
  } finally {
    loginBusy = false;
    refreshAccount();
  }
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
  document.documentElement.lang = ro ? "ro-MD" : "ru";
  document.title = L("Библия", "Biblia") + " 365";
  books.forEach((b, j) => (b[0] = (ro ? roBooks : ruBooks)[j]));
  $("#logo img").src = ro ? "logo-ro.svg" : "logo.svg";
  $('meta[name="apple-mobile-web-app-title"]').content = document.title;
  $("#logo").ariaLabel = document.title;
  $("#brandText").textContent = L("Библия 365", "Biblia 365");
  $("#lang").innerHTML =
    '<span class="' +
    (!ro ? "here" : "") +
    '">RU</span><span class="' +
    (ro ? "here" : "") +
    '">RO</span>';
  $("#lang").ariaLabel = ro ? "Русский" : "Română";
  document.body.classList.toggle("reading", chapter >= 0);
  $('meta[name="theme-color"]').content =
    getComputedStyle(document.body).getPropertyValue("--deep").trim() ||
    "#124c40";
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
    L("Язык интерфейса", "Limba aplicației") +
    "<b>" +
    L("Русский / RO", "Română") +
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
      ["accent", L("Цвет оформления", "Culoarea principală"), t[5]],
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
    ["Georgia", L("Системный", "Implicit"), "Palatino", "Verdana", "Times"]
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
      ["leading", L("Интервал", "Spațiu între rânduri"), 1.3, 2.2, 0.1, 1.7],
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
    L("Сбросить оформление", "Revino la aspectul inițial") +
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
  let list;
  try {
    list = JSON.parse(localStorage.getItem("slovo.mods") || "[]");
  } catch {
    return;
  }
  if (!Array.isArray(list)) return;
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
    (v === "BTI" ? "ru/bible/313/" : "ro/bible/1996/") +
    usfm[b] +
    "." +
    n +
    "." +
    (v === "BTI" ? "BTI" : "VDCL")
  );
}
let request = 0,
  failed = false;
async function read(i, d = null) {
  readingDay = d != null && schedule()[d]?.includes(i) ? d : null;
  if (chapter < 0) scrollBack = scrollY;
  chapter = i;
  bookOpen = book(i)[1];
  day = readingDay ?? of(i);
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
      let r = await fetch("text/" + Math.floor(i / 100) + ".json?v=rst66");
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
      : "D. Cornilescu 1931 · Bible.com") +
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
      "Aplicația recunoaște automat traducerile salvate de Slovo în acest browser. Poți adăuga și un fișier .SQLite3. Fișierul rămâne pe dispozitivul tău.",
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
    L("Прочитано", "Capitole citite") +
    " · " +
    count +
    L(" из 1 189 глав", " din 1 189") +
    "</strong><b>" +
    p.toLocaleString(ro ? "ro-MD" : "ru", { maximumFractionDigits: 2 }) +
    '%</b></div><div class="scale"><div style="width:' +
    p +
    '%"></div></div><div class="row muted"><span>' +
    L("День ", "Ziua ") +
    '<b id="dest">' +
    (day + 1) +
    '</b> / 365</span><span id="preview">' +
    title(day) +
    "</span></div>" +
    daySlider() +
    "</section>"
  );
}
function daySlider() {
  return (
    '<input class="seek" aria-label="' +
    L("Перейти к дню", "Alege ziua") +
    '" type="range" min="1" max="365" value="' +
    (day + 1) +
    '" style="--pos:' +
    (day / 364) * 100 +
    '%" oninput="seek(this)" onchange="selectDay(+this.value-1)">'
  );
}
function seek(e) {
  if (+e.value % 10 === 0) buzz(5);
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
  down: "M6 9l6 6 6-6",
  search: "M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0M16 16l6 6",
  pin: "M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-4Z",
  print: "M6 8V3H18V8M6 17H3V8H21V17H18M6 14H18V21H6ZM17 11H18",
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
      .toLocaleDateString(ro ? "ro-MD" : "ru-RU", {
        timeZone: "UTC",
        day: "numeric",
        month: long ? "long" : "short",
        year: "numeric",
      })
      .replace(" г.", "");
let day = current();
// Chapter IDs refer to the open edition. Each bridge is a shared reading unit.
// Columns: Synodal chapter id, first verse, Cornilescu chapter id, first verse.
// Compared with SIL RSC/ENG versification and Cornilescu 1931 (Bible.com/1996).
const nativeDay = (i) => Math.ceil(((i + 1) * 365) / 1189) - 1;
const ruUnits = range(1189).map(() => []),
  roUnits = range(1189).map(() => []);
function unit(r, a, c, b) {
  const u = { r, a, c, b, id: r + "-" + c, d: nativeDay(r) };
  ruUnits[r].push(u);
  roUnits[c].push(u);
}
const shifts = [
  [129, 1, 128, 16],
  [129, 2, 129, 1], // Num 13
  [146, 1, 145, 40],
  [146, 2, 146, 1],
  [191, 1, 191, 1],
  [191, 16, 192, 1],
  [192, 1, 192, 2], // Josh 5–6
  [259, 1, 258, 29],
  [259, 2, 259, 1],
  [474, 1, 474, 1],
  [474, 31, 475, 1],
  [475, 1, 475, 6],
  [475, 20, 476, 1],
  [476, 1, 476, 9],
  [662, 1, 662, 1],
  [662, 17, 663, 1],
  [663, 1, 663, 2],
  [671, 1, 671, 2],
  [677, 1, 676, 13],
  [677, 2, 677, 1],
  [852, 1, 852, 1],
  [852, 31, 853, 1],
  [853, 1, 853, 4],
  [875, 1, 874, 16],
  [875, 2, 875, 1],
  [890, 1, 889, 17],
  [890, 2, 890, 1],
  [1080, 1, 1080, 1],
  [1080, 24, 1082, 25],
  [1082, 1, 1082, 1],
];
shifts.forEach((row) => unit(...row));
const headings = new Set([
  3, 4, 5, 6, 7, 8, 9, 12, 13, 18, 19, 20, 21, 22, 30, 31, 34, 36, 38, 39, 40,
  41, 42, 44, 45, 46, 47, 48, 49, 53, 55, 56, 57, 58, 59, 61, 62, 63, 64, 65,
  67, 68, 69, 70, 75, 76, 77, 80, 81, 83, 84, 85, 88, 89, 92, 102, 108, 140,
]);
for (let p = 1; p <= 150; p++) {
  let r = p <= 9 || p >= 148 ? p : p - 1;
  if (p === 10) unit(486, 22, 487, 1);
  else if (p === 115) unit(590, 9, 592, 1);
  else if (p === 116) {
    unit(591, 1, 593, 1);
    unit(592, 1, 593, 10);
  } else if (p === 147) {
    unit(623, 1, 624, 1);
    unit(624, 1, 624, 12);
  } else
    unit(
      477 + r,
      headings.has(p) ? 2 : [51, 52, 54, 60].includes(p) ? 3 : 1,
      477 + p,
      1,
    );
}
for (let i = 0; i < 1189; i++) if (!ruUnits[i].length) unit(i, 1, i, 1);
roUnits.forEach((list) => list.sort((x, y) => x.b - y.b));
const units = (v = version) => (v === "VDCL" ? roUnits : ruUnits);
function locate(c, n, v) {
  const list = units(v)[c];
  return list.findLast((u) => (v === "VDCL" ? u.b : u.a) <= n) || list[0];
}
function convert(c, n, from, to) {
  n = Number(n);
  if ((from === "VDCL") === (to === "VDCL")) return [c, n];
  const u = locate(c, n, from),
    forward = to === "VDCL";
  let r = forward ? n : n - u.b + u.a,
    t = forward ? n - u.a + u.b : n;
  if (u.r === 489) {
    if (forward && n === 6) t = 5;
    if (!forward && n === 6) r = 6;
  }

  if (u.r === 103 || u.r === 681) {
    const z = u.r === 103 ? 55 : 19;
    if (forward && n > z) t++;
    if (!forward && n > z) r--;
  }
  return forward ? [u.c, Math.max(0, t)] : [u.r, Math.max(0, r)];
}
const dayLists = [ruUnits, roUnits].map((group) => {
  const out = range(365).map(() => []);
  group.forEach((list, i) => {
    for (const d of new Set(list.map((u) => u.d))) out[d].push(i);
  });
  return out;
});
const schedule = () => dayLists[version === "VDCL" ? 1 : 0];
const first = (d) => schedule()[d][0],
  of = (c) => units()[c][0].d;
const selected = (c, d) => units()[c].filter((u) => d == null || u.d === d);
const checked = (c, d) =>
  selected(c, d).every((u) => s.done[u.r] || s.parts?.[u.id]);
function mark(c, d, on) {
  s.parts ||= {};
  for (const u of selected(c, d)) {
    const all = ruUnits[u.r];
    if (s.done[u.r]) {
      for (const x of all) s.parts[x.id] = s.done[u.r];
      delete s.done[u.r];
    }
    if (on) s.parts[u.id] ||= today();
    else delete s.parts[u.id];
    if (all.every((x) => s.parts[x.id])) {
      s.done[u.r] = s.parts[u.id];
      for (const x of all) delete s.parts[x.id];
    }
  }
}
function bounds(c, d) {
  const list = units()[c];
  if (d == null || list.every((u) => u.d === d)) return null;
  const i = list.findIndex((u) => u.d === d);
  if (i < 0) return null;
  return [
    i ? list[i].b : 1,
    list[i + 1]?.b - 1 ||
      { 145: 40, 192: 27, 475: 24, 593: 19, 676: 13, 853: 37, 1082: 27 }[c],
  ];
}
function dailyRef(c, d) {
  const z = bounds(c, d);
  return ref(c) + (z ? ":" + z[0] + (z[0] !== z[1] ? "–" + z[1] : "") : "");
}
let readingDay = null;
// Older backups and bookmarks use the numbering of the previous Russian edition.
function storedVerse(c, n) {
  if (c === 852 && n >= 24) return n + 67;
  if ((c === 640 && n >= 14) || (c === 645 && n >= 8)) return n + 1;
  return n;
}
function classicVerse(c, n) {
  if (c === 852 && n >= 24) return n >= 91 ? n - 67 : 0;
  if (c === 640 && n >= 14) return n === 14 ? 0 : n - 1;
  if (c === 645 && n >= 8) return n === 8 ? 0 : n - 1;
  if ((c === 631 && n > 27) || (c === 210 && n > 33)) return 0;
  return n;
}
function markKey(c, n) {
  const [i, k] = convert(c, n, version, "RST");
  return k > 0 && convert(i, k, "RST", version)[1] === +n
    ? i + ":" + storedVerse(i, k)
    : "ro:" + c + ":" + n;
}
function markTarget(k) {
  const [c, old] = k.replace(/^ro:/, "").split(":").map(Number);
  const n = k.startsWith("ro:") ? old : classicVerse(c, old);
  if (!n) return [c, 0, "RST"];
  const src = k.startsWith("ro:") ? "VDCL" : "RST";
  const [i, v] = convert(c, n, src, version);
  return v > 0 && convert(i, v, version, src)[1] === n
    ? [i, v, version]
    : [c, n, src];
}
function goMark(c, n, v) {
  if (version !== v) {
    version = prefs.version = v;
    savePrefs();
  }
  jump(c, n);
}

const book = (c) => books.findLast((b) => b[1] <= c),
  ref = (c) =>
    (ro && book(c)[0] === "Psalmii" ? "Psalmul" : book(c)[0]) +
    " " +
    (c - book(c)[1] + 1),
  done = (d) => schedule()[d].every((c) => checked(c, d)),
  total = () => units().reduce((sum, _, i) => sum + Number(checked(i)), 0);
function title(d) {
  let a = schedule()[d];
  return a
    .reduce((groups, c) => {
      if (
        !groups.length ||
        book(groups.at(-1)[0]) !== book(c) ||
        bounds(c, d) ||
        bounds(groups.at(-1)[0], d) ||
        groups.at(-1).at(-1) + 1 !== c
      )
        groups.push([]);
      groups.at(-1).push(c);
      return groups;
    }, [])
    .map(
      (g) =>
        (ro && g.length > 1 && book(g[0])[0] === "Psalmii"
          ? ref(g[0]).replace("Psalmul ", "Psalmii ")
          : dailyRef(g[0], d)) +
        (g.length > 1 ? "–" + (g.at(-1) - book(g[0])[1] + 1) : ""),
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
        "Modificările nu s-au salvat. Salvează o copie din meniul „Setări”.",
      ),
    );
  }
}
function go(p) {
  readingDay = null;
  page = p;
  chapter = -1;
  draw();
  scrollTo(0, 0);
}
function selectDay(i) {
  day = i;
  go(0);
}
function tick(c, d = readingDay) {
  const on = !checked(c, d);
  buzz(on ? 14 : 6);
  if (on) flash(dailyRef(c, d) + L(" · Прочитано", " · Citit"));
  mark(c, d, on);
  save();
  draw();
}
function finish(d) {
  buzz(18);
  const on = !done(d);
  for (const c of schedule()[d]) mark(c, d, on);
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
  window.open(tg, "_blank", "noopener");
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
        '</b></div><p class="muted space">Planul durează 365 de zile. Dacă schimbi data de început, păstrezi toate notițele și bifele.</p><button class="btn wide" onclick="changeDate()">Salvează</button>',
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
        '</small><textarea maxlength="30000" rows="7" placeholder="Ce ți-a rămas în minte din ce ai citit?">',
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
  buzz(14);
  flash(L("Сохранено", "Modificările au fost salvate."));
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
  let c = schedule()[day].find((i) => !checked(i, day)) ?? first(day);
  return (
    '<div class="daily">' +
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
    '<div class="hero">' +
    engraving() +
    '<button class="translation" onclick="versionsMenu()">' +
    versionTitle(version) +
    ic("down", 16) +
    '</button><h1 id="preview">' +
    title(day) +
    '</h1><button class="btn" onclick="read(' +
    c +
    ',day)">' +
    ic("book", 20) +
    (done(day)
      ? L("Перечитать", "Recitește")
      : c === first(day)
        ? L("Читать", "Citește")
        : L("Продолжить", "Continuă")) +
    "</button></div>" +
    '<div class="timeline"><div class="row"><span>' +
    L("День ", "Ziua ") +
    '<b id="dest">' +
    (day + 1) +
    L("</b> из 365", "</b> din 365") +
    "</span><small>" +
    L("Прочитано ", "Progres: ") +
    ((total() * 100) / 1189).toLocaleString(ro ? "ro-MD" : "ru", {
      maximumFractionDigits: 1,
    }) +
    "%</small></div>" +
    daySlider() +
    "</div>" +
    '<div class="list">' +
    schedule()
      [day].map(
        (i) =>
          L(
            '<div class="line"><button aria-label="Отметить ',
            '<div class="line"><button aria-label="' +
              (checked(i, day) ? "Debifează " : "Bifează "),
          ) +
          dailyRef(i, day) +
          '" aria-pressed="' +
          !!checked(i, day) +
          '" onclick="tick(' +
          i +
          ',day)">' +
          check(checked(i, day)) +
          '</button><button class="row grow" onclick="read(' +
          i +
          ',day)">' +
          dailyRef(i, day) +
          ic("next", 18) +
          "</button></div>",
      )
      .join("") +
    '</div><div class="row actions"><button class="chip" onclick="finish(day)">' +
    ic("check", 18) +
    (done(day)
      ? L("Снять отметки за день", "Debifează toate capitolele")
      : L("Отметить весь день", "Bifează toate capitolele")) +
    '</button></div><div class="dailyNote">' +
    comment(day) +
    "</div></div>"
  );
}
function showPlan() {
  offset = Math.floor(day / 30) * 30;
  go(1);
}
function plan() {
  return (
    L("<section><h2>План чтения</h2>", "<section><h2>Plan de lectură</h2>") +
    L(
      '<button class="dates row wide" onclick="dates()"><div class="row"><div><small>Дата начала</small><b>',
      '<button class="dates row wide" onclick="dates()"><div class="row"><div><small>Data de început</small><b>',
    ) +
    date(0) +
    L(
      "</b></div></div><i></i><div><small>Дата завершения</small><b>",
      "</b></div></div><i></i><div><small>Data de încheiere</small><b>",
    ) +
    date(364) +
    "</b></div>" +
    ic("cal", 21) +
    "</button>" +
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
          schedule()[d].filter((c) => checked(c, d)).length +
          "/" +
          schedule()[d].length +
          "</button>",
      )
      .join("") +
    "</div></section>" +
    L(
      '<footer class="center">Отдел молодёжного служения<br>Унион Церквей Молдовы<button class="chip" onclick="sharePlan()">Группа в Telegram</button><p>Прочитай Библию за год и получи памятный значок у лидера молодёжи.</p></footer>',
      '<footer class="center">Departamentul de Tineret<br>Uniunea de Biserici din Moldova<button class="chip" onclick="sharePlan()">Grupul de pe Telegram</button><p>După ce citești Biblia într-un an, poți primi o insignă de la liderul de tineret.</p></footer>',
    )
  );
}
function bible() {
  return (
    L(
      "<section class=catalog><h2>Библия</h2>",
      "<section class=catalog><h2>Biblia</h2>",
    ) +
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
                range(k).filter((x) => checked(j + x)).length +
                " / " +
                k +
                '</small></summary><div class="grid">' +
                range(k)
                  .map(
                    (x) =>
                      '<button class="' +
                      (checked(j + x) ? "yes" : "") +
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
  readingDay = null;
  chapter = -1;
  draw();
  scrollTo(0, scrollBack);
}
function reader() {
  let c = chapter;
  return (
    readingBar(c) +
    '<article id="verses" style="font-size:' +
    s.size +
    "px;font-family:" +
    (s.serif ? "Georgia,serif" : "system-ui") +
    '">' +
    (texts[c] ? verses(c) : failed ? retry() : L("Загрузка…", "Se încarcă…")) +
    "</article>" +
    (bounds(c, readingDay)
      ? '<button class="chip" onclick="read(chapter)">' +
        L("Открыть всю главу", "Citește tot capitolul") +
        "</button>"
      : "") +
    references(c) +
    '<button class="btn wide ' +
    (checked(c, readingDay) ? "soft" : "") +
    '" onclick="tick(chapter)">' +
    ic("check") +
    (checked(c, readingDay)
      ? L("Прочитано · Снять отметку", "Citit · Debifează")
      : bounds(c, readingDay)
        ? L("Отметить отрывок", "Am citit pasajul")
        : L("Отметить прочитанным", "Am citit capitolul")) +
    '</button><div class="list">' +
    comment(day) +
    '</div><div class="chapterNav">' +
    navLink(-1) +
    navLink(1) +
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
      '<p class="muted space">Notițele se păstrează doar în acest browser.</p><button class="btn" onclick="note(day)">',
    ) +
    ic("note") +
    title(day) +
    "</button>" +
    (a.length
      ? '<div class="list">' + a.map(comment).join("") + "</div>"
      : L(
          '<p class="space">Здесь появятся ваши мысли о прочитанных главах.</p>',
          '<p class="space">Aici vei găsi notițele tale.</p>',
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
    '<div id="account">' +
    accountHTML() +
    "</div>" +
    look() +
    '<div class="list"><button class="line" onclick="pref(\'silent\',!prefs.silent)">' +
    check(!prefs.silent) +
    L("Вибрация при нажатии", "Vibrații la atingere") +
    '</button><button class="line" onclick="printDays()">' +
    ic("print") +
    L("Распечатать план", "Tipărește planul") +
    "</button></div>" +
    imports() +
    L(
      '<div class="list"><div class="line"><span class="grow">Размер текста</span><button class="btn soft" onclick="fontSize(-1)">−</button>',
      '<div class="list"><div class="line"><span class="grow">Mărimea textului</span><button class="btn soft" onclick="fontSize(-1)">−</button>',
    ) +
    s.size +
    '<button class="btn soft" onclick="fontSize(1)">+</button></div></div><article style="font-size:' +
    s.size +
    "px;font-family:" +
    (s.serif ? "Georgia,serif" : "system-ui") +
    L(
      '">В начале сотворил Бог небо и землю.</article><h3>Мои данные</h3><p class="muted space">Данные хранятся в этом браузере. Перед очисткой или сменой телефона сохраните копию.</p><button class="btn wide" onclick="backup()">Сохранить копию</button><button class="chip space" onclick="document.querySelector(&quot;#file&quot;).click()">Восстановить из файла</button><input hidden type="file" id="file" accept=".json" onchange="restore(this.files[0])"><footer>Синодальный перевод · <a href="https://github.com/onlydotbible/rst/tree/00ae4ffbd7a4ac1fb70ebb941109439316e4f5c9/parsed66" target="_blank" rel="noopener">Only.Bible · RST66</a><button class="chip" onclick="sharePlan()">Telegram</button></footer></section>',
      '">La început, Dumnezeu a făcut cerurile și pământul.</article><h3>Datele mele</h3><p class="muted space">Datele tale se păstrează doar în acest browser. Salvează o copie înainte să schimbi telefonul sau să ștergi datele din browser.</p><button class="btn wide" onclick="backup()">Salvează o copie</button><button class="chip space" onclick="document.querySelector(&quot;#file&quot;).click()">Restabilește datele din fișier</button><input hidden type="file" id="file" accept=".json" onchange="restore(this.files[0])"><footer>Traducerea sinodală rusă · <a href="https://github.com/onlydotbible/rst/tree/00ae4ffbd7a4ac1fb70ebb941109439316e4f5c9/parsed66" target="_blank" rel="noopener">Only.Bible · RST66</a><button class="chip" onclick="sharePlan()">Telegram</button></footer></section>',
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
        parts = {},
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
      !parts ||
      parts.constructor !== Object ||
      !Object.entries(parts).every(
        ([k, v]) => /^\d{1,4}-\d{1,4}$/.test(k) && valid(v),
      ) ||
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
          "Vrei să înlocuiești progresul, notițele și setările cu cele din fișier?",
        ),
      )
    ) {
      if (
        ms &&
        ms.constructor === Object &&
        Object.entries(ms).every(
          ([k, m]) =>
            /^(?:ro:)?\d{1,4}:\d{1,3}$/.test(k) &&
            +k.split(":").at(-2) < 1189 &&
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
      s = { start, done, parts, notes, size, serif, dark };
      save();
      selectDay(current());
    }
  } catch {
    alert(
      L(
        "Файл не подходит для Библии 365.",
        "Acest fișier nu este compatibil cu Biblia 365.",
      ),
    );
  }
}
function draw() {
  stylePage();
  document.body.classList.toggle("welcome", !entry);
  if (!entry) {
    main.innerHTML = welcome();
    $("nav").innerHTML = "";
    return;
  }
  main.innerHTML =
    chapter >= 0 ? reader() : [home, plan, bible, notes, settings][page]();
  if (page === 4 && chapter < 0 && !loginModule) loadGoogle().catch(() => {});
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
function neighbor(dir) {
  if (readingDay == null) return [chapter + dir, null];
  const list = schedule()[readingDay],
    i = list.indexOf(chapter) + dir;
  if (list[i] != null) return [list[i], readingDay];
  const d = readingDay + dir,
    other = schedule()[d];
  return other ? [other.at(dir > 0 ? 0 : -1), d] : [chapter + dir, null];
}
function navLink(dir) {
  const [c, d] = neighbor(dir);
  if (c < 0 || c >= 1189) return "<span></span>";
  return (
    '<button onclick="read(' +
    c +
    "," +
    d +
    ')">' +
    (dir < 0 ? ic("prev", 18) : "") +
    dailyRef(c, d) +
    (dir > 0 ? ic("next", 18) : "") +
    "</button>"
  );
}
function retry() {
  return (
    '<button class="btn" onclick="read(chapter,readingDay)">' +
    L("Загрузить снова", "Reîncearcă") +
    "</button>"
  );
}

const emphasis = {
  "3:8": ["пойдем в поле"],
  "182:16": ["Если будешь слушать заповеди Господа, Бога твоего,"],
  "201:59": [
    "Феко, Ефрафа, иначе Вифлеем, Фагор, Етам, Кулон, Татами, Сорес, Карем, Галлим, Вефир и Манохо: одиннадцать городов с их селами.",
  ],
  "226:13": ["и прибьешь ее гвоздем, то я буду бессилен, как и прочие люди"],
  "226:14": [
    "И усыпила его Далида на коленях своих. И когда он уснул, взяла Далида семь кос головы его и воткала в ткань",
  ],
  "348:22": ["сыновей"],
  "410:5": ["Зафоя"],
  "410:10": ["Ваания"],
  "718:5": ["спасение Божие"],
  "936:18": ["ученикам"],
  "944:20": ["Иисус"],
  "1024:13": ["они пришли"],
  "1028:13": ["святого"],
  "1029:25": ["в Антиохию"],
  "1032:34": ["А Иуда возвратился в Иерусалим."],
  "1035:21": ["Акила же и Прискилла остались в Ефесе."],
  "1043:23": ["Иудейскому"],
  "1051:13": ["возлюбленные"],
  "1052:25": ["не имея пастыря"],
  "1053:12": ["чтобы истребить их с земли"],
  "1054:3": ["мужеложству, скотоложству, помыслам"],
  "1062:2": ["и духа заблуждения"],
  "1063:12": ["Божия"],
  "1066:16": ["нечестиво и беззаконно"],
  "1066:19": ["от единства веры"],
  "1081:9": ["Господи"],
  "1115:4": ["Единородного"],
  "1116:20": ["соблазны,"],
  "1140:10": ["клеветников, скотоложников,"],
  "1140:14": ["Иисуса Христа"],
  "1153:2": ["сестре"],
  "1154:3": ["престола"],
  "1164:7": ["весь"],
  "1164:11": ["будучи неплодна"],
  "1164:31": ["и проводив их другим путем"],
  "1164:32": ["других"],
  "1165:20": ["или поражен стрелою"],
  "1166:20": ["Христа"],
  "1168:11": ["слышать"],
  "1168:17": ["слышать"],
  "1168:29": ["слышать"],
};
function classicText(c, n, t) {
  let out = esc(t);
  for (const word of emphasis[c + ":" + n] || []) {
    const phrase = esc(word);
    out = out.replace(phrase, () => "<i>" + phrase + "</i>");
  }
  return out;
}
function verses(c) {
  localStorage.setItem("b365.last", c);
  localStorage.setItem("b365.lastEdition", version);
  const limits = bounds(c, readingDay);
  localStorage.setItem("b365.lastVerse", limits?.[0] || 1);
  return Object.entries(texts[c])
    .filter(([n]) => !limits || (+n >= limits[0] && +n <= limits[1]))
    .map(([n, t]) => {
      if (n === "0")
        return '<div class="muted space"><i>' + esc(t) + "</i></div>";
      let m = marks[markKey(c, n)] || {};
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
        (version === "RST" ? classicText(c, n, t) : esc(t)) +
        (m.note ? " ✎" : "") +
        "</p>"
      );
    })
    .join("");
}
function verseMenu(c, n) {
  if (pinching || Date.now() < blockUntil) return;
  let m = marks[markKey(c, n)] || {};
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
  buzz(14);
  flash(L("Сохранено", "Modificările au fost salvate."));
  let k = markKey(c, n),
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
            let [c, n, src] = markTarget(k);
            return (
              '<button class="line" onclick="goMark(' +
              c +
              "," +
              n +
              ",&quot;" +
              src +
              "&quot;" +
              ')"><div class="grow"><b>' +
              (src === version ? "" : edition(src) + " · ") +
              ref(c) +
              (n
                ? ":" + n
                : ":" +
                  k.split(":").at(-1) +
                  L(" (прежнее издание)", " (ediția anterioară)")) +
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
  let out = $("#parallel");
  out.textContent = "…";
  let parts = await Promise.all(
    ["RST", "BTI", "VDCL"]
      .filter((v) => v !== version)
      .map(async (v) => {
        const [dest, verse] = convert(c, n, version, v);
        const { b, n: ch } = passage(dest);
        let t;
        try {
          if (!verse) t = null;
          else if (v === "RST")
            t = (
              await (
                await fetch("text/" + Math.floor(dest / 100) + ".json?v=rst66")
              ).json()
            )[dest % 100][verse];
          else {
            let rows = await local(v, b, ch).catch(() => null);
            t = rows
              ? rows.find((a) => +a[0] === verse)?.[1]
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
                ).find((x) => +x.verse === verse)?.text;
          }
        } catch {}
        return (
          '<p class="space"><b>' +
          edition(v) +
          (verse ? " · " + ref(dest) + ":" + verse : "") +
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
      L("Слово или Ин 3:16", "Cuvânt sau Ioan 3:16") +
      '"><button class="btn">' +
      L("Найти", "Caută") +
      '</button></form><div id="found"></div>',
  );
  $("#query").focus();
}
async function findText() {
  let q = $("#query").value.trim().toLowerCase(),
    out = $("#found");
  let match = parseLink(q);
  if (match) return jump(...match);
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
        let part = await (await fetch("text/" + i + ".json?v=rst66")).json();
        part.forEach((vers, j) =>
          Object.entries(vers).forEach(([n, t]) => {
            let c = i * 100 + j;
            if (
              +n &&
              t
                .toLowerCase()
                .replace(/\u0301/g, "")
                .includes(q.replace(/\u0301/g, "")) &&
              a.length < 100
            )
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
    out.innerHTML =
      a.join("") || L("Ничего не найдено", "Nu am găsit niciun rezultat.");
  } catch {
    out.textContent = L(
      "Проверьте подключение",
      "Verifică dacă ai acces la internet.",
    );
  }
}

let toastTimer;
function flash(t) {
  let el = $("#flash");
  el.textContent = t;
  el.className = "visible";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.className = ""), 1350);
}
function buzz(ms) {
  if (!prefs.silent && navigator.vibrate)
    try {
      navigator.vibrate(ms);
    } catch {}
}
function printDays() {
  const list = $("#printDays");
  list.innerHTML =
    "<h1>" +
    document.title +
    "</h1><p>" +
    date(0, true) +
    " — " +
    date(364, true) +
    " · gradinarnick.github.io/bible365/</p><div>" +
    books
      .map(
        ([n, j, k]) =>
          "<b>" +
          n +
          "</b> " +
          range(k)
            .map(
              (x) =>
                '<span class="' +
                (checked(j + x) ? "marked" : "") +
                '">' +
                (x + 1) +
                "</span>",
            )
            .join(" "),
      )
      .join(" ") +
    "</div>";
  window.print();
}
gestures();
draw();
restoreLogin();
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
        L("Личный вход включён", "Accesul personal a fost activat"),
        L(
          '<p class="space">Нажмите пять раз подряд на логотип книги, чтобы открыть «Слово».</p>',
          '<p class="space">Apasă de cinci ori la rând pe sigla aplicației ca să deschizi Slovo.</p>',
        ),
      );
  } catch {}
}
setup();
