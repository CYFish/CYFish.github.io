import { setActive as setMagicActive } from "./magic.js";

const BOOKSHELF_HASH = "#bookshelf";
const COMPACT_SHELF_MAX_WIDTH_PX = 560;
const SECTION_LABELS = new Map([
  ["小說", "Fiction"],
  ["散文", "Essays"],
  ["報導文學", "Literary Journalism"],
  ["其他", "Miscellany"],
  ["待分類", "Unclassified"],
]);
// The sprite's lower row contains 48-pixel cells with different spine widths.
const SPINE_SPRITE_WIDTH = 440;
const SPINE_SPRITE_HEIGHT = 472 / 1.8154;
const SPINE_SPRITES = {
  "copycat-killer-1": [0, 44],
  "copycat-killer-2": [1, 40],
  "the-making-of-an-ordinary-woman": [2, 24],
  "winternight-trilogy-1": [3, 40],
  "winternight-trilogy-2": [4, 39],
  "winternight-trilogy-3": [5, 36],
  "eat-the-buddha": [6, 44],
  "reality-is-business": [7, 28],
};
const DEFAULT_SPINE_COLORS = [
  "#5b2930",
  "#385146",
  "#394558",
  "#884532",
  "#494234",
  "#644052",
  "#315354",
  "#79542e",
];
const PROP_WIDTHS = {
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
const PROP_FOLDERS = {
  wand: "pair",
  telescope: "pair",
  journal: "volumes",
  notebooks: "volumes",
  folios: "volumes",
  trilogy: "volumes",
};
const PROP_BASES = { letters: "folios", paperweight: "trilogy" };
const ENCHANTED_PROPS = ["castle", "landscape", "paperweight"];

const library = document.getElementById("walnut-library");
const { bindCard } = await import(new URL(library.dataset.cardScript, document.baseURI));
const shelfFrame = document.getElementById("walnut-shelves");
const viewSwitcher = document.getElementById("walnut-switch");
const [postListButton, bookshelfButton] = viewSwitcher.children;
const postListTitle = document.title;
const postList = library.parentElement.querySelector(".clean-list");
const bookLinks = Array.from(shelfFrame.children);
const closeCard = bindCard(bookLinks);
const booksBySection = new Map();
for (const name of SECTION_LABELS.keys()) booksBySection.set(name, []);
for (const book of bookLinks) {
  const { section } = book.dataset;
  if (!booksBySection.has(section)) booksBySection.set(section, []);
  booksBySection.get(section).push(book);
}
const propOrderSeed = bookLinks.map((book) => book.dataset.key).sort().join("|");

function propImageUrl(key) {
  const folder = PROP_FOLDERS[key] || "props-v8";
  return new URL(`./${folder}/${key}.webp`, import.meta.url).href;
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
function layoutBookTiers(compact) {
  const tiers = [];
  const spineHeight = compact ? 34.65 : 21;
  for (const [section, sectionBooks] of booksBySection) {
    let tier;
    for (const book of sectionBooks) {
      const [spriteCell, sourceWidth] = Object.hasOwn(SPINE_SPRITES, book.dataset.spine)
        ? SPINE_SPRITES[book.dataset.spine]
        : [-1, boundSpineWidth(book.dataset)];
      const sourceHeight = spriteCell >= 0 ? SPINE_SPRITE_HEIGHT : 200;
      const spineWidth = (spineHeight * sourceWidth) / sourceHeight / 0.896;
      if (!tier || tier.bookWidth + spineWidth > 99.8) {
        tier = { section, books: [], props: [], bookWidth: 0 };
        tiers.push(tier);
      }
      book.className = "spine";
      book.setAttribute("aria-label", book.dataset.title);
      book.style.cssText = `left:${tier.bookWidth}%;width:${spineWidth}%;height:${spineHeight}cqw`;
      book.replaceChildren();
      if (spriteCell >= 0) {
        book.style.setProperty("--sz", (SPINE_SPRITE_WIDTH * 100) / sourceWidth + "%");
        book.style.setProperty(
          "--pos",
          ((8 + spriteCell * 48) * 100) / (SPINE_SPRITE_WIDTH - sourceWidth) + "%",
        );
      } else {
        book.classList.add("bound");
        const { coverCloth, coverInk } = book.dataset;
        const cloth = coverCloth || DEFAULT_SPINE_COLORS[hash(book.dataset.key) % DEFAULT_SPINE_COLORS.length];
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
      tier.books.push(book);
      tier.bookWidth += spineWidth;
    }
  }
  return tiers;
}

function placeShelfProps(tiers, compact) {
  // Keep the three enchanted objects on separate tiers whenever possible.
  const rank = (key) => hash(`${propOrderSeed}|${key}`);
  const availableProps = Object.keys(PROP_WIDTHS).sort((a, b) => rank(a) - rank(b));
  const preferredProps = [...ENCHANTED_PROPS].sort((a, b) => rank(a) - rank(b));
  const widthScale = compact ? 1.18 : 1;
  for (let pass = 0; pass < 2; pass++) {
    for (const tier of tiers) {
      const space = 100 - tier.bookWidth -
        tier.props.reduce((sum, prop) => sum + prop.width + 4, 0);
      if (space <= 26) continue;
      const fits = (key) => availableProps.includes(key) && PROP_WIDTHS[key] * widthScale + 6 <= space;
      const key = preferredProps.find(fits) || availableProps.find(fits);
      if (!key) continue;
      availableProps.splice(availableProps.indexOf(key), 1);
      const base = PROP_BASES[key];
      const supportingProp = base && fits(base) ? base : null;
      if (supportingProp) availableProps.splice(availableProps.indexOf(supportingProp), 1);
      tier.props.push({ key, supportingProp, width: PROP_WIDTHS[supportingProp || key] * widthScale });
    }
  }
}

function renderBookshelf(compact) {
  closeCard();
  const tiers = layoutBookTiers(compact);
  placeShelfProps(tiers, compact);
  shelfFrame.replaceChildren();
  for (const { section, books, props, bookWidth } of tiers) {
    const tier = document.createElement("div");
    tier.innerHTML =
      '<div class="bay"></div><div class="deck"></div><div class="lip"></div>';
    const bay = tier.firstChild;
    const lip = tier.lastChild;
    const translatedLabel = document.createElement("span");
    translatedLabel.textContent = SECTION_LABELS.get(section) || "";
    lip.append(section, translatedLabel);
    bay.append(...books);
    const gap =
      (100 - bookWidth - props.reduce((sum, prop) => sum + prop.width, 0)) /
      (props.length + 1);
    let left = bookWidth + gap;
    for (const { key, supportingProp, width } of props) {
      const prop = document.createElement("div");
      prop.className = "prop";
      prop.dataset.item = key;
      prop.style.cssText = `left:${left}%;width:${width}%`;
      if (["journal", "notebooks"].includes(key))
        prop.style.transform = "translateY(11%)";
      for (const imageKey of [key, supportingProp].filter(Boolean)) {
        const image = new Image();
        image.alt = "";
        image.src = propImageUrl(imageKey);
        image.style.width = (100 * PROP_WIDTHS[imageKey]) / PROP_WIDTHS[supportingProp || key] + "%";
        prop.append(image);
      }
      bay.append(prop);
      left += width + gap;
    }
    shelfFrame.append(tier);
  }
}

let renderedCompactMode;
function refreshBookshelf() {
  if (library.hidden) return;
  const compact = library.clientWidth <= COMPACT_SHELF_MAX_WIDTH_PX;
  if (compact !== renderedCompactMode) {
    renderBookshelf(compact);
    renderedCompactMode = compact;
  }
}
new ResizeObserver(refreshBookshelf).observe(library);

function updateViewFromHash() {
  closeCard();
  const showBookshelf = location.hash === BOOKSHELF_HASH;
  document.title = showBookshelf ? viewSwitcher.dataset.bookshelfTitle : postListTitle;
  library.hidden = !showBookshelf;
  postList.hidden = showBookshelf;
  postListButton.setAttribute("aria-pressed", String(!showBookshelf));
  bookshelfButton.setAttribute("aria-pressed", String(showBookshelf));
  refreshBookshelf();
  setMagicActive(showBookshelf);
}

viewSwitcher.hidden = false;
postListButton.onclick = () => {
  history.replaceState(history.state, "", location.pathname + location.search);
  updateViewFromHash();
};
bookshelfButton.onclick = () => {
  history.replaceState(history.state, "", BOOKSHELF_HASH);
  updateViewFromHash();
};
window.addEventListener("hashchange", updateViewFromHash);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) updateViewFromHash();
});
window.addEventListener("pagehide", () => setMagicActive(false));
updateViewFromHash();
