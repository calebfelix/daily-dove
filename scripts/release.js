/* global __dirname */
// Builds a signed Android APK and puts it in build/ with version.json. GitHub Actions runs this.
//   npm run release -- "What is new in this version"
// This script uploads nothing. The workflow in .github/workflows commits build/ afterward.
const { execSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const at = (...p) => path.join(root, ...p);
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const writeJson = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
const stop = (message) => {
  console.error('\nRelease stopped: ' + message);
  process.exit(1);
};

const notes = process.argv.slice(2).join(' ').trim();
const config = readJson(at('release.config.json'));
if (!/^[\w.-]+\/[\w.-]+$/.test(config.githubRepo)) {
  stop('Set "githubRepo" in release.config.json to owner/name. Installed apps look there for updates.');
}
if (!process.env.JAVA_HOME || !fs.existsSync(process.env.JAVA_HOME)) stop('Set JAVA_HOME to a JDK 17 folder.');
if (!process.env.ANDROID_HOME || !fs.existsSync(process.env.ANDROID_HOME)) stop('Set ANDROID_HOME to the Android SDK folder.');

// Every update must be signed with the same key, or phones refuse to install it.
const keystore = at('signing', 'daily-dove-release.keystore');
const secretFile = at('signing', 'password.txt');
if (!fs.existsSync(keystore) || !fs.existsSync(secretFile)) {
  stop('The signing key is missing. Restore signing/ from your backup, or run scripts/make-signing-key.js before the first release.');
}

const appPath = at('app.json');
const originalApp = fs.readFileSync(appPath, 'utf8');
const app = JSON.parse(originalApp);
const published = fs.existsSync(at('build', 'version.json')) ? readJson(at('build', 'version.json')) : null;
const versionCode = Math.max(published?.versionCode ?? 0, 0) + 1;
const versionName = `1.0.${versionCode - 1}`;
app.expo.version = versionName;
app.expo.android.versionCode = versionCode;
writeJson(appPath, app);

const env = {
  ...process.env,
  NODE_ENV: 'production',
  CI: '1',
  // The APK is public, so a private API key must never be built into it. An empty value overrides .env files.
  EXPO_PUBLIC_YOUVERSION_APP_KEY: '',
};
const run = (command, cwd = root) => execSync(command, { cwd, env, stdio: 'inherit' });

/** The newest apksigner in the Android SDK. */
function findApksigner() {
  const tools = path.join(process.env.ANDROID_HOME, 'build-tools');
  const name = process.platform === 'win32' ? 'apksigner.bat' : 'apksigner';
  const found = fs
    .readdirSync(tools)
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
    .map((version) => path.join(tools, version, name))
    .find((file) => fs.existsSync(file));
  if (!found) throw new Error('apksigner was not found in the Android SDK build-tools.');
  return found;
}

try {
  run('npx expo prebuild --platform android --no-install');
  fs.writeFileSync(at('android', 'local.properties'), `sdk.dir=${process.env.ANDROID_HOME.replace(/\\/g, '/')}\n`);
  // arm64 covers current Android phones and keeps the file within GitHub's size limit.
  const gradle = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
  run(`${gradle} assembleRelease -PreactNativeArchitectures=arm64-v8a`, at('android'));

  const built = at('android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');
  // Gradle signs with Android's debug key. Replace that signature with the release key.
  // The password is read from its file, so it never appears in a command or log. The key uses the same password.
  run(`"${findApksigner()}" sign --ks "${keystore}" --ks-key-alias dailydove --ks-pass "file:${secretFile}" "${built}"`);
  const size = fs.statSync(built).size;
  if (size >= 100 * 1024 * 1024) throw new Error('The APK is over 100 MB, which GitHub does not accept in a repository.');

  fs.mkdirSync(at('build'), { recursive: true });
  const file = `daily-dove-${versionName}.apk`;
  fs.copyFileSync(built, at('build', file));
  writeJson(at('build', 'version.json'), {
    versionCode,
    versionName,
    file,
    notes,
    size,
    sha256: crypto.createHash('sha256').update(fs.readFileSync(built)).digest('hex'),
  });
  const url = `https://raw.githubusercontent.com/${config.githubRepo}/${config.branch}/build/${file}`;
  fs.writeFileSync(
    at('build', 'README.md'),
    `# Daily Dove downloads\n\n**Latest: version ${versionName}** ([download APK](${url}))\n\nAndroid will ask you to allow installs from your browser. Install updates over the old app; do not uninstall first.\n`,
  );
  console.log(`\nBuilt build/${file} (${(size / 1048576).toFixed(1)} MB)\nPublish it:\n  git add -A\n  git commit -m "Release ${versionName}"\n  git push\nDownload link after pushing:\n  ${url}`);
} catch (error) {
  fs.writeFileSync(appPath, originalApp);
  stop(error.message);
}
