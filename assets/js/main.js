/* =========================================================
   main.js — shared by every page.
   Every page is complete HTML (written by tools/update_site.py),
   so the site reads fine without JavaScript. This file only adds:
   - the current year in the footer
   - "Show older updates" on the About page (when there are more
     than five updates)
   - the light/dark theme button (the theme itself is applied
     before the page draws, by the script in each page's <head>)
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Theme button ----------
     Dark is the default. The script in each page's <head> applies the saved
     choice before the page draws; this part only handles the button. */
  var root = document.documentElement;
  var themeBtn = document.getElementById("theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var THEME_COLORS = { light: "#ffffff", dark: "#111513" };   /* same as --bg in style.css */
  function showTheme(t) {
    t = t === "light" ? "light" : "dark";
    root.setAttribute("data-theme", t);
    if (themeMeta) themeMeta.setAttribute("content", THEME_COLORS[t]);
    if (themeBtn) {
      var label = t === "dark" ? "Switch to light theme" : "Switch to dark theme";
      themeBtn.setAttribute("aria-label", label);
      themeBtn.setAttribute("title", label);
    }
  }
  showTheme(root.getAttribute("data-theme"));
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      showTheme(next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }
  /* Keep other open tabs of the site in step with the choice. */
  window.addEventListener("storage", function (e) {
    if (e.key === "theme") showTheme(e.newValue);
  });

  /* ---------- About: "Show older updates" ---------- */
  var more = document.getElementById("news-more");
  var newsList = document.getElementById("news-list");
  if (more && newsList) {
    var older = Number(more.getAttribute("data-count"));
    more.addEventListener("click", function () {
      var open = more.getAttribute("aria-expanded") === "true";
      var items = newsList.children;
      for (var i = items.length - older; i < items.length; i++) items[i].hidden = open;
      more.setAttribute("aria-expanded", open ? "false" : "true");
      more.textContent = open ? "Show older updates (" + older + ")" : "Show fewer updates";
    });
  }
})();
