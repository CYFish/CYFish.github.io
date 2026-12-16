(() => {
  const trigger = document.querySelector(".clean-search-trigger");
  const toggle = document.getElementById("__search");
  const search = document.getElementById("clean-search");
  const query = search.querySelector("input[name=query]");
  const narrow = matchMedia("(width < 60em)");

  function openSearch() {
    if (!toggle.checked) toggle.click();
    query.focus();
  }

  function syncTrigger() {
    trigger.setAttribute("aria-expanded", String(toggle.checked));
    if (!toggle.checked && narrow.matches && search.contains(document.activeElement)) {
      trigger.focus({ preventScroll: true });
    }
  }

  trigger.addEventListener("click", openSearch);
  toggle.addEventListener("change", syncTrigger);
  syncTrigger();

  // Material focuses the query directly. On narrow screens it must be revealed first.
  document.addEventListener("keydown", (event) => {
    const target = event.target;
    if (!narrow.matches || toggle.checked || event.defaultPrevented || event.isComposing ||
        event.altKey || event.ctrlKey || event.metaKey || !["f", "s", "/"].includes(event.key) ||
        !(target instanceof HTMLElement) || target.closest("input, textarea, select") ||
        target.isContentEditable) return;

    event.preventDefault();
    event.stopPropagation();
    openSearch();
    query.select();
  });
})();
