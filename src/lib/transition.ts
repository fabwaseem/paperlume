import { flushSync } from "react-dom"

/** Runs a state change inside a view transition when the browser supports it. */
export function withTransition(fn: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return fn()
  doc.startViewTransition(() => flushSync(fn))
}
