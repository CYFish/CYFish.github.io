export function bindCard(books) {
  const card = document.getElementById("walnut-card");
  const field = (name) => card.querySelector(".stamp-" + name);
  const cover = field("cover");
  const image = cover.querySelector("img");
  const fallback = cover.querySelector("span");
  const date = card.querySelector("time");
  const small = matchMedia("(max-width: 700px)");
  let active, timer, touch;
  let group = [];

  function close() {
    clearTimeout(timer);
    card.hidden = true;
    for (const book of group) book.classList.remove("is-raised");
    active = null;
  }

  function leave() {
    clearTimeout(timer);
    timer = setTimeout(close, 300);
  }

  function position() {
    if (!active || card.classList.contains("sheet")) return;
    const rect = active.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return close();
    const bounds = group.map((book) => book.getBoundingClientRect());
    const right = Math.max(...bounds.map((r) => r.right)) + 8;
    const left = Math.min(...bounds.map((r) => r.left)) - card.offsetWidth - 8;
    const x = right + card.offsetWidth < innerWidth - 12 ? right : left;
    const y = rect.top + (rect.height - card.offsetHeight) / 2;
    card.style.left = Math.max(8, x) + "px";
    card.style.top = Math.max(8, Math.min(y, innerHeight - card.offsetHeight - 12)) + "px";
  }

  function show(book, sheet) {
    close();
    active = book;
    group = books.filter((item) => item.href === book.href);
    const devicePixel = `${1 / window.devicePixelRatio}px`;
    for (const item of group) {
      item.style.setProperty("--spine-device-pixel", devicePixel);
      item.classList.add("is-raised");
    }
    const data = book.dataset;
    for (const key of ["series", "author", "genre"])
      field(key).textContent = data[key];
    field("name").textContent = data.title;
    field("text").textContent = data.subtitle;
    date.dateTime = date.textContent = data.date;
    cover.href = field("quote").href = book.href;
    cover.setAttribute("aria-label", "閱讀《" + data.title + "》心得");
    image.hidden = !data.cover;
    fallback.hidden = !!data.cover;
    fallback.textContent = data.title + "\n\n" + data.author;
    if (data.cover) image.src = data.cover;
    else image.removeAttribute("src");
    card.classList.toggle("sheet", sheet);
    card.hidden = false;
    card.scrollTop = 0;
    position();
  }

  for (const book of books) {
    book.setAttribute("aria-controls", card.id);
    book.onpointerdown = (e) => { touch = e.pointerType !== "mouse"; };
    book.onpointerenter = (e) => {
      if (e.pointerType === "mouse" && !small.matches) show(book, false);
    };
    book.onpointerleave = (e) => {
      if (e.pointerType === "mouse" && !small.matches) leave();
    };
    book.onfocus = () => {
      if (book.matches(":focus-visible")) show(book, small.matches);
    };
    book.onclick = (e) => {
      if (e.detail && (small.matches || touch) && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        show(book, true);
      }
    };
  }
  field("close").onclick = close;
  card.onpointerenter = () => clearTimeout(timer);
  card.onpointerleave = () => {
    if (!card.classList.contains("sheet")) leave();
  };
  function outside(e) {
    if (active && !card.contains(e.target) && !active.contains(e.target)) close();
  }
  document.addEventListener("pointerdown", outside);
  document.addEventListener("focusin", outside);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
  window.addEventListener("scroll", position, { passive: true });
  window.addEventListener("resize", position);
  small.addEventListener("change", close);
  new ResizeObserver(position).observe(card);
  return close;
}
