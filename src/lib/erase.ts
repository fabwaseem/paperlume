/**
 * An object eraser: paint over something and it is filled in from the
 * surrounding picture. The fill is diffusion inpainting: each erased
 * pixel is seeded from its known neighbours, then repeatedly averaged
 * with them, so colour spreads inward from the boundary. It works best
 * on small regions and fairly even backgrounds, which is what an
 * eraser stroke usually is. No model, no server.
 */

/**
 * Fills the masked pixels of RGBA data in place. `mask` is 1 where the
 * pixel is erased. Only the mask's bounding box is touched.
 */
export function inpaint(data: Uint8ClampedArray, w: number, h: number, mask: Uint8Array): void {
  let minX = w
  let maxX = -1
  let minY = h
  let maxY = -1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }
  if (maxX < 0) return
  minX = Math.max(0, minX - 1)
  maxX = Math.min(w - 1, maxX + 1)
  minY = Math.max(0, minY - 1)
  maxY = Math.min(h - 1, maxY + 1)
  const bw = maxX - minX + 1
  const bh = maxY - minY + 1
  const region = new Float32Array(bw * bh * 4)
  const regionMask = new Uint8Array(bw * bh)
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const gx = minX + x
      const gy = minY + y
      const si = (gy * w + gx) * 4
      const di = (y * bw + x) * 4
      for (let c = 0; c < 4; c++) region[di + c] = data[si + c]
      regionMask[y * bw + x] = mask[gy * w + gx]
    }
  }
  const neighbours = (x: number, y: number): [number, number][] => [
    [x - 1, y],
    [x + 1, y],
    [x, y - 1],
    [x, y + 1],
  ]
  // Seed each erased pixel from its known neighbours, so the diffusion starts from the boundary, not from the object.
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      if (!regionMask[y * bw + x]) continue
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      let count = 0
      for (const [nx, ny] of neighbours(x, y)) {
        if (nx < 0 || ny < 0 || nx >= bw || ny >= bh) continue
        if (regionMask[ny * bw + nx]) continue
        const ni = (ny * bw + nx) * 4
        r += region[ni]
        g += region[ni + 1]
        b += region[ni + 2]
        a += region[ni + 3]
        count++
      }
      const di = (y * bw + x) * 4
      if (count) {
        region[di] = r / count
        region[di + 1] = g / count
        region[di + 2] = b / count
        region[di + 3] = a / count
      } else {
        region[di] = 0
        region[di + 1] = 0
        region[di + 2] = 0
        region[di + 3] = 0
      }
    }
  }
  const prev = new Float32Array(region)
  const iterations = Math.min(200, (bw + bh) * 2)
  for (let it = 0; it < iterations; it++) {
    let changed = false
    for (let y = 0; y < bh; y++) {
      for (let x = 0; x < bw; x++) {
        if (!regionMask[y * bw + x]) continue
        let r = 0
        let g = 0
        let b = 0
        let a = 0
        let count = 0
        for (const [nx, ny] of neighbours(x, y)) {
          if (nx < 0 || ny < 0 || nx >= bw || ny >= bh) continue
          const ni = (ny * bw + nx) * 4
          r += prev[ni]
          g += prev[ni + 1]
          b += prev[ni + 2]
          a += prev[ni + 3]
          count++
        }
        if (!count) continue
        const di = (y * bw + x) * 4
        const nr = r / count
        const ng = g / count
        const nb = b / count
        const na = a / count
        if (Math.abs(nr - region[di]) > 0.5 || Math.abs(ng - region[di + 1]) > 0.5 || Math.abs(nb - region[di + 2]) > 0.5) changed = true
        region[di] = nr
        region[di + 1] = ng
        region[di + 2] = nb
        region[di + 3] = na
      }
    }
    prev.set(region)
    if (!changed) break
  }
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      if (!regionMask[y * bw + x]) continue
      const gx = minX + x
      const gy = minY + y
      const si = (gy * w + gx) * 4
      const di = (y * bw + x) * 4
      for (let c = 0; c < 4; c++) data[si + c] = Math.round(region[di + c])
    }
  }
}

/** Erases the masked region of an image and returns a PNG data URL. The mask is 1 where the pixel is erased. */
export async function eraseRegion(src: string, mask: Uint8Array, maskW: number, maskH: number): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const im = new Image()
    im.onload = () => resolve(im)
    im.onerror = () => reject(new Error("Couldn’t read that image"))
    im.src = src
  })
  const w = img.naturalWidth
  const h = img.naturalHeight
  if (!w || !h) throw new Error("Couldn’t read that image")
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Couldn’t start the eraser")
  ctx.drawImage(img, 0, 0)
  const image = ctx.getImageData(0, 0, w, h)
  // The mask is painted at the preview's size; scale it to the image.
  const fullMask = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) {
    const my = Math.min(maskH - 1, Math.floor((y / h) * maskH))
    for (let x = 0; x < w; x++) {
      const mx = Math.min(maskW - 1, Math.floor((x / w) * maskW))
      fullMask[y * w + x] = mask[my * maskW + mx]
    }
  }
  inpaint(image.data, w, h, fullMask)
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL("image/png")
}
