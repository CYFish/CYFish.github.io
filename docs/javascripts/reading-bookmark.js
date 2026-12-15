(() => {
  const article = document.querySelector(".clean-post-content");
  const rail = document.querySelector(".reading-bookmark-rail");
  if (!article || !rail) return;

  const bookmark = rail.querySelector(".reading-bookmark");
  const stops = bookmark.querySelectorAll("[data-fill-stop]");
  let frame;
  let previous = 0;

  function update() {
    frame = undefined;
    const { top, height } = article.getBoundingClientRect();
    const distance = height - document.documentElement.clientHeight;
    rail.hidden = distance <= 0;
    if (rail.hidden) return;

    const progress = Math.round(100 * Math.max(0, Math.min(1, -top / distance)));
    if (progress === previous) return;
    previous = progress;
    bookmark.setAttribute("aria-valuenow", progress);
    for (const stop of stops) stop.setAttribute("offset", progress + "%");
  }

  function schedule() {
    frame ??= requestAnimationFrame(update);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("pageshow", schedule);
  new ResizeObserver(schedule).observe(article);
  update();
})();
