/* global __dirname */
// Creates the Android signing key once, in signing/ (ignored by git).
//   node scripts/make-signing-key.js        (needs JAVA_HOME)
// Back up the signing/ folder privately. Without it, installed apps cannot be updated.
const { execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'signing');
const keystore = path.join(dir, 'daily-dove-release.keystore');
const secretFile = path.join(dir, 'password.txt');
const base64File = path.join(dir, 'keystore-base64.txt');

if (fs.existsSync(keystore)) {
  console.log('A signing key already exists in signing/. It was not changed.');
  process.exit(0);
}
if (!process.env.JAVA_HOME) {
  console.error('Set JAVA_HOME to a JDK 17 folder.');
  process.exit(1);
}

fs.mkdirSync(dir, { recursive: true });
const password = crypto.randomBytes(24).toString('hex');
execFileSync(
  path.join(process.env.JAVA_HOME, 'bin', 'keytool'),
  ['-genkeypair', '-keystore', keystore, '-alias', 'dailydove', '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000',
    '-storepass:env', 'DOVE_PASS', '-keypass:env', 'DOVE_PASS', '-dname', 'CN=Daily Dove'],
  { stdio: 'inherit', env: { ...process.env, DOVE_PASS: password } },
);
fs.writeFileSync(secretFile, password);
fs.writeFileSync(base64File, fs.readFileSync(keystore).toString('base64'));
console.log('Created the signing key in signing/. Back this folder up privately.');
