import assert from 'node:assert/strict';
import { access, readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks++; };

for (const base of ['/', '/haweo-portfolio/']) {
  const server = await createServer({
    root,
    configFile: false,
    base,
    logLevel: 'silent',
    server: { middlewareMode: true, hmr: false },
  });
  try {
    const { projects, archiveProjects, selectedProjects, showreel, projectFilters, videoPath, posterPath } = await server.ssrLoadModule('/src/portfolio.js');
    check(projects.length === 28, 'All previous unique project films must remain accessible.');
    check(archiveProjects.length === 27, 'Only the hero showreel is excluded from the archive.');
    check(selectedProjects.length === 7 && selectedProjects.every(Boolean), 'Seven real featured projects are required.');
    check(new Set(projects.map((project) => project.id)).size === projects.length, 'Project identities must be unique.');
    check(showreel.id === 'hero_showreel', 'The existing showreel must be preserved.');
    check(projectFilters.slice(1).every((filter) => archiveProjects.some((project) => project.category === filter.id)), 'Each category must contain projects.');
    for (const project of projects) {
      check(project.displayTitle && project.summary, 'Projects need a title and description.');
      for (const asset of [project.video, project.poster, project.screeningVideo].filter(Boolean)) {
        check(asset.startsWith(base + 'assets/'), 'Asset URLs must support the deployment base path.');
        await access(resolve(root, 'public', asset.slice(base.length)));
        checks++;
      }
    }
    for (const project of projects.filter((item) => item.screeningVideo)) {
      const preview = await stat(resolve(root, 'public', project.video.slice(base.length)));
      check(preview.size < 1024 * 1024, project.id + ' preview must stay below 1 MiB.');
    }
    for (const asset of [videoPath('hero_mobile.mp4'), posterPath('hero_mobile.mp4')]) {
      await access(resolve(root, 'public', asset.slice(base.length)));
      checks++;
    }
  } finally {
    await server.close();
  }
}

const pricing = await readFile(resolve(root, 'public/pricing/index.html'), 'utf8');
const builtPricing = await readFile(resolve(root, 'dist/pricing/index.html'), 'utf8');
const builtHome = await readFile(resolve(root, 'dist/index.html'), 'utf8');
for (const second of ['01', '06', '12']) {
  const still = await stat(resolve(root, 'dist/assets/studies/terracotta-' + second + '.webp'));
  check(still.size > 0 && still.size < 80000, 'Shot-study stills must ship as lightweight images.');
}
for (const asset of ['videos/optimized/portrait_motion.mp4', 'posters/portrait_motion.webp']) {
  await assert.rejects(access(resolve(root, 'dist/assets', asset)), { code: 'ENOENT' });
  checks++;
}
check(pricing === builtPricing, 'The independent pricing page must ship unchanged.');
check(pricing.includes('¥4000+'), 'The existing AIGC price must be preserved.');
check(builtHome.includes('id="root"') && !builtHome.includes('服务预算参考'), 'The home entry must not become the pricing page.');
const sidePage = await readFile(resolve(root, 'dist/longxiaogou/index.html'), 'utf8');
check(sidePage.includes('<h1>龙小狗</h1>') && sidePage.includes('href="../#works"'), 'The separate project entrance must have a page and a working return path.');
await access(resolve(root, 'dist/font-licenses/Manrope-OFL.txt'));
checks++;
await access(resolve(root, 'dist/font-licenses/NotoSansSC-OFL.txt'));
checks++;
const fontRoot = resolve(root, 'src/assets/fonts');
const coverage = JSON.parse(await readFile(resolve(fontRoot, 'coverage.json'), 'utf8'));
for (const file of coverage.sources) {
  const source = await readFile(resolve(root, file), 'utf8');
  const missing = [...new Set(source.match(/[\u2e80-\u9fff\uff00-\uffef]/g))].filter((char) => !coverage.characters.includes(char));
  check(missing.length === 0, `${file}: rebuild local fonts with python scripts/prepare-fonts.py for ${missing.join('')}`);
}
let fontBytes = 0;
for (const file of ['Manrope-Portfolio.woff2', 'NotoSansSC-Portfolio.woff2']) {
  fontBytes += (await stat(resolve(fontRoot, file))).size;
  check(builtHome.includes('assets/fonts/' + file), `${file} needs a shared local preload.`);
  check((await readFile(resolve(root, 'dist/assets/fonts', file))).equals(await readFile(resolve(fontRoot, file))), `${file} must match the current source subset.`);
}
check(fontBytes < 180000, 'Shared portfolio and pricing font delivery should stay below 180KB.');
console.log('Gallery checks passed: ' + checks + ' (base paths, media, pricing isolation, font licenses, glyph coverage and size).');
