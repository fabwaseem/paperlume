/**
 * The design review assistant (Stage 5): a score before export, and
 * tips that make the design more readable. Most of it runs in this
 * browser from the design itself: contrast, hierarchy, empty fields,
 * too many fonts, a missing photo. The rendered page is checked too,
 * through the same preflight the export runs, so it only flags what
 * is actually on the page. Every fix is one undo step, and the score
 * is a guide, not a gate: nothing here blocks the export.
 */

import type { Design } from "./design"
import type { ExportType } from "./exporter"
import { contrastRatio, labelFor, parseColor, runPreflight, type PreflightIssue } from "./preflight"

export type ReviewIssue = {
  severity: "high" | "medium" | "low"
  title: string
  detail: string
  /** A fix the panel can offer, or nothing when the person has to decide. */
  fix?: { label: string; apply: (d: Design) => void }
}

export type ReviewResult = {
  /** 0 to 100. */
  score: number
  issues: ReviewIssue[]
  praise: string[]
}

/** WCAG AA for normal text. */
const MIN_CONTRAST = 4.5
/** A headline longer than this is doing too much work. */
const LONG_HEADLINE = 80

function contrastOf(fg: string, bg: string): number | null {
  const a = parseColor(fg)
  const b = parseColor(bg)
  if (!a || !b) return null
  return contrastRatio(a, b)
}

/** The design's own checks, from the model alone. */
export function reviewModel(design: Design): ReviewResult {
  const issues: ReviewIssue[] = []
  const praise: string[] = []
  const s = design.style

  const inkOnPaper = contrastOf(s.ink, s.paper)
  if (inkOnPaper !== null && inkOnPaper < MIN_CONTRAST) {
    issues.push({
      severity: "high",
      title: "Text is hard to read",
      detail: `The main text is ${inkOnPaper.toFixed(1)}:1 against the page. Text this size needs at least ${MIN_CONTRAST}:1.`,
      fix: {
        label: "Use dark text on a light page",
        apply: (d) => {
          d.style.ink = "#111214"
          d.style.paper = "#ffffff"
        },
      },
    })
  } else if (inkOnPaper !== null) {
    praise.push(`Text contrast is strong (${inkOnPaper.toFixed(1)}:1).`)
  }

  const accentOnPaper = contrastOf(s.accent, s.paper)
  if (accentOnPaper !== null && accentOnPaper < 3) {
    issues.push({
      severity: "medium",
      title: "The accent colour is faint on the page",
      detail: `It is ${accentOnPaper.toFixed(1)}:1 against the page, so anything written in it is hard to read.`,
      fix: {
        label: "Darken the accent",
        apply: (d) => {
          d.style.accent = "#166534"
        },
      },
    })
  }

  const headline = `${design.content.headline.lead} ${design.content.headline.accent}`.trim()
  if (!headline) {
    issues.push({ severity: "high", title: "The headline is empty", detail: "A design with no headline says nothing at a glance. Write one, or hide the headline." })
  } else if (headline.length > LONG_HEADLINE) {
    issues.push({
      severity: "medium",
      title: "The headline is long",
      detail: `${headline.length} characters. Short headlines are read; long ones are skipped.`,
      fix: {
        label: "Keep the first sentence",
        apply: (d) => {
          const first = d.content.headline.lead.match(/^[^.!?]+[.!?]?/)
          if (first) d.content.headline.lead = first[0].trim()
        },
      },
    })
  } else {
    praise.push("The headline is short and clear.")
  }

  if (!design.content.lede.trim() && !design.content.cta.title.trim()) {
    issues.push({ severity: "low", title: "No intro or call to action", detail: "The design says what it is but never says what to do next." })
  }

  if (!design.content.photo.src && !design.content.photo.adjustedSrc) {
    issues.push({ severity: "low", title: "No photo yet", detail: "The placeholder art exports in its place. Add a photo from the Photo panel, or generate one in Smart help." })
  }

  const fonts = new Set<string>()
  fonts.add(s.headingFont)
  fonts.add(s.bodyFont)
  if (design.style.textStyles) for (const def of Object.values(design.style.textStyles)) if (def.font) fonts.add(def.font)
  if (fonts.size > 2) {
    issues.push({
      severity: "low",
      title: `${fonts.size} fonts in one design`,
      detail: "Two typefaces are plenty. A third rarely adds anything.",
      fix: {
        label: "Use the heading font everywhere",
        apply: (d) => {
          d.style.bodyFont = d.style.headingFont
          if (d.style.textStyles) for (const def of Object.values(d.style.textStyles)) def.font = d.style.headingFont
        },
      },
    })
  } else {
    praise.push("The type is kept to one or two fonts.")
  }

  const score = Math.max(0, 100 - issues.reduce((n, i) => n + (i.severity === "high" ? 15 : i.severity === "medium" ? 8 : 3), 0))
  return { score, issues, praise }
}

/** A preflight warning as a review issue. */
function fromPreflight(issue: PreflightIssue): ReviewIssue {
  return {
    severity: issue.level === "warn" ? "medium" : "low",
    title: issue.title,
    detail: issue.detail,
  }
}

/**
 * The full review: the model's own checks plus the export preflight,
 * so it covers what is actually on the page. The score is shared with
 * the Export dialog, which shows it before the export runs.
 */
export async function reviewDesign(
  design: Design,
  node: HTMLElement | null,
  o: { type: ExportType; width: number; bleed: boolean } = { type: "png", width: 1200, bleed: false },
): Promise<ReviewResult> {
  const model = reviewModel(design)
  if (!node) return model
  const preflight = await runPreflight(design, node, o)
  const seen = new Set(model.issues.map((i) => i.title))
  const extra = preflight
    .map(fromPreflight)
    .filter((i) => !seen.has(i.title))
    // The model's own contrast check already covers faint text; the
    // preflight adds the field-by-field view, not a second copy.
    .filter((i) => !i.title.endsWith("is hard to read") || !model.issues.some((m) => m.title === "Text is hard to read"))
  const issues = [...model.issues, ...extra]
  const score = Math.max(0, 100 - issues.reduce((n, i) => n + (i.severity === "high" ? 15 : i.severity === "medium" ? 8 : 3), 0))
  return { score, issues, praise: model.praise }
}

/** A readable label for a content path, for the review list. */
export const reviewLabel = labelFor
