"use client"

import { createContext, useContext, useId, type CSSProperties, type ReactNode } from "react"
import type { Design, Photo as PhotoData } from "@/lib/design"
import type { SectionKey } from "./types"

export { Icon } from "@/lib/icons"

/** "compact" on square-ish formats, where templates drop secondary copy. */
export type Density = "full" | "compact"

type Ctx = { design: Design; density: Density; height: number }

const DesignContext = createContext<Ctx | null>(null)
export const DesignProvider = DesignContext.Provider

/** Everything a template needs: the content, the density and which sections are on. */
export function useDesign() {
  const ctx = useContext(DesignContext)
  if (!ctx) throw new Error("useDesign must be used inside a design canvas")
  const { design, density, height } = ctx
  return {
    design,
    c: design.content,
    density,
    compact: density === "compact",
    height,
    show: (key: SectionKey) => !design.hidden.includes(key),
  }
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
function PlaceholderArt({ seed }: { seed: number }) {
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
  const { c, show } = useDesign()
  const p: PhotoData = c.photo
  const cls = `pl-photo ${className ?? ""}`
  if (!show("photo")) return <div className={cls} style={{ ...style, background: "transparent" }} />
  const filter = `grayscale(${p.grayscale}) brightness(${p.brightness}) contrast(${p.contrast}) saturate(${p.saturate})`
  const transform = `scale(${p.zoom}) ${p.flip ? "scaleX(-1)" : ""}`
  return (
    <div className={cls} style={{ overflow: "hidden", ...style }}>
      {p.src ? (
        // eslint-disable-next-line @next/next/no-img-element -- exported with the DOM; next/image would route through a loader
        <img
          src={p.src}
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
