(() => {
  const SEARCH_SHORTCUT_KEYS = ["f", "s", "/"];
  const searchButton = document.querySelector(".clean-search-trigger");
  const materialSearchToggle = document.getElementById("__search");
  const searchDialog = document.getElementById("clean-search");
  const queryInput = searchDialog.querySelector("input[name=query]");
  const mobileSearchLayout = matchMedia("(width < 60em)");

  function openSearch() {
    if (!materialSearchToggle.checked) materialSearchToggle.click();
    queryInput.focus();
  }

  function syncSearchButton() {
    searchButton.setAttribute("aria-expanded", String(materialSearchToggle.checked));
    if (!materialSearchToggle.checked && mobileSearchLayout.matches &&
        searchDialog.contains(document.activeElement)) {
      searchButton.focus({ preventScroll: true });
    }
  }

  searchButton.addEventListener("click", openSearch);
  materialSearchToggle.addEventListener("change", syncSearchButton);
  syncSearchButton();

  // Material focuses the query directly. On narrow screens it must be revealed first.
  document.addEventListener("keydown", (event) => {
    const target = event.target;
    if (!mobileSearchLayout.matches || materialSearchToggle.checked ||
        event.defaultPrevented || event.isComposing ||
        event.altKey || event.ctrlKey || event.metaKey || !SEARCH_SHORTCUT_KEYS.includes(event.key) ||
        !(target instanceof HTMLElement) || target.closest("input, textarea, select") ||
        target.isContentEditable) return;

    event.preventDefault();
    event.stopPropagation();
    openSearch();
    queryInput.select();
  });
})();
