import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();

const TARGETS = [
  // Hero background (LCP) - responsive variants
  { file: 'commentator-hero-page.png', variants: [{ suffix: '', width: 1920, q: 82 }, { suffix: '-960', width: 960, q: 80 }, { suffix: '-480', width: 480, q: 78 }] },
  // Root images
  { file: '1.jpeg', variants: [{ suffix: '', width: 800, q: 82 }] },
  { file: 'rating.jpeg', variants: [{ suffix: '', width: 800, q: 82 }] },
  { file: 'WhatsApp-Image-2026-09-24-at-22.56.49.jpeg', variants: [{ suffix: '', width: 900, q: 82 }, { suffix: '-480', width: 480, q: 80 }] },
  { file: 'WhatsApp-Image-2026-09-27-at-11.43.06.jpeg', variants: [{ suffix: '', width: 800, q: 82 }] },
];

function collectDirImages(dirRel, width, q) {
  const dirAbs = path.join(ROOT, dirRel);
  if (!fs.existsSync(dirAbs)) return;
  for (const entry of fs.readdirSync(dirAbs)) {
    if (/\.(png|jpe?g)$/i.test(entry)) {
      TARGETS.push({
        file: path.join(dirRel, entry),
        variants: [{ suffix: '', width, q }]
      });
    }
  }
}

collectDirImages('no-bg-logo', 420, 85);
collectDirImages('testimonial', 800, 82);
collectDirImages('testi', 640, 82);
collectDirImages('actor', 800, 82);

let totalOrigBytes = 0;
let totalOptBytes = 0;
let convertedCount = 0;

for (const item of TARGETS) {
  const srcAbs = path.join(ROOT, item.file);
  if (!fs.existsSync(srcAbs)) continue;
  const origSize = fs.statSync(srcAbs).size;
  totalOrigBytes += origSize;

  const parsed = path.parse(srcAbs);
  const isPng = parsed.ext.toLowerCase() === '.png';

  for (const v of item.variants) {
    const outAbs = path.join(parsed.dir, `${parsed.name}${v.suffix}.webp`);
    const vf = `scale='min(${v.width},iw)':-2`;
    const args = [
      '-y',
      '-i', srcAbs,
      '-vf', vf,
      '-c:v', 'libwebp',
      '-q:v', String(v.q),
      '-compression_level', '6',
      ...(isPng ? ['-pix_fmt', 'yuva420p'] : []),
      outAbs
    ];
    try {
      execFileSync('ffmpeg', args, { stdio: 'pipe' });
      if (v.suffix === '') {
        totalOptBytes += fs.statSync(outAbs).size;
      }
      convertedCount++;
    } catch (err) {
      console.error(`Failed converting ${item.file}:`, err.message);
    }
  }
}

// Optimize commentary video + generate poster
const videoSrc = path.join(ROOT, 'video', 'video.mp4');
const videoOpt = path.join(ROOT, 'video', 'video-optimized.mp4');
const posterWebp = path.join(ROOT, 'video', 'poster.webp');

let videoOrigBytes = 0;
let videoOptBytes = 0;

if (fs.existsSync(videoSrc)) {
  videoOrigBytes = fs.statSync(videoSrc).size;
  try {
    execFileSync('ffmpeg', [
      '-y', '-ss', '00:00:01', '-i', videoSrc,
      '-vframes', '1', '-vf', "scale='min(960,iw)':-2",
      '-c:v', 'libwebp', '-q:v', '82', posterWebp
    ], { stdio: 'pipe' });

    execFileSync('ffmpeg', [
      '-y', '-i', videoSrc,
      '-vf', "scale='min(960,iw)':-2",
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '26',
      '-c:a', 'aac', '-b:a', '96k',
      '-movflags', '+faststart',
      videoOpt
    ], { stdio: 'pipe' });

    videoOptBytes = fs.statSync(videoOpt).size;
  } catch (err) {
    console.error('Video optimization error:', err.message);
  }
}

const fmtMB = (b) => `${(b / (1024 * 1024)).toFixed(2)} MB`;
console.log('=== Media Optimization Summary ===');
console.log(`Images processed: ${convertedCount} WebP variants`);
console.log(`Original images total: ${fmtMB(totalOrigBytes)}`);
console.log(`Optimized WebP total:  ${fmtMB(totalOptBytes)}`);
console.log(`Image savings:         ${fmtMB(totalOrigBytes - totalOptBytes)} (${(((totalOrigBytes - totalOptBytes) / (totalOrigBytes || 1)) * 100).toFixed(1)}%)`);
if (videoOrigBytes > 0) {
  console.log(`Video original:        ${fmtMB(videoOrigBytes)}`);
  console.log(`Video optimized:       ${fmtMB(videoOptBytes)} (${(((videoOrigBytes - videoOptBytes) / videoOrigBytes) * 100).toFixed(1)}% saved)`);
}
