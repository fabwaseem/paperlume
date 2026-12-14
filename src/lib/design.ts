import type { CustomSize } from "./formats"
import type { AdjustParams, CutoutFx } from "./adjust"
import type { CanvasElement } from "./elements"
import type { OpenTypeFeatures } from "./fonts"
import type { LinkedSizes } from "./linked-sizes"
import type { DesignMusic, ElementAnimation, PageMotion } from "./motion"
import type { PageState } from "./pages"
import type { TextEffect } from "./text-effects"
import type { TextLayout } from "./text-fit"
import { getTemplate } from "@/templates/registry"
import { cloneTree } from "@/templates/tree"
import { KINDS } from "@/templates/types"

export type IconName =
  | "bot"
  | "layers"
  | "zap"
  | "workflow"
  | "plug"
  | "server"
  | "gauge"
  | "wrench"
  | "code"
  | "database"
  | "shield"
  | "sparkles"
  | "rocket"
  | "search"
  | "heart"
  | "star"
  | "camera"
  | "chart"
  | "globe"
  | "users"

export type Photo = {
  /** An uploaded image (data URL) or "" for the generated placeholder. */
  src: string
  /** Picks the placeholder's colours and pose. */
  seed: number
  /** Focal point in percent. */
  x: number
  y: number
  zoom: number
  flip: boolean
  grayscale: number
  brightness: number
  contrast: number
  saturate: number
  /** Curves, levels, HSL and the rest, baked into adjustedSrc. Unset means the photo as it is. */
  adjust?: AdjustParams
  /** A shadow and an outline that follow the subject's shape, baked into adjustedSrc. Best on a cutout. */
  cutoutFx?: CutoutFx
  /** The photo with its adjustments baked in, a PNG data URL. */
  adjustedSrc?: string
  /** The credit line for a stock photo, e.g. "Photo by Jane Doe on Unsplash". */
  attribution?: string
  /** True when this photo was made by AI: exports label it, so it is never passed off as a photo. */
  aiGenerated?: boolean
}

/** The image to show for a photo: the baked adjustments when there are any, else the original. */
export const displayPhotoSrc = (p: Photo) => p.adjustedSrc ?? p.src

export type Area = { title: string; icon: IconName; items: { name: string; body: string }[] }

/** Everything a design says. Templates choose which parts to show. */
export type Content = {
  brand: { name: string; role: string; logo: string }
  headline: { lead: string; accent: string }
  lede: string
  badge: string
  greeting: { title: string; subtitle: string }
  photo: Photo
  areasTitle: string
  areas: Area[]
  moreLine: string
  statement: { lead: string; accent: string }
  stats: { value: string; label: string }[]
  stepsTitle: string
  steps: { title: string; body: string }[]
  cta: { title: string; body: string; button: string }
  stack: string[]
  promise: string
  contact: { website: string; email: string; phone: string }
  socials: { instagram: string; linkedin: string; x: string; github: string; youtube: string }
  /** What the QR code opens. Empty uses the website. */
  qr: { url: string; label: string }
  event: { title: string; date: string; time: string; place: string }
}

export type Texture = "none" | "dots" | "grid" | "lines" | "grain"
export type Glow = "none" | "top-right" | "top-left" | "bottom"
export type Background = "template" | "solid" | "soft" | "mesh" | "dark"
export type PhotoShape = "template" | "circle" | "rounded" | "square" | "arch" | "blob"

export type Style = {
  accent: string
  accent2: string
  /** Page surface and main text colour. */
  paper: string
  ink: string
  headingFont: string
  bodyFont: string
  /** null keeps each template's own weights. */
  headingWeight: number | null
  /** Multiplies headline sizes. */
  headingScale: number
  /** Headline letter spacing in em; null keeps the template's. */
  tracking: number | null
  uppercase: boolean
  /** Corner softness: 0 square, 1 the template's, up to 1.8. */
  roundness: number
  shadows: boolean
  texture: Texture
  glow: Glow
  /** Page background; "template" keeps the template's own. */
  background: Background
  photoShape: PhotoShape
  /** A ring around the photo in the accent colour. */
  photoRing: boolean
  /** macOS-style continuous corners on every rounded box. */
  squircle: boolean
  /** The four shared text styles, H1, H2, body and caption. Absent until one is edited or a text is linked to it. */
  textStyles?: Record<TextStyleId, TextStyleDef>
}

/** The four text styles every design shares. */
export type TextStyleId = "h1" | "h2" | "body" | "caption"

/** A shared text style: the type a piece of text should be, defined once and reused everywhere it is linked. */
export type TextStyleDef = {
  id: TextStyleId
  name: string
  font?: string
  /** Multiplies the template size; for free text, 32px times this. */
  size?: number
  weight?: number
  color?: string
  /** Letter spacing in em. */
  tracking?: number
  /** Line height as a multiple of the font size. */
  leading?: number
  align?: "left" | "center" | "right"
  case?: "none" | "upper" | "lower" | "title"
  /** Variable font axes the user picked, e.g. { opsz: 48 }. */
  variation?: Record<string, number>
  /** OpenType features the user picked. */
  otf?: OpenTypeFeatures
}

/** Per-element style, set from the canvas. Every field is optional; unset means "as the template". */
export type ElementStyle = {
  font?: string
  weight?: number
  /** Multiplies the element's template size. */
  size?: number
  color?: string
  highlight?: string
  italic?: boolean
  underline?: boolean
  strike?: boolean
  align?: "left" | "center" | "right"
  /** Letter spacing in em. */
  tracking?: number
  /** Line height as a multiple of the font size. */
  leading?: number
  case?: "none" | "upper" | "lower" | "title"
  opacity?: number
  rotate?: number
  shadow?: boolean
  hidden?: boolean
  /** Curved, outlined, extruded, gradient-filled or image-masked text. Curve is for free text elements only. */
  effect?: TextEffect
  /** Variable font axes the user picked, e.g. { opsz: 48 }. */
  variation?: Record<string, number>
  /** OpenType features the user picked. */
  otf?: OpenTypeFeatures
  /** Auto-fit, line breaks, hyphenation and lists. Fit is for free text only. */
  layout?: TextLayout
  /** The shared text style this text follows, if any. Editing a governed property unlinks it. */
  textStyle?: TextStyleId
  /** How this slot enters its page when the design moves (Stage 7). */
  animation?: ElementAnimation
}

export type Design = {
  id: string
  name: string
  templateId: string
  /** A preset format id, or "custom" to use `custom`. */
  format: string
  custom?: CustomSize | null
  style: Style
  content: Content
  /** Alt text for exports. Empty means generated from the design's own text. */
  altText?: string
  /** Sections switched off, by key. */
  hidden: string[]
  /** Element styles keyed by content path, e.g. "headline.lead" or "areas.0.title". */
  overrides?: Record<string, ElementStyle>
  /** The free-form element tree, drawn above the template (Stage 2). */
  elements: CanvasElement[]
  /** Multi-page designs: every page, with the open one parked as of the last switch. The open page lives in the fields above. */
  pages?: PageState[]
  /** Which page is open, 0-based. */
  pageIndex?: number
  /** The open page's motion settings (Stage 7). Parked pages keep their own. */
  motion?: PageMotion
  /** Background music under the whole story (Stage 7). */
  music?: DesignMusic
  /** Magic resize: sizes kept in step with a master size. */
  linked?: LinkedSizes
  /** Library organisation (Stage 8): the folder it is filed in, if any. */
  folder?: string
  /** Library organisation: tags for finding it again. */
  tags?: string[]
  /** Library organisation: starred designs filter to the top shelf. */
  starred?: boolean
  /** In the trash since this time; purged after 30 days. Absent means kept. */
  deletedAt?: number
  updatedAt: number
}

export const uid = () => Math.random().toString(36).slice(2, 10)

const photo = (seed: number): Photo => ({
  src: "",
  seed,
  x: 50,
  y: 30,
  zoom: 1,
  flip: false,
  grayscale: 0,
  brightness: 1,
  contrast: 1,
  saturate: 1,
})

export const freshPhoto = photo

/** Sample copy, from the fabwaseem.com services and process. Every field is editable. */
export const SAMPLE_CONTENT: Content = {
  brand: { name: "Waseem Anjum", role: "Full Stack & AI Automation Engineer", logo: "" },
  headline: { lead: "Software that does real work.", accent: "Built end to end." },
  lede: "I build AI agents, MCP servers and automation pipelines, and the Next.js, React and NestJS products they run inside. From the interface to the AI layer, as one product.",
  badge: "Open to new projects",
  greeting: { title: "Hi, I’m Waseem!", subtitle: "Full stack & AI automation engineer" },
  photo: photo(3),
  areasTitle: "What I build",
  areas: [
    {
      title: "AI & Automation",
      icon: "bot",
      items: [
        { name: "AI Automation", body: "LLM workflows in queues, with retries, validated output and human review where it matters." },
        { name: "AI Agents & MCP", body: "Agents that act on live data, and MCP servers that let Claude, Cursor and VS Code call your tools." },
      ],
    },
    {
      title: "Full Stack",
      icon: "layers",
      items: [
        { name: "Full Stack Products", body: "Next.js and React on NestJS APIs and PostgreSQL, with auth, payments, admin and deployment." },
        { name: "APIs & System Design", body: "Typed APIs with validation, webhooks, job queues and live progress, built to grow." },
      ],
    },
    {
      title: "Speed & Tools",
      icon: "zap",
      items: [
        { name: "Performance & SEO", body: "Fast pages that search engines and AI assistants can read, from Core Web Vitals to structured data." },
        { name: "Developer Tools", body: "Open-source utilities, starter kits and desktop apps in Tauri and Electron." },
      ],
    },
  ],
  moreLine: "See every service at fabwaseem.com/services",
  statement: { lead: "One engineer for the whole path, interface to AI layer,", accent: "without hiring and managing a whole team." },
  // Counts from fabwaseem.com in December 2026; edit as they change.
  stats: [
    { value: "22", label: "Projects shipped" },
    { value: "79", label: "Guides published" },
    { value: "2,083", label: "Open-source icons" },
  ],
  stepsTitle: "How I work",
  steps: [
    { title: "A short call", body: "You describe the problem, your systems and the deadline." },
    { title: "A written scope", body: "What I’ll build, milestones and the estimate, before work starts." },
    { title: "Weekly progress", body: "Small working increments you can try, with an update each week." },
    { title: "Handover", body: "Documented code in your repo, on infrastructure you control." },
  ],
  cta: {
    title: "Let’s build what’s next.",
    body: "Send the problem and a rough timeline. I reply personally, usually within a day.",
    button: "Start a project",
  },
  stack: ["Next.js", "NestJS", "PostgreSQL", "MCP", "Node.js", "Python"],
  promise: "Your code, your repo, your infrastructure",
  contact: { website: "fabwaseem.com", email: "waseemaofficial@gmail.com", phone: "" },
  socials: { instagram: "", linkedin: "", x: "", github: "", youtube: "" },
  qr: { url: "", label: "Scan to start a project" },
  event: { title: "Free 30-minute strategy call", date: "Every Friday", time: "4–7 pm", place: "Online · Google Meet" },
}

export const BASE_STYLE: Style = {
  accent: "#65a30d",
  accent2: "#bef264",
  paper: "#f3f3f1",
  ink: "#0d0f12",
  headingFont: "urbanist",
  bodyFont: "urbanist",
  headingWeight: null,
  headingScale: 1,
  tracking: null,
  uppercase: false,
  roundness: 1,
  shadows: true,
  texture: "none",
  glow: "none",
  background: "template",
  photoShape: "template",
  photoRing: false,
  squircle: false,
}

/** Curated palettes offered in the Style panel. */
export const PALETTES: { name: string; accent: string; accent2: string; paper: string; ink: string }[] = [
  { name: "Lime", accent: "#65a30d", accent2: "#bef264", paper: "#f3f3f1", ink: "#0d0f12" },
  { name: "Volt", accent: "#cfff1a", accent2: "#111214", paper: "#f4f3ee", ink: "#111214" },
  { name: "Sun", accent: "#ffd600", accent2: "#111214", paper: "#fbfbfa", ink: "#121212" },
  { name: "Violet", accent: "#7c5cfc", accent2: "#c4b5fd", paper: "#f7f5ff", ink: "#15131f" },
  { name: "Grape", accent: "#8b7cf6", accent2: "#ff9f1c", paper: "#ffffff", ink: "#0f0f14" },
  { name: "Sky", accent: "#3ea6f2", accent2: "#ffb547", paper: "#f4faff", ink: "#0e1b2b" },
  { name: "Coral", accent: "#ff5a4e", accent2: "#ffd2c2", paper: "#fff8f5", ink: "#1d1210" },
  { name: "Emerald", accent: "#10b981", accent2: "#a7f3d0", paper: "#f3fbf7", ink: "#0b1a14" },
  { name: "Ocean", accent: "#0e7490", accent2: "#67e8f9", paper: "#f2f9fa", ink: "#0a1a1f" },
  { name: "Rose", accent: "#e11d74", accent2: "#fbcfe8", paper: "#fff6fa", ink: "#1f0d16" },
  { name: "Ember", accent: "#ea580c", accent2: "#fed7aa", paper: "#fffaf5", ink: "#1c120b" },
  { name: "Mono", accent: "#111214", accent2: "#d4d4d8", paper: "#fafafa", ink: "#111214" },
  { name: "Midnight", accent: "#a78bfa", accent2: "#22d3ee", paper: "#ffffff", ink: "#0b0b14" },
  { name: "Forest", accent: "#166534", accent2: "#facc15", paper: "#fbfaf5", ink: "#0f1a12" },
  { name: "Sand", accent: "#b45309", accent2: "#fde68a", paper: "#fdf8ef", ink: "#24170b" },
  { name: "Berry", accent: "#9333ea", accent2: "#f9a8d4", paper: "#fdf7ff", ink: "#1b0b24" },
  { name: "Cobalt", accent: "#2563eb", accent2: "#93c5fd", paper: "#f6f9ff", ink: "#0a1226" },
  { name: "Mint", accent: "#0d9488", accent2: "#ccfbf1", paper: "#f5fdfb", ink: "#062421" },
]

/** Fills fields an older save or a hand-edited file is missing. */
export function normalize(d: Design): Design {
  const base = createDesign(d.templateId)
  return {
    ...base,
    ...d,
    style: { ...base.style, ...d.style },
    content: {
      ...base.content,
      ...d.content,
      photo: { ...base.content.photo, ...d.content?.photo },
      socials: { ...base.content.socials, ...d.content?.socials },
      qr: { ...base.content.qr, ...d.content?.qr },
      event: { ...base.content.event, ...d.content?.event },
    },
    hidden: Array.isArray(d.hidden) ? d.hidden : [],
    overrides: d.overrides && typeof d.overrides === "object" ? d.overrides : {},
    elements: Array.isArray(d.elements) ? d.elements : [],
    pages: Array.isArray(d.pages) && d.pages.length > 1 ? d.pages.map(normalizePage) : undefined,
    pageIndex: Array.isArray(d.pages) && d.pages.length > 1 ? d.pageIndex : undefined,
    motion: d.motion && typeof d.motion === "object" ? d.motion : undefined,
    music: d.music && typeof d.music === "object" && d.music.bpm > 0 ? d.music : undefined,
    linked: d.linked && typeof d.linked === "object" && d.linked.sizes && d.linked.variants ? d.linked : undefined,
    folder: typeof d.folder === "string" && d.folder.trim() ? d.folder : undefined,
    tags: Array.isArray(d.tags) ? d.tags.filter((t): t is string => typeof t === "string") : undefined,
    starred: d.starred === true ? true : undefined,
    deletedAt: typeof d.deletedAt === "number" && d.deletedAt > 0 ? d.deletedAt : undefined,
  }
}

/** A parked page from an older save or a hand-edited file, with the fields it needs. */
function normalizePage(p: PageState): PageState {
  const base = createDesign(p.templateId)
  return {
    ...p,
    id: p.id || uid(),
    name: p.name || "Page",
    content: {
      ...base.content,
      ...p.content,
      photo: { ...base.content.photo, ...p.content?.photo },
      socials: { ...base.content.socials, ...p.content?.socials },
      qr: { ...base.content.qr, ...p.content?.qr },
      event: { ...base.content.event, ...p.content?.event },
    },
    hidden: Array.isArray(p.hidden) ? p.hidden : [],
    elements: Array.isArray(p.elements) ? p.elements : [],
    motion: p.motion && typeof p.motion === "object" ? p.motion : undefined,
  }
}

/** A new design from a template, with the sample copy and that template's look. A tree template's elements start in the design, so every part of it is movable and editable. A template's own sample words replace the shared copy on a fresh design only. */
export function createDesign(templateId = "editorial", name?: string): Design {
  const t = getTemplate(templateId)
  return {
    id: uid(),
    name: name ?? t.name,
    templateId: t.id,
    format: t.format ?? KINDS[t.kind].defaultFormat,
    style: { ...BASE_STYLE, ...t.style },
    content: structuredClone(t.sampleContent ? { ...SAMPLE_CONTENT, ...t.sampleContent } : SAMPLE_CONTENT),
    // QR starts off; one tap in Content turns it on.
    hidden: ["qr"],
    elements: t.tree ? cloneTree(t.tree) : [],
    updatedAt: Date.now(),
  }
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]))
  const ka = Object.keys(a as Record<string, unknown>)
  const kb = Object.keys(b as Record<string, unknown>)
  return ka.length === kb.length && ka.every((k) => deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
}

/**
 * True when the words are still sample words: the shared sample, or the
 * shared sample with one template's own sample words over it. Anything the
 * user typed makes this false, so switching templates never overwrites
 * their own words, but one industry template's sample gives way to the
 * next one's.
 */
export function isSampleContent(content: Content, samples: (Partial<Content> | undefined)[]): boolean {
  if (deepEqual(content, SAMPLE_CONTENT)) return true
  return samples.some((s) => s && deepEqual(content, { ...structuredClone(SAMPLE_CONTENT), ...s }))
}
