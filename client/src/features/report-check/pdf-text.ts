import type { Cell, Line } from "./parse-report";

interface Item {
  str: string;
  transform: number[];
  width: number;
}

/** Rebuilds lines from loose pieces of text, using their position on the page. */
export function toLines(items: Item[]): Line[] {
  const rows: { y: number; items: Item[] }[] = [];
  for (const item of items) {
    if (!item.str.trim()) continue;
    const y = item.transform[5];
    const row = rows.find((r) => Math.abs(r.y - y) < 3);
    if (row) row.items.push(item);
    else rows.push({ y, items: [item] });
  }

  return rows
    .sort((a, b) => b.y - a.y)
    .map((row) => {
      const cells: (Cell & { end: number })[] = [];
      for (const { str, transform, width } of row.items.sort((a, b) => a.transform[4] - b.transform[4])) {
        const x = transform[4];
        const size = Math.abs(transform[3]) || 10;
        const last = cells.at(-1);
        // A small gap is a space between words. A wide one is a new column.
        if (last && x - last.end < size * 0.8) {
          last.text += (x - last.end > size * 0.1 ? " " : "") + str;
          last.end = x + width;
        } else {
          cells.push({ text: str, x, end: x + width });
        }
      }
      return cells.map(({ text, x }) => ({ text: text.trim(), x }));
    });
}
