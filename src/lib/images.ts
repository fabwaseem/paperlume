"use client"

/**
 * Reads an image into a data URL no larger than maxSide, so designs stay
 * small enough for browser storage and export never hits a CORS wall.
 */
export async function imageToDataUrl(source: Blob, maxSide = 1800, keepAlpha = false): Promise<string> {
  const bitmap = await createImageBitmap(source)
  const ratio = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * ratio)
  const h = Math.round(bitmap.height * ratio)
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  return keepAlpha ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.88)
}

/** SVG logos stay vector: read as text into a data URL. */
export async function fileToLogo(file: File) {
  if (file.type === "image/svg+xml") {
    const text = await file.text()
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`
  }
  return imageToDataUrl(file, 800, true)
}

/** A random stock photo from Lorem Picsum (free, CORS-enabled), stored as a data URL. */
export async function randomPhoto(seed = Math.floor(Math.random() * 1e6)) {
  const res = await fetch(`https://picsum.photos/seed/pl${seed}/1200/1500`)
  if (!res.ok) throw new Error("Couldn’t reach the photo service")
  return imageToDataUrl(await res.blob())
}
