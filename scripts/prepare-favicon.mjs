import sharp from 'sharp';

// Compact geometric monogram; do not squeeze the entire wordmark into a tab.
await sharp('public/favicon.svg').resize(32, 32).png().toFile('public/images/favicon.png');
await sharp('public/favicon.svg').resize(180, 180).png().toFile('public/apple-touch-icon.png');
