"use client"

import { CircleCheck, CircleAlert, X } from "lucide-react"
import { useToasts } from "@/lib/toast"
import { cx } from "./ui"

export function Toaster() {
  const { toasts, dismiss } = useToasts()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+84px)] z-[60] flex flex-col items-center gap-2 px-3 md:bottom-6" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="rise pointer-events-auto flex max-w-[min(440px,100%)] items-center gap-2.5 rounded-[18px] bg-fg py-2.5 pl-3.5 pr-2 text-[13.5px] font-[600] text-bg shadow-[0_18px_40px_-14px_rgb(0_0_0/0.55)]"
        >
          {t.tone === "success" && <CircleCheck size={17} className="flex-none text-volt" />}
          {t.tone === "error" && <CircleAlert size={17} className="flex-none text-red-400" />}
          <span className="min-w-0 flex-1">{t.message}</span>
          {t.action && (
            <button
              type="button"
              onClick={() => {
                t.action!.run()
                dismiss(t.id)
              }}
              className="press rounded-[11px] bg-bg/15 px-2.5 py-1 text-[12.5px] font-[750] text-volt hover:bg-bg/25"
            >
              {t.action.label}
            </button>
          )}
          <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)} className={cx("grid size-7 place-items-center rounded-full text-bg/60 hover:text-bg")}>
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
