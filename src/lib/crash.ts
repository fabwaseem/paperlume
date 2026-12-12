/**
 * Crash reports, kept private by design. A report holds the error, the app
 * version, the time, the page, and the browser: nothing about the designs,
 * nothing from them, nothing about the person. Nothing leaves this browser
 * on its own: the report is copied by the person, or kept in a small
 * on-device log they opted into. There is no reporting endpoint.
 */

import { dbDelete, dbGet, dbPut } from "./db"
import { APP_VERSION } from "./version"

export type CrashRecord = {
  id: string
  at: number
  name: string
  message: string
  stack?: string
  componentStack?: string
  url: string
}

const LOG_KEY = "crash-log"
const ENABLED_KEY = "crash-log-enabled"
const LOG_LIMIT = 5
/** A second record of the same crash, this soon after, is the same crash. */
const DUPLICATE_WINDOW_MS = 60_000

function parts(error: unknown) {
  if (error instanceof Error) return { name: error.name || "Error", message: error.message || "Unknown error", stack: error.stack }
  const message = String(error ?? "Unknown error")
  return { name: "Error", message, stack: undefined }
}

export function toCrashRecord(error: unknown, componentStack?: string): CrashRecord {
  const p = parts(error)
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    at: Date.now(),
    name: p.name,
    message: p.message,
    stack: p.stack,
    componentStack,
    url: typeof location !== "undefined" ? location.pathname : "/",
  }
}

/** The same text whether it is copied fresh or from the log. */
export function reportFromRecord(r: CrashRecord): string {
  const lines = [
    "Paperlume debug info",
    `App version: ${APP_VERSION}`,
    `Time: ${new Date(r.at).toISOString()}`,
    `Page: ${r.url}`,
    typeof navigator !== "undefined" ? `Browser: ${navigator.userAgent}` : "Browser: unknown",
    `Error: ${r.name}: ${r.message}`,
  ]
  if (r.stack) lines.push(`Stack:\n${r.stack}`)
  if (r.componentStack) lines.push(`Component stack:\n${r.componentStack}`)
  lines.push("", "No designs, no words from any design, and nothing about the person are in this report.")
  return lines.join("\n")
}

export function buildDebugReport(error: unknown, componentStack?: string): string {
  return reportFromRecord(toCrashRecord(error, componentStack))
}

export async function copyDebugReport(error: unknown, componentStack?: string): Promise<void> {
  const text = buildDebugReport(error, componentStack)
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const area = document.createElement("textarea")
  area.value = text
  area.style.position = "fixed"
  area.style.opacity = "0"
  document.body.appendChild(area)
  area.select()
  document.execCommand("copy")
  area.remove()
}

/* ──────────────────────── the optional on-device log ──────────────────────── */

export async function isCrashLogEnabled(): Promise<boolean> {
  try {
    return (await dbGet(ENABLED_KEY)) === "1"
  } catch {
    return false
  }
}

export async function setCrashLogEnabled(enabled: boolean): Promise<void> {
  try {
    await dbPut(ENABLED_KEY, enabled ? "1" : "0")
  } catch {
    // A log that cannot be stored is simply off.
  }
}

export async function listCrashes(): Promise<CrashRecord[]> {
  try {
    const raw = await dbGet(LOG_KEY)
    if (!raw) return []
    const list = JSON.parse(raw) as CrashRecord[]
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

/** Stores the crash when the log is on. Silent when it is off or storage fails. */
export async function recordCrash(error: unknown, componentStack?: string): Promise<void> {
  try {
    if (!(await isCrashLogEnabled())) return
    const record = toCrashRecord(error, componentStack)
    const list = await listCrashes()
    const newest = list[0]
    if (newest && newest.name === record.name && newest.message === record.message && record.at - newest.at < DUPLICATE_WINDOW_MS) return
    await dbPut(LOG_KEY, JSON.stringify([record, ...list].slice(0, LOG_LIMIT)))
  } catch {
    // Recording a crash must never cause another one.
  }
}

export async function clearCrashes(): Promise<void> {
  try {
    await dbDelete(LOG_KEY)
  } catch {
    // Nothing to clear is fine.
  }
}
