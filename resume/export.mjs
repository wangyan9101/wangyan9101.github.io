import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.dirname(fileURLToPath(import.meta.url));
const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 12);
const browser = await chromium.launch({ channel: 'chrome' });
const exports = [];
try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: 'print' });
  for (const name of ['main', 'cax', 'web3d', 'unity', 'editor']) {
    const html = path.join(root, name === 'main' ? 'print.html' : 'variants/' + name + '.html');
    const pdf = path.join(root, name === 'main' ? 'wangyan-resume.pdf' : 'variants/' + name + '.pdf');
    await page.goto(pathToFileURL(html).href);
    const gaps = await page.locator('.footer').evaluateAll(elements =>
      elements.map(element => element.getBoundingClientRect().top - element.previousElementSibling.getBoundingClientRect().bottom));
    if (gaps.some(gap => gap < 15)) throw new Error(name + ' has insufficient space above a footer');
    const bytes = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    exports.push({ name, html, pdf, bytes, pageCount: gaps.length });
  }
} finally {
  await browser.close();
}
for (const { name, html, pdf, bytes, pageCount } of exports) {
  fs.writeFileSync(pdf, bytes);
  const filename = path.basename(pdf);
  const link = new RegExp('href="' + filename.replace('.', '\\.') + '(?:\\?v=[a-f0-9]+)?"', 'g');
  fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace(link, 'href="' + filename + '?v=' + hash(pdf) + '"'));
  console.log(name + ' exported, ' + pageCount + ' pages');
}
const version = hash(path.join(root, 'wangyan-resume.pdf'));
for (const filename of ['index.html', 'legacy/index.html']) {
  const file = path.join(root, '..', filename);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/wangyan-resume\.pdf\?v=[a-f0-9]+/g, 'wangyan-resume.pdf?v=' + version));
}
