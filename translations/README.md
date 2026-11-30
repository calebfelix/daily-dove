# Adding a Bible version

This is a development step. The version is built into the app and works offline.

> This repository and the APK are public. Add only text you are allowed to publish and distribute:
> public domain, your own work, or text whose license permits it.

## 1. Add the text
Put one file in `translations/sources/`.

**Text file** (`my-version.txt`), one verse per line:

```
# Lines starting with # are ignored
Genesis 1:1 Your text for this verse.
Genesis 1:2 Your text for the next verse.
JHN 3:16<tab>Book codes and tabs work too.
```

**Or JSON** (`my-version.json`). Position gives the numbers: the first list is chapter 1, its first string is verse 1.

```json
{ "books": { "John": [["chapter 1, verse 1", "chapter 1, verse 2"], ["chapter 2, verse 1"]] } }
```

Book names as shown in the app (`1 Samuel`, `Song of Songs`) and three-letter codes both work.
A version may contain only some books. The app says so when a chapter is not included.

## 2. Add one entry to `translations.json`

```json
{
  "id": "mine",
  "short": "MINE",
  "name": "My Version",
  "license": "My own work",
  "source": "my-version.txt"
}
```

| Field | Meaning |
|---|---|
| `id` | Lowercase letters, digits or dashes. Saved in users' settings, so do not change it later. `niv` is reserved. |
| `short` | Label at the top of the reader. |
| `name` | Name in Settings. |
| `license` | Why you may publish this text. A note for you and anyone reading the project; it grants nothing by itself. |
| `source` | File in `translations/sources/`. Leave it out for versions whose book files are already in `src/data/bible/<id>/`. |

The order of the entries is the order in the app. `fallback` is the version used when another one is unavailable.

## 3. Generate and check

```
npm run translations
npx tsc --noEmit
npx expo start --clear
```

Read any warnings: lines that were skipped and books with missing chapters.

## 4. Publish
Commit your source file, `translations.json` and the generated files under `src/data/`, push, then run **Release APK**.
The release stops if the generated files do not match your sources.

## Online NIV (paused)
`"onlineNiv": false` in `translations.json` hides NIV and its key field. The code stays.
To turn it back on, set it to `true`, run `npm run translations` and make a new release.

## Changing or removing a version
- **Fix text:** edit the source file and run `npm run translations`.
- **Remove:** delete its entry, run `npm run translations`, then delete `src/data/bible/<id>/` and its source file.
  Text already pushed to GitHub stays in the repository history.

Do not edit `src/data/translations.ts`, `src/data/loaders.ts`, or the book files of a version that has a `source`.
