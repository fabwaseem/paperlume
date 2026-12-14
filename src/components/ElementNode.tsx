"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import type { Design, Photo as PhotoData } from "@/lib/design"
import { elementBoxShadow, elementFill, elementName, maskRadius, resolvePhoto, resolveText, type CanvasElement } from "@/lib/elements"
import { fontStack, otfSettings, variationSettings } from "@/lib/fonts"
import { Icon } from "@/lib/icons"
import { applyCase, pathLabel, useEditor } from "@/lib/editor"
import { curvePath, gradientVector, textFillCss } from "@/lib/text-effects"
import { fitScale, layoutCss } from "@/lib/text-fit"
import { PlaceholderArt, QR, TextList, type EditHooks } from "@/templates/kit"

/**
 * One element of the document tree, rendered at its place in the page.
 * Coordinates are layout px at BASE_WIDTH, so the layer sits exactly on the
 * template at any format. Text elements carry data-k (their binding, or
 * `el:<id>` for literal text), so preflight and alt text see them the same
 * way they see template text.
 */

const SHAPE_POINTS: Record<string, string> = {
  triangle: "50,2 98,98 2,98",
  star: "50,2 61,38 98,38 68,60 79,96 50,74 21,96 32,60 2,38 39,38",
  diamond: "50,2 98,50 50,98 2,50",
}

export function ShapeBody({ el }: { el: CanvasElement }) {
  const { fill, stroke, strokeWidth = 2, radius = 0 } = el.style ?? {}
  const shape = el.shape ?? "rect"
  const s = el.style ?? {}
  const background = elementFill(s)
  if (shape === "ellipse") {
    return <div style={{ width: "100%", height: "100%", borderRadius: "50%", background, border: stroke ? `${strokeWidth}px solid ${stroke}` : undefined }} />
  }
  if (shape === "arch") {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "50% 50% 0 0 / 100% 100% 0 0",
          background,
          border: stroke ? `${strokeWidth}px solid ${stroke}` : undefined,
        }}
      />
    )
  }
  // The vector shapes paint with SVG, so a gradient needs its own
  // defs: the same angle as the CSS gradient, turned so 0deg points
  // up the way CSS reads it.
  const g = s.gradient
  const gid = `grad-${el.id}`
  const paint = g ? `url(#${gid})` : (fill ?? "var(--accent)")
  const paintOpacity = g || !s.glass ? undefined : 0.22
  const defs = g ? (
    <defs>
      <linearGradient id={gid} gradientTransform={`rotate(${g.angle - 90} 0.5 0.5)`}>
        <stop offset="0%" stopColor={g.from} stopOpacity={s.glass ? 0.22 : 1} />
        <stop offset="100%" stopColor={g.to} stopOpacity={s.glass ? 0.22 : 1} />
      </linearGradient>
    </defs>
  ) : null
  if (shape === "blob") {
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="none" aria-hidden>
        {defs}
        <path
          d="M50 4 C 72 2, 96 20, 97 48 C 98 76, 78 97, 50 97 C 22 97, 3 78, 4 50 C 5 22, 28 6, 50 4 Z"
          fill={paint}
          fillOpacity={paintOpacity}
          stroke={stroke}
          strokeWidth={stroke ? strokeWidth : undefined}
        />
      </svg>
    )
  }
  if (SHAPE_POINTS[shape]) {
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="none" aria-hidden>
        {defs}
        <polygon
          points={SHAPE_POINTS[shape]}
          fill={paint}
          fillOpacity={paintOpacity}
          stroke={stroke}
          strokeWidth={stroke ? strokeWidth : undefined}
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: radius,
        background,
        border: stroke ? `${strokeWidth}px solid ${stroke}` : undefined,
      }}
    />
  )
}

function PhotoImage({ el, design }: { el: CanvasElement; design: Design }) {
  const p: PhotoData & { src: string } = resolvePhoto(el, design)
  const filter = `grayscale(${p.grayscale}) brightness(${p.brightness}) contrast(${p.contrast}) saturate(${p.saturate})`
  const transform = `scale(${p.zoom}) ${p.flip ? "scaleX(-1)" : ""}`
  // A corner radius rounds the image; without one, the frame mask
  // still shapes it.
  const radius = el.style?.radius ?? maskRadius(el.mask)
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: radius }}>
      {p.src ? (
        // eslint-disable-next-line @next/next/no-img-element -- exported with the DOM; next/image would route through a loader
        <img
          src={p.src}
          alt=""
          draggable={false}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: `${p.x}% ${p.y}%`,
            transform,
            transformOrigin: `${p.x}% ${p.y}%`,
            filter,
          }}
        />
      ) : (
        <div style={{ position: "absolute", inset: 0, transform, transformOrigin: `${p.x}% ${p.y}%`, filter }}>
          <PlaceholderArt seed={p.seed} />
        </div>
      )}
    </div>
  )
}

function LineBody({ el }: { el: CanvasElement }) {
  const { stroke = "var(--ink)", strokeWidth = 3 } = el.style ?? {}
  const kind = el.line?.kind ?? "line"
  const id = `arrow-${el.id}`
  return (
    <svg width="100%" height="100%" preserveAspectRatio="none" aria-hidden>
      <defs>
        <marker id={id} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto-start-reverse">
          <path d="M0 0 L8 4 L0 8 z" fill={stroke} />
        </marker>
      </defs>
      <line
        x1="0"
        y1="50%"
        x2="100%"
        y2="50%"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={el.line?.dashed ? "8 6" : undefined}
        markerStart={kind === "arrow-both" ? `url(#${id})` : undefined}
        markerEnd={kind === "line" ? undefined : `url(#${id})`}
      />
    </svg>
  )
}

/** A text element drawn along an arc, for the curved effect. SVG text cannot be typed into, so the editor swaps this for the plain editable text while it is being edited. Newlines become spaces: one line follows one path. */
function CurvedText({ el, value }: { el: CanvasElement; value: string }) {
  const s = el.style ?? {}
  const effect = s.effect!
  const size = s.size ?? 32
  const d = curvePath(el.w, el.h, effect.curve!, size)
  const pathId = `curve-${el.id}`
  const gradId = `cgrad-${el.id}`
  const maskId = `cmask-${el.id}`
  const v = gradientVector(effect.gradient?.angle ?? 135)
  const flat = value.replace(/\n/g, " ")
  const textProps = {
    fontFamily: s.font ? fontStack(s.font) : "var(--font-body)",
    fontSize: size,
    fontWeight: s.weight,
    fontVariationSettings: variationSettings(s.variation),
    fontFeatureSettings: otfSettings(s.otf),
    fontStyle: s.italic ? ("italic" as const) : undefined,
    letterSpacing: s.tracking != null ? s.tracking * size : undefined,
    textTransform: s.case === "upper" ? ("uppercase" as const) : s.case === "lower" ? ("lowercase" as const) : s.case === "none" ? ("none" as const) : undefined,
  }
  const fill = effect.mask ? `url(#${maskId})` : effect.gradient ? `url(#${gradId})` : (s.color ?? "var(--ink)")
  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${el.w} ${el.h}`} aria-hidden>
      <defs>
        <path id={pathId} d={d} fill="none" />
        {effect.gradient && (
          <linearGradient id={gradId} x1={v.x1} y1={v.y1} x2={v.x2} y2={v.y2}>
            <stop offset="0%" stopColor={effect.gradient.from} />
            <stop offset="100%" stopColor={effect.gradient.to} />
          </linearGradient>
        )}
        {effect.mask && (
          <pattern id={maskId} patternUnits="userSpaceOnUse" width={el.w} height={el.h}>
            <image href={effect.mask} x={0} y={0} width={el.w} height={el.h} preserveAspectRatio="xMidYMid slice" />
          </pattern>
        )}
      </defs>
      {effect.extrude && (
        <text {...textProps} fill={effect.extrude.color} transform={`translate(${effect.extrude.depth} ${effect.extrude.depth})`}>
          <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
            {flat}
          </textPath>
        </text>
      )}
      <text {...textProps} fill={fill} stroke={effect.stroke?.color} strokeWidth={effect.stroke?.width} paintOrder="stroke">
        <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
          {flat}
        </textPath>
      </text>
    </svg>
  )
}

/** Editable text for a free text element, mirroring the template's T. */
function ElementText({ el, design, edit }: { el: CanvasElement; design: Design; edit?: EditHooks }) {
  const ref = useRef<HTMLDivElement>(null)
  const value = resolveText(el, design)
  const key = el.binding ?? `el:${el.id}`
  const s = el.style ?? {}
  // Title case is applied to the text itself; upper and lower go through CSS.
  const display = applyCase(value, s.case)
  // Auto-fit measures the text in a hidden div with the same width and
  // styles, then scales the font so it fills the box without overflowing.
  // The measurement runs from the ref callback, so it re-runs whenever
  // the text or its box changes, and never from an effect.
  const fitMode = s.layout?.fit
  const baseSize = s.size ?? 32
  const [fit, setFit] = useState(1)
  // A curve draws the text on a path at a fixed size: fit does not apply to it.
  const hasCurve = !!s.effect?.curve
  const measureRef = useCallback(
    (node: HTMLDivElement | null) => {
      ref.current = node
      if (!node) return
      setFit(
        !fitMode || hasCurve
          ? 1
          : fitScale(
              display,
              el.w,
              el.h,
              {
                fontFamily: s.font ? fontStack(s.font) : fontStack(design.style.bodyFont),
                fontSize: baseSize,
                fontWeight: s.weight,
                letterSpacing: s.tracking != null ? `${s.tracking}em` : undefined,
                lineHeight: s.leading,
                fontStyle: s.italic ? "italic" : undefined,
                textTransform: s.case === "upper" ? "uppercase" : s.case === "lower" ? "lowercase" : s.case === "none" ? "none" : undefined,
              },
              fitMode,
            ),
      )
    },
    [fitMode, hasCurve, display, el.w, el.h, baseSize, s.font, s.weight, s.tracking, s.leading, s.italic, s.case, design.style.bodyFont],
  )
  const css: CSSProperties = {
    whiteSpace: "pre-line",
    width: "100%",
    height: "100%",
    overflow: "hidden",
    fontFamily: s.font ? fontStack(s.font) : "var(--font-body)",
    fontSize: baseSize * fit,
    fontWeight: s.weight,
    fontVariationSettings: variationSettings(s.variation),
    fontFeatureSettings: otfSettings(s.otf),
    color: s.color,
    textAlign: s.align,
    lineHeight: s.leading,
    letterSpacing: s.tracking != null ? `${s.tracking}em` : undefined,
    fontStyle: s.italic ? "italic" : undefined,
    textTransform: s.case === "upper" ? "uppercase" : s.case === "lower" ? "lowercase" : s.case === "none" ? "none" : undefined,
    textDecoration: s.underline ? "underline" : undefined,
    backgroundColor: s.highlight,
    ...textFillCss(s.effect, s.color),
    ...layoutCss(s.layout),
  }
  // A curved line is drawn on an SVG path, which cannot be typed into:
  // double-click (or Enter on the focused path) swaps it for the plain
  // editable text, and blurring swaps it back. A single click still
  // selects and drags, as for any element.
  const [editing, setEditing] = useState(false)
  // The DOM owns the text while it is being typed into; React only writes
  // it when the value changes from elsewhere, so the caret never jumps.
  // While editing the raw text shows; otherwise the cased text shows.
  const shown = editing ? value : display
  useLayoutEffect(() => {
    const node = ref.current
    if (node && node.innerText !== shown && document.activeElement !== node) node.textContent = shown
  })
  const curved = !!s.effect?.curve && !editing
  // A list shows as a list until it is edited, the same swap as a curve.
  const listed = !!s.layout?.list && !editing && !curved
  useEffect(() => {
    if (editing) ref.current?.focus()
  }, [editing])
  const listProps = {
    tabIndex: 0,
    role: "textbox" as const,
    "aria-label": el.binding ? pathLabel(el.binding) : elementName(el),
    onDoubleClick: () => setEditing(true),
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === "Enter" || e.key === "F2") {
        e.preventDefault()
        setEditing(true)
      }
    },
  }
  if (!edit) {
    if (curved) {
      return (
        <div data-k={key} style={{ width: "100%", height: "100%" }}>
          <CurvedText el={el} value={display} />
        </div>
      )
    }
    if (listed && s.layout?.list) {
      return <TextList k={key} style={css} value={display} list={s.layout.list} />
    }
    return (
      <div ref={measureRef} data-k={key} style={css}>
        {display}
      </div>
    )
  }
  if (curved) {
    return (
      <div
        data-k={key}
        style={{ width: "100%", height: "100%", cursor: "text" }}
        tabIndex={0}
        role="textbox"
        aria-label={el.binding ? pathLabel(el.binding) : elementName(el)}
        onDoubleClick={() => setEditing(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "F2") {
            e.preventDefault()
            setEditing(true)
          }
        }}
      >
        <CurvedText el={el} value={display} />
      </div>
    )
  }
  if (listed && s.layout?.list) {
    return <TextList k={key} style={css} value={display} list={s.layout.list} {...listProps} />
  }
  const write = (v: string) => {
    if (el.binding) edit.onText(el.binding, v)
    else edit.onElementText?.(el.id, v)
  }
  return (
    <div
      ref={measureRef}
      data-k={key}
      data-ph={value ? undefined : "Type here"}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      aria-label={el.binding ? pathLabel(el.binding) : elementName(el)}
      style={css}
      onFocus={() => edit.onSelect(`el:${el.id}`, "element")}
      onBlur={() => setEditing(false)}
      onInput={(e: { currentTarget: HTMLElement }) => write(e.currentTarget.innerText.replace(/\n$/, ""))}
      onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
        if ((e.key === "Enter" && !e.shiftKey) || e.key === "Escape") {
          e.preventDefault()
          e.currentTarget.blur()
          if (e.key === "Escape") edit.onSelect(null)
        }
      }}
    />
  )
}

/**
 * A video element on the editing canvas: playing quietly in its trim
 * window so the page feels alive. Everywhere else — thumbnails, still
 * exports, the motion scene's raster — the cover frame stands in, and
 * the moving picture is composited from the clip itself.
 */
function VideoBody({ el }: { el: CanvasElement }) {
  const ref = useRef<HTMLVideoElement>(null)
  const settings = el.video
  const trimStart = settings?.trimStart ?? 0
  const trimEnd = settings?.trimEnd
  useEffect(() => {
    const video = ref.current
    if (!video) return
    video.muted = true
    if (video.currentTime < trimStart || (trimEnd && video.currentTime >= trimEnd)) video.currentTime = trimStart
    void video.play().catch(() => {})
  }, [trimStart, trimEnd, el.src])
  return (
    <video
      ref={ref}
      src={el.src}
      muted
      loop={!trimEnd && settings?.loop !== false}
      autoPlay
      playsInline
      preload="auto"
      onTimeUpdate={(e) => {
        const video = e.currentTarget
        const end = trimEnd ?? video.duration
        if (video.currentTime >= end - 0.02) {
          if (settings?.loop === false) video.pause()
          else video.currentTime = trimStart
        }
      }}
      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" }}
    />
  )
}

/**
 * An animated sticker on the editing canvas, playing its loop.
 * Everywhere else its cover still stands in, and the motion scene
 * draws the animation frame by frame.
 */
function StickerBody({ el }: { el: CanvasElement }) {
  const ref = useRef<HTMLDivElement>(null)
  const data = el.sticker?.data
  const speed = el.sticker?.speed
  const loop = el.sticker?.loop
  useEffect(() => {
    const container = ref.current
    if (!container || !data) return
    let anim: { destroy: () => void } | null = null
    let dropped = false
    void import("@/lib/lottie").then(({ playSticker }) =>
      playSticker(container, data, { loop: loop !== false, speed }).then((a) => {
        if (dropped) a.destroy()
        else anim = a
      }),
    )
    return () => {
      dropped = true
      anim?.destroy()
      container.replaceChildren()
    }
  }, [data, speed, loop])
  return <div ref={ref} style={{ width: "100%", height: "100%", pointerEvents: "none" }} />
}

export function ElementNode({ el, design, edit }: { el: CanvasElement; design: Design; edit?: EditHooks }) {
  if (el.hidden) return null
  const s = el.style ?? {}
  const transform = [
    el.rotation ? `rotate(${el.rotation}deg)` : "",
    el.flipH ? "scaleX(-1)" : "",
    el.flipV ? "scaleY(-1)" : "",
  ]
    .filter(Boolean)
    .join(" ")
  const box: CSSProperties = {
    position: "absolute",
    left: el.x,
    top: el.y,
    width: el.w,
    height: el.h,
    transform: transform || undefined,
    opacity: el.opacity,
    mixBlendMode: s.blend,
    filter: s.blur ? `blur(${s.blur}px)` : undefined,
    boxShadow: elementBoxShadow(s),
    backdropFilter: s.glass ? "blur(14px) saturate(1.5)" : undefined,
    // A border is the stroke for kinds that do not paint one of their
    // own: shapes, lines, dividers, groups and frames already draw it.
    border:
      (el.type === "text" || el.type === "image" || el.type === "icon" || el.type === "emoji" || el.type === "qr" || el.type === "video") && s.stroke
        ? `${s.strokeWidth ?? 1}px solid ${s.stroke}`
        : undefined,
    borderRadius:
      el.type === "text" || el.type === "icon" || el.type === "emoji" || el.type === "qr"
        ? s.radius
        : el.type === "image"
          ? (s.radius ?? maskRadius(el.mask))
          : undefined,
    // The layer covers the whole page: only the element itself takes pointer
    // events, so clicks on the template beneath still reach it. Touch does
    // not scroll from an element: a touch drag moves or resizes it instead.
    pointerEvents: edit && !el.locked ? "auto" : undefined,
    touchAction: edit && !el.locked ? "none" : undefined,
  }
  // Selection for free elements is owned by the window capture listener
  // in ElementHandles (it also starts the drag): selecting here too
  // would toggle a shift-clicked element straight back off. This only
  // keeps the press from reaching the stage, so it never clears the
  // selection or starts a marquee.
  const stop = edit && !el.locked ? (e: React.PointerEvent) => { e.stopPropagation() } : undefined
  // Double-clicking an image opens its crop on the canvas, like any design tool.
  const crop = edit && !el.locked && el.type === "image" ? () => useEditor.getState().setCropping(`el:${el.id}`) : undefined
  const common = {
    "data-el-id": el.id,
    "data-el-type": el.type,
    style: box,
    onPointerDown: stop,
    onDoubleClick: crop,
    tabIndex: edit && !el.locked ? 0 : undefined,
    role: edit && !el.locked ? ("button" as const) : undefined,
    "aria-label": edit && !el.locked ? elementName(el) : undefined,
  }

  switch (el.type) {
    case "text":
      return (
        <div {...common} style={{ ...box, background: "transparent" }}>
          <ElementText el={el} design={design} edit={edit} />
        </div>
      )
    case "image":
      return (
        <div {...common}>
          <PhotoImage el={el} design={design} />
        </div>
      )
    case "shape":
      return (
        <div {...common}>
          <ShapeBody el={el} />
        </div>
      )
    case "line":
      return (
        <div {...common}>
          <LineBody el={el} />
        </div>
      )
    case "icon":
      return (
        <div {...common} style={{ ...box, color: s.color ?? "var(--ink)", display: "grid", placeItems: "center" }}>
          <Icon name={el.icon ?? "star"} size={Math.min(el.w, el.h)} />
        </div>
      )
    case "emoji":
      return (
        <div {...common} style={{ ...box, display: "grid", placeItems: "center", fontSize: s.size ?? Math.min(el.w, el.h) * 0.75, lineHeight: 1 }}>
          {el.text ?? "✦"}
        </div>
      )
    case "qr":
      return (
        <div {...common} style={{ ...box, display: "grid", placeItems: "center" }}>
          <QR size={Math.min(el.w, el.h)} />
        </div>
      )
    case "divider":
      return (
        <div {...common}>
          <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: s.strokeWidth ?? 2, transform: "translateY(-50%)", background: s.stroke ?? "var(--line)" }} />
        </div>
      )
    case "video":
      return (
        <div {...common} style={{ ...box, borderRadius: s.radius, overflow: "hidden", background: "#111" }}>
          {edit ? (
            <VideoBody el={el} />
          ) : el.video?.cover ? (
            // eslint-disable-next-line @next/next/no-img-element -- a data URL still from the clip
            <img src={el.video.cover} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          ) : null}
        </div>
      )
    case "sticker":
      return (
        <div {...common}>
          {edit ? (
            <StickerBody el={el} />
          ) : el.sticker?.cover ? (
            // eslint-disable-next-line @next/next/no-img-element -- a data URL still from the sticker
            <img src={el.sticker.cover} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
          ) : null}
        </div>
      )
    case "group":
    case "frame":
      return (
        <div
          {...common}
          style={{
            ...box,
            background: el.type === "frame" ? elementFill(s, "var(--paper)") : undefined,
            border: s.stroke ? `${s.strokeWidth ?? 1}px solid ${s.stroke}` : undefined,
            borderRadius: s.radius,
            overflow: el.clip ? "hidden" : undefined,
          }}
        >
          {(el.children ?? []).map((child) => (
            <ElementNode key={child.id} el={child} design={design} edit={edit} />
          ))}
        </div>
      )
  }
}

/** The free-form layer: every element in the design's tree, above the template. */
export function ElementLayer({ design, edit }: { design: Design; edit?: EditHooks }) {
  if (design.elements.length === 0) return null
  return (
    <div data-elements style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {design.elements.map((el) => (
        <ElementNode key={el.id} el={el} design={design} edit={edit} />
      ))}
    </div>
  )
}
