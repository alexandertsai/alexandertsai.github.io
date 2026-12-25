import { plan } from './engine.mjs';

const settings = { track: 10 };
// How far the paragraphs may stop short of the column, in percent, so they still line up with lists and figures.
const inset = 4;
const english = { closest: () => ({ getAttribute: () => 'en' }) };
const quotes = (text) => text.replace(/(^|[\s([{“‘—–-])"/g, '$1“').replaceAll('"', '”').replace(/(^|[\s([{“—–-])'/g, '$1‘').replaceAll("'", '’');

// Good Rag works in CSS pixels, Typst in points.
const px = 4 / 3;

function prepare({ text, size, space, pieces }, width) {
  // A long formula would pull the whole column in to its own width.
  const characters = Array.from(text);
  if (pieces.some(([start, end, value]) => value > width / 2 && characters.slice(start, end).includes('\ufffc'))) return null;
  const offsets = [0];
  for (const character of characters) offsets.push(offsets.at(-1) + character.length);
  const widths = new Map(pieces.map(([start, end, value]) => [offsets[start] + ':' + offsets[end], value * px]));
  const source = quotes(text);
  const starts = new Map(offsets.map((offset, index) => [offset, index]));
  const solve = (pick) => {
    let at = 0;
    let known = true;
    const measure = (words) => ({
      space: space * px,
      // The engine also asks for a hyphen on its own, which only matters when words may be split.
      widths: words.length === 1 ? [0] : words.map((word) => {
        const start = source.indexOf(word, at);
        at = start + word.length;
        const value = widths.get(start + ':' + at);
        known &&= value !== undefined;
        return value ?? 0;
      }),
    });
    const result = plan(english, settings, { size: size * px + 'px', width: width * px, indent: 0, measure, pick }, source, 1);
    return known ? result : null;
  };
  return { solve, starts };
}

// Chooses the lines of every paragraph. Paragraphs in one column share the edge that suits them best.
export function planLines(paragraphs, width) {
  const column = paragraphs.map((paragraph) => prepare(paragraph, width));
  const first = column.map((paragraph) => paragraph?.solve());
  let shared;
  let lowest = Infinity;
  for (let edge = 0; edge <= inset; edge++) {
    const cost = first.reduce((sum, result) => sum + (result?.r.costs?.[edge] ?? 0), 0);
    if (cost < lowest) [lowest, shared] = [cost, edge];
  }
  return column.map((paragraph, index) => {
    const result = first[index]?.r.edge === shared ? first[index] : first[index] && paragraph.solve(shared);
    if (!result) return null;
    const { starts } = paragraph;
    const { tk, r } = result;
    return r.lines.map(([from, to], line) => [
      starts.get(tk.after[from] - tk.pieces[from].length),
      starts.get(tk.after[to - 1]),
      r.fit[line].ls / px,
      r.fit[line].ws / px,
    ]);
  });
}
