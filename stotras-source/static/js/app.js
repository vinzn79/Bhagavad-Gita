(function () {
  var KEY = "stotras-prefs";
  var prefs = { lang: "en", mal: false };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}

  function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} }

  function apply() {
    document.body.setAttribute("data-lang", prefs.lang);
    document.documentElement.lang = prefs.lang;
    document.body.classList.toggle("show-mal", !!prefs.mal);
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-set-lang") === prefs.lang ? "true" : "false");
    });
    var t = document.getElementById("mal-toggle");
    if (t) t.checked = !!prefs.mal;
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-set-lang]");
    if (b) { prefs.lang = b.getAttribute("data-set-lang"); save(); apply(); }
  });
  var t = document.getElementById("mal-toggle");
  if (t) t.addEventListener("change", function () { prefs.mal = t.checked; save(); apply(); });
  apply();

  // back-to-top button
  var top = document.querySelector(".totop");
  if (top) {
    window.addEventListener("scroll", function () { top.classList.toggle("show", window.scrollY > 700); }, { passive: true });
    top.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  // offline + install
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
  // Install / update button (always visible)
  var deferred = null;
  var standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (standalone) document.documentElement.classList.add("standalone");
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; });
  window.addEventListener("appinstalled", function () { deferred = null; });
  function helpText() {
    var ua = navigator.userAgent;
    if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1))
      return "Tap the <b>Share</b> button (the square with an arrow), then <b>Add to Home Screen</b>, then <b>Add</b>.";
    if (/SamsungBrowser/i.test(ua)) return "Tap the <b>menu</b> (☰, bottom right), then <b>Add page to</b>, then <b>Home screen</b>.";
    if (/Android/i.test(ua)) return "Tap the <b>⋮</b> menu (top right), then <b>Install app</b> or <b>Add to Home screen</b>.";
    if (/Edg\//.test(ua)) return "Click the <b>⋯</b> menu, then <b>Apps</b>, then <b>Install this site as an app</b>.";
    if (/Firefox/i.test(ua)) return "Firefox on computers cannot install apps. Open this page in <b>Chrome</b> or <b>Edge</b> and click the install icon at the right end of the address bar.";
    return "Click the <b>install icon</b> at the right end of the address bar (a small screen with a down arrow), or open the <b>⋮</b> menu and choose <b>Install</b>. If you see <b>Open in app</b> instead, it is already installed.";
  }
  function updateApp(btn) {
    btn.disabled = true;
    var p = ("serviceWorker" in navigator) ? navigator.serviceWorker.getRegistration().then(function (r) { return r && r.update(); }) : Promise.resolve();
    p.catch(function () {}).then(function () {
      return window.caches ? caches.keys().then(function (ks) {
        return Promise.all(ks.filter(function (k) { return k.indexOf("stotras-") === 0 && k.indexOf("font") < 0; }).map(function (k) { return caches.delete(k); }));
      }) : null;
    }).catch(function () {}).then(function () { setTimeout(function () { location.reload(); }, 400); });
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-app]");
    if (!btn) return;
    e.preventDefault();
    if (standalone) return updateApp(btn);
    if (deferred) { var d = deferred; deferred = null; d.prompt(); return; }
    var help = btn.parentNode.nextElementSibling, fromTop = false;
    if (!help || !help.classList.contains("app-help")) { help = document.querySelector(".app-help"); fromTop = true; }
    if (!help) return;
    help.innerHTML = helpText();
    help.hidden = fromTop ? false : !help.hidden;
    if (fromTop) help.scrollIntoView({ behavior: "smooth", block: "center" });
  });
})();
