"use client"

import { Database } from "lucide-react"
import { useState } from "react"
import { applyRetention, RESIDENCY_OPTIONS, useRetention, type Residency } from "@/lib/retention"
import { toast } from "@/lib/toast"
import { Button, NumberField, Section, Select } from "../../ui"

/**
 * Data residency and retention (Stage 10, Teams and enterprise):
 * where hosted data must live, and how long things are kept.
 * Retention applies here and now; residency binds the server once
 * hosting is connected, and says so.
 */
export function RetentionSection() {
  const settings = useRetention((s) => s.settings)
  const save = useRetention.getState().save
  const [busy, setBusy] = useState(false)
  const residency = RESIDENCY_OPTIONS.find((o) => o.id === settings.residency)

  const apply = async () => {
    setBusy(true)
    try {
      const result = await applyRetention()
      const parts = [
        result.trashedPurged ? `${result.trashedPurged} trashed designs purged` : null,
        result.auditPruned ? `${result.auditPruned} audit entries pruned` : null,
        result.deliveriesPruned ? `${result.deliveriesPruned} delivery records pruned` : null,
      ].filter(Boolean)
      toast(parts.length ? parts.join(" · ") : "Nothing was past its retention yet.", { tone: "success" })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section title="Data residency and retention" icon={<Database size={15} />} defaultOpen={false}>
      <Select
        label="Hosted data lives in"
        value={settings.residency}
        options={RESIDENCY_OPTIONS.map((o) => ({ value: o.id, label: o.label }))}
        onChange={(v) => save({ residency: v as Residency })}
      />
      <p className="text-[12px] leading-[1.45] text-fg-3">
        {residency?.blurb}
        {settings.residency !== "local-only" &&
          " This binds your server once hosting is connected; today everything still lives in this browser, and the panel will not claim otherwise."}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <NumberField
          label="Trash keeps designs (days)"
          value={settings.trashDays}
          min={1}
          max={365}
          onChange={(v) => save({ trashDays: v })}
        />
        <NumberField
          label="Versions kept per design"
          value={settings.versionKeep}
          min={1}
          max={100}
          onChange={(v) => save({ versionKeep: v })}
        />
        <NumberField
          label="Audit log kept (days)"
          value={settings.auditDays}
          min={1}
          max={3650}
          onChange={(v) => save({ auditDays: v })}
        />
        <NumberField
          label="Delivery log kept (days)"
          value={settings.deliveryDays}
          min={1}
          max={3650}
          onChange={(v) => save({ deliveryDays: v })}
        />
      </div>
      <Button variant="primary" onClick={() => void apply()} disabled={busy}>
        {busy ? "Applying…" : "Apply retention now"}
      </Button>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Applying purges trash past its days for good and drops old log entries. Versions prune to the kept count on
        their next save. Nothing inside its retention is touched.
      </p>
    </Section>
  )
}
