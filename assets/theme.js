(function () {
  var root = document.documentElement;

  function syncButtons() {
    var isRetro = root.getAttribute("data-theme") === "retro";
    var isDark = root.getAttribute("data-dark") === "1";

    document.querySelectorAll("[data-toggle-retro]").forEach(function (btn) {
      btn.textContent = isRetro ? "Современный вид" : "Старый дизайн (2000-е)";
      btn.setAttribute("aria-pressed", isRetro ? "true" : "false");
    });

    document.querySelectorAll("[data-toggle-dark]").forEach(function (btn) {
      btn.textContent = isDark ? "Светлая тема" : "Тёмная тема";
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    });
  }

  function applyFontSize(px) {
    var clamped = Math.max(15, Math.min(24, px));
    root.style.setProperty("--article-size", clamped + "px");
    try {
      localStorage.setItem("vn_font", String(clamped));
    } catch (e) {}
  }

  document.addEventListener("DOMContentLoaded", function () {
    try {
      var savedFont = parseInt(localStorage.getItem("vn_font") || "0", 10);
      if (savedFont >= 15 && savedFont <= 24) {
        root.style.setProperty("--article-size", savedFont + "px");
      }
    } catch (e) {}

    syncButtons();

    document.querySelectorAll("[data-toggle-retro]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "retro" ? "modern" : "retro";
        if (next === "retro") {
          root.setAttribute("data-theme", "retro");
        } else {
          root.removeAttribute("data-theme");
        }
        try {
          localStorage.setItem("vn_theme", next);
        } catch (e) {}
        syncButtons();
      });
    });

    document.querySelectorAll("[data-toggle-dark]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = root.getAttribute("data-dark") === "1" ? "0" : "1";
        if (next === "1") {
          root.setAttribute("data-dark", "1");
        } else {
          root.removeAttribute("data-dark");
        }
        try {
          localStorage.setItem("vn_dark", next);
        } catch (e) {}
        syncButtons();
      });
    });

    document.querySelectorAll("[data-font-delta]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var delta = parseInt(btn.getAttribute("data-font-delta"), 10) || 0;
        var cur = parseInt(
          getComputedStyle(root).getPropertyValue("--article-size") || "18",
          10
        );
        applyFontSize((cur || 18) + delta);
      });
    });

    // Interactive rubric filter pills on 2010-2019 monthly index pages
    var filterBtns = document.querySelectorAll("button.vn-rubric-pill[data-filter-rubric]");
    if (filterBtns.length > 0) {
      var items = document.querySelectorAll(".vn-anons-item[data-rubric]");
      var heading = document.querySelector(".vn-rubric-heading[data-month-heading]");
      var activeRubric = "";

      function applyRubricFilter(rub) {
        activeRubric = rub;
        var shown = 0;
        items.forEach(function (it) {
          var match = !rub || it.getAttribute("data-rubric") === rub;
          it.hidden = !match;
          if (match) shown++;
        });
        filterBtns.forEach(function (b) {
          var isAct = (b.getAttribute("data-filter-rubric") || "") === rub;
          b.classList.toggle("active", isAct);
          b.setAttribute("aria-pressed", isAct ? "true" : "false");
        });
        if (heading) {
          heading.textContent = rub
            ? "Публикации месяца — " + rub + " (" + shown + ")"
            : "Публикации месяца";
        }
      }

      filterBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var rub = btn.getAttribute("data-filter-rubric") || "";
          if (rub && rub === activeRubric) {
            applyRubricFilter("");
          } else {
            applyRubricFilter(rub);
          }
        });
      });
    }

    // Keyboard navigation: Alt+Left / Alt+Right for prev/next article or issue
    document.addEventListener("keydown", function (ev) {
      if (!ev.altKey || ev.ctrlKey || ev.metaKey) return;
      var tag = (ev.target && ev.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (ev.key === "ArrowLeft") {
        var prev = document.querySelector("a[rel='prev']");
        if (prev) location.href = prev.href;
      } else if (ev.key === "ArrowRight") {
        var next = document.querySelector("a[rel='next']");
        if (next) location.href = next.href;
      }
    });
  });
})();
