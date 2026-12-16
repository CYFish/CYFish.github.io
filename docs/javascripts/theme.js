(() => {
  const THEME_STORAGE_KEY = "reading-theme";
  const MAGIC_STORAGE_KEY = "walnut.auto";
  const CAST_LABEL_DURATION_MS = 1800;
  const SEAL_ANIMATION_DURATION_MS = 1570;
  const THEME_CASTS = {
    lumos: {
      label: "Lumos · 點亮魔杖",
      theme: "light",
      duration: 760,
      themeDelay: 230,
      keyframes: [
        { opacity: 0, transform: "scale(.15)" },
        { opacity: 1, transform: "scale(.38)", offset: .16 },
        { opacity: .92, transform: "scale(1.35)", offset: .39 },
        { opacity: .45, transform: "scale(2.4)", offset: .74 },
        { opacity: 0, transform: "scale(2.85)" },
      ],
    },
    nox: {
      label: "Nox · 熄滅魔杖",
      theme: "dark",
      duration: 740,
      themeDelay: 80,
      keyframes: [
        { opacity: .86, transform: "scale(2.3)" },
        { opacity: .86, transform: "scale(1.5)", offset: .3 },
        { opacity: .96, transform: "scale(.46)", offset: .68 },
        { opacity: .42, transform: "scale(.19)", offset: .83 },
        { opacity: 0, transform: "scale(.12)" },
      ],
    },
  };
  const systemPrefersDark = matchMedia("(prefers-color-scheme: dark)");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const noHover = matchMedia("(hover: none)");
  const root = document.documentElement;
  let preference;
  let themeChangeTimer;
  let castCleanupTimer;
  let glowAnimation;

  function stopCast() {
    clearTimeout(themeChangeTimer);
    clearTimeout(castCleanupTimer);
    themeChangeTimer = undefined;
    glowAnimation?.cancel();
    glowAnimation = undefined;
    delete root.dataset.themeCast;
  }
  function readPreference() {
    try {
      preference = localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      // Keep the in-memory choice when storage is unavailable.
    }
  }
  function applyTheme() {
    const dark = preference === "dark" || (preference !== "light" && systemPrefersDark.matches);
    root.dataset.theme = dark ? "dark" : "light";
    const button = document.getElementById("theme-toggle");
    if (button) {
      button.setAttribute("aria-pressed", String(dark));
      button.setAttribute("aria-label", dark ? "切換至淺色模式" : "切換至深色模式");
      button.title = dark ? THEME_CASTS.lumos.label : THEME_CASTS.nox.label;
      button.hidden = false;
    }
  }
  function applyMagic(effects) {
    root.dataset.magicEffects = effects ? "on" : "off";
    if (!effects && root.dataset.themeCast) {
      stopCast();
      applyTheme();
    }
  }
  function readMagic() {
    try {
      applyMagic(localStorage.getItem(MAGIC_STORAGE_KEY) !== "false");
    } catch {
      if (!root.dataset.magicEffects) applyMagic(true);
    }
  }
  readPreference();
  applyTheme();
  readMagic();
  systemPrefersDark.addEventListener("change", () => {
    if (themeChangeTimer === undefined) applyTheme();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches && root.dataset.themeCast) {
      stopCast();
      applyTheme();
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
      sealTimer = setTimeout(() => seal.classList.remove("is-awake"), SEAL_ANIMATION_DURATION_MS);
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
            noHover.matches) awakenSeal();
      });
    }
    document.getElementById("walnut-auto")?.addEventListener("change", (event) => {
      applyMagic(event.target.checked);
      seal?.classList.remove("is-awake");
    });
    button.addEventListener("click", (event) => {
      const currentTheme = themeChangeTimer === undefined ? root.dataset.theme : preference;
      const castName = currentTheme === "dark" ? "lumos" : "nox";
      const cast = THEME_CASTS[castName];
      stopCast();
      if (feedback && (event.pointerType === "touch" || noHover.matches)) {
        feedback.textContent = cast.label;
        feedback.hidden = false;
        clearTimeout(feedbackTimer);
        feedbackTimer = setTimeout(() => { feedback.hidden = true; }, CAST_LABEL_DURATION_MS);
      }
      preference = cast.theme;
      try { localStorage.setItem(THEME_STORAGE_KEY, preference); } catch { /* Session-only choice. */ }
      if (root.dataset.magicEffects !== "on" || reducedMotion.matches || !glow?.animate) {
        applyTheme();
        return;
      }
      root.dataset.themeCast = castName;
      glowAnimation = glow.animate(cast.keyframes, { duration: cast.duration });
      themeChangeTimer = setTimeout(() => {
        themeChangeTimer = undefined;
        applyTheme();
      }, cast.themeDelay);
      castCleanupTimer = setTimeout(() => {
        stopCast();
        applyTheme();
      }, cast.duration);
    });
    applyTheme();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) stopCast();
    if (themeChangeTimer === undefined) { readPreference(); applyTheme(); }
    readMagic();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      stopCast();
      readPreference();
      applyTheme();
    }
    if (event.key === MAGIC_STORAGE_KEY || event.key === null) readMagic();
  });
})();
