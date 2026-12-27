interface Entry { url: string; title: string; keywords: string; text: string }
interface Range { start: number; end: number }

const SHORTCUT_KEYS = ["f", "s", "/"];
const HIGHLIGHT_PARAM = "h";
const SNIPPET_BEFORE = 24;
const SNIPPET_LENGTH = 110;

const toggle = document.querySelector<HTMLInputElement>("#__search")!;
const trigger = document.querySelector<HTMLButtonElement>(".clean-search-trigger")!;
const dialog = document.querySelector<HTMLElement>("#clean-search")!;
const form = dialog.querySelector("form")!;
const input = dialog.querySelector("input")!;
const output = dialog.querySelector<HTMLElement>(".md-search__output")!;
const status = dialog.querySelector<HTMLElement>(".md-search-result__meta")!;
const list = dialog.querySelector("ol")!;
const narrow = matchMedia("(width < 60em)");

let entries: Entry[] | undefined;
let loading: Promise<void> | undefined;

/** Same-length normalization, so positions still point into the original text. */
const normalize = (text: string) =>
  text.replace(/[A-Z]/g, (letter) => letter.toLowerCase()).replaceAll("台", "臺");
const termsOf = (query: string) => [...new Set(normalize(query).split(/\s+/).filter(Boolean))];

function findRanges(text: string, terms: string[]) {
  const source = normalize(text);
  const ranges: Range[] = [];
  for (const term of terms)
    for (let at = source.indexOf(term); at >= 0; at = source.indexOf(term, at + term.length))
      ranges.push({ start: at, end: at + term.length });
  ranges.sort((a, b) => a.start - b.start || b.end - a.end);
  return ranges.filter((range, index) => ranges.slice(0, index).every((other) => other.end <= range.start));
}

function highlighted(text: string, terms: string[]) {
  const fragment = document.createDocumentFragment();
  let from = 0;
  for (const { start, end } of findRanges(text, terms)) {
    const mark = document.createElement("mark");
    mark.textContent = text.slice(start, end);
    fragment.append(text.slice(from, start), mark);
    from = end;
  }
  fragment.append(text.slice(from));
  return fragment;
}

function snippet(text: string, terms: string[]) {
  const first = findRanges(text, terms)[0]?.start ?? 0;
  const start = Math.max(0, first - SNIPPET_BEFORE);
  const end = start + SNIPPET_LENGTH;
  return (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
}

/** Articles containing every term; titles count most, then book details, then the text. */
function search(terms: string[]) {
  return entries!.flatMap((entry) => {
    let score = 0;
    for (const term of terms) {
      const matches = (text: string) => normalize(text).split(term).length - 1;
      const termScore = (matches(entry.title) && 100) + (matches(entry.keywords) && 30) + Math.min(matches(entry.text), 10);
      if (!termScore) return [];
      score += termScore;
    }
    return [{ entry, score }];
  }).sort((a, b) => b.score - a.score).map(({ entry }) => entry);
}

function resultItem(entry: Entry, terms: string[]) {
  const item = document.createElement("li");
  item.className = "md-search-result__item";
  const link = document.createElement("a");
  link.className = "md-search-result__link";
  link.href = `${entry.url}?${new URLSearchParams({ [HIGHLIGHT_PARAM]: terms.join(" ") })}`;
  const title = document.createElement("strong");
  title.append(highlighted(entry.title, terms));
  link.append(title);
  if (findRanges(entry.keywords, terms).length) {
    const keywords = document.createElement("span");
    keywords.append(highlighted(entry.keywords, terms));
    link.append(keywords);
  }
  const text = document.createElement("span");
  text.append(highlighted(snippet(entry.text, terms), terms));
  link.append(text);
  item.append(link);
  return item;
}

function render() {
  if (!entries) return;
  const terms = termsOf(input.value);
  const results = terms.length ? search(terms) : [];
  if (!terms.length) status.textContent = "想尋找什麼呢？";
  else if (!results.length) status.textContent = "翻遍了藏書，仍未找到相關紀錄。";
  else status.textContent = `找到 ${results.length} 篇文章`;
  list.replaceChildren(...results.map((entry) => resultItem(entry, terms)));
  output.firstElementChild!.scrollTop = 0;
}

function load() {
  loading ??= fetch("/search-index.json").then(async (response) => {
    if (!response.ok) throw new Error(`Search index: ${response.status}`);
    entries = await response.json();
    render();
  }).catch((error) => {
    console.error(error);
    status.textContent = "暫時無法搜尋，請稍後再試。";
    loading = undefined;
  });
}

function setOpen(open: boolean) {
  if (toggle.checked !== open) toggle.click();
}
function open() {
  setOpen(true);
  input.focus();
}
function syncOpen() {
  const isOpen = toggle.checked;
  trigger.setAttribute("aria-expanded", String(isOpen));
  output.inert = !isOpen;
  if (isOpen) load();
  else if (dialog.contains(document.activeElement)) {
    if (narrow.matches) trigger.focus({ preventScroll: true });
    else (document.activeElement as HTMLElement).blur();
  }
}

function moveFocus(step: number) {
  const stops: HTMLElement[] = [input, ...list.querySelectorAll("a")];
  const current = stops.indexOf(document.activeElement as HTMLElement);
  stops[(current + step + stops.length) % stops.length].focus();
}

toggle.addEventListener("change", syncOpen);
trigger.addEventListener("click", open);
input.addEventListener("focus", () => setOpen(true));
input.addEventListener("input", (event) => {
  // Wait for the input method to finish composing the characters.
  if (!(event as InputEvent).isComposing) render();
});
input.addEventListener("compositionend", render);
form.addEventListener("reset", () => {
  requestAnimationFrame(render);
  input.focus();
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  list.querySelector("a")?.click();
});
dialog.addEventListener("focusout", (event) => {
  const next = event.relatedTarget as Node | null;
  if (next && !dialog.contains(next)) setOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
  if (toggle.checked) {
    if (event.key === "Escape") setOpen(false);
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") moveFocus(event.key === "ArrowDown" ? 1 : -1);
    else return;
    event.preventDefault();
    return;
  }
  const target = event.target as HTMLElement;
  if (!SHORTCUT_KEYS.includes(event.key) || target.closest?.("input, textarea, select") || target.isContentEditable) return;
  event.preventDefault();
  open();
  input.select();
});
// A page restored from history keeps its form state.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) setOpen(false);
});
toggle.checked = false;

function highlightArticle() {
  const terms = termsOf(new URLSearchParams(location.search).get(HIGHLIGHT_PARAM) ?? "");
  const article = document.querySelector(".clean-post-content");
  if (!terms.length || !article) return;
  const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    if (node.parentElement!.closest(".spoiler, script, style, svg")) continue;
    if (findRanges(node.data, terms).length) node.replaceWith(highlighted(node.data, terms));
  }
}
highlightArticle();

export {};
