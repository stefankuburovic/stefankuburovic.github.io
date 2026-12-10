// Decrypts sbr-reg/payload.js into a folder of plain pages, or encrypts that folder back.
// The password is read from SBR_PASS (set by sbr-reg-payload.sh, which asks for it without echo).
//   node tools/sbr-reg-payload.mjs decrypt <dir>
//   node tools/sbr-reg-payload.mjs encrypt <dir>
//   node tools/sbr-reg-payload.mjs new <dir>      (sets a new password; the old one is not needed)
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { subtle } = globalThis.crypto;

const [mode, dir] = process.argv.slice(2);
const pass = process.env.SBR_PASS;
if (!['decrypt', 'encrypt', 'new'].includes(mode) || !dir || !pass) {
  console.error('usage: SBR_PASS=… node sbr-reg-payload.mjs decrypt|encrypt|new <dir>'); process.exit(2);
}
const site = join(dirname(fileURLToPath(import.meta.url)), '..', 'sbr-reg');
const payloadPath = join(site, 'payload.js');
const b = s => Buffer.from(s, 'base64');
const old = JSON.parse(readFileSync(payloadPath, 'utf8').replace(/^window\.__SBR_ENC=/, '').replace(/;?\s*$/, ''));

// A new password gets a new salt; otherwise the password is checked against the current payload first.
const salt = mode === 'new' ? Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString('base64') : old.salt;
const base = await subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
const key = await subtle.deriveKey({ name: 'PBKDF2', salt: b(salt), iterations: 310000, hash: 'SHA-256' },
  base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);

let pages;
if (mode !== 'new') {
  try { pages = JSON.parse(new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv: b(old.iv) }, key, b(old.data)))); }
  catch { console.error('Pogrešna šifra.'); process.exit(1); }
}

if (mode === 'decrypt') {
  mkdirSync(dir, { recursive: true });
  for (const [name, html] of Object.entries(pages)) writeFileSync(join(dir, name), html);
  console.log(`Otključano: ${Object.keys(pages).length} strana u ${dir}`);
} else {
  const next = {};
  for (const name of readdirSync(dir).filter(n => n.endsWith('.dc.html')).sort()) next[name] = readFileSync(join(dir, name), 'utf8');
  const iv = crypto.getRandomValues(new Uint8Array(12)); // fresh nonce on every encrypt
  const data = await subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(next)));
  writeFileSync(payloadPath, 'window.__SBR_ENC=' + JSON.stringify({ salt, iv: Buffer.from(iv).toString('base64'), data: Buffer.from(data).toString('base64') }) + ';\n');
  // One stub page per screen so every screen has its own URL.
  const stub = readFileSync(join(site, 'Main.dc.html'), 'utf8');
  for (const name of Object.keys(next)) writeFileSync(join(site, name), stub.replace('data-page="Main.dc.html"', `data-page="${name}"`));
  console.log(`Zaključano: ${Object.keys(next).length} strana u sbr-reg/payload.js`);
}
