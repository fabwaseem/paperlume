"use client"

import type { Design } from "./design"
import type { CanvasElement } from "./elements"
import { decodeAudio, mixSoundtrack, musicBuffer, type SoundClip } from "./music"
import type { StoryScene } from "./motion-scene"
import { pageCount, pageDesign } from "./pages"

/**
 * The story's soundtrack: background music under everything, plus
 * the sound of any unmuted video at its page. Mixed once to a single
 * buffer, so the preview and the export hear exactly the same thing.
 */

/** Every video element on a page, groups included. */
function videosOn(elements: CanvasElement[]): CanvasElement[] {
  const out: CanvasElement[] = []
  const walk = (list: CanvasElement[]) => {
    for (const el of list) {
      if (el.hidden) continue
      if (el.type === "video" && el.src) out.push(el)
      if (el.children) walk(el.children)
    }
  }
  walk(elements)
  return out
}

/** True when the design makes any sound: music, or an unmuted video. */
export function designHasSound(design: Design): boolean {
  if (design.music) return true
  for (let i = 0; i < pageCount(design); i++) {
    if (videosOn(pageDesign(design, i).elements).some((el) => !el.video?.muted)) return true
  }
  return false
}

/** The mixed soundtrack for a built story, or null when it is silent. */
export async function buildSoundtrack(design: Design, story: StoryScene): Promise<AudioBuffer | null> {
  const clips: SoundClip[] = []
  if (design.music) {
    clips.push({
      buffer: await musicBuffer(design.music),
      startAt: 0,
      offset: 0,
      duration: story.total,
      loop: true,
      volume: design.music.volume,
      fadeIn: design.music.fadeIn,
      fadeOut: design.music.fadeOut,
    })
  }
  const decoded = new Map<string, AudioBuffer>()
  for (let i = 0; i < story.pages.length; i++) {
    for (const el of videosOn(pageDesign(design, i).elements)) {
      if (el.video?.muted) continue
      let buffer = decoded.get(el.src!)
      if (!buffer) {
        try {
          buffer = await decodeAudio(el.src!)
        } catch {
          continue // A clip with no sound track decodes to nothing.
        }
        decoded.set(el.src!, buffer)
      }
      clips.push({
        buffer,
        startAt: story.starts[i],
        offset: el.video?.trimStart ?? 0,
        duration: story.durations[i],
        loop: el.video?.loop !== false,
        volume: 1,
        fadeIn: 0,
        fadeOut: 0,
      })
    }
  }
  if (!clips.length) return null
  return mixSoundtrack(clips, story.total)
}
