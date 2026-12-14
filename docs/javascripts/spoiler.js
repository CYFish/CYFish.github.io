document.addEventListener("click", (event) => {
  const spoiler = event.target.closest("button.spoiler");
  if (!spoiler) return;
  const revealed = spoiler.getAttribute("aria-expanded") !== "true";
  spoiler.setAttribute("aria-expanded", String(revealed));
  spoiler.setAttribute("aria-label", revealed ? "點擊遮住防雷內容" : "點擊顯示防雷內容");
  spoiler.setAttribute("title", revealed ? "點擊遮住防雷內容" : "點擊顯示防雷內容");
  spoiler.querySelectorAll("[data-spoiler-text]").forEach((text) => {
    text.setAttribute("aria-hidden", String(!revealed));
  });
});
