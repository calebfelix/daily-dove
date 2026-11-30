# Daily Dove

![Daily Dove](brand/wordmark.png)

A cute, offline Bible journaling app built with Expo. No backend, no account.

## Features
- Reader with the Berean Standard Bible, World English Bible and King James Version
- 32 reading fonts, 8 color themes, adjustable text size and line spacing
- Highlights, bookmarks, notes and stickers on verses
- Studio: verse cards with backgrounds, stickers, your own photos and text, and PNG sharing
- Verse of the day
- Backup and restore as a file

## NIV (optional, online only) - currently paused
NIV is switched off with `"onlineNiv": false` in `translations/translations.json`.

1. Register at platform.youversion.com, accept the NIV license if you agree to it, and copy your App Key.
2. In the app, open Settings > NIV App Key, paste the key and tap Save key.
3. Choose NIV under Translation.

The key is stored on that device only (encrypted on phones) and is not part of backup files.
For development you can instead set it in `.env.local`; release builds ignore that file.

Offline: on phones, NIV chapters you have opened are kept encrypted for 30 days, up to 50 chapters.
There is no whole-Bible download. Removing or changing the key deletes the saved chapters.

Once a key is saved, NIV is the default translation. It is not used on verse cards.
A key set in `.env.local` is built into the app, so do not share builds that contain it.

## Release an Android APK (GitHub Actions)
One-time setup:
1. Push this folder to a **public** GitHub repository.
2. In the repository: Settings > Secrets and variables > Actions > New repository secret.
   - `ANDROID_KEYSTORE_BASE64`: the contents of `signing/keystore-base64.txt`
   - `ANDROID_KEYSTORE_PASSWORD`: the contents of `signing/password.txt`
3. Back up the `signing/` folder privately. Never commit it.

Each release: push your changes, then open Actions > Release APK > Run workflow.
The workflow saves the APK and `version.json` in `build/`, and `build/README.md` has the download link.
Run `git pull` afterward, before making more changes.

Installed apps check `build/version.json` and offer the new download. The user confirms each install.
The APK is for arm64 phones and never includes a NIV key. Each user can enter their own in Settings.

## Run it
```
npm install
npx expo start
```
Scan the QR code with Expo Go (it must support this Expo SDK), or press `w` for the web version.

## Where things are
| What | Where |
|---|---|
| Add a Bible version | `translations/README.md` |
| Screens | `src/app` |
| Sticker drawings / sticker list | `src/stickers/art.ts` / `src/stickers/catalog.ts` |
| Card backgrounds | `src/studio/backgrounds.tsx` |
| App color themes | `src/constants/themes.ts` |
| Fonts (edit, then `node brand/make-fonts.js`) | `brand/make-fonts.js` |
| Logo (edit, then see the file header) | `brand/make-logo.js` |

## Data
User data is saved on the device only. Uninstalling the app removes it unless a backup was saved.

## Credits and licenses
- Scripture text: BSB (bereanbible.com), WEB and KJV (ebible.org). BSB and WEB are public domain.
  The KJV is public domain in most countries; in the United Kingdom it is under Crown copyright.
  "World English Bible" is a trademark of eBible.org, to be used only for unmodified text.
- Fonts: Google Fonts. Each package in `node_modules/@expo-google-fonts` includes its license.
- Icons: Ionicons. Emoji stickers use the device's own emoji.
- Logo and sticker drawings were made for this app.

Before publishing, check that the name "Daily Dove" is free in the app stores and trademark databases.
