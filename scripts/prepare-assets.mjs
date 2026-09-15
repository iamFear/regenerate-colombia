import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

await mkdir('public/images', { recursive: true });
const originals = 'Regenerate_assets/Logo Regenerate';
// Trim transparent padding only; the supplied artwork and its colors are preserved.
for (const [source, target] of [['Regenerate Negativo.png','logo-color.webp'], ['Regemerate Positivo.png','logo-white.webp']]) {
  await sharp(path.join(originals, source)).trim().resize({ width: 260 }).webp({ lossless: true }).toFile(`public/images/${target}`);
}
await sharp(path.join(originals, 'Regenerate Negativo.png')).trim().resize({ width: 96, height: 96, fit: 'contain', background: '#f6f7f4' }).png().toFile('public/images/favicon.png');
const generated = process.env.GENERATED_IMAGES_DIR;
if (generated) {
  const specs = [
    ['exec-54c96149-51d9-431b-8e89-a1609ac43c97.png', 'botanical-hero.webp', 1600],
    ['exec-54c96149-51d9-431b-8e89-a1609ac43c97.png', 'botanical-hero-small.webp', 800],
    ['exec-54c96149-51d9-431b-8e89-a1609ac43c97.png', 'botanical-detail.webp', 220],
    ['exec-ae44f0c3-3b8c-4654-afd8-14982ae0f22d.png', 'nutrition.webp', 1200],
    ['exec-2eb1beaf-a104-401a-99a8-807b3d51be03.png', 'daily-habits.webp', 800],
  ];
  for (const [source, target, width] of specs) {
    await sharp(path.join(generated, source)).resize({ width, withoutEnlargement: true }).webp({ quality: 79, effort: 6 }).toFile(`public/images/${target}`);
  }
}
