"use client"

/**
 * Storage persistence and usage, via the Storage API. Persistence is the
 * browser's promise not to evict the origin's storage when space runs low;
 * the estimate says how much of the origin's quota is already used.
 */

export type StorageInfo = {
  /** Bytes this origin uses (IndexedDB, caches, service worker, localStorage). */
  usage: number
  /** Bytes the browser allows this origin, or 0 when it will not say. */
  quota: number
  /** True when the browser promises not to clear the origin's storage. */
  persisted: boolean
  supported: boolean
}

export async function getStorageInfo(): Promise<StorageInfo> {
  const none: StorageInfo = { usage: 0, quota: 0, persisted: false, supported: false }
  if (typeof navigator === "undefined" || !navigator.storage?.estimate) return none
  try {
    const [estimate, persisted] = await Promise.all([
      navigator.storage.estimate(),
      navigator.storage.persisted?.() ?? Promise.resolve(false),
    ])
    return { usage: estimate.usage ?? 0, quota: estimate.quota ?? 0, persisted, supported: true }
  } catch {
    return none
  }
}

/** Asks the browser to keep this origin's storage. True when granted. */
export async function requestPersistence(): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.storage?.persist) return false
  try {
    return await navigator.storage.persist()
  } catch {
    return false
  }
}

/** "12.4 MB", "832 KB", "0 B". */
export function formatBytes(n: number) {
  if (n <= 0) return "0 B"
  const units = ["B", "KB", "MB", "GB"]
  const i = Math.min(units.length - 1, Math.floor(Math.log(n) / Math.log(1024)))
  const v = n / 1024 ** i
  return `${v >= 100 ? Math.round(v) : v.toFixed(1)} ${units[i]}`
}
