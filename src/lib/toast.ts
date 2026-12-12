import { create } from "zustand"

export type Toast = {
  id: number
  message: string
  tone?: "default" | "success" | "error"
  action?: { label: string; run: () => void }
}

type ToastState = { toasts: Toast[]; dismiss: (id: number) => void }

let next = 1

export const useToasts = create<ToastState>((set) => ({
  toasts: [],
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

/** Shows a short message at the bottom of the screen. Returns its id. */
export function toast(message: string, opts: Omit<Toast, "id" | "message"> & { duration?: number } = {}) {
  const id = next++
  const { duration = opts.action ? 6000 : 3200, ...rest } = opts
  useToasts.setState((s) => ({ toasts: [...s.toasts.slice(-2), { id, message, ...rest }] }))
  setTimeout(() => useToasts.getState().dismiss(id), duration)
  return id
}
