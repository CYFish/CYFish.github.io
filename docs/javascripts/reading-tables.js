function measureReadingColumns(table) {
  const rows = Array.from(table.rows);
  const count = rows[0]?.cells.length;
  if (!count || table.matches("[class], :has(colgroup)") ||
      rows.some(row => row.cells.length !== count)) return;

  const cells = rows.flatMap(row => Array.from(row.cells));
  if (cells.some(cell => cell.colSpan !== 1 || cell.rowSpan !== 1 ||
      cell.querySelector("img, svg, video, iframe, pre, table"))) return;

  const context = document.createElement("canvas").getContext("2d");
  if (!context) return;

  const columns = Array.from({ length: count }, () => ({ header: 0, body: [] }));
  for (const cell of cells) {
    const style = getComputedStyle(cell);
    const fontSize = parseFloat(style.fontSize);
    const padding = parseFloat(style.paddingInlineStart) + parseFloat(style.paddingInlineEnd);
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    context.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    const text = cell.textContent.replace(/\s+/g, " ").trim();
    const textWidth = context.measureText(text).width;
    const lineHeight = parseFloat(style.lineHeight);
    // Estimate the line width that makes the text block about twice as wide as it is tall.
    const preferred = padding + Math.min(textWidth, Math.sqrt(2 * lineHeight * textWidth), 20 * fontSize);
    const column = columns[cell.cellIndex];
    if (cell.tagName === "TH") column.header = Math.max(column.header, preferred);
    else column.body.push(preferred);
  }

  const em = parseFloat(getComputedStyle(table).fontSize);
  return columns.map(({ header, body }) => {
    body.sort((a, b) => a - b);
    // Give most rows enough room without letting an unusually long cell set the width.
    const typical = body[Math.ceil(body.length * .85) - 1] ?? 0;
    const preferred = Math.ceil(Math.max(3 * em, header, typical));
    return { preferred, minimum: Math.min(preferred, Math.ceil(Math.max(6 * em, .72 * preferred))) };
  });
}

window.addEventListener("load", async () => {
  await document.fonts.ready;
  const tables = document.querySelectorAll(".clean-post-content .md-typeset__scrollwrap table");
  for (const [index, table] of tables.entries()) {
    const scrollArea = table.closest(".md-typeset__scrollwrap");
    const hint = document.createElement("p");
    hint.className = "table-scroll-hint";
    hint.id = "table-scroll-hint-" + (index + 1);
    hint.textContent = "向左右捲動可查看完整表格";
    scrollArea.before(hint);

    const widths = measureReadingColumns(table);
    let columns;
    let preferred;
    let minimum;
    if (widths) {
      const group = document.createElement("colgroup");
      columns = widths.map(() => group.appendChild(document.createElement("col")));
      table.insertBefore(group, table.caption ? table.caption.nextSibling : table.firstChild);
      table.dataset.readingColumns = "";
      const style = getComputedStyle(table);
      const border = parseFloat(style.borderInlineStartWidth) + parseFloat(style.borderInlineEndWidth);
      preferred = widths.reduce((total, column) => total + column.preferred, border);
      minimum = widths.reduce((total, column) => total + column.minimum, border);
      scrollArea.style.setProperty("--reading-table-preferred", preferred + "px");
    }

    function update() {
      if (widths) {
        const available = Math.max(minimum, Math.min(preferred, scrollArea.clientWidth));
        const fraction = preferred === minimum ? 0 : (available - minimum) / (preferred - minimum);
        widths.forEach(({ preferred, minimum }, index) => {
          columns[index].style.width = minimum + (preferred - minimum) * fraction + "px";
        });
        table.style.width = available + "px";
      }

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
