/**
 * IndexedDB, the small way. No dependency: the app only needs one object
 * store with string keys, so a thin promise wrapper around the native API
 * is the whole of it. Every call opens its own short transaction; the
 * database handle itself is shared.
 */

const DB_NAME = "paperlume"
const DB_VERSION = 1
const STORE = "kv"

let openPromise: Promise<IDBDatabase> | null = null

export function idbSupported() {
  return typeof indexedDB !== "undefined"
}

function openDb(): Promise<IDBDatabase> {
  if (!openPromise) {
    openPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION)
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE)
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error ?? new Error("Couldn’t open the database"))
    })
    // A failed open must not poison later calls.
    openPromise.catch(() => {
      openPromise = null
    })
  }
  return openPromise
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error("Database request failed"))
  })
}

/** The stored string for a key, or null when there is none. */
export async function dbGet(key: string): Promise<string | null> {
  const db = await openDb()
  const value = await request(db.transaction(STORE, "readonly").objectStore(STORE).get(key))
  return typeof value === "string" ? value : null
}

export async function dbPut(key: string, value: string): Promise<void> {
  const db = await openDb()
  await request(db.transaction(STORE, "readwrite").objectStore(STORE).put(value, key))
}

/** The stored bytes for a key, or null when there is none. */
export async function dbGetBytes(key: string): Promise<ArrayBuffer | null> {
  const db = await openDb()
  const value = await request(db.transaction(STORE, "readonly").objectStore(STORE).get(key))
  return value instanceof ArrayBuffer ? value : null
}

export async function dbPutBytes(key: string, value: ArrayBuffer): Promise<void> {
  const db = await openDb()
  await request(db.transaction(STORE, "readwrite").objectStore(STORE).put(value, key))
}

export async function dbDelete(key: string): Promise<void> {
  const db = await openDb()
  await request(db.transaction(STORE, "readwrite").objectStore(STORE).delete(key))
}
