import { scheduleBake, type AdjustParams, type CutoutFx } from "./adjust"
import { useStudio } from "./store"

/**
 * Re-bakes the design photo's adjustments for a new photo, or clears
 * the baked image when there is no photo. Used wherever the photo is
 * replaced: an upload, a stock pick, an asset, a cutout or an upscale.
 */
export function reBakePhoto(designId: string, src: string, adjust: AdjustParams | undefined, cutoutFx: CutoutFx | undefined): void {
  if (!src) {
    useStudio.getState().update((d) => Object.assign(d.content.photo, { adjustedSrc: undefined }), "photo.adjusted")
    return
  }
  scheduleBake(`photo-${designId}`, src, adjust ?? {}, cutoutFx, (url) => {
    useStudio.getState().update((d) => Object.assign(d.content.photo, { adjustedSrc: url }), "photo.adjusted")
  })
}
