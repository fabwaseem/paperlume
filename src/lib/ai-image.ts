/**
 * AI images (Stage 5): generate an image from a prompt, restyle one
 * that is already there, or grow a photo's edges locally. Every image
 * AI makes is marked on the element itself (`aiGenerated`), so the
 * export labels it in the file's metadata and it is never passed off
 * as a photo.
 *
 * Without a key, the built-in demo draws a placeholder. A real image
 * model needs its own endpoint, which the chat API does not offer, so
 * a keyed provider says so plainly instead of pretending.
 */

import type { AIProvider } from "./ai"
import type { Design } from "./design"
import { flattenElements, newElement, type CanvasElement } from "./elements"

/** True when the design holds any AI-made image: the photo or an element. */
export function designHasAIImages(design: Design): boolean {
  if (design.content.photo.aiGenerated) return true
  return flattenElements(design.elements).some((el) => el.aiGenerated)
}

/** A generated image as a new element, centred on the page. */
export function newAIImageElement(src: string, prompt: string): CanvasElement {
  const el = newElement("image")
  return { ...el, name: "AI image", src, aiGenerated: true, aiPrompt: prompt, photo: false }
}

/** An image made from a prompt, with the label to show beside it. */
export async function generateAIImage(prompt: string, provider: AIProvider): Promise<{ src: string; label: string }> {
  const { src, label } = await provider.generateImage({ prompt, width: 900, height: 600 })
  return { src, label }
}

/**
 * The photo grown by a fifth on each side, its outermost pixels
 * stretched into the new border. Local work in this browser, no AI
 * and no server, for when a photo needs a little more room.
 */
export async function expandPhoto(src: string, grow = 0.2): Promise<string> {
  const res = await fetch(src)
  const bmp = await createImageBitmap(await res.blob())
  const px = Math.max(1, Math.round(bmp.width * grow))
  const py = Math.max(1, Math.round(bmp.height * grow))
  const c = document.createElement("canvas")
  c.width = bmp.width + px * 2
  c.height = bmp.height + py * 2
  const ctx = c.getContext("2d")!
  ctx.drawImage(bmp, px, py)
  ctx.drawImage(bmp, 0, 0, bmp.width, 1, px, 0, bmp.width, py)
  ctx.drawImage(bmp, 0, bmp.height - 1, bmp.width, 1, px, py + bmp.height, bmp.width, py)
  ctx.drawImage(bmp, 0, 0, 1, bmp.height, 0, py, px, bmp.height)
  ctx.drawImage(bmp, bmp.width - 1, 0, 1, bmp.height, px + bmp.width, py, px, bmp.height)
  ctx.drawImage(bmp, 0, 0, 1, 1, 0, 0, px, py)
  ctx.drawImage(bmp, bmp.width - 1, 0, 1, 1, px + bmp.width, 0, px, py)
  ctx.drawImage(bmp, 0, bmp.height - 1, 1, 1, 0, py + bmp.height, px, py)
  ctx.drawImage(bmp, bmp.width - 1, bmp.height - 1, 1, 1, px + bmp.width, py + bmp.height, px, py)
  bmp.close()
  return c.toDataURL("image/png")
}
