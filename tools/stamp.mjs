// Run before every commit that changes village/: node tools/stamp.mjs
// GitHub Pages lets browsers keep files for 10 minutes. The hash in each address keeps a new page from running with old files.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url), page = new URL('index.html', root);
const stamped = file => `village/${file}?v=${createHash('sha256').update(readFileSync(new URL('village/' + file, root))).digest('hex').slice(0, 8)}`;
const map = {
  three: 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js',
  'three/addons/': 'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/',
};
for (const file of readdirSync(new URL('village/', root)).filter(f => f.endsWith('.js')).sort()) map[`./village/${file}`] = './' + stamped(file);

const html = readFileSync(page, 'utf8')
  .replace(/<script type="importmap">.*?<\/script>/s, () => `<script type="importmap">${JSON.stringify({ imports: map })}</script>`)
  .replace(/village\/style\.css(\?v=\w+)?"/, () => stamped('style.css') + '"')
  .replace(/src="village\/main\.js(\?v=\w+)?"/, () => `src="${stamped('main.js')}"`);
writeFileSync(page, html);
