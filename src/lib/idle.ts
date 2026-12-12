/** Runs `fn` when the browser is idle, so background work never blocks typing. Falls back to a short timer where idle callbacks don't exist. */
export function onIdle(fn: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  const w = window as typeof window & {
    requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number
    cancelIdleCallback?: (id: number) => void
  }
  if (typeof w.requestIdleCallback === "function") {
    const id = w.requestIdleCallback(fn, { timeout: 2000 })
    return () => w.cancelIdleCallback?.(id)
  }
  const id = window.setTimeout(fn, 50)
  return () => window.clearTimeout(id)
}
