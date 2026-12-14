/**
 * Motion (Stage 7): how elements and pages enter, with presets and
 * timing. Everything here is pure maths shared by the preview and the
 * exporters, so what plays is what exports. Times are seconds from the
 * start of the page an element sits on.
 */

export type EnterPreset = "fade" | "rise" | "pop" | "typewriter" | "wipe"

export type EaseName = "linear" | "ease-out" | "ease-in-out" | "back-out"

/** One element entering its page. */
export type ElementAnimation = {
  preset: EnterPreset
  /** Seconds after the page starts before the element enters. */
  delay: number
  /** Seconds the enter takes. */
  duration: number
  ease?: EaseName
}

/** The page as a whole entering. Typewriter is for words, not pages. */
export type PageEnter = {
  preset: Exclude<EnterPreset, "typewriter">
  duration: number
  ease?: EaseName
}

/** How a page arrives from the one before it. */
export type TransitionKind = "none" | "fade" | "slide" | "slide-up" | "wipe"

/** A page's motion settings: how it enters, how long it stays, how it arrives. */
export type PageMotion = {
  enter?: PageEnter
  /** Seconds the page stays on screen. Unset means the default below. */
  duration?: number
  /** How this page arrives from the one before it. The first page ignores it. */
  transition?: TransitionKind
  /** Seconds the transition takes, at the start of this page. */
  transitionDuration?: number
}

export const TRANSITIONS: { id: TransitionKind; label: string; hint: string }[] = [
  { id: "none", label: "Cut", hint: "Straight to the next page" },
  { id: "fade", label: "Fade", hint: "One page dissolves into the next" },
  { id: "slide", label: "Slide", hint: "The next page pushes in from the right" },
  { id: "slide-up", label: "Slide up", hint: "The next page pushes up from below" },
  { id: "wipe", label: "Wipe", hint: "The next page reveals left to right" },
]

/** The transition a page uses when nothing is picked. */
export const DEFAULT_TRANSITION: TransitionKind = "fade"
export const DEFAULT_TRANSITION_DURATION = 0.5

export const ENTER_PRESETS: { id: EnterPreset; label: string; hint: string; duration: number; ease: EaseName }[] = [
  { id: "fade", label: "Fade", hint: "Fades in where it sits", duration: 0.6, ease: "ease-out" },
  { id: "rise", label: "Rise", hint: "Floats up into place", duration: 0.7, ease: "ease-out" },
  { id: "pop", label: "Pop", hint: "Springs in with a bounce", duration: 0.55, ease: "back-out" },
  { id: "typewriter", label: "Typewriter", hint: "Words appear letter by letter", duration: 1.4, ease: "linear" },
  { id: "wipe", label: "Wipe", hint: "Reveals left to right", duration: 0.8, ease: "ease-out" },
]

export const EASES: { id: EaseName; label: string }[] = [
  { id: "linear", label: "Steady" },
  { id: "ease-out", label: "Smooth out" },
  { id: "ease-in-out", label: "Smooth both" },
  { id: "back-out", label: "Springy" },
]

const easeFn: Record<EaseName, (p: number) => number> = {
  linear: (p) => p,
  "ease-out": (p) => 1 - Math.pow(1 - p, 3),
  "ease-in-out": (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  "back-out": (p) => {
    const c = 1.70158
    const q = p - 1
    return 1 + (c + 1) * q * q * q + c * q * q
  },
}

/** Runs an ease over a 0–1 progress. */
export const ease = (name: EaseName | undefined, p: number) => easeFn[name ?? "ease-out"](Math.min(1, Math.max(0, p)))

/** A fresh animation for a preset, with that preset's own timing. */
export function defaultAnimation(preset: EnterPreset, delay = 0): ElementAnimation {
  const p = ENTER_PRESETS.find((x) => x.id === preset)!
  return { preset, delay, duration: p.duration, ease: p.ease }
}

/** When an element has finished entering, in page seconds. */
export const animationEnd = (a: ElementAnimation) => a.delay + a.duration

/**
 * Where an entering element is at page time t. The preview and the
 * exporters draw from this one description: opacity, a vertical shift
 * in layout px, a scale around the element's centre, how much of its
 * width is revealed (wipe) and how much of its text is typed
 * (typewriter). Before the delay the element is not there at all;
 * after the enter it sits settled.
 */
export type EnterState = {
  opacity: number
  dy: number
  scale: number
  reveal: number
  chars: number
  done: boolean
}

const SETTLED: EnterState = { opacity: 1, dy: 0, scale: 1, reveal: 1, chars: 1, done: true }
const WAITING: EnterState = { opacity: 0, dy: 0, scale: 1, reveal: 0, chars: 0, done: false }

/** How far a rising element travels, in layout px. */
export const RISE_PX = 72

export function enterState(a: ElementAnimation, t: number): EnterState {
  if (t < a.delay) return WAITING
  const p = a.duration <= 0 ? 1 : Math.min(1, (t - a.delay) / a.duration)
  if (p >= 1) return SETTLED
  const e = ease(a.ease, p)
  switch (a.preset) {
    case "fade":
      return { ...SETTLED, opacity: e, done: false }
    case "rise":
      return { ...SETTLED, opacity: e, dy: (1 - e) * RISE_PX, done: false }
    case "pop":
      // The spring ease overshoots past 1, so the scale settles back.
      return { ...SETTLED, opacity: Math.min(1, p * 2.5), scale: 0.4 + 0.6 * e, done: false }
    case "wipe":
      return { ...SETTLED, reveal: e, done: false }
    case "typewriter":
      return { ...SETTLED, chars: e, done: false }
  }
}

/** Where the page as a whole is at page time t, entering. */
export function pageEnterState(enter: PageEnter | undefined, t: number): EnterState {
  if (!enter) return SETTLED
  return enterState({ preset: enter.preset, delay: 0, duration: enter.duration, ease: enter.ease }, t)
}

/**
 * How long a page plays when nothing says otherwise: long enough for
 * every element to enter and rest a moment, never under three seconds.
 */
export function defaultPageDuration(animations: ElementAnimation[], enter?: PageEnter): number {
  const last = Math.max(0, enter?.duration ?? 0, ...animations.map(animationEnd))
  return Math.max(3, Math.ceil((last + 0.6) * 10) / 10)
}

/**
 * Where the outgoing and incoming pages are during a transition.
 * Shifts are fractions of the page's width or height, so the same
 * state draws at any export size.
 */
export type TransitionState = {
  outOpacity: number
  outDx: number
  outDy: number
  inOpacity: number
  inDx: number
  inDy: number
  /** Fraction of the incoming page revealed (wipe); 1 otherwise. */
  inReveal: number
}

export function transitionState(kind: TransitionKind, p: number): TransitionState {
  const e = ease("ease-in-out", p)
  const base: TransitionState = { outOpacity: 1, outDx: 0, outDy: 0, inOpacity: 1, inDx: 0, inDy: 0, inReveal: 1 }
  switch (kind) {
    case "none":
      return base
    case "fade":
      return { ...base, inOpacity: e }
    case "slide":
      return { ...base, outDx: e === 0 ? 0 : -e, inDx: 1 - e }
    case "slide-up":
      return { ...base, outDy: e === 0 ? 0 : -e, inDy: 1 - e }
    case "wipe":
      return { ...base, inReveal: e }
  }
}

/** Page start times and the story's whole length, from page durations. */
export function storyTiming(durations: number[]): { starts: number[]; total: number } {
  const starts: number[] = []
  let at = 0
  for (const d of durations) {
    starts.push(at)
    at += d
  }
  return { starts, total: at }
}

/** Which page story time t falls on, and how far into it. */
export function pageAtTime(durations: number[], t: number): { index: number; local: number } {
  const { starts, total } = storyTiming(durations)
  const clamped = Math.min(Math.max(t, 0), Math.max(0, total - 0.0001))
  let index = 0
  for (let i = 0; i < durations.length; i++) {
    if (clamped >= starts[i]) index = i
  }
  return { index, local: clamped - starts[index] }
}

/** Seconds as the panel shows them: "0.6s", "3s". */
export const secondsLabel = (s: number) => `${Math.round(s * 100) / 100}s`

/**
 * The story's background music: a built-in generated loop (rendered
 * on demand, so only its id is kept) or the person's own audio file.
 * Volume and fades shape it under the whole story; the tempo drives
 * the beat-synced cut.
 */
export type DesignMusic = {
  kind: "loop" | "file"
  /** Built-in loop id, when kind is "loop". */
  loopId?: string
  name: string
  /** The audio file as a data URL, when kind is "file". */
  src?: string
  bpm: number
  volume: number
  fadeIn: number
  fadeOut: number
}
