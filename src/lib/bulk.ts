import { uid, type Design } from "./design"
import { setPath } from "./editor"
import type { CanvasElement } from "./elements"
import { squashKey, substituteDesign } from "./variables"
import { getTemplate } from "@/templates/registry"

/**
 * Bulk create (Stage 6): one design becomes many, one per spreadsheet
 * row. The sheet comes from a CSV or XLSX file, or a Google Sheets link
 * the person can already open; everything is read in this browser and
 * nothing is uploaded. Columns map to the design's own fields, so a
 * certificate's name, course and date fill from the sheet, and every
 * row previews before anything exports.
 */

export type SheetData = {
  /** Column names from the first row, made unique and never blank. */
  headers: string[]
  /** One string array per data row, padded to the header count. */
  rows: string[][]
  /** Where it came from, for the panel to say: a file name, "Google Sheets", "Pasted text". */
  source: string
}

/** Headers made safe to show and key by: blanks named, repeats numbered. */
function tidyHeaders(raw: string[]): string[] {
  const seen = new Map<string, number>()
  return raw.map((h, i) => {
    const base = h.trim() || `Column ${i + 1}`
    const n = (seen.get(base.toLowerCase()) ?? 0) + 1
    seen.set(base.toLowerCase(), n)
    return n === 1 ? base : `${base} ${n}`
  })
}

function toSheet(grid: string[][], source: string): SheetData {
  const width = Math.max(0, ...grid.map((r) => r.length))
  const padded = grid.map((r) => Array.from({ length: width }, (_, i) => (r[i] ?? "").trim()))
  const [head, ...rest] = padded
  if (!head || width === 0) throw new Error("That sheet looks empty. It needs a header row and at least one row under it.")
  const rows = rest.filter((r) => r.some((c) => c !== ""))
  if (rows.length === 0) throw new Error("That sheet has headers but no rows under them.")
  return { headers: tidyHeaders(head), rows, source }
}

/** The delimiter a CSV most likely uses, from its first line. */
function sniffDelimiter(text: string): string {
  const line = text.split(/\r\n|\r|\n/, 1)[0] ?? ""
  let best = ","
  let bestCount = -1
  for (const d of [",", ";", "\t", "|"]) {
    let count = 0
    let quoted = false
    for (const ch of line) {
      if (ch === '"') quoted = !quoted
      else if (ch === d && !quoted) count++
    }
    if (count > bestCount) {
      best = d
      bestCount = count
    }
  }
  return best
}

/** Parses CSV (or TSV, or semicolon) text: quoted fields, escaped quotes, any line ending. */
export function parseCsv(text: string, source = "CSV"): SheetData {
  const clean = text.replace(/^\uFEFF/, "")
  const delim = sniffDelimiter(clean)
  const grid: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    if (quoted) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"'
          i++
        } else quoted = false
      } else cell += ch
    } else if (ch === '"' && cell === "") {
      quoted = true
    } else if (ch === delim) {
      row.push(cell)
      cell = ""
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && clean[i + 1] === "\n") i++
      row.push(cell)
      cell = ""
      grid.push(row)
      row = []
    } else cell += ch
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell)
    grid.push(row)
  }
  return toSheet(grid, source)
}

/* ───────────────────────── XLSX ─────────────────────────
 * An .xlsx is a zip of XML. The reader below takes the first sheet:
 * shared strings, inline strings, numbers, booleans and dates (a date
 * is a number with a date format, so the styles decide). No library:
 * fflate already unzips, and the XML shapes here are small and stable.
 */

const decodeXml = (s: string) =>
  s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")

/** The text of every <t> in a fragment, joined (rich text splits a cell into runs). */
const xmlText = (frag: string) =>
  [...frag.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => decodeXml(m[1])).join("")

const attr = (tag: string, name: string) => {
  const m = new RegExp(`\\b${name}="([^"]*)"`).exec(tag)
  return m ? decodeXml(m[1]) : undefined
}

/** Built-in Excel number formats that are dates or times. */
const DATE_FORMAT_IDS = new Set([14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 45, 46, 47, 50, 57])

/** A custom format code that reads as a date: y, d, or m next to a separator, outside quotes. */
function formatIsDate(code: string): boolean {
  const bare = code.replace(/"[^"]*"/g, "").replace(/\[[^\]]*\]/g, "")
  return /[yd]/i.test(bare) || /(^|[^a-z])m{1,4}[-/]/i.test(bare) || /[-/]m{1,4}([^a-z]|$)/i.test(bare) || /h{1,2}:m/i.test(bare)
}

/** Which style indexes hold dates, from xl/styles.xml. */
function dateStyles(stylesXml: string | undefined): Set<number> {
  const out = new Set<number>()
  if (!stylesXml) return out
  const custom = new Map<number, string>()
  for (const m of stylesXml.matchAll(/<numFmt\b[^>]*>/g)) {
    const id = Number(attr(m[0], "numFmtId"))
    const code = attr(m[0], "formatCode")
    if (Number.isFinite(id) && code) custom.set(id, code)
  }
  const xfs = /<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(stylesXml)?.[1] ?? ""
  ;[...xfs.matchAll(/<xf\b[^>]*>/g)].forEach((m, i) => {
    const id = Number(attr(m[0], "numFmtId") ?? 0)
    if (DATE_FORMAT_IDS.has(id) || (custom.has(id) && formatIsDate(custom.get(id)!))) out.add(i)
  })
  return out
}

/** An Excel serial date as text: 2026-12-13, with the time when there is one. */
function serialToText(serial: number): string {
  // Excel counts from 1899-12-30, which absorbs its 1900 leap-year bug
  // for every date after February 1900.
  const ms = Math.round((serial - 25569) * 86_400_000)
  const d = new Date(ms)
  if (Number.isNaN(d.getTime())) return String(serial)
  const date = d.toISOString().slice(0, 10)
  const time = d.toISOString().slice(11, 16)
  return time === "00:00" ? date : `${date} ${time}`
}

/** A number cell as text, without a trailing .0 the sheet never showed. */
function numberToText(raw: string): string {
  const n = Number(raw)
  if (!Number.isFinite(n)) return raw
  return Number.isInteger(n) && Math.abs(n) < 1e15 ? String(n) : String(Math.round(n * 1e10) / 1e10)
}

/** Reads the first sheet of an .xlsx file. */
export async function parseXlsx(bytes: Uint8Array, source = "Excel file"): Promise<SheetData> {
  const { unzipSync, strFromU8 } = await import("fflate")
  let files: Record<string, Uint8Array>
  try {
    files = unzipSync(bytes)
  } catch {
    throw new Error("That file could not be read as an Excel workbook. Save it as .xlsx or CSV and try again.")
  }
  const read = (name: string) => (files[name] ? strFromU8(files[name]) : undefined)

  // The first sheet, through the workbook's relationships.
  let sheetPath = "xl/worksheets/sheet1.xml"
  const workbook = read("xl/workbook.xml")
  const rels = read("xl/_rels/workbook.xml.rels")
  if (workbook && rels) {
    const first = /<sheet\b[^>]*>/.exec(workbook)?.[0]
    const rid = first && (attr(first, "r:id") ?? attr(first, "id"))
    if (rid) {
      for (const m of rels.matchAll(/<Relationship\b[^>]*>/g)) {
        if (attr(m[0], "Id") === rid) {
          const target = (attr(m[0], "Target") ?? "").replace(/^\//, "")
          sheetPath = target.startsWith("xl/") ? target : `xl/${target}`
        }
      }
    }
  }
  const sheetXml = read(sheetPath)
  if (!sheetXml) throw new Error("That workbook has no readable sheet. Save it as .xlsx or CSV and try again.")

  const shared: string[] = []
  const sharedXml = read("xl/sharedStrings.xml")
  if (sharedXml) for (const m of sharedXml.matchAll(/<si>([\s\S]*?)<\/si>/g)) shared.push(xmlText(m[1]))
  const dates = dateStyles(read("xl/styles.xml"))

  const colOf = (ref: string) => {
    let n = 0
    for (const ch of ref) {
      if (ch < "A" || ch > "Z") break
      n = n * 26 + (ch.charCodeAt(0) - 64)
    }
    return n - 1
  }

  const grid: string[][] = []
  for (const rowMatch of sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const cells: string[] = []
    let nextCol = 0
    for (const cellMatch of rowMatch[1].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>|<c\b([^>]*)\/>/g)) {
      const tag = cellMatch[1] ?? cellMatch[3] ?? ""
      const inner = cellMatch[2] ?? ""
      const ref = attr(tag, "r")
      const col = ref ? colOf(ref) : nextCol
      nextCol = col + 1
      const type = attr(tag, "t") ?? "n"
      const style = Number(attr(tag, "s") ?? -1)
      const v = /<v>([\s\S]*?)<\/v>/.exec(inner)?.[1]
      let text = ""
      if (type === "s" && v != null) text = shared[Number(v)] ?? ""
      else if (type === "inlineStr") text = xmlText(inner)
      else if (type === "str") text = v != null ? decodeXml(v) : ""
      else if (type === "b") text = v === "1" ? "TRUE" : v === "0" ? "FALSE" : ""
      else if (type === "e") text = ""
      else if (v != null) text = dates.has(style) ? serialToText(Number(v)) : numberToText(v)
      cells[col] = text
    }
    grid.push(cells)
  }
  return toSheet(grid, source)
}

/* ───────────────────── Google Sheets ───────────────────── */

/**
 * The CSV export address for a Google Sheets link, or null when the
 * link is not one. Works for a sheet shared by link, and for one
 * published to the web. No key and no sign-in: the link the person
 * pastes is the permission, and a private sheet simply refuses.
 */
export function googleSheetsCsvUrl(input: string): string | null {
  const text = input.trim()
  const published = /docs\.google\.com\/spreadsheets\/d\/e\/([\w-]+)/.exec(text)
  if (published) {
    const gid = /[?&#]gid=(\d+)/.exec(text)?.[1]
    return `https://docs.google.com/spreadsheets/d/e/${published[1]}/pub?output=csv${gid ? `&gid=${gid}` : ""}`
  }
  const normal = /docs\.google\.com\/spreadsheets\/d\/([\w-]+)/.exec(text)
  if (!normal) return null
  const gid = /[?&#]gid=(\d+)/.exec(text)?.[1]
  return `https://docs.google.com/spreadsheets/d/${normal[1]}/export?format=csv${gid ? `&gid=${gid}` : ""}`
}

/** Fetches a Google Sheet as CSV through its export link. */
export async function fetchGoogleSheet(input: string): Promise<SheetData> {
  const url = googleSheetsCsvUrl(input)
  if (!url) throw new Error("That does not look like a Google Sheets link. Paste the link from Share, or download the sheet as CSV.")
  let res: Response
  try {
    res = await fetch(url)
  } catch {
    throw new Error("The sheet could not be reached. Check the connection, or download it as CSV and add the file.")
  }
  const body = await res.text()
  if (!res.ok || /^\s*<!doctype html/i.test(body)) {
    throw new Error("Google would not share that sheet. Set its sharing to “Anyone with the link”, or download it as CSV and add the file.")
  }
  return parseCsv(body, "Google Sheets")
}

/* ───────────────────── Mapping columns ───────────────────── */

/** A place a column can land: a content path, or a bulk-only target. */
export type BulkTarget = { id: string; label: string; group: string }

/** The design fields a column can fill. */
export const BULK_TARGETS: BulkTarget[] = [
  { id: "__photo", label: "Photo (URL or file name)", group: "Photo & logo" },
  { id: "brand.logo", label: "Logo (URL or file name)", group: "Photo & logo" },
  { id: "headline.lead", label: "Headline", group: "Main words" },
  { id: "headline.accent", label: "Headline accent", group: "Main words" },
  { id: "lede", label: "Intro", group: "Main words" },
  { id: "badge", label: "Badge", group: "Main words" },
  { id: "greeting.title", label: "Greeting / name", group: "Main words" },
  { id: "greeting.subtitle", label: "Greeting line", group: "Main words" },
  { id: "statement.lead", label: "Statement", group: "Main words" },
  { id: "statement.accent", label: "Statement ending", group: "Main words" },
  { id: "cta.title", label: "Call to action", group: "Main words" },
  { id: "cta.body", label: "Call-to-action text", group: "Main words" },
  { id: "cta.button", label: "Button", group: "Main words" },
  { id: "promise", label: "Promise line", group: "Main words" },
  { id: "areasTitle", label: "Services title", group: "Main words" },
  { id: "stepsTitle", label: "Steps title", group: "Main words" },
  { id: "moreLine", label: "Footnote", group: "Main words" },
  { id: "brand.name", label: "Brand name", group: "Brand" },
  { id: "brand.role", label: "Tagline", group: "Brand" },
  { id: "event.title", label: "Event title", group: "Event" },
  { id: "event.date", label: "Date", group: "Event" },
  { id: "event.time", label: "Time", group: "Event" },
  { id: "event.place", label: "Place", group: "Event" },
  { id: "contact.website", label: "Website", group: "Contact" },
  { id: "contact.email", label: "Email", group: "Contact" },
  { id: "contact.phone", label: "Phone", group: "Contact" },
  { id: "qr.url", label: "QR link", group: "Contact" },
  { id: "qr.label", label: "QR caption", group: "Contact" },
  { id: "socials.instagram", label: "Instagram", group: "Contact" },
  { id: "socials.linkedin", label: "LinkedIn", group: "Contact" },
  { id: "socials.x", label: "X", group: "Contact" },
  { id: "socials.github", label: "GitHub", group: "Contact" },
  { id: "socials.youtube", label: "YouTube", group: "Contact" },
  { id: "stats.0.value", label: "Number 1", group: "Numbers & steps" },
  { id: "stats.0.label", label: "Number 1 label", group: "Numbers & steps" },
  { id: "stats.1.value", label: "Number 2", group: "Numbers & steps" },
  { id: "stats.1.label", label: "Number 2 label", group: "Numbers & steps" },
  { id: "stats.2.value", label: "Number 3", group: "Numbers & steps" },
  { id: "stats.2.label", label: "Number 3 label", group: "Numbers & steps" },
  { id: "steps.0.title", label: "Step 1", group: "Numbers & steps" },
  { id: "steps.0.body", label: "Step 1 text", group: "Numbers & steps" },
  { id: "steps.1.title", label: "Step 2", group: "Numbers & steps" },
  { id: "steps.1.body", label: "Step 2 text", group: "Numbers & steps" },
  { id: "__name", label: "File name", group: "File" },
]

/** Header spellings that land on a target without being asked. Keys are squashed: lowercase, letters and digits only. */
const SYNONYMS: Record<string, string> = {
  name: "greeting.title",
  fullname: "greeting.title",
  recipient: "greeting.title",
  attendee: "greeting.title",
  guest: "greeting.title",
  person: "greeting.title",
  student: "greeting.title",
  customer: "greeting.title",
  member: "greeting.title",
  subtitle: "greeting.subtitle",
  role: "greeting.subtitle",
  job: "greeting.subtitle",
  jobtitle: "greeting.subtitle",
  position: "greeting.subtitle",
  title: "headline.lead",
  headline: "headline.lead",
  heading: "headline.lead",
  product: "headline.lead",
  item: "headline.lead",
  accent: "headline.accent",
  description: "lede",
  intro: "lede",
  details: "lede",
  about: "lede",
  body: "lede",
  text: "lede",
  badge: "badge",
  category: "badge",
  type: "badge",
  course: "badge",
  programme: "badge",
  program: "badge",
  award: "badge",
  seat: "badge",
  ticket: "badge",
  brand: "brand.name",
  company: "brand.name",
  organisation: "brand.name",
  organization: "brand.name",
  school: "brand.name",
  academy: "brand.name",
  business: "brand.name",
  issuer: "brand.name",
  tagline: "brand.role",
  date: "event.date",
  time: "event.time",
  place: "event.place",
  venue: "event.place",
  location: "event.place",
  city: "event.place",
  event: "event.title",
  eventtitle: "event.title",
  email: "contact.email",
  phone: "contact.phone",
  mobile: "contact.phone",
  tel: "contact.phone",
  whatsapp: "contact.phone",
  website: "contact.website",
  site: "contact.website",
  url: "contact.website",
  link: "contact.website",
  web: "contact.website",
  qr: "qr.url",
  qrlink: "qr.url",
  qrurl: "qr.url",
  checkin: "qr.url",
  qrcaption: "qr.label",
  instagram: "socials.instagram",
  linkedin: "socials.linkedin",
  price: "stats.0.value",
  amount: "stats.0.value",
  cost: "stats.0.value",
  value: "stats.0.value",
  button: "cta.button",
  cta: "cta.button",
  photo: "__photo",
  image: "__photo",
  picture: "__photo",
  avatar: "__photo",
  headshot: "__photo",
  portrait: "__photo",
  logo: "brand.logo",
  filename: "__name",
  file: "__name",
}



/** Column index → target id. An absent entry means the column is ignored. */
export type BulkMapping = Record<number, string>

/**
 * The mapping a sheet starts with: a column lands where its header
 * says, by synonym or by matching a target's label. Each target takes
 * one column; the first claim wins and the rest stay unmapped for the
 * person to place.
 */
/** The sample sheet a bulk template hands out: its field labels as headers, one example row. */
export function sampleSheetCsv(fields: { label: string; sample: string }[]): string {
  const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v)
  return `${fields.map((f) => cell(f.label)).join(",")}\n${fields.map((f) => cell(f.sample)).join(",")}\n`
}

export function autoMap(headers: string[], targets: BulkTarget[] = BULK_TARGETS): BulkMapping {
  const byLabel = new Map(targets.map((t) => [squashKey(t.label), t.id]))
  const known = new Set(targets.map((t) => t.id))
  const mapping: BulkMapping = {}
  const used = new Set<string>()
  headers.forEach((header, i) => {
    const key = squashKey(header)
    const target = byLabel.get(key) ?? SYNONYMS[key]
    if (target && known.has(target) && !used.has(target)) {
      mapping[i] = target
      used.add(target)
    }
  })
  return mapping
}

export type BulkOptions = {
  /** Shrink mapped text that outgrows its box, instead of letting it spill. Default on in the panel. */
  fitText?: boolean
  /** The row's values for {variables} and {#if} sections in the design's words. */
  variables?: Record<string, string>
  /** Columns whose empty cell hides what they fill: the bound elements and their section. */
  hideWhenEmpty?: number[]
}

/** The switchable section a target belongs to, for hide-when-empty. */
const SECTION_FOR_TARGET: Record<string, string> = {
  badge: "badge",
  areasTitle: "areas",
  stepsTitle: "steps",
  __photo: "photo",
}
const sectionFor = (target: string) =>
  SECTION_FOR_TARGET[target] ??
  (target.startsWith("greeting.")
    ? "greeting"
    : target.startsWith("event.")
      ? "event"
      : target.startsWith("qr.")
        ? "qr"
        : target.startsWith("cta.")
          ? "cta"
          : target.startsWith("statement.")
            ? "statement"
            : target.startsWith("contact.")
              ? "contact"
              : target.startsWith("socials.")
                ? "socials"
                : target.startsWith("stats.")
                  ? "stats"
                  : target.startsWith("steps.")
                    ? "steps"
                    : undefined)

/**
 * One row as a design: the open design with the mapped columns written
 * into its fields. A mapped QR link switches the QR section on, so each
 * row carries its own code. A photo column sets the design's photo
 * (prepareSheetImages turns URLs and file names into data URLs first).
 * With fitText, text bound to a mapped field shrinks to its box when a
 * long value lands in it. The parked pages of a multi-page design keep
 * their own words; the row fills the page being edited.
 */
export function applyRow(design: Design, row: string[], mapping: BulkMapping, opts: BulkOptions = {}): Design {
  const d = structuredClone(design)
  d.id = uid()
  const mappedPaths = new Set<string>()
  for (const [col, target] of Object.entries(mapping)) {
    const value = row[Number(col)] ?? ""
    if (target === "__name") {
      if (value) d.name = value
    } else if (target === "__photo") {
      if (value) d.content.photo = { ...d.content.photo, src: value, adjustedSrc: undefined, aiGenerated: undefined }
    } else {
      setPath(d.content, target, value)
      mappedPaths.add(target)
      if (target === "qr.url" && value) d.hidden = d.hidden.filter((h) => h !== "qr")
    }
  }
  if (opts.fitText) {
    const walk = (els: CanvasElement[]) => {
      for (const el of els) {
        const grows = (el.binding && mappedPaths.has(el.binding)) || el.text?.includes("{")
        if (el.type === "text" && grows) {
          el.style = { ...el.style, layout: { ...el.style?.layout, fit: el.style?.layout?.fit ?? "shrink" } }
        }
        if (el.children) walk(el.children)
      }
    }
    walk(d.elements)
  }
  if (opts.hideWhenEmpty?.length) {
    for (const col of opts.hideWhenEmpty) {
      const target = mapping[col]
      if (!target || (row[col] ?? "").trim() !== "") continue
      const section = sectionFor(target)
      if (section && !d.hidden.includes(section)) d.hidden = [...d.hidden, section]
      const walk = (els: CanvasElement[]) => {
        for (const el of els) {
          if (el.binding === target) el.hidden = true
          if (el.children) walk(el.children)
        }
      }
      walk(d.elements)
    }
  }
  if (opts.variables) substituteDesign(d, opts.variables)
  return d
}

/** Every row as a design, in sheet order. */
export const rowDesigns = (design: Design, sheet: SheetData, mapping: BulkMapping, opts: BulkOptions = {}): Design[] =>
  sheet.rows.map((row) => applyRow(design, row, mapping, opts))

/** True when the design can show a QR code: a QR element, or a template with a QR section. */
export function designHasQr(design: Design): boolean {
  const walk = (els: CanvasElement[]): boolean => els.some((el) => el.type === "qr" || (el.children ? walk(el.children) : false))
  return walk(design.elements) || getTemplate(design.templateId).sections.includes("qr")
}

/* ───────────────────── Images in the sheet ───────────────────── */

/** Targets whose cells hold an image: a URL, a data URL, or a file name to match against added files. */
export const IMAGE_TARGETS = new Set(["__photo", "brand.logo"])

/** Columns mapped to an image target. */
export const imageColumns = (mapping: BulkMapping): number[] =>
  Object.entries(mapping)
    .filter(([, target]) => IMAGE_TARGETS.has(target))
    .map(([col]) => Number(col))

export type ImageProblem = { row: number; header: string; value: string; reason: string }

/** Fetches an image URL into a data URL, downscaled like an upload. */
async function fetchImageDataUrl(url: string): Promise<string> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`the server answered ${res.status}`)
  const blob = await res.blob()
  if (!blob.type.startsWith("image/")) throw new Error("that link is not an image")
  const { imageToDataUrl } = await import("./images")
  return imageToDataUrl(blob)
}

/**
 * Turns image cells into data URLs the design can hold: a URL is
 * fetched (once per address, however many rows use it), a file name is
 * matched against the image files the person added, and a data URL
 * passes through. A cell that cannot be resolved becomes empty, so the
 * placeholder stays, and is reported with its row so nothing fails
 * silently. The sheet itself is not changed; a prepared copy comes back.
 */
export async function prepareSheetImages(
  sheet: SheetData,
  mapping: BulkMapping,
  files: Map<string, string>,
  fetchImage: (url: string) => Promise<string> = fetchImageDataUrl,
): Promise<{ sheet: SheetData; problems: ImageProblem[] }> {
  const cols = imageColumns(mapping)
  if (cols.length === 0) return { sheet, problems: [] }
  const problems: ImageProblem[] = []
  const cache = new Map<string, Promise<string>>()
  const rows: string[][] = []
  for (const [r, row] of sheet.rows.entries()) {
    const next = [...row]
    for (const col of cols) {
      const value = (row[col] ?? "").trim()
      if (!value || value.startsWith("data:")) continue
      if (/^https?:\/\//i.test(value)) {
        try {
          if (!cache.has(value)) cache.set(value, fetchImage(value))
          next[col] = await cache.get(value)!
        } catch (e) {
          next[col] = ""
          problems.push({
            row: r + 1,
            header: sheet.headers[col],
            value,
            reason: `could not be fetched (${e instanceof Error ? e.message : "network error"}); the placeholder stays`,
          })
        }
      } else {
        const name = value.split(/[\\/]/).pop()!.toLowerCase()
        const found = files.get(name)
        if (found) next[col] = found
        else {
          next[col] = ""
          problems.push({ row: r + 1, header: sheet.headers[col], value, reason: "was not among the added image files; the placeholder stays" })
        }
      }
    }
    rows.push(next)
  }
  return { sheet: { ...sheet, rows }, problems }
}
