(() => {
  const key = "reading-theme";
  const system = matchMedia("(prefers-color-scheme: dark)");
  let preference;
  function readPreference() {
    try {
      preference = localStorage.getItem(key);
    } catch {
      // Keep the in-memory choice when storage is unavailable.
    }
  }
  function apply() {
    const dark = preference === "dark" || (preference !== "light" && system.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    const button = document.getElementById("theme-toggle");
    if (button) {
      button.setAttribute("aria-pressed", String(dark));
      button.setAttribute("aria-label", dark ? "切換至淺色模式" : "切換至深色模式");
      button.title = dark ? "Lumos · 點亮魔杖" : "Nox · 熄滅魔杖";
      button.hidden = false;
    }
  }
  readPreference();
  apply();
  system.addEventListener("change", apply);
  document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("theme-toggle");
    button.addEventListener("click", () => {
      preference = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem(key, preference); } catch { /* Session-only choice. */ }
      apply();
    });
    apply();
  });
  window.addEventListener("pageshow", () => { readPreference(); apply(); });
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) { readPreference(); apply(); }
  });
})();
