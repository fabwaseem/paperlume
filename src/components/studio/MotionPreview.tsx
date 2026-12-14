"use client"

import { Pause, Play, Repeat, RotateCcw, X } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { secondsLabel } from "@/lib/motion"
import { buildPageScene, compositePage, pageHasMotion, type PageScene } from "@/lib/motion-scene"
import { pageDesign, pageIndexOf } from "@/lib/pages"
import { useCurrent } from "@/lib/store"
import { Button, Chip, Modal } from "./ui"

/** Preview renders at this width: crisp on screen, quick to build. */
const PREVIEW_WIDTH = 720

/**
 * Plays the open page's animation. The frames are composited exactly
 * as the motion exports composite them, so the preview is the export.
 * Editing while it is open rebuilds the scene after a short pause.
 */
export function MotionPreview({ open, onClose }: { open: boolean; onClose: () => void }) {
  const design = useCurrent()
  const [scene, setScene] = useState<PageScene | null>(null)
  /** The design the current scene (or error) was built for. */
  const [builtFor, setBuiltFor] = useState<typeof design | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [loop, setLoop] = useState(true)
  const [time, setTime] = useState(0)
  const [wasOpen, setWasOpen] = useState(open)
  /** Bumped on every open, so playback restarts from the top. */
  const [epoch, setEpoch] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scratchRef = useRef<HTMLCanvasElement | null>(null)
  const startRef = useRef(0)
  const timeRef = useRef(0)
  const seenEpoch = useRef(0)
  const buildToken = useRef(0)

  const duration = scene?.duration ?? 3
  const building = open && builtFor !== design
  const hasMotion = pageHasMotion(pageDesign(design, pageIndexOf(design)))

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

  // Build (and rebuild) the scene while the preview is open.
  useEffect(() => {
    if (!open || builtFor === design) return
    const token = ++buildToken.current
    const timer = setTimeout(() => {
      const page = pageDesign(design, pageIndexOf(design))
      buildPageScene(page, PREVIEW_WIDTH)
        .then((s) => {
          if (buildToken.current !== token) return
          setScene(s)
          setError(null)
          setBuiltFor(design)
        })
        .catch(() => {
          if (buildToken.current !== token) return
          setError("The preview could not be built. Try again in a moment.")
          setBuiltFor(design)
        })
    }, scene ? 350 : 0)
    return () => clearTimeout(timer)
    // The design object changes on every edit; that is the rebuild signal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, design, builtFor])

  const draw = useCallback(
    (t: number) => {
      const canvas = canvasRef.current
      if (!canvas || !scene) return
      if (canvas.width !== scene.width) canvas.width = scene.width
      if (canvas.height !== scene.height) canvas.height = scene.height
      if (!scratchRef.current) scratchRef.current = document.createElement("canvas")
      const scratch = scratchRef.current
      if (scratch.width !== scene.width) scratch.width = scene.width
      if (scratch.height !== scene.height) scratch.height = scene.height
      compositePage(canvas.getContext("2d")!, scene, t, scratch)
    },
    [scene],
  )

  useEffect(() => {
    if (!scene) return
    if (seenEpoch.current !== epoch) {
      seenEpoch.current = epoch
      timeRef.current = 0
    }
    if (!playing) {
      draw(timeRef.current)
      return
    }
    startRef.current = performance.now() - timeRef.current * 1000
    let raf = 0
    const tick = () => {
      let t = (performance.now() - startRef.current) / 1000
      if (t >= scene.duration) {
        if (loop) {
          startRef.current = performance.now()
          t = 0
        } else {
          t = scene.duration
          timeRef.current = t
          setTime(t)
          draw(t)
          setPlaying(false)
          return
        }
      }
      timeRef.current = t
      setTime(t)
      draw(t)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [scene, playing, loop, draw, epoch])

  const seek = (t: number) => {
    timeRef.current = t
    setTime(t)
    if (playing) startRef.current = performance.now() - t * 1000
    else draw(t)
  }

  return (
    <Modal open={open} onClose={onClose} label="Motion preview" className="w-[min(680px,94vw)] rounded-[24px]">
      <div className="flex items-center gap-2 px-5 pb-1 pt-4">
        <h2 className="flex-1 text-[17px] font-[750] tracking-[-0.02em]">Preview</h2>
        {building && scene && <span className="text-[12px] font-[600] text-fg-3">Updating…</span>}
        <Button size="icon-sm" variant="ghost" aria-label="Close preview" onClick={onClose}>
          <X size={16} />
        </Button>
      </div>
      <div className="grid place-items-center px-5 py-3">
        {error ? (
          <p className="py-16 text-center text-[13.5px] text-fg-2">{error}</p>
        ) : scene ? (
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`Animated preview of ${design.name}`}
            className="max-h-[62vh] w-auto max-w-full rounded-[10px] shadow-[0_18px_50px_-18px_rgb(0_0_0/0.45)]"
          />
        ) : (
          <p className="py-16 text-center text-[13.5px] text-fg-2">Building the preview…</p>
        )}
      </div>
      {!hasMotion && (
        <p className="px-5 pb-1 text-center text-[12.5px] leading-[1.45] text-fg-3">
          Nothing is animated on this page yet. Pick an element on the canvas and choose an enter preset.
        </p>
      )}
      <div className="flex items-center gap-2 px-5 pb-5 pt-2">
        <Button
          size="icon"
          variant="primary"
          aria-label={playing ? "Pause preview" : "Play preview"}
          disabled={!scene}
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
          disabled={!scene}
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
          disabled={!scene}
          onChange={(e) => seek(Number(e.target.value))}
          className="min-w-0 flex-1 accent-fg"
        />
        <span className="flex-none font-mono text-[11.5px] tabular-nums text-fg-3">
          {secondsLabel(Math.min(time, duration))} / {secondsLabel(duration)}
        </span>
        <Chip on={loop} onClick={() => setLoop(!loop)} title="Play again when it ends">
          <Repeat size={13} /> Loop
        </Chip>
      </div>
    </Modal>
  )
}
