(() => {
  const key = "reading-theme";
  const magicKey = "walnut.auto";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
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
  function applyMagic(effects) {
    root.dataset.magicEffects = effects ? "on" : "off";
  }
  function readMagic() {
    try {
      applyMagic(localStorage.getItem(magicKey) !== "false");
    } catch {
      if (!root.dataset.magicEffects) applyMagic(true);
    }
  }
  readPreference();
  apply();
  readMagic();
  system.addEventListener("change", apply);
  document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("theme-toggle");
    if (!button) return;
    const feedback = button.querySelector(".theme-toggle-feedback");
    const glow = button.querySelector(".theme-toggle-glow");
    const seal = document.querySelector(".clean-home-seal");
    let feedbackTimer;
    let sealTimer;
    let glowAnimation;

    function awakenSeal() {
      if (root.dataset.magicEffects !== "on") return;
      clearTimeout(sealTimer);
      seal.classList.remove("is-awake");
      void seal.offsetWidth;
      seal.classList.add("is-awake");
      sealTimer = setTimeout(() => seal.classList.remove("is-awake"), 1570);
    }
    if (seal) {
      seal.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") awakenSeal();
      });
      seal.addEventListener("focus", () => {
        if (seal.matches(":focus-visible")) awakenSeal();
      });
      seal.addEventListener("click", (event) => {
        if (event.detail === 0 || event.pointerType === "touch" || event.pointerType === "pen" ||
            matchMedia("(hover: none)").matches) awakenSeal();
      });
    }
    document.getElementById("walnut-auto")?.addEventListener("change", (event) => {
      applyMagic(event.target.checked);
      seal?.classList.remove("is-awake");
      glowAnimation?.cancel();
    });
    button.addEventListener("click", (event) => {
      if (feedback && (event.pointerType === "touch" || matchMedia("(hover: none)").matches)) {
        feedback.textContent = button.title;
        feedback.hidden = false;
        clearTimeout(feedbackTimer);
        feedbackTimer = setTimeout(() => { feedback.hidden = true; }, 1800);
      }
      preference = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem(key, preference); } catch { /* Session-only choice. */ }
      apply();
      if (root.dataset.magicEffects === "on" && !reducedMotion.matches && glow) {
        glowAnimation?.cancel();
        const lumos = preference === "light";
        glowAnimation = glow.animate(lumos ? [
          { opacity: .85, transform: "scale(.5)" },
          { opacity: .68, transform: "scale(2.2)", offset: .27 },
          { opacity: 0, transform: "scale(3.3)" },
        ] : [
          { opacity: .65, transform: "scale(2.8)" },
          { opacity: .55, transform: "scale(.65)", offset: .64 },
          { opacity: 0, transform: "scale(.15)" },
        ], { duration: lumos ? 720 : 680, easing: lumos ? "ease-out" : "ease-in" });
      }
    });
    apply();
  });
  window.addEventListener("pageshow", () => { readPreference(); apply(); readMagic(); });
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) { readPreference(); apply(); }
    if (event.key === magicKey || event.key === null) readMagic();
  });
})();
