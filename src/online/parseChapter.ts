// Reads chapter HTML from the YouVersion API into verses and footnotes, without needing a browser DOM.
// A verse starts at an empty <span class="yv-v" v="N"> marker and may run across paragraphs.

/** Elements that are not verse text: headings and verse or chapter numbers. */
const SKIP = /^(yv-h|yv-vlbl|yv-clbl|va|vp|s\d?|ms\d?|mr|sr|r|sp|qa)$/;
const BLOCK = /^(div|p|br|tr|td|th|table|section)$/;
const VOID = /^(br|hr|img|meta|link|input)$/;

/** Shows in the verse text where each footnote belongs. */
export const NOTE_MARK = '†';

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

const decode = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] !== '#') return ENTITIES[code.toLowerCase()] ?? whole;
    const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : whole;
  });

const attribute = (tag: string, name: string) =>
  tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))?.slice(1).find((v) => v !== undefined);

const tidy = (text: string) => text.replace(/\s+/g, ' ').trim();

export type ParsedChapter = {
  /** Text before the first verse, such as a psalm title. */
  title: string;
  /** Index 0 is verse 1. Verses the translation omits are empty strings. */
  verses: string[];
  /** Footnotes and cross references, at the same index as their verse. */
  notes: string[][];
};

export function parseChapterHtml(html: string): ParsedChapter {
  const verses: string[] = [];
  const notes: string[][] = [];
  const open: { name: string; skip: boolean; note: boolean }[] = [];
  let current = -1;
  let title = '';
  let skipping = 0;
  /** Text of the footnote being read, or null outside a footnote. */
  let note: string | null = null;

  const add = (text: string) => {
    if (skipping) return;
    if (note !== null) note += text;
    else if (current >= 0) verses[current] = (verses[current] ?? '') + text;
    else title += text;
  };

  const finishNote = () => {
    const text = tidy(note ?? '');
    note = null;
    if (!text) return;
    // A note that comes before the first verse marker belongs with the first verse.
    const at = Math.max(current, 0);
    (notes[at] ??= []).push(text);
    add(NOTE_MARK);
  };

  const close = (closed: { skip: boolean; note: boolean }) => {
    if (closed.skip) skipping -= 1;
    if (closed.note) finishNote();
  };

  for (const token of html.match(/<!--[\s\S]*?-->|<[^>]*>|[^<]+/g) ?? []) {
    if (token[0] !== '<') {
      add(decode(token));
      continue;
    }
    const parsed = token.match(/^<\s*(\/?)\s*([a-z0-9]+)/i);
    if (!parsed) continue;
    const name = parsed[2].toLowerCase();

    if (BLOCK.test(name)) add(' ');

    if (parsed[1]) {
      const at = open.map((e) => e.name).lastIndexOf(name);
      if (at >= 0) for (const closed of open.splice(at).reverse()) close(closed);
      continue;
    }

    const classes = (attribute(token, 'class') ?? '').split(/\s+/);
    if (classes.includes('yv-v')) {
      // Merged verses look like "1-2"; their text belongs to the first number.
      const number = parseInt(attribute(token, 'v') ?? '', 10);
      if (number >= 1 && number <= 200) current = number - 1;
    }

    if (VOID.test(name) || token.endsWith('/>')) continue;
    const skip = classes.some((c) => SKIP.test(c));
    if (skip) skipping += 1;
    const startsNote = !skipping && note === null && classes.includes('yv-n');
    if (startsNote) note = '';
    open.push({ name, skip, note: startsNote });
  }
  // Keeps the text of a footnote whose closing tag is missing.
  if (note !== null) finishNote();

  // Without any verse marker the markup is not understood, so none of it is treated as a title.
  return { title: current >= 0 ? tidy(title) : '', verses: Array.from(verses, (v) => tidy(v ?? '')), notes: Array.from(notes, (n) => n ?? []) };
}
