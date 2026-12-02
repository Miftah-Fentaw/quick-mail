/**
 * Creates the public key for the manifest and saves it to .env.local.
 *
 * Chrome derives the extension ID from this key. Without it, the ID depends on
 * the folder path and the Google OAuth client stops matching. The private half
 * is only needed for self-hosted .crx files, so it is thrown away.
 */
import { createHash, generateKeyPairSync } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const ENV_FILE = '.env.local';
const KEY_LINE = /^WXT_EXTENSION_KEY=(.*)$/m;

/** First 32 hex digits of the key's SHA-256, written with a-p instead of 0-f. */
function extensionId(key) {
  const hash = createHash('sha256').update(Buffer.from(key, 'base64'));
  return hash
    .digest('hex')
    .slice(0, 32)
    .replace(/./g, (digit) =>
      String.fromCharCode('a'.charCodeAt(0) + parseInt(digit, 16)),
    );
}

const env = readFileSync(
  existsSync(ENV_FILE) ? ENV_FILE : '.env.example',
  'utf8',
);
let key = KEY_LINE.exec(env)?.[1].trim();

if (!key) {
  key = generateKeyPairSync('rsa', { modulusLength: 2048 })
    .publicKey.export({ type: 'spki', format: 'der' })
    .toString('base64');
  const line = `WXT_EXTENSION_KEY=${key}`;
  writeFileSync(
    ENV_FILE,
    KEY_LINE.test(env) ? env.replace(KEY_LINE, line) : `${env}\n${line}\n`,
  );
  console.log(`Saved a new key to ${ENV_FILE}`);
}

console.log(`Extension ID: ${extensionId(key)}`);
