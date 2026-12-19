import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const assets = Object.create(null);
for (const name of (await readdir('public')).sort()) {
  const extension = extname(name);
  const contentType = contentTypes[extension];
  if (!contentType) throw new Error(`Unsupported asset type: ${name}`);

  const binary = extension === '.jpg';
  const bytes = await readFile(`public/${name}`);
  assets[`/${name}`] = { contentType, binary, content: bytes.toString(binary ? 'base64' : 'utf8') };
}

const accountPage = await readFile('worker/account.html', 'utf8');
const reviewBatch = JSON.parse(await readFile('worker/review-batch.json', 'utf8'));
const photos = JSON.parse(await readFile('worker/regional-photos.json', 'utf8'));
const photoAssignments = new Set();
const photoFiles = new Set();
const regionalPhotos = Object.fromEntries(photos.map(({id, ...photo}) => {
  if (!assets[`/${photo.file}`]) throw new Error(`Missing regional photo: ${photo.file}`);
  if (photoFiles.has(photo.file)) throw new Error(`Regional photo listed twice: ${photo.file}`);
  photoFiles.add(photo.file);
  if (photo.storyId) {
    if (!/^x-[a-f0-9]{32}$/.test(photo.storyId) || photoAssignments.has(photo.storyId)) {
      throw new Error(`Invalid regional photo assignment: ${photo.storyId}`);
    }
    photoAssignments.add(photo.storyId);
  }
  return [id, photo];
}));
const locationData = assets['/locations.js'].content;
const briefing = assets['/briefing.js'].content;
assets['/briefing.js'].content = ['(() => {', locationData, briefing, '})();'].join('\n');
const storySeeds = await readFile('worker/story-seeds.mjs', 'utf8');
assets['/app.js'].content = [locationData, storySeeds, assets['/app.js'].content].join('\n');
const workerFiles = ['worker/index.mjs', 'worker/auth.mjs', 'worker/x-automation.mjs', 'worker/scheduled-publication.mjs', 'worker/news-archive.mjs', 'worker/regional-news.mjs', 'worker/analytics.mjs', 'worker/notes.mjs'];
const worker = [locationData, storySeeds, briefing, assets['/story-actions.js'].content, ...await Promise.all(workerFiles.map(file => readFile(file, 'utf8')))].join('\n');
const declarations = `const assets = Object.assign(Object.create(null), ${JSON.stringify(assets)});\nconst accountPage = ${JSON.stringify(accountPage)};\nconst reviewBatch = ${JSON.stringify(reviewBatch)};\nconst regionalPhotos = ${JSON.stringify(regionalPhotos)};`;
await mkdir('dist/server', { recursive: true });
await writeFile('dist/server/index.js', worker.replace(
  "import { accountPage, assets, regionalPhotos, reviewBatch } from './generated-assets.mjs';",
  () => declarations,
));
