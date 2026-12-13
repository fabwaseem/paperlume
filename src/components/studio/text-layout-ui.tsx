"use client"

import type { TextLayout } from "@/lib/text-fit"
import { Segmented } from "./ui"

/**
 * Auto-fit, line breaks, hyphenation and lists for a text element.
 * Auto-fit is only offered for free text: template text has no fixed
 * box to fit into.
 */
export function TextLayoutControls({
  value,
  onChange,
  allowFit,
}: {
  value: TextLayout | undefined
  onChange: (next: TextLayout | undefined) => void
  allowFit?: boolean
}) {
  const set = (patch: Partial<TextLayout>) => {
    const next = { ...(value ?? {}), ...patch }
    for (const [k, v] of Object.entries(next)) if (v === undefined) delete next[k as keyof TextLayout]
    onChange(Object.keys(next).length ? next : undefined)
  }
  return (
    <div className="grid gap-4 p-3.5">
      {allowFit && (
        <div>
          <Segmented
            label="Auto-fit"
            value={value?.fit ?? null}
            onChange={(fit) => set({ fit: fit ?? undefined })}
            options={[
              { value: null, label: "Off", title: "Keep the set size" },
              { value: "shrink", label: "Shrink", title: "Shrink the type until it fits" },
              { value: "grow", label: "Grow", title: "Grow the type until it fills the box" },
              { value: "both", label: "Both", title: "Shrink or grow to fill the box" },
            ]}
          />
          <p className="mt-1.5 text-[12px] leading-[1.45] text-fg-3">Scales the type so it fills the box without overflowing.</p>
        </div>
      )}
      <Segmented
        label="Line breaks"
        value={value?.wrap ?? null}
        onChange={(wrap) => set({ wrap: wrap ?? undefined })}
        options={[
          { value: null, label: "Auto", title: "Break lines as they come" },
          { value: "balance", label: "Balanced", title: "Even out the line lengths" },
          { value: "pretty", label: "Pretty", title: "Avoid short last lines and orphans" },
        ]}
      />
      <Segmented
        label="Hyphenation"
        value={value?.hyphens ?? null}
        onChange={(hyphens) => set({ hyphens: hyphens ?? undefined })}
        options={[
          { value: null, label: "Off", title: "Never break a word" },
          { value: "auto", label: "Auto", title: "Break words at syllables" },
          { value: "manual", label: "Manual", title: "Only break at soft hyphens you type" },
        ]}
      />
      <Segmented
        label="List"
        value={value?.list ?? null}
        onChange={(list) => set({ list: list ?? undefined })}
        options={[
          { value: null, label: "None", title: "Plain lines" },
          { value: "bullet", label: "Bullets", title: "One bullet per line" },
          { value: "number", label: "Numbers", title: "One number per line" },
        ]}
      />
    </div>
  )
}
