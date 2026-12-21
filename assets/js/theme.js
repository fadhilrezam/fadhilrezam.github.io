/* =============================================================================
 * theme.js — Modern dark/light theme toggle using <meta name="color-scheme">,
 * CSS color-scheme, and light-dark(), with system default & cross-tab sync.
 * ============================================================================= */
(function () {
  "use strict";

  const STORAGE_KEY = "color-scheme";
  const LEGACY_KEY = "portfolio-theme";
  const mql = window.matchMedia("(prefers-color-scheme: dark)");

  function getSystemScheme() {
    return mql.matches ? "dark" : "light";
  }

  function getStoredScheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy === "light" || legacy === "dark") {
        localStorage.setItem(STORAGE_KEY, legacy);
        localStorage.removeItem(LEGACY_KEY);
        return legacy;
      }
    } catch (_) {}
    return null;
  }

  function getEffectiveScheme() {
    return getStoredScheme() || getSystemScheme();
  }

  function getLabels(effective) {
    const lang = document.documentElement.lang === "id" ? "id" : "en";
    const isDark = effective === "dark";
    if (lang === "id") {
      return {
        action: isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap",
        short: isDark ? "Gelap" : "Terang"
      };
    }
    return {
      action: isDark ? "Switch to light mode" : "Switch to dark mode",
      short: isDark ? "Dark" : "Light"
    };
  }

  function syncUI() {
    const effective = getEffectiveScheme();
    const isDark = effective === "dark";
    const labels = getLabels(effective);

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", isDark ? "#0a0a0a" : "#ffffff");
    }

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", labels.action);
      btn.setAttribute("aria-pressed", String(isDark));
      btn.dataset.effectiveScheme = effective;
      const textEl = btn.querySelector("[data-theme-label]");
      if (textEl) textEl.textContent = labels.short;
    });
  }

  function applyScheme(stored) {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute("content", stored === "light" || stored === "dark" ? stored : "light dark");
    }
    syncUI();
  }

  function toggleTheme() {
    const target = getEffectiveScheme() === "dark" ? "light" : "dark";
    const matchesSystem = target === getSystemScheme();
    const nextStored = matchesSystem ? null : target;

    try {
      if (nextStored) {
        localStorage.setItem(STORAGE_KEY, nextStored);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
      localStorage.removeItem(LEGACY_KEY);
    } catch (_) {}

    applyScheme(nextStored);
  }

  function initTheme() {
    applyScheme(getStoredScheme());

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", toggleTheme);
    });

    // Keep meta theme-color & button labels synced if OS scheme changes
    // (never clear stored override here).
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", syncUI);
    }

    // Sync across browser tabs
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY || e.key === null) {
        applyScheme(getStoredScheme());
      }
    });
  }

  window.PORTFOLIO_THEME = {
    syncLabels: syncUI,
    getEffectiveScheme
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTheme);
  } else {
    initTheme();
  }
})();
