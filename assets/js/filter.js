/* =========================================================
   filter.js — filter buttons and search for the lists on the
   Publications, Projects and Garden pages.

   The lists are plain HTML written by tools/update_site.py and
   are complete without this script. It only shows or hides
   items, using attributes the script writes on each item:
     data-category="rs"         (several categories: "A|B")
     data-featured              (publications marked featured)
     data-search="lowercase text without accents"
   The toolbar (data-filter-for="<list id>") is only displayed
   when JavaScript is on (a "js" class set in each page's <head>),
   so visitors without JavaScript never see buttons that do nothing.
   ========================================================= */

(function () {
  "use strict";

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function plain(text) {
    text = String(text || "").toLowerCase();
    return text.normalize ? text.normalize("NFD").replace(/[̀-ͯ]/g, "") : text;
  }

  each(document.querySelectorAll("[data-filter-for]"), function (tools) {
    var id = tools.getAttribute("data-filter-for");
    var list = document.getElementById(id);
    if (!list) return;
    var items = list.querySelectorAll("[data-search]");
    var chips = tools.querySelectorAll("[data-category]");
    var search = tools.querySelector("[data-filter-search]");
    var featured = tools.querySelector("[data-filter-featured]");
    var count = document.querySelector('[data-count-for="' + id + '"]');
    var none = document.querySelector('[data-none-for="' + id + '"]');
    var nouns = ((count && count.getAttribute("data-noun")) || "item,items").split(",");
    var state = { category: "", query: "", featured: false };

    function render() {
      var q = plain(state.query).trim();
      var shown = 0;
      each(items, function (item) {
        var cats = "|" + (item.getAttribute("data-category") || "") + "|";
        var ok = (!state.category || cats.indexOf("|" + state.category + "|") !== -1) &&
          (!state.featured || item.hasAttribute("data-featured")) &&
          (!q || item.getAttribute("data-search").indexOf(q) !== -1);
        item.hidden = !ok;
        if (ok) shown++;
      });
      if (count) {
        count.textContent = shown === items.length
          ? items.length + " " + nouns[items.length === 1 ? 0 : 1]
          : shown + " of " + items.length + " " + nouns[1];
      }
      if (none) none.hidden = shown !== 0;
    }

    each(chips, function (chip) {
      chip.addEventListener("click", function () {
        state.category = chip.getAttribute("data-category");
        each(chips, function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
        render();
      });
    });
    if (search) search.addEventListener("input", function () { state.query = search.value; render(); });
    if (featured) featured.addEventListener("change", function () { state.featured = featured.checked; render(); });

    /* Browsers may restore a typed search or a ticked box after "Back". */
    if ((search && search.value) || (featured && featured.checked)) {
      state.query = search ? search.value : "";
      state.featured = featured ? featured.checked : false;
      render();
    }
  });
})();
