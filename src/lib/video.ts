"use client"

import type { VideoSettings } from "./elements"

/**
 * Video elements (Stage 7): a clip dropped on the page, trimmed,
 * muted or looped, with a cover frame for still exports. The clip
 * itself lives on the element as a data URL, like images do, so the
 * design stays one self-contained thing in the browser.
 */

/** Largest clip kept inline; bigger files would bloat every save. */
export const VIDEO_MAX_BYTES = 30 * 1024 * 1024

export type VideoProbe = {
  src: string
  duration: number
  width: number
  height: number
  /** A still from the clip, for thumbnails and still exports. */
  cover: string
}

/** Reads a video file: its length, shape and a cover frame. */
export async function probeVideo(file: File): Promise<VideoProbe> {
  if (file.size > VIDEO_MAX_BYTES) {
    throw new Error(`That clip is ${(file.size / 1024 / 1024).toFixed(0)} MB. Clips up to 30 MB fit in a design; trim or shrink it first.`)
  }
  const src = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error("That file could not be read."))
    reader.readAsDataURL(file)
  })
  const video = await loadVideo(src)
  const cover = await captureFrame(video, Math.min(0.1, video.duration / 2))
  return { src, duration: video.duration, width: video.videoWidth, height: video.videoHeight, cover }
}

/** A video element with metadata loaded, ready to seek or play. */
export function loadVideo(src: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video")
    video.muted = true
    video.playsInline = true
    video.preload = "auto"
    video.onloadedmetadata = () => resolve(video)
    video.onerror = () => reject(new Error("That video could not be opened in this browser."))
    video.src = src
  })
}

/** Seeks and waits for the frame, giving up quietly if it stalls. */
export function seekVideo(video: HTMLVideoElement, time: number): Promise<void> {
  const target = Math.max(0, Math.min(time, Math.max(0, video.duration - 0.01)))
  if (Math.abs(video.currentTime - target) < 0.001 && video.readyState >= 2) return Promise.resolve()
  return new Promise((resolve) => {
    const done = () => {
      video.removeEventListener("seeked", done)
      resolve()
    }
    video.addEventListener("seeked", done)
    video.currentTime = target
    setTimeout(done, 1500)
  })
}

/** The frame at a time, as a JPEG data URL no wider than 720px. */
export async function captureFrame(video: HTMLVideoElement, time: number): Promise<string> {
  await seekVideo(video, time)
  const scale = Math.min(1, 720 / (video.videoWidth || 720))
  const canvas = Object.assign(document.createElement("canvas"), {
    width: Math.max(1, Math.round(video.videoWidth * scale)),
    height: Math.max(1, Math.round(video.videoHeight * scale)),
  })
  canvas.getContext("2d")!.drawImage(video, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL("image/jpeg", 0.82)
}

/**
 * Where in the clip a page time lands: the trim window, looped or
 * held on its last frame. Pure, so preview and export agree.
 */
export function videoTimeAt(settings: VideoSettings, sourceDuration: number, pageTime: number): number {
  const start = Math.max(0, settings.trimStart || 0)
  const end = Math.min(sourceDuration, settings.trimEnd ?? sourceDuration)
  const span = Math.max(0.01, end - start)
  if (settings.loop === false) return start + Math.min(pageTime, span)
  return start + (pageTime % span)
}
