"use client"

import { Pause, Play, Repeat, RotateCcw, Smartphone, X } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { pageAtTime, secondsLabel } from "@/lib/motion"
import { buildStoryScene, compositeStory, pageHasMotion, type StoryScene } from "@/lib/motion-scene"
import { buildSoundtrack } from "@/lib/soundtrack"
import { videoTimeAt } from "@/lib/video"
import { allPages, pageCount, pageDesign, pageIndexOf } from "@/lib/pages"
import { useCurrent } from "@/lib/store"
import { Button, Chip, Modal, cx } from "./ui"

/** Preview renders at this width: crisp on screen, quick to build. */
const PREVIEW_WIDTH = 720

/**
 * Plays the design as a story: every page in order, with its
 * transitions. The frames are composited exactly as the motion
 * exports composite them, so the preview is the export. Editing while
 * it is open rebuilds the scenes after a short pause.
 */
export function MotionPreview({ open, onClose }: { open: boolean; onClose: () => void }) {
  const design = useCurrent()
  const [story, setStory] = useState<StoryScene | null>(null)
  const [soundtrack, setSoundtrack] = useState<AudioBuffer | null>(null)
  /** Bumped when playback jumps, so the sound restarts with the picture. */
  const [audioEpoch, setAudioEpoch] = useState(0)
  /** The design the current story (or error) was built for. */
  const [builtFor, setBuiltFor] = useState<typeof design | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [loop, setLoop] = useState(true)
  /** Phone mockup framing; null follows the design's shape. */
  const [phone, setPhone] = useState<boolean | null>(null)
  const [time, setTime] = useState(0)
  const [wasOpen, setWasOpen] = useState(open)
  /** Bumped on every open, so playback restarts from the top. */
  const [epoch, setEpoch] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scratchA = useRef<HTMLCanvasElement | null>(null)
  const scratchB = useRef<HTMLCanvasElement | null>(null)
  const startRef = useRef(0)
  const timeRef = useRef(0)
  const seenEpoch = useRef(0)
  const buildToken = useRef(0)
  const storyRef = useRef<StoryScene | null>(null)
  const audioCtx = useRef<AudioContext | null>(null)
  const audioSource = useRef<AudioBufferSourceNode | null>(null)

  const duration = story?.total ?? 3
  const building = open && builtFor !== design
  const pages = allPages(design)
  const hasMotion = !!design.music || pages.some((_, i) => pageHasMotion(pageDesign(design, i))) || pageCount(design) > 1
  const at = story ? pageAtTime(story.durations, Math.min(time, duration)).index : pageIndexOf(design)
  const inPhone = phone ?? (story ? story.height / story.width >= 1.4 : false)

  // Opening starts playback from the top, unless reduced motion is on.
  if (open !== wasOpen) {
    setWasOpen(open)
    setTime(0)
    setEpoch(epoch + 1)
    setPlaying(open && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    // A failed build retries on the next open.
    if (open && error) {
      setError(null)
      setBuiltFor(null)
    }
  }

  // Build (and rebuild) the story while the preview is open.
  useEffect(() => {
    if (!open || builtFor === design) return
    const token = ++buildToken.current
    const timer = setTimeout(() => {
      buildStoryScene(design, PREVIEW_WIDTH)
        .then(async (s) => {
          const sound = await buildSoundtrack(design, s).catch(() => null)
          if (buildToken.current !== token) {
            s.dispose()
            return
          }
          storyRef.current?.dispose()
          storyRef.current = s
          setStory(s)
          setSoundtrack(sound)
          setError(null)
          setBuiltFor(design)
        })
        .catch(() => {
          if (buildToken.current !== token) return
          setError("The preview could not be built. Try again in a moment.")
          setBuiltFor(design)
        })
    }, story ? 350 : 0)
    return () => clearTimeout(timer)
    // The design object changes on every edit; that is the rebuild signal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, design, builtFor])

  useEffect(
    () => () => {
      storyRef.current?.dispose()
      audioSource.current?.stop()
      void audioCtx.current?.close()
    },
    [],
  )

  const draw = useCallback(
    (t: number) => {
      const canvas = canvasRef.current
      if (!canvas || !story) return
      if (canvas.width !== story.width) canvas.width = story.width
      if (canvas.height !== story.height) canvas.height = story.height
      scratchA.current ??= document.createElement("canvas")
      scratchB.current ??= document.createElement("canvas")
      compositeStory(canvas.getContext("2d")!, story, t, scratchA.current, scratchB.current)
    },
    [story],
  )

  /** Starts the soundtrack at a story time, replacing any playing one. */
  const startAudio = useCallback(
    (offset: number) => {
      audioSource.current?.stop()
      audioSource.current = null
      if (!soundtrack) return
      audioCtx.current ??= new AudioContext()
      void audioCtx.current.resume()
      const source = audioCtx.current.createBufferSource()
      source.buffer = soundtrack
      source.connect(audioCtx.current.destination)
      source.start(0, Math.min(offset, Math.max(0, soundtrack.duration - 0.01)))
      audioSource.current = source
    },
    [soundtrack],
  )

  const stopAudio = useCallback(() => {
    audioSource.current?.stop()
    audioSource.current = null
  }, [])

  /**
   * Keeps the scene's videos on the story clock: the open page's
   * clips play (or hold their frame when paused), the rest pause.
   */
  const syncVideos = useCallback(
    (t: number, isPlaying: boolean) => {
      if (!story) return
      const { index, local } = pageAtTime(story.durations, Math.min(t, story.total))
      story.pages.forEach((page, i) => {
        for (const el of page.elements) {
          if (!el.live || el.live.kind !== "video" || !el.live.video) continue
          const video = el.live.video
          if (i !== index) {
            video.pause()
            continue
          }
          const wanted = videoTimeAt(el.live.settings!, el.live.sourceDuration!, local)
          if (isPlaying) {
            if (Math.abs(video.currentTime - wanted) > 0.35) video.currentTime = wanted
            if (video.paused) void video.play().catch(() => {})
          } else {
            video.pause()
            if (Math.abs(video.currentTime - wanted) > 0.01) video.currentTime = wanted
          }
        }
      })
    },
    [story],
  )

  useEffect(() => {
    if (!story) return
    if (seenEpoch.current !== epoch) {
      seenEpoch.current = epoch
      timeRef.current = 0
    }
    if (!playing || !open) {
      stopAudio()
      syncVideos(timeRef.current, false)
      draw(timeRef.current)
      return
    }
    startAudio(timeRef.current)
    startRef.current = performance.now() - timeRef.current * 1000
    let raf = 0
    const tick = () => {
      let t = (performance.now() - startRef.current) / 1000
      if (t >= story.total) {
        if (loop) {
          startRef.current = performance.now()
          t = 0
          startAudio(0)
        } else {
          t = story.total
          timeRef.current = t
          setTime(t)
          syncVideos(t, false)
          draw(t)
          setPlaying(false)
          return
        }
      }
      timeRef.current = t
      setTime(t)
      syncVideos(t, true)
      draw(t)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [story, playing, loop, draw, epoch, open, audioEpoch, startAudio, stopAudio, syncVideos])

  const seek = (t: number) => {
    timeRef.current = t
    setTime(t)
    if (playing) {
      startRef.current = performance.now() - t * 1000
      setAudioEpoch(audioEpoch + 1)
    } else {
      syncVideos(t, false)
      // The seeked frame lands a beat later; draw again when it does.
      setTimeout(() => draw(timeRef.current), 60)
      draw(t)
    }
  }

  return (
    <Modal open={open} onClose={onClose} label="Motion preview" className="w-[min(680px,94vw)] rounded-[24px]">
      <div className="flex items-center gap-2 px-5 pb-1 pt-4">
        <h2 className="flex-1 text-[17px] font-[750] tracking-[-0.02em]">Preview</h2>
        {pages.length > 1 && (
          <span className="text-[12px] font-[600] text-fg-3">
            {pages[at]?.name} · {at + 1} of {pages.length}
          </span>
        )}
        {building && story && <span className="text-[12px] font-[600] text-fg-3">Updating…</span>}
        <Button size="icon-sm" variant="ghost" aria-label="Close preview" onClick={onClose}>
          <X size={16} />
        </Button>
      </div>
      <div className="grid place-items-center px-5 py-3">
        {error ? (
          <p className="py-16 text-center text-[13.5px] text-fg-2">{error}</p>
        ) : story ? (
          <div
            data-phone={inPhone || undefined}
            className={cx(
              "relative",
              inPhone &&
                "rounded-[38px] bg-black p-[10px] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)] ring-1 ring-white/15",
            )}
          >
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`Animated preview of ${design.name}`}
              className={cx(
                "block w-auto max-w-full",
                inPhone ? "max-h-[58vh] rounded-[29px]" : "max-h-[62vh] rounded-[10px] shadow-[0_18px_50px_-18px_rgb(0_0_0/0.45)]",
              )}
            />
            {inPhone && (
              <>
                <span aria-hidden className="absolute left-1/2 top-[18px] h-[18px] w-[76px] -translate-x-1/2 rounded-full bg-black" />
                {pages.length > 1 && (
                  <span aria-hidden className="absolute inset-x-5 top-[46px] flex gap-1">
                    {story.durations.map((d, i) => {
                      const fill = Math.min(1, Math.max(0, (time - story.starts[i]) / d))
                      return (
                        <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35" style={{ flexGrow: d }}>
                          <span className="block h-full rounded-full bg-white" style={{ width: `${fill * 100}%` }} />
                        </span>
                      )
                    })}
                  </span>
                )}
              </>
            )}
          </div>
        ) : (
          <p className="py-16 text-center text-[13.5px] text-fg-2">Building the preview…</p>
        )}
      </div>
      {story && pages.length > 1 && (
        <div className="flex gap-1 px-5" role="group" aria-label="Story pages">
          {story.durations.map((d, i) => {
            const fill = Math.min(1, Math.max(0, (time - story.starts[i]) / d))
            return (
              <button
                key={pages[i]?.id ?? i}
                type="button"
                aria-label={`Go to ${pages[i]?.name ?? `page ${i + 1}`}`}
                onClick={() => seek(story.starts[i] + 0.001)}
                className="group relative h-4 flex-1"
                style={{ flexGrow: d }}
              >
                <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-hair">
                  <span className={cx("block h-full rounded-full bg-fg", i === at && "bg-volt")} style={{ width: `${fill * 100}%` }} />
                </span>
              </button>
            )
          })}
        </div>
      )}
      {!hasMotion && (
        <p className="px-5 pb-1 pt-1 text-center text-[12.5px] leading-[1.45] text-fg-3">
          Nothing is animated yet. Pick an element on the canvas and choose an enter preset.
        </p>
      )}
      <div className="flex items-center gap-2 px-5 pb-5 pt-2">
        <Button
          size="icon"
          variant="primary"
          aria-label={playing ? "Pause preview" : "Play preview"}
          disabled={!story}
          onClick={() => {
            if (!playing && timeRef.current >= duration) seek(0)
            setPlaying(!playing)
          }}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Restart preview"
          disabled={!story}
          onClick={() => {
            seek(0)
            setPlaying(true)
          }}
        >
          <RotateCcw size={16} />
        </Button>
        <input
          type="range"
          aria-label="Preview position"
          min={0}
          max={duration}
          step={0.01}
          value={Math.min(time, duration)}
          disabled={!story}
          onChange={(e) => seek(Number(e.target.value))}
          className="min-w-0 flex-1 accent-fg"
        />
        <span className="flex-none font-mono text-[11.5px] tabular-nums text-fg-3">
          {secondsLabel(Math.min(time, duration))} / {secondsLabel(duration)}
        </span>
        <Chip on={loop} onClick={() => setLoop(!loop)} title="Play again when it ends">
          <Repeat size={13} /> Loop
        </Chip>
        <Chip on={inPhone} onClick={() => setPhone(!inPhone)} title="See it on a phone, as the story will play">
          <Smartphone size={13} /> Phone
        </Chip>
      </div>
    </Modal>
  )
}
