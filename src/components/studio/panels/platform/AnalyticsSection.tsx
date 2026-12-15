"use client"

import { BarChart3 } from "lucide-react"
import { useMemo, useState } from "react"
import { summarize, useAnalytics } from "@/lib/analytics"
import { TEMPLATES } from "@/templates/registry"
import { Button, Chip, Section, Toggle } from "../../ui"

/**
 * Usage analytics (Stage 10, Teams and enterprise): counts, not
 * content. This browser's own numbers until a server aggregates the
 * workspace's.
 */
export function AnalyticsSection() {
  const store = useAnalytics((s) => s.store)
  const enabled = useAnalytics((s) => s.enabled)
  const [days, setDays] = useState(14)
  const summary = useMemo(() => summarize(store, days), [store, days])
  const peak = Math.max(1, ...summary.daily.map((d) => d.total))

  const stats = [
    { label: "Designs created", value: summary.created },
    { label: "Exports", value: summary.exported },
    { label: "Posts published", value: summary.published },
    { label: "AI calls", value: summary.ai },
  ]

  return (
    <Section title="Usage analytics" icon={<BarChart3 size={15} />} defaultOpen={false}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        What this workspace does, in counts: no design words, no captions, nothing that identifies a person. Numbers
        stay in this browser until your server aggregates the whole workspace&apos;s.
      </p>
      <div className="flex gap-1.5" role="group" aria-label="Range">
        {[7, 14, 30].map((d) => (
          <Chip key={d} on={days === d} onClick={() => setDays(d)}>
            {d} days
          </Chip>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
            <p className="text-[22px] font-[750] leading-none">{s.value}</p>
            <p className="mt-1 text-[11.5px] text-fg-3">{s.label}</p>
          </div>
        ))}
      </div>
      <div>
        <p className="mb-1.5 text-[12px] font-[650] text-fg-2">Activity by day</p>
        <div className="flex h-16 items-end gap-1" role="img" aria-label={`Daily activity for the last ${days} days`}>
          {summary.daily.map((d) => (
            <div
              key={d.day}
              title={`${d.day}: ${d.total}`}
              className="min-w-0 flex-1 rounded-t-[4px] bg-fg/70"
              style={{ height: `${Math.max(4, (d.total / peak) * 100)}%` }}
            />
          ))}
        </div>
      </div>
      {summary.templates.length > 0 && (
        <div className="grid gap-1">
          <p className="text-[12px] font-[650] text-fg-2">Templates people reach for</p>
          {summary.templates.slice(0, 5).map((t) => (
            <p key={t.templateId} className="flex justify-between text-[12.5px] text-fg-3">
              <span>{TEMPLATES.find((x) => x.id === t.templateId)?.name ?? t.templateId}</span>
              <span className="font-mono">{t.count}</span>
            </p>
          ))}
        </div>
      )}
      {summary.formats.length > 0 && (
        <p className="text-[12.5px] text-fg-3">
          Export formats: {summary.formats.map((f) => `${f.format.toUpperCase()} × ${f.count}`).join(" · ")}
        </p>
      )}
      <Toggle
        label="Count usage in this browser"
        hint="Counts only, kept here. Off stops counting immediately."
        checked={enabled}
        onChange={(v) => useAnalytics.getState().setEnabled(v)}
      />
      <Button size="sm" variant="ghost" onClick={() => useAnalytics.getState().reset()}>
        Reset the counters
      </Button>
    </Section>
  )
}
