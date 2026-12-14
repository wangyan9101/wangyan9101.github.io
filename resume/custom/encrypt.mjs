import {readFile, writeFile} from 'node:fs/promises';
import {pbkdf2Sync, randomBytes, createCipheriv} from 'node:crypto';

// Keep plaintext authoring files in the ignored sources/ and exports/ folders.
let password = '';
for await (const chunk of process.stdin) password += chunk;
password = password.replace(/\r?\n$/, '');
if (!password) throw new Error('Supply the access password through standard input.');
const catalog = JSON.parse(await readFile(new URL('sources/catalog.json', import.meta.url), 'utf8'));
const resumes = [];
for (const entry of catalog) {
  const html = await readFile(new URL('sources/' + entry.id + '.html', import.meta.url), 'utf8');
  const pdf = await readFile(new URL('exports/' + entry.id + '.pdf', import.meta.url));
  resumes.push({...entry, html, pdf: pdf.toString('base64')});
}
const salt = randomBytes(16);
const iv = randomBytes(12);
const iterations = 600000;
const key = pbkdf2Sync(password, salt, iterations, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, iv);
const encrypted = Buffer.concat([cipher.update(JSON.stringify({resumes}), 'utf8'), cipher.final(), cipher.getAuthTag()]);
await writeFile(new URL('vault.json', import.meta.url), JSON.stringify({
  version: 1, iterations, salt: salt.toString('base64'), iv: iv.toString('base64'), data: encrypted.toString('base64')
}));
key.fill(0);
password = '';
console.log('Encrypted ' + resumes.length + ' custom resume(s).');
