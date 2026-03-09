import sharp from 'sharp';
import fs from 'fs';

// Create a simple blue square icon with "S" for Spendly
async function generateIcons() {
  const svg = `
    <svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
      <rect width="512" height="512" fill="#3b82f6"/>
      <text x="256" y="320" font-family="Arial, sans-serif" font-size="200" font-weight="bold" fill="white" text-anchor="middle">S</text>
    </svg>
  `;

  // Generate 512x512 icon
  await sharp(Buffer.from(svg))
    .png()
    .toFile('public/pwa-512x512.png');

  // Generate 192x192 icon
  await sharp(Buffer.from(svg))
    .resize(192, 192)
    .png()
    .toFile('public/pwa-192x192.png');

  // Generate Apple touch icon (180x180)
  await sharp(Buffer.from(svg))
    .resize(180, 180)
    .png()
    .toFile('public/apple-touch-icon.png');

  // Generate masked icon (for adaptive icons)
  const maskedSvg = `
    <svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
      <rect width="512" height="512" fill="#3b82f6" rx="60"/>
      <text x="256" y="320" font-family="Arial, sans-serif" font-size="200" font-weight="bold" fill="white" text-anchor="middle">S</text>
    </svg>
  `;

  await sharp(Buffer.from(maskedSvg))
    .png()
    .toFile('public/masked-icon.png');

  // Generate favicon.ico (32x32)
  await sharp(Buffer.from(svg))
    .resize(32, 32)
    .toFile('public/favicon.ico');

  console.log('PWA icons generated successfully!');
}

generateIcons().catch(console.error);
