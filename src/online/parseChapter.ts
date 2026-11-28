// Reads chapter HTML from the YouVersion API into plain verses, without needing a browser DOM.
// A verse starts at an empty <span class="yv-v" v="N"> marker and may run across paragraphs.

/** Elements whose text is not scripture: headings, verse numbers, footnotes and cross references. */
const SKIP = /^(yv-h|yv-vlbl|yv-clbl|yv-n|va|vp|s\d?|ms\d?|mr|sr|r|sp|qa)$/;
const BLOCK = /^(div|p|br|tr|td|th|table|section)$/;
const VOID = /^(br|hr|img|meta|link|input)$/;

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

const decode = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] !== '#') return ENTITIES[code.toLowerCase()] ?? whole;
    const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : whole;
  });

const attribute = (tag: string, name: string) =>
  tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))?.slice(1).find((v) => v !== undefined);

/** Index 0 is verse 1. Verses the translation omits are empty strings. */
export function parseChapterHtml(html: string): string[] {
  const verses: string[] = [];
  const open: { name: string; skip: boolean }[] = [];
  let current = -1;
  let skipping = 0;

  const add = (text: string) => {
    if (current >= 0 && !skipping) verses[current] = (verses[current] ?? '') + text;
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
      if (at >= 0) for (const closed of open.splice(at)) if (closed.skip) skipping -= 1;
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
    open.push({ name, skip });
  }

  return Array.from(verses, (v) => (v ?? '').replace(/\s+/g, ' ').trim());
}
