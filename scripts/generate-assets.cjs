/**
 * Generates minimal branded PNGs for Expo (icon, splash, adaptive foreground, favicon).
 * Run: npm run generate-assets
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '..', 'assets');

const primary = { r: 34, g: 197, b: 94, alpha: 1 };
const appBg = { r: 2, g: 6, b: 23, alpha: 1 };

async function main() {
  if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
  }

  const icon = sharp({
    create: { width: 1024, height: 1024, channels: 4, background: primary },
  }).png();

  await icon.toFile(path.join(assetsDir, 'icon.png'));
  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: primary },
  })
    .png()
    .toFile(path.join(assetsDir, 'adaptive-icon.png'));

  await sharp({
    create: { width: 1284, height: 2778, channels: 4, background: appBg },
  })
    .png()
    .toFile(path.join(assetsDir, 'splash.png'));

  await sharp({
    create: { width: 48, height: 48, channels: 4, background: primary },
  })
    .png()
    .toFile(path.join(assetsDir, 'favicon.png'));

  console.log('Wrote assets to', assetsDir);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
