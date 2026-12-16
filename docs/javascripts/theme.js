(() => {
  const key = "reading-theme";
  const magicKey = "walnut.auto";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  let preference;
  let themeTimer;
  let castTimer;
  let glowAnimation;

  function stopCast() {
    clearTimeout(themeTimer);
    clearTimeout(castTimer);
    themeTimer = undefined;
    glowAnimation?.cancel();
    glowAnimation = undefined;
    delete root.dataset.themeCast;
  }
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
    if (!effects && root.dataset.themeCast) {
      stopCast();
      apply();
    }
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
  system.addEventListener("change", () => {
    if (themeTimer === undefined) apply();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches && root.dataset.themeCast) {
      stopCast();
      apply();
    }
  });
  document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("theme-toggle");
    if (!button) return;
    const feedback = button.querySelector(".theme-toggle-feedback");
    const glow = button.querySelector(".theme-toggle-glow");
    const seal = document.querySelector(".clean-home-seal");
    let feedbackTimer;
    let sealTimer;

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
    });
    button.addEventListener("click", (event) => {
      const lumos = (themeTimer === undefined ? root.dataset.theme : preference) === "dark";
      stopCast();
      if (feedback && (event.pointerType === "touch" || matchMedia("(hover: none)").matches)) {
        feedback.textContent = lumos ? "Lumos · 點亮魔杖" : "Nox · 熄滅魔杖";
        feedback.hidden = false;
        clearTimeout(feedbackTimer);
        feedbackTimer = setTimeout(() => { feedback.hidden = true; }, 1800);
      }
      preference = lumos ? "light" : "dark";
      try { localStorage.setItem(key, preference); } catch { /* Session-only choice. */ }
      if (root.dataset.magicEffects !== "on" || reducedMotion.matches || !glow?.animate) {
        apply();
        return;
      }
      root.dataset.themeCast = lumos ? "lumos" : "nox";
      const duration = lumos ? 760 : 740;
      glowAnimation = glow.animate(lumos ? [
        { opacity: 0, transform: "scale(.15)" },
        { opacity: 1, transform: "scale(.38)", offset: .16 },
        { opacity: .92, transform: "scale(1.35)", offset: .39 },
        { opacity: .45, transform: "scale(2.4)", offset: .74 },
        { opacity: 0, transform: "scale(2.85)" },
      ] : [
        { opacity: .86, transform: "scale(2.3)" },
        { opacity: .86, transform: "scale(1.5)", offset: .3 },
        { opacity: .96, transform: "scale(.46)", offset: .68 },
        { opacity: .42, transform: "scale(.19)", offset: .83 },
        { opacity: 0, transform: "scale(.12)" },
      ], { duration });
      themeTimer = setTimeout(() => {
        themeTimer = undefined;
        apply();
      }, lumos ? 230 : 80);
      castTimer = setTimeout(() => {
        stopCast();
        apply();
      }, duration);
    });
    apply();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) stopCast();
    if (themeTimer === undefined) { readPreference(); apply(); }
    readMagic();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) { stopCast(); readPreference(); apply(); }
    if (event.key === magicKey || event.key === null) readMagic();
  });
})();
