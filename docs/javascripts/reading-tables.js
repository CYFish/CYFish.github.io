window.addEventListener("load", () => {
  const tables = document.querySelectorAll(".clean-post-content .md-typeset__scrollwrap table");
  for (const [index, table] of tables.entries()) {
    const scrollArea = table.closest(".md-typeset__scrollwrap");
    const hint = document.createElement("p");
    hint.className = "table-scroll-hint";
    hint.id = "table-scroll-hint-" + (index + 1);
    hint.textContent = "向左右捲動可查看完整表格";
    scrollArea.before(hint);

    function update() {
      const scrollable = scrollArea.scrollWidth > scrollArea.clientWidth;
      hint.hidden = !scrollable;
      if (scrollable) {
        scrollArea.tabIndex = 0;
        scrollArea.setAttribute("role", "region");
        scrollArea.setAttribute("aria-label", "可橫向捲動的表格");
        scrollArea.setAttribute("aria-describedby", hint.id);
      } else {
        scrollArea.removeAttribute("tabindex");
        scrollArea.removeAttribute("role");
        scrollArea.removeAttribute("aria-label");
        scrollArea.removeAttribute("aria-describedby");
      }
    }

    const observer = new ResizeObserver(update);
    observer.observe(scrollArea);
    observer.observe(table);
    update();
  }
}, { once: true });
