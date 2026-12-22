import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import sharp from 'sharp';

const ROOT_DIR = process.cwd();
const IMAGES_DIR = path.resolve(ROOT_DIR, 'src/assets/images');

// Only update non-protected source files that reference /src/assets/images/*
const REFERENCE_FILES = [
  'src/data/tickets.json',
  'src/data/citiesEurope.ts',
  'src/data/citiesGlobal.ts',
  'src/App.tsx',
  'index.html',
];

// Protected files are NEVER edited; any raster image still referenced by them
// is kept alongside its generated .webp copy so social/OG URLs remain valid.
const PROTECTED_REFERENCE_FILES = [
  'src/components/SeoHead.tsx',
  'src/components/ProductFaq.tsx',
  'src/components/GetYourGuideWidget.tsx',
  'src/utils/routing.ts',
  'src/utils/currency.ts',
  'src/components/RaynaPromoPill.tsx',
  'src/components/ClarityTracker.tsx',
];

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function formatMb(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function collectPinnedFilenames() {
  const pinned = new Set();
  for (const relPath of PROTECTED_REFERENCE_FILES) {
    const absPath = path.resolve(ROOT_DIR, relPath);
    if (!fs.existsSync(absPath)) continue;
    const content = fs.readFileSync(absPath, 'utf8');
    for (const match of content.matchAll(
      /\/src\/assets\/images\/([A-Za-z0-9_.-]+\.(?:jpg|jpeg|png))/gi
    )) {
      pinned.add(match[1]);
    }
  }
  return pinned;
}

function getOptimizationProfile(filename) {
  if (filename.startsWith('ticket_')) {
    return { maxWidth: 900, quality: 82 };
  }
  return { maxWidth: 1440, quality: 84 };
}

async function main() {
  if (!fs.existsSync(IMAGES_DIR)) {
    console.log('[optimize-images] No src/assets/images directory found; skipping.');
    return;
  }

  const allFiles = fs.readdirSync(IMAGES_DIR);
  const rasterFiles = allFiles.filter((name) =>
    /\.(jpg|jpeg|png)$/i.test(name)
  );

  const pinnedFilenames = collectPinnedFilenames();
  const replacementMap = new Map();
  let convertedCount = 0;
  let keptForProtectedCount = 0;
  let totalBeforeBytes = 0;
  let totalAfterBytes = 0;

  for (const filename of rasterFiles) {
    const srcPath = path.join(IMAGES_DIR, filename);
    const stat = fs.statSync(srcPath);
    if (!stat.isFile()) continue;

    const webpFilename = filename.replace(/\.(jpg|jpeg|png)$/i, '.webp');
    const destPath = path.join(IMAGES_DIR, webpFilename);
    const alreadyPinned = pinnedFilenames.has(filename);

    // If a protected file pins this raster original AND its .webp already exists,
    // leave both untouched to keep subsequent builds fast and idempotent.
    if (alreadyPinned && fs.existsSync(destPath)) {
      keptForProtectedCount++;
      replacementMap.set(filename, webpFilename);
      continue;
    }

    const { maxWidth, quality } = getOptimizationProfile(filename);
    const beforeBytes = stat.size;
    totalBeforeBytes += beforeBytes;

    await sharp(srcPath)
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toFile(destPath);

    const afterBytes = fs.statSync(destPath).size;
    totalAfterBytes += afterBytes;
    convertedCount++;
    replacementMap.set(filename, webpFilename);

    if (alreadyPinned) {
      keptForProtectedCount++;
    } else {
      fs.unlinkSync(srcPath);
    }

    const savedPct = beforeBytes
      ? (((beforeBytes - afterBytes) / beforeBytes) * 100).toFixed(1)
      : '0.0';
    console.log(
      `[optimize-images] ${filename} -> ${webpFilename} (${formatKb(beforeBytes)} -> ${formatKb(afterBytes)}, -${savedPct}%)`
    );
  }

  let updatedFileCount = 0;
  if (replacementMap.size > 0) {
    for (const relPath of REFERENCE_FILES) {
      const absPath = path.resolve(ROOT_DIR, relPath);
      if (!fs.existsSync(absPath)) continue;
      let content = fs.readFileSync(absPath, 'utf8');
      let changed = false;

      for (const [oldName, newName] of replacementMap.entries()) {
        if (content.includes(oldName)) {
          content = content.split(oldName).join(newName);
          changed = true;
        }
      }

      if (changed) {
        fs.writeFileSync(absPath, content, 'utf8');
        updatedFileCount++;
      }
    }
  }

  if (convertedCount === 0) {
    console.log(
      `[optimize-images] All images already optimized (${keptForProtectedCount} protected original(s) preserved).`
    );
    return;
  }

  const savedBytes = totalBeforeBytes - totalAfterBytes;
  const savedPct = totalBeforeBytes
    ? ((savedBytes / totalBeforeBytes) * 100).toFixed(1)
    : '0.0';

  console.log(
    `[optimize-images] Done: ${convertedCount} image(s) converted to WebP, ${updatedFileCount} reference file(s) updated, ${keptForProtectedCount} original(s) preserved for protected files.`
  );
  console.log(
    `[optimize-images] Total size: ${formatMb(totalBeforeBytes)} -> ${formatMb(totalAfterBytes)} (saved ${formatMb(savedBytes)}, -${savedPct}%)`
  );
}

main().catch((err) => {
  console.error('[optimize-images] Failed:', err);
  process.exit(1);
});
