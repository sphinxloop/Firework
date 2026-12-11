// Normalises video file names so they work as URLs on Vercel (case-sensitive, no spaces).
//   Videos/Video 1.mp4  ->  videos/video-1.mp4
// Usage (from the repo root):  node scripts/rename-videos.mjs

import { readdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');

// 1. Folder must be lowercase "videos" (rename in two steps so it also works on Windows).
const folder = readdirSync(root, { withFileTypes: true })
  .find(d => d.isDirectory() && d.name.toLowerCase() === 'videos');
if (!folder) {
  console.log('No videos folder found.');
  process.exit(0);
}
if (folder.name !== 'videos') {
  renameSync(join(root, folder.name), join(root, 'videos__tmp'));
  renameSync(join(root, 'videos__tmp'), join(root, 'videos'));
  console.log(`${folder.name}/ -> videos/`);
}

// 2. "Video 3.mp4", "video 3.MP4", "Video_3.mp4" ... -> "video-3.mp4"
const dir = join(root, 'videos');
let renamed = 0;
for (const name of readdirSync(dir)) {
  const match = name.match(/^video[\s_-]*(\d+)\.mp4$/i);
  if (!match) continue;
  const target = `video-${Number(match[1])}.mp4`;
  if (name === target) continue;
  if (readdirSync(dir).includes(target)) {
    console.warn(`Skipped ${name}: ${target} already exists.`);
    continue;
  }
  const tmp = `${target}.tmp`; // two-step so case-only renames work on Windows
  renameSync(join(dir, name), join(dir, tmp));
  renameSync(join(dir, tmp), join(dir, target));
  console.log(`${name} -> ${target}`);
  renamed++;
}
console.log(renamed ? `Renamed ${renamed} file(s).` : 'All video names already OK.');
