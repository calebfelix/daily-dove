// Picks emoji out of typed text. It works on code points, because phones do not all have
// Intl.Segmenter, and one emoji can be several code points joined together.

const between = (c: number, from: number, to: number) => c >= from && c <= to;

const isFlagLetter = (c: number) => between(c, 0x1f1e6, 0x1f1ff);
const isSkinTone = (c: number) => between(c, 0x1f3fb, 0x1f3ff);
/** Characters that belong to the emoji before them. */
const isSuffix = (c: number) => c === 0xfe0f || c === 0x20e3 || isSkinTone(c) || between(c, 0xe0020, 0xe007f);
const JOINER = 0x200d;

const isPicture = (c: number) =>
  between(c, 0x1f000, 0x1faff) ||
  between(c, 0x2600, 0x27bf) ||
  between(c, 0x2300, 0x23ff) ||
  between(c, 0x2b00, 0x2bff) ||
  between(c, 0x2194, 0x21aa) ||
  between(c, 0x25aa, 0x25fe) ||
  [0x00a9, 0x00ae, 0x203c, 0x2049, 0x2122, 0x2139, 0x24c2, 0x2934, 0x2935, 0x3030, 0x303d, 0x3297, 0x3299].includes(c);

/** Every whole emoji in the text, in order. Letters, numbers and spaces are ignored. */
export function findEmoji(text: string): string[] {
  const chars = Array.from(text);
  const code = (i: number) => chars[i]?.codePointAt(0) ?? 0;
  const found: string[] = [];
  let i = 0;

  while (i < chars.length) {
    const c = code(i);
    // Keys such as 1️⃣ start with an ordinary character and end with the keycap mark.
    const keycap = /^[0-9#*]$/.test(chars[i]) && (code(i + 1) === 0x20e3 || (code(i + 1) === 0xfe0f && code(i + 2) === 0x20e3));
    if (!keycap && !isPicture(c)) {
      i += 1;
      continue;
    }
    let end = i + 1;
    if (isFlagLetter(c)) {
      if (isFlagLetter(code(end))) end += 1;
    } else {
      for (;;) {
        while (isSuffix(code(end))) end += 1;
        if (code(end) !== JOINER || !isPicture(code(end + 1))) break;
        end += 2;
      }
    }
    found.push(chars.slice(i, end).join(''));
    i = end;
  }
  return found;
}
