import { setActive } from "./magic.js";
const library = document.getElementById("walnut-library");
const { bindCard } = await import(new URL(library.dataset.cardScript, document.baseURI));
const frame = document.getElementById("walnut-shelves");
const tabs = document.getElementById("walnut-switch");
const homeTitle = document.title;
const list = library.parentElement.querySelector(".clean-list");
const books = Array.from(frame.children);
const closeCard = bindCard(books);
const sections = new Map([
  ["小說", "Fiction"],
  ["散文", "Essays"],
  ["報導文學", "Literary Journalism"],
  ["其他", "Miscellany"],
  ["待分類", "Unclassified"],
]);
for (const book of books)
  if (!sections.has(book.dataset.section))
    sections.set(book.dataset.section, "");
// The sprite's lower row contains 48-pixel cells with different spine widths.
const spriteWidth = 440;
const spriteSpineHeight = 472 / 1.8154;
const spines = {
  "copycat-killer-1": [0, 44],
  "copycat-killer-2": [1, 40],
  "the-making-of-an-ordinary-woman": [2, 24],
  "winternight-trilogy-1": [3, 40],
  "winternight-trilogy-2": [4, 39],
  "winternight-trilogy-3": [5, 36],
  "eat-the-buddha": [6, 44],
  "reality-is-business": [7, 28],
};
const colors = [
  "#5b2930",
  "#385146",
  "#394558",
  "#884532",
  "#494234",
  "#644052",
  "#315354",
  "#79542e",
];
const widths = {
  owl: 10,
  castle: 23,
  landscape: 23,
  letters: 17,
  globe: 14,
  ship: 26,
  box: 22,
  paperweight: 11,
  telescope: 25,
  wand: 29,
  journal: 18,
  notebooks: 19,
  folios: 21,
  trilogy: 19,
};
function asset(key) {
  const dir = ["wand", "telescope"].includes(key)
    ? "pair"
    : ["journal", "notebooks", "folios", "trilogy"].includes(key)
      ? "volumes"
      : "props-v8";
  return new URL("./" + dir + "/" + key + ".webp", import.meta.url).href;
}
function hash(key) {
  let value = 2166136261;
  for (const char of key)
    value = Math.imul(value ^ char.codePointAt(0), 16777619);
  return value >>> 0;
}
function spineTrimColor(cloth) {
  const luminance = (hex) => {
    const rgb = [1, 3, 5].map((offset) => {
      const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255;
      return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  };
  const base = luminance(cloth);
  const contrast = (color) => {
    const trim = luminance(color);
    return (Math.max(base, trim) + 0.05) / (Math.min(base, trim) + 0.05);
  };
  const gold = "#cfa863";
  if (contrast(gold) >= 3) return gold;

  const champagne = "#ffe6a0";
  const bronze = "#503411";
  return contrast(champagne) >= contrast(bronze) ? champagne : bronze;
}

function boundSpineWidth({ wordCount, pageCount }) {
  const words = Number(wordCount);
  const pages = Number(pageCount);
  let ratio = 1;
  if (Number.isSafeInteger(words) && words > 0) {
    ratio = words / 100000;
  } else if (Number.isSafeInteger(pages) && pages > 0) {
    ratio = pages / 250;
  }
  // Each doubling adds the same width, within the range that fits the shelf.
  return Math.min(55, Math.max(28, 39 + 5 * Math.log2(ratio)));
}
function layout(compact) {
  const rows = [];
  const height = compact ? 34.65 : 21;
  for (const [name, en] of sections) {
    let row;
    for (const book of books) {
      if (book.dataset.section !== name) continue;
      const id = hash(book.dataset.key);
      const [cell, w] = Object.hasOwn(spines, book.dataset.spine)
        ? spines[book.dataset.spine]
        : [-1, boundSpineWidth(book.dataset)];
      const sourceHeight = cell >= 0 ? spriteSpineHeight : 200;
      const width = (height * w) / sourceHeight / 0.896;
      if (!row || row.used + width > 99.8) {
        row = { name, en, used: 0, books: [], items: [] };
        rows.push(row);
      }
      book.className = "spine";
      book.setAttribute("aria-label", book.dataset.title);
      book.style.cssText =
        "left:" + row.used + "%;width:" + width + "%;height:" + height + "cqw";
      book.replaceChildren();
      if (cell >= 0) {
        book.style.setProperty("--sz", (spriteWidth * 100) / w + "%");
        book.style.setProperty(
          "--pos",
          ((8 + cell * 48) * 100) / (spriteWidth - w) + "%",
        );
      } else {
        book.classList.add("bound");
        const { coverCloth, coverInk } = book.dataset;
        const cloth = coverCloth || colors[id % colors.length];
        book.style.setProperty("--cloth", cloth);
        book.style.setProperty("--spine-trim", spineTrimColor(cloth));
        if (coverInk) book.style.setProperty("--spine-ink", coverInk);
        for (let line = 0; line < 3; line++) {
          const trim = document.createElement("i");
          trim.className = "spine-trim";
          trim.setAttribute("aria-hidden", "true");
          book.append(trim);
        }
        const label = document.createElement("span");
        label.textContent = book.dataset.title.split("：")[0];
        book.append(label);
      }
      row.books.push(book);
      row.used += width;
    }
  }
  // Keep the three enchanted objects on separate tiers whenever possible.
  const seed = books
    .map((book) => book.dataset.key)
    .sort()
    .join("|");
  const rank = (k) => hash(seed + "|" + k);
  const pool = Object.keys(widths).sort((a, b) => rank(a) - rank(b));
  const priority = ["castle", "landscape", "paperweight"].sort(
    (a, b) => rank(a) - rank(b),
  );
  for (let pass = 0; pass < 2; pass++)
    for (const row of rows) {
      const space =
        100 -
        row.used -
        row.items.reduce((sum, item) => sum + item.width + 4, 0);
      if (space <= 26) continue;
      const factor = compact ? 1.18 : 1;
      const fits = (k) => pool.includes(k) && widths[k] * factor + 6 <= space;
      const key = priority.find(fits) || pool.find(fits);
      if (!key) continue;
      pool.splice(pool.indexOf(key), 1);
      const base = { letters: "folios", paperweight: "trilogy" }[key];
      const under = base && fits(base) ? base : null;
      if (under) pool.splice(pool.indexOf(under), 1);
      row.items.push({ key, under, width: widths[under || key] * factor });
    }
  return rows;
}
function render(compact) {
  closeCard();
  const rows = layout(compact);
  frame.replaceChildren();
  for (const { name, en, books, items, used } of rows) {
    const tier = document.createElement("div");
    tier.innerHTML =
      '<div class="bay"></div><div class="deck"></div><div class="lip"></div>';
    const bay = tier.firstChild,
      lip = tier.lastChild;
    const sub = document.createElement("span");
    sub.textContent = en;
    lip.append(name, sub);
    bay.append(...books);
    let gap =
        (100 - used - items.reduce((sum, item) => sum + item.width, 0)) /
        (items.length + 1),
      x = used + gap;
    for (const { key, under, width } of items) {
      const prop = document.createElement("div");
      prop.className = "prop";
      prop.dataset.item = key;
      prop.style.cssText = "left:" + x + "%;width:" + width + "%";
      if (["journal", "notebooks"].includes(key))
        prop.style.transform = "translateY(11%)";
      for (const k of [key, under].filter(Boolean)) {
        const img = new Image();
        img.alt = "";
        img.src = asset(k);
        img.style.width = (100 * widths[k]) / widths[under || key] + "%";
        prop.append(img);
      }
      bay.append(prop);
      x += width + gap;
    }
    frame.append(tier);
  }
}
let compact;
function refresh() {
  if (library.hidden) return;
  const mode = library.clientWidth <= 560;
  if (mode !== compact) {
    render(mode);
    compact = mode;
  }
}
new ResizeObserver(refresh).observe(library);
function switchView() {
  closeCard();
  const on = location.hash === "#bookshelf";
  document.title = on ? tabs.dataset.bookshelfTitle : homeTitle;
  library.hidden = !on;
  list.hidden = on;
  tabs.firstElementChild.setAttribute("aria-pressed", String(!on));
  tabs.lastElementChild.setAttribute("aria-pressed", String(on));
  refresh();
  setActive(on);
}
tabs.hidden = false;
tabs.firstElementChild.onclick = () => {
  history.replaceState(history.state, "", location.pathname + location.search);
  switchView();
};
tabs.lastElementChild.onclick = () => {
  history.replaceState(history.state, "", "#bookshelf");
  switchView();
};
window.addEventListener("hashchange", switchView);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) switchView();
});
window.addEventListener("pagehide", () => setActive(false));
switchView();
