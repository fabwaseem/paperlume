"use client"

import { Gauge } from "lucide-react"
import { todayUsage, useLimits } from "@/lib/limits"
import { usePermission } from "@/lib/workspaces"
import { Button, NumberField, Section } from "../../ui"

/**
 * Abuse limits (Stage 10, Trust and safety): daily ceilings on AI
 * calls and publishing, set by the workspace's admins. Generous by
 * default; a policy, never a paywall.
 */
export function LimitsSection() {
  const settings = useLimits((s) => s.settings)
  const counters = useLimits((s) => s.counters)
  const mayManage = usePermission("workspace:manage")
  void counters
  const usage = todayUsage()

  const rows = [
    { label: "AI calls today", check: usage.ai, field: "aiPerDay" as const, value: settings.aiPerDay },
    { label: "Posts published today", check: usage.publish, field: "publishesPerDay" as const, value: settings.publishesPerDay },
  ]

  return (
    <Section title="Abuse limits" icon={<Gauge size={15} />} defaultOpen={false}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Daily ceilings on the actions that can be abused at scale. The defaults sit far past ordinary use; admins set
        them for the workspace, and a refused action names the numbers and when they reset. This is policy, not a
        paywall: nothing free becomes paid.
      </p>
      {rows.map((row) => (
        <div key={row.field} className="grid gap-1.5">
          <div className="flex items-baseline justify-between">
            <p className="text-[12.5px] font-[650] text-fg-2">{row.label}</p>
            <p className="font-mono text-[12px] text-fg-3">
              {row.check.used} of {row.check.limit}
            </p>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-card-2" role="img" aria-label={`${row.label}: ${row.check.used} of ${row.check.limit}`}>
            <div
              className={`h-full rounded-full ${row.check.allowed ? "bg-fg/70" : "bg-red-500"}`}
              style={{ width: `${Math.min(100, (row.check.used / row.check.limit) * 100)}%` }}
            />
          </div>
          {mayManage && (
            <NumberField
              label="Daily limit"
              value={row.value}
              min={1}
              max={100000}
              onChange={(v) => useLimits.getState().save({ [row.field]: v })}
            />
          )}
        </div>
      ))}
      {mayManage ? (
        <Button size="sm" variant="ghost" onClick={() => useLimits.getState().resetCounters()}>
          Reset today&apos;s counters
        </Button>
      ) : (
        <p className="text-[12px] text-fg-3">Owners and admins set these limits.</p>
      )}
    </Section>
  )
}
