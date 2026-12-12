// Renders the PWA icons from the lantern mark. Run: node scripts/icons.mjs
import { readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
const sharp = require(require.resolve("sharp", { paths: [require.resolve("next")] }))

const src = readFileSync(new URL("../src/app/icon.svg", import.meta.url), "utf8")
const inner = src.replace(/^[\s\S]*?<\/defs>/, "").replace(/<\/svg>\s*$/, "").replace(/<rect width="64" height="64" rx="18" fill="#111214"\/>/, "")
const defs = src.match(/<defs>[\s\S]*?<\/defs>/)[0]

// Full-bleed square: the OS applies its own mask. `scale` shrinks the lantern into the safe zone.
const square = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${defs}<rect width="64" height="64" fill="#111214"/><g transform="translate(32 33) scale(${scale}) translate(-32 -33)">${inner}</g></svg>`

const jobs = [
  ["icon-192.png", 192, src],
  ["icon-512.png", 512, src],
  ["maskable-512.png", 512, square(0.78)],
  ["apple-touch-icon.png", 180, square(0.92)],
]

for (const [name, size, svg] of jobs) {
  const png = await sharp(Buffer.from(svg), { density: 72 * (size / 64) }).resize(size, size).png({ compressionLevel: 9 }).toBuffer()
  writeFileSync(new URL(`../public/icons/${name}`, import.meta.url), png)
  console.log(name, png.length)
}
