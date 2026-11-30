/* global __dirname */
// Turns translations/translations.json (and any source text files) into the data the app bundles.
//   npm run translations          generate the files
//   npm run translations:check    fail if the generated files are out of date (used before a release)
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const at = (...p) => path.join(root, ...p);
const checkOnly = process.argv.includes("--check");

/** NIV is loaded from YouVersion by its own code, so a bundled version cannot use this id. */
const RESERVED = new Set(["nivvvvv"]);

class Problem extends Error {}
const fail = (message) => {
  throw new Problem(message);
};

const readText = (file) => fs.readFileSync(file, "utf8").replace(/^﻿/, "");

function loadBooks() {
  const source = readText(at("src/data/books.ts"));
  return JSON.parse(
    source.slice(source.indexOf("= [") + 2, source.lastIndexOf("];") + 1),
  );
}

/** Book names and codes people commonly use, mapped to the app's book ids. */
function bookLookup(books) {
  const tidy = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const lookup = new Map();
  for (const book of books) {
    lookup.set(tidy(book.id), book);
    lookup.set(tidy(book.name), book);
  }
  const aliases = {
    psalm: "PSA",
    songofsolomon: "SOL",
    canticles: "SOL",
    revelationofjohn: "REV",
    revelations: "REV",
    // Standard (USFM) codes that differ from the app's.
    sng: "SOL",
    ezk: "EZE",
    jol: "JOE",
    nam: "NAH",
    mrk: "MAR",
    jhn: "JOH",
    php: "PHI",
    jas: "JAM",
    "1jn": "1JO",
    "2jn": "2JO",
    "3jn": "3JO",
  };
  for (const [alias, id] of Object.entries(aliases))
    lookup.set(
      alias,
      books.find((b) => b.id === id),
    );
  return (name) => lookup.get(tidy(name));
}

function addVerse(data, book, chapter, verse, text, where) {
  if (!(chapter >= 1 && chapter <= book.chapters))
    fail(
      `${where}: ${book.name} has ${book.chapters} chapters, not ${chapter}.`,
    );
  if (!(verse >= 1 && verse <= 200))
    fail(`${where}: verse number ${verse} is out of range.`);
  const chapters = (data[book.id] ??= []);
  const verses = (chapters[chapter - 1] ??= []);
  if (verses[verse - 1] !== undefined)
    fail(`${where}: ${book.name} ${chapter}:${verse} appears twice.`);
  verses[verse - 1] = String(text).replace(/\s+/g, " ").trim();
}

/** One verse per line: "John 3:16 text" or "JHN 3:16<tab>text". */
function parseLines(source, findBook, fileName) {
  const data = {};
  const skipped = [];
  source.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim() || line.startsWith("#")) return;
    const match = line.match(/^\s*(.+?)\s+(\d+):(\d+)(?:\s+(.*))?$/);
    if (!match) return skipped.push(`line ${i + 1}: ${line.slice(0, 60)}`);
    const where = `${fileName} line ${i + 1}`;
    const book =
      findBook(match[1]) ?? fail(`${where}: unknown book "${match[1]}".`);
    addVerse(
      data,
      book,
      Number(match[2]),
      Number(match[3]),
      match[4] ?? "",
      where,
    );
  });
  return { data, skipped };
}

/** {"books": {"John": [["chapter 1 verse 1", "verse 2"], ["chapter 2 verse 1"]]}} */
function parseJson(source, findBook, fileName) {
  let parsed;
  try {
    parsed = JSON.parse(source);
  } catch (e) {
    fail(`${fileName} is not valid JSON: ${e.message}`);
  }
  if (!parsed || typeof parsed.books !== "object")
    fail(`${fileName} needs a "books" object.`);
  const data = {};
  for (const [name, chapters] of Object.entries(parsed.books)) {
    const book = findBook(name) ?? fail(`${fileName}: unknown book "${name}".`);
    if (
      !Array.isArray(chapters) ||
      !chapters.every(
        (c) => Array.isArray(c) && c.every((v) => typeof v === "string"),
      )
    ) {
      fail(
        `${fileName}: "${name}" must be a list of chapters, each a list of verse strings.`,
      );
    }
    chapters.forEach((verses, c) =>
      verses.forEach((text, v) =>
        addVerse(data, book, c + 1, v + 1, text, `${fileName}, ${name}`),
      ),
    );
  }
  return { data, skipped: [] };
}

/** Fills gaps, so a verse's position in the list is always its number. */
const fill = (chapters) =>
  Array.from(chapters, (verses) => Array.from(verses ?? [], (v) => v ?? ""));

function readConfig() {
  const config = JSON.parse(readText(at("translations/translations.json")));
  if (!Array.isArray(config.translations) || !config.translations.length)
    fail("translations.json needs at least one translation.");
  const seen = new Set();
  for (const t of config.translations) {
    if (!/^[a-z0-9-]{2,20}$/.test(t.id ?? ""))
      fail(`"${t.id}": id must be 2-20 lowercase letters, digits or dashes.`);
    if (RESERVED.has(t.id)) fail(`"${t.id}" is reserved. Choose another id.`);
    if (seen.has(t.id)) fail(`"${t.id}" is listed twice.`);
    seen.add(t.id);
    for (const field of ["short", "name", "license"]) {
      if (typeof t[field] !== "string" || !t[field].trim())
        fail(`"${t.id}" needs "${field}".`);
    }
  }
  if (!seen.has(config.fallback))
    fail('"fallback" must be the id of one of the translations.');
  return config;
}

function build() {
  const books = loadBooks();
  const findBook = bookLookup(books);
  const config = readConfig();
  const outputs = new Map();
  const present = {};

  for (const t of config.translations) {
    const folder = `src/data/bible/${t.id}`;
    if (t.source) {
      const file = at("translations/sources", t.source);
      if (!fs.existsSync(file))
        fail(`"${t.id}": translations/sources/${t.source} was not found.`);
      const parse = t.source.toLowerCase().endsWith(".json")
        ? parseJson
        : parseLines;
      const { data, skipped } = parse(readText(file), findBook, t.source);
      present[t.id] = books.filter((b) => data[b.id]).map((b) => b.id);
      if (!present[t.id].length)
        fail(`"${t.id}": no verses were found in ${t.source}.`);
      for (const id of present[t.id])
        outputs.set(`${folder}/${id}.json`, JSON.stringify(fill(data[id])));
      const verses = Object.values(data)
        .flatMap((c) => fill(c).flat())
        .filter(Boolean).length;
      console.log(
        `${t.id}: ${present[t.id].length} of ${books.length} books, ${verses} verses`,
      );
      if (skipped.length)
        console.warn(
          `  Skipped ${skipped.length} line(s) that are not verses. First ones:\n    ${skipped.slice(0, 5).join("\n    ")}`,
        );
      const partial = books.filter(
        (b) =>
          data[b.id] &&
          fill(data[b.id]).filter((c) => c.some(Boolean)).length < b.chapters,
      );
      if (partial.length)
        console.warn(
          `  Missing chapters in: ${partial.map((b) => b.name).join(", ")}`,
        );
    } else {
      // No source file: the per-book files already in the project are used as they are.
      present[t.id] = books
        .filter((b) => fs.existsSync(at(folder, `${b.id}.json`)))
        .map((b) => b.id);
      if (!present[t.id].length)
        fail(
          `"${t.id}": add a "source" file, or put its book files in ${folder}.`,
        );
      console.log(
        `${t.id}: ${present[t.id].length} of ${books.length} books (existing files)`,
      );
    }
  }

  const header =
    "// Generated by scripts/build-translations.js from translations/translations.json. Do not edit.\n";
  const list = config.translations.map(({ id, short, name, license }) => ({
    id,
    short,
    name,
    license,
  }));
  outputs.set(
    "src/data/translations.ts",
    `${header}export type Translation = { id: string; short: string; name: string; license: string };\n\n` +
      `export const TRANSLATIONS: Translation[] = ${JSON.stringify(list, null, 2)};\n\n` +
      `/** Used when the chosen version is not available, and offline when NIV is selected. */\nexport const FALLBACK_TRANSLATION = ${JSON.stringify(config.fallback)};\n\n` +
      `/** Online NIV through YouVersion. Switched by "onlineNiv" in translations.json. */\nexport const NIV_ENABLED: boolean = ${config.onlineNiv === true};\n`,
  );
  let loaders = `${header}// require() is lazy, so a book is only parsed when first opened.\nexport const LOADERS: Record<string, Record<string, () => string[][]>> = {\n`;
  for (const { id } of config.translations) {
    loaders += `  '${id}': {\n${present[id].map((book) => `    '${book}': () => require('./bible/${id}/${book}.json'),\n`).join("")}  },\n`;
  }
  outputs.set("src/data/loaders.ts", loaders + "};\n");

  const normal = (s) => s.replace(/\r\n/g, "\n");
  const stale = [...outputs].filter(
    ([file, content]) =>
      !fs.existsSync(at(file)) ||
      normal(fs.readFileSync(at(file), "utf8")) !== content,
  );

  const known = new Set(config.translations.map((t) => t.id));
  for (const name of fs.readdirSync(at("src/data/bible"))) {
    if (!known.has(name))
      console.warn(
        `Note: src/data/bible/${name} is not in translations.json. It is not in the app; delete the folder if you no longer need it.`,
      );
  }

  if (checkOnly) {
    if (stale.length)
      fail(
        `Generated files are out of date. Run "npm run translations" and commit the result.\n  ${stale
          .slice(0, 8)
          .map(([f]) => f)
          .join("\n  ")}`,
      );
    console.log("Generated files are up to date.");
    return;
  }
  // Everything was read and checked above, so a bad source file never leaves half-written data.
  for (const [file, content] of stale) {
    fs.mkdirSync(path.dirname(at(file)), { recursive: true });
    fs.writeFileSync(at(file), content);
  }
  console.log(
    stale.length ? `Updated ${stale.length} file(s).` : "Nothing changed.",
  );
}

try {
  build();
} catch (e) {
  if (!(e instanceof Problem)) throw e;
  console.error(`\nError: ${e.message}`);
  process.exit(1);
}
