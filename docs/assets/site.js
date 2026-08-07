/* Theme toggle — remembers the choice, falls back to the OS setting. */
(function () {
  var KEY = "yz-theme";

  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function load()   { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  function apply(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    var btn = document.querySelector(".theme-toggle");
    if (btn) {
      btn.setAttribute("aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    }
  }

  var saved = load();
  var prefersDark = window.matchMedia &&
                    window.matchMedia("(prefers-color-scheme: dark)").matches;
  apply(saved || (prefersDark ? "dark" : "light"));

  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.querySelector(".theme-toggle");
    if (!btn) return;
    apply(document.documentElement.getAttribute("data-theme"));
    btn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark"
        ? "light" : "dark";
      apply(next);
      store(next);
    });
  });
})();

/* BibTeX: show the entry in a dialog with a copy button.
   Progressive enhancement — without JS the link just opens the .txt file. */
document.addEventListener("DOMContentLoaded", function () {
  var links = document.querySelectorAll("a[data-bib]");
  if (!links.length || !window.HTMLDialogElement) return;

  var dlg = document.createElement("dialog");
  dlg.id = "bibdlg";
  dlg.innerHTML =
    '<div class="bd-head"><p class="bd-title">BibTeX</p>' +
    '<button type="button" data-act="copy">Copy</button>' +
    '<button type="button" data-act="close">Close</button></div><pre></pre>';
  document.body.appendChild(dlg);

  var pre  = dlg.querySelector("pre");
  var copy = dlg.querySelector('[data-act="copy"]');

  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      var src = document.getElementById("bib-" + a.getAttribute("data-bib"));
      if (!src) return;                 // fall through to the .txt file
      e.preventDefault();
      pre.textContent = src.textContent.trim();
      copy.textContent = "Copy";
      dlg.showModal();
    });
  });

  copy.addEventListener("click", function () {
    var done = function () { copy.textContent = "Copied"; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(pre.textContent).then(done, function () {});
    } else {
      var r = document.createRange(); r.selectNodeContents(pre);
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { document.execCommand("copy"); done(); } catch (err) {}
    }
  });
  dlg.querySelector('[data-act="close"]').addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
});
