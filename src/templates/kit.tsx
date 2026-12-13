"use client"

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"
import { encode } from "uqr"
import type { Design, Photo as PhotoData } from "@/lib/design"
import { displayPhotoSrc } from "@/lib/design"
import { applyCase, elementCss, getPath, pathLabel } from "@/lib/editor"
import { listLines, type TextLayout } from "@/lib/text-fit"
import type { SectionKey } from "./types"

export { Icon } from "@/lib/icons"

/** "compact" on square-ish formats, where templates drop secondary copy; "wide" on banners. */
export type Density = "full" | "compact" | "wide"

/** Present only on the editor's stage: lets text be typed into and elements be picked. */
export type EditHooks = {
  onText: (path: string, value: string) => void
  /** Additive (shift-click) toggles the key in the selection instead of replacing it. */
  onSelect: (path: string | null, kind?: "text" | "photo" | "logo" | "element", additive?: boolean) => void
  /** Writes the literal text of a free element (bound text goes through onText). */
  onElementText?: (id: string, value: string) => void
  /** Opens the design photo's crop on the canvas. */
  onCropPhoto?: () => void
}

type Ctx = { design: Design; density: Density; height: number; edit?: EditHooks }

const DesignContext = createContext<Ctx | null>(null)
export const DesignProvider = DesignContext.Provider

/** Everything a template needs: the content, the density and which sections are on. */
export function useDesign() {
  const ctx = useContext(DesignContext)
  if (!ctx) throw new Error("useDesign must be used inside a design canvas")
  const { design, density, height, edit } = ctx
  return {
    design,
    edit,
    c: design.content,
    density,
    compact: density !== "full",
    height,
    show: (key: SectionKey) => !design.hidden.includes(key),
  }
}

/** Every service item in order, with its area's icon and its content path (for editable text). */
export function flatItems(c: Design["content"]) {
  return c.areas.flatMap((a, i) => a.items.map((it, j) => ({ ...it, icon: a.icon, path: `areas.${i}.items.${j}` })))
}

/** Black or white, whichever reads better on a hex colour. */
export function onColor(hex: string) {
  const m = hex.replace("#", "")
  const v = m.length === 3 ? m.split("").map((x) => x + x).join("") : m.slice(0, 6)
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255)
  if ([r, g, b].some(Number.isNaN)) return "#111214"
  const lin = (x: number) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  return L > 0.36 ? "#111214" : "#ffffff"
}

/** Takes the free space in a flex column, so sections spread over tall formats. */
export function Fill({ children }: { children?: ReactNode }) {
  return <div style={{ flex: 1, minHeight: 0 }}>{children}</div>
}

/** Seeded pseudo-random numbers, so a placeholder looks the same on every render. */
function rng(seed: number) {
  let t = seed * 0x9e3779b9
  return () => {
    t += 0x6d2b79f5
    let x = Math.imul(t ^ (t >>> 15), 1 | t)
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * The default picture: an abstract portrait drawn from the design's colours.
 * It needs no download, never belongs to anyone, and changes with the seed.
 */
export function PlaceholderArt({ seed }: { seed: number }) {
  const id = useId().replace(/:/g, "")
  const r = rng(seed)
  const tilt = (r() - 0.5) * 50
  const blobs = Array.from({ length: 4 }, () => ({ x: r() * 600, y: r() * 500, s: 90 + r() * 170, o: 0.18 + r() * 0.3 }))
  const headX = 300 + (r() - 0.5) * 40
  return (
    <svg viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden>
      <defs>
        <linearGradient id={`${id}bg`} gradientTransform={`rotate(${60 + tilt} .5 .5)`}>
          <stop offset="0" stopColor="var(--accent-2)" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
        <radialGradient id={`${id}lit`} cx=".35" cy=".25" r=".9">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--ink)" stopOpacity=".78" />
          <stop offset="1" stopColor="var(--ink)" stopOpacity=".95" />
        </linearGradient>
        <filter id={`${id}blur`}>
          <feGaussianBlur stdDeviation="38" />
        </filter>
      </defs>
      <rect width="600" height="750" fill={`url(#${id}bg)`} />
      <g filter={`url(#${id}blur)`}>
        {blobs.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r={b.s} fill={i % 2 ? "#fff" : "var(--accent)"} opacity={b.o} />
        ))}
      </g>
      <rect width="600" height="750" fill={`url(#${id}lit)`} />
      {/* shoulders and head */}
      <path
        d={`M40 750 C 60 560, 170 505, ${headX} 500 C ${headX + 130} 505, 540 560, 560 750 Z`}
        fill={`url(#${id}body)`}
      />
      <rect x={headX - 42} y="400" width="84" height="120" rx="40" fill="var(--ink)" opacity=".86" />
      <ellipse cx={headX} cy="330" rx="98" ry="116" fill="var(--ink)" opacity=".9" />
      <ellipse cx={headX - 30} cy="290" rx="40" ry="54" fill="#fff" opacity=".08" />
    </svg>
  )
}

/** A photo cropped to its box, with focal point, zoom, flip and colour filters. */
export function Photo({ className, style, alt = "" }: { className?: string; style?: CSSProperties; alt?: string }) {
  const { c, show, design, edit } = useDesign()
  const p: PhotoData = c.photo
  const cls = `pl-photo ${className ?? ""}`
  const o = design.overrides?.photo
  if (!show("photo")) return <div className={cls} style={{ ...style, background: "transparent" }} />
  const filter = `grayscale(${p.grayscale}) brightness(${p.brightness}) contrast(${p.contrast}) saturate(${p.saturate})`
  const transform = `scale(${p.zoom}) ${p.flip ? "scaleX(-1)" : ""}`
  return (
    <div
      className={cls}
      data-k="photo"
      onPointerDown={edit ? (e) => edit.onSelect("photo", "photo", e.shiftKey) : undefined}
      onDoubleClick={edit?.onCropPhoto ? () => edit.onCropPhoto!() : undefined}
      // The photo panel is the mouse-free way to change the photo, but the
      // photo itself is reachable too: focus it, press Enter, and the
      // toolbar appears.
      tabIndex={edit ? 0 : undefined}
      role={edit ? "button" : undefined}
      aria-label={edit ? "Photo" : undefined}
      onKeyDown={
        edit
          ? (e) => {
              if (e.key !== "Enter" && e.key !== " ") return
              e.preventDefault()
              edit.onSelect("photo", "photo")
            }
          : undefined
      }
      style={{ overflow: "hidden", ...style, opacity: o?.opacity, rotate: o?.rotate ? `${o.rotate}deg` : undefined }}
    >
      {p.src ? (
        // eslint-disable-next-line @next/next/no-img-element -- exported with the DOM; next/image would route through a loader
        <img
          src={displayPhotoSrc(p)}
          alt={alt}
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

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "P"

/** The brand mark: an uploaded logo, or a monogram from the brand name. */
export function Logo({ size, className, style, tone = "ink" }: { size: number; className?: string; style?: CSSProperties; tone?: "ink" | "accent" }) {
  const { c } = useDesign()
  if (c.brand.logo === "none") return null
  if (c.brand.logo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- see Photo
      <img src={c.brand.logo} alt="" width={size} height={size} className={className} style={{ display: "block", objectFit: "contain", ...style }} />
    )
  }
  const bg = tone === "ink" ? "var(--ink)" : "var(--accent)"
  const fg = tone === "ink" ? "var(--accent-2)" : "var(--on-accent)"
  return (
    <span
      className={className}
      style={{
        display: "grid",
        placeItems: "center",
        width: size,
        height: size,
        flex: "none",
        borderRadius: `calc(${size * 0.3}px * var(--r))`,
        background: bg,
        color: fg,
        fontFamily: "var(--font-heading)",
        fontWeight: 800,
        fontSize: size * 0.4,
        letterSpacing: "-0.04em",
        ...style,
      }}
    >
      {initials(c.brand.name)}
    </span>
  )
}

const withProtocol = (u: string) => (!u ? "" : /^[a-z]+:/i.test(u) ? u : `https://${u}`)

/** A QR code for the design's link (or website), drawn as crisp SVG modules. */
export function QR({ size, className, style, tone = "ink" }: { size: number; className?: string; style?: CSSProperties; tone?: "ink" | "paper" }) {
  const { c } = useDesign()
  const value = withProtocol(c.qr.url || c.contact.website)
  const path = useMemo(() => {
    if (!value) return { d: "", n: 21 }
    const { data, size: n } = encode(value, { ecc: "M", border: 0 })
    let d = ""
    data.forEach((row, y) => row.forEach((on, x) => on && (d += `M${x} ${y}h1v1h-1z`)))
    return { d, n }
  }, [value])
  if (!value) return null
  const fg = tone === "ink" ? "var(--ink)" : "var(--paper)"
  return (
    <svg
      className={className}
      style={{ display: "block", flex: "none", ...style }}
      width={size}
      height={size}
      viewBox={`-2 -2 ${path.n + 4} ${path.n + 4}`}
      shapeRendering="crispEdges"
      aria-label={`QR code for ${value}`}
    >
      <rect x="-2" y="-2" width={path.n + 4} height={path.n + 4} fill={tone === "ink" ? "var(--paper)" : "var(--ink)"} rx="1.5" />
      <path d={path.d} fill={fg} />
    </svg>
  )
}

/** Brand glyphs for social handles (lucide no longer ships brand icons). */
const SOCIAL_PATHS = {
  instagram:
    "M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 4.9a4.9 4.9 0 1 0 0 9.8 4.9 4.9 0 0 0 0-9.8zm0 8.1a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zm5.1-9.4a1.2 1.2 0 1 0 0 2.3 1.2 1.2 0 0 0 0-2.3z",
  linkedin:
    "M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.6V9h3.5v11.5z",
  x: "M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z",
  github:
    "M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.7.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z",
  youtube:
    "M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.8 3-5.8 3z",
} as const

export type SocialKey = keyof typeof SOCIAL_PATHS

export function SocialIcon({ name, size = 20 }: { name: SocialKey; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden style={{ flex: "none" }}>
      <path d={SOCIAL_PATHS[name]} />
    </svg>
  )
}

/** Filled-in social handles, in a fixed order. */
export function useSocials() {
  const { c } = useDesign()
  return (Object.keys(SOCIAL_PATHS) as SocialKey[]).filter((k) => c.socials[k]?.trim()).map((k) => ({ key: k, handle: c.socials[k].trim() }))
}

/** A row of social handles; renders nothing when none are filled in. */
export function Socials({ className, size = 20, gap = 18, handles = true }: { className?: string; size?: number; gap?: number; handles?: boolean }) {
  const { show } = useDesign()
  const list = useSocials()
  if (!show("socials") || list.length === 0) return null
  return (
    <div className={className} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap }}>
      {list.map((s) => (
        <span key={s.key} style={{ display: "inline-flex", alignItems: "center", gap: size * 0.4 }}>
          <SocialIcon name={s.key} size={size} />
          {handles && s.handle}
        </span>
      ))}
    </div>
  )
}

/**
 * A piece of the design's text, bound to a content path. On the editor's
 * stage it can be clicked and typed into; everywhere else (thumbnails,
 * exports) it renders as plain text. Per-element styles from the canvas
 * style popover apply here.
 */
export function T({
  k,
  as: Tag = "bdi",
  className,
  style,
  multiline,
}: {
  k: string
  as?: ElementType
  className?: string
  style?: CSSProperties
  /** Enter adds a line instead of finishing the edit. */
  multiline?: boolean
}) {
  const { c, design, edit } = useDesign()
  const raw = getPath(c, k)
  const o = design.overrides?.[k]
  const value = applyCase(raw == null ? "" : String(raw), o?.case)
  const css: CSSProperties = { whiteSpace: "pre-line", ...style, ...elementCss(o) }
  if (o?.rotate && Tag === "bdi") css.display = "inline-block"
  if (o?.hidden) return null
  if (!edit) {
    if (o?.layout?.list) {
      return <TextList k={k} className={className} style={css} value={value} list={o.layout.list} />
    }
    return (
      <Tag className={className} style={css} data-k={k}>
        {value}
      </Tag>
    )
  }
  return <EditableText k={k} Tag={Tag} className={className} style={css} value={raw == null ? "" : String(raw)} multiline={multiline} edit={edit} list={o?.layout?.list} />
}

/**
 * One text value as a bulleted or numbered list, one item per line.
 * Markers sit inside so the text stays on the template's left edge.
 * The extra props let the editor swap the list for the editable text.
 */
export function TextList({
  k,
  className,
  style,
  value,
  list,
  ...rest
}: {
  k: string
  className?: string
  style?: CSSProperties
  value: string
  list: NonNullable<TextLayout["list"]>
  tabIndex?: number
  role?: string
  "aria-label"?: string
  onDoubleClick?: () => void
  onFocus?: () => void
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void
}) {
  const items = listLines(value)
  if (!items.length) return null
  const ListTag = list === "bullet" ? "ul" : "ol"
  return (
    <ListTag
      className={className}
      style={{ ...style, margin: 0, padding: 0, listStyle: list === "bullet" ? "disc inside" : "decimal inside" }}
      data-k={k}
      {...rest}
    >
      {items.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ListTag>
  )
}

function EditableText({
  k,
  Tag,
  className,
  style,
  value,
  multiline,
  edit,
  list,
}: {
  k: string
  Tag: ElementType
  className?: string
  style: CSSProperties
  value: string
  multiline?: boolean
  edit: EditHooks
  list?: TextLayout["list"]
}) {
  const ref = useRef<HTMLElement>(null)
  // The DOM owns the text while it is being typed into; React only writes it
  // when the value changes from elsewhere (panels, undo), so the caret never jumps.
  useLayoutEffect(() => {
    const el = ref.current
    if (el && el.innerText !== value && document.activeElement !== el) el.textContent = value
  })
  // A list shows as a list until it is edited: double-click (or Enter on
  // the focused list) swaps it for the plain editable text, and blurring
  // swaps it back. A single click still selects, as for any element.
  const [editing, setEditing] = useState(false)
  useEffect(() => {
    if (editing) ref.current?.focus()
  }, [editing])
  if (list && !editing) {
    return (
      <TextList
        k={k}
        className={className}
        style={style}
        value={value}
        list={list}
        tabIndex={0}
        role="textbox"
        aria-label={pathLabel(k)}
        onDoubleClick={() => setEditing(true)}
        onFocus={() => edit.onSelect(k, "text")}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "F2") {
            e.preventDefault()
            setEditing(true)
          }
        }}
      />
    )
  }
  return (
    <Tag
      ref={ref}
      className={className}
      style={style}
      data-k={k}
      data-ph={value ? undefined : "Type here"}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      aria-label={pathLabel(k)}
      onPointerDown={(e: PointerEvent<HTMLElement>) => {
        // Shift-click adds to the selection instead of editing: keep the
        // caret out, or the focus that follows would replace the set.
        if (!e.shiftKey) return
        e.preventDefault()
        edit.onSelect(k, "text", true)
      }}
      onFocus={() => edit.onSelect(k, "text")}
      onBlur={() => setEditing(false)}
      onInput={(e: { currentTarget: HTMLElement }) => edit.onText(k, e.currentTarget.innerText.replace(/\n$/, ""))}
      onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
        if ((e.key === "Enter" && !multiline && !e.shiftKey) || e.key === "Escape") {
          e.preventDefault()
          e.currentTarget.blur()
          if (e.key === "Escape") edit.onSelect(null)
        }
      }}
    />
  )
}
