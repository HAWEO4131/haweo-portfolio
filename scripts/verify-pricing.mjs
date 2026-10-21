import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { profiles, estimateQuote } from '../public/pricing/pricing-data.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const expected = {
  product: { unit: [[300, 900], [1000, 1800], [1500, 3000]], floor: [7000, 18000, 60000], cycle: ['2-4 周', '2-5 周', '4-8 周'] },
  stage: { unit: [[1000, 2200], [1800, 3500], [3000, 5000]], floor: [18000, 60000, 100000], cycle: ['2-6 周', '4-8 周', '6-10 周'] },
  aigc: { unit: [[4000, 6000], [5000, 9000], [9000, 15000]], floor: [2000, 2500, 4500], cycle: ['3-10 天', '1-3 周', '2-5 周'] },
};
let checks = 0;
for (const [category, golden] of Object.entries(expected)) {
  for (const key of ['unit', 'floor', 'cycle']) { assert.deepEqual(profiles[category][key], golden[key]); checks++; }
  for (const duration of [10, 25, 30, 31, 35, 60, 61, 65, 90]) {
    for (let complexity = 1; complexity <= 3; complexity++) {
      const result = estimateQuote(category, duration, complexity);
      const i = complexity - 1;
      const quantity = category === 'aigc' ? (duration <= 30 ? 0.5 : Math.ceil(duration / 60)) : duration;
      assert.equal(result.quantity, quantity);
      assert.equal(result.low, Math.max(golden.floor[i], golden.unit[i][0] * quantity));
      assert.equal(result.high, Math.max(golden.floor[i] * 1.35, golden.unit[i][1] * quantity));
      checks += 3;
    }
  }
}
for (const args of [['missing', 30, 2], ['product', NaN, 2], ['aigc', 0, 1], ['stage', 100, 2], ['product', 30, 4]]) {
  assert.throws(() => estimateQuote(...args), RangeError); checks++;
}

const html = await readFile(resolve(root, 'dist/pricing/index.html'), 'utf8');
assert.equal((html.match(/class="work-card"/g) || []).length, 8);
assert.ok(html.includes('¥4000+') && !html.includes('data-dot-field'));
assert.ok(html.includes('href="../"') && !html.includes('href="/"'));
checks += 3;
for (const base of ['/', '/haweo-portfolio/']) {
  const page = new URL('pricing/', 'https://portfolio.test' + base);
  for (const match of html.matchAll(/(?:href|src|poster|data-src|data-video|data-poster)="([^"]+)"/g)) {
    const href = match[1];
    if (href.startsWith('#') || /^(https?:|mailto:)/.test(href)) continue;
    const url = new URL(href, page);
    assert.ok(url.pathname.startsWith(base), `${href} escapes ${base}`);
    const local = decodeURIComponent(url.pathname.slice(base.length));
    await access(resolve(root, 'dist', local || 'index.html'));
    checks++;
  }
  for (const file of ['Manrope-Portfolio.woff2', 'NotoSansSC-Portfolio.woff2']) {
    const url = new URL('../assets/fonts/' + file, page);
    assert.ok(url.pathname.startsWith(base));
    const bytes = await readFile(resolve(root, 'dist', url.pathname.slice(base.length)));
    assert.equal(bytes.subarray(0, 4).toString(), 'wOF2');
    checks++;
  }
}
console.log(`Pricing checks passed: ${checks} (unchanged rates/floors/cycles, rounding boundaries, invalid input, 8 cases, root/GitHub links and local fonts).`);
