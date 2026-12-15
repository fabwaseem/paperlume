"use client"

import { Lock, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"
import { pathLabel } from "@/lib/editor"
import { GOVERNABLE_FIELDS, governanceReport, useGovernance } from "@/lib/governance"
import { useCurrent } from "@/lib/store"
import { toast } from "@/lib/toast"
import { usePermission } from "@/lib/workspaces"
import { TEMPLATES } from "@/templates/registry"
import { KINDS } from "@/templates/types"
import { Button, Chip, Section, Select, TextField, Toggle } from "../../ui"

/**
 * Brand governance (Stage 10, Teams and enterprise): locked
 * templates with editable regions. Admins set the policy; the editor
 * holds it however an edit arrives.
 */
export function GovernanceSection() {
  const policies = useGovernance((s) => s.policies)
  const design = useCurrent()
  const mayEdit = usePermission("brand:edit")
  const [templateId, setTemplateId] = useState(design.templateId)
  const existing = policies.find((p) => p.templateId === templateId)
  const [locked, setLocked] = useState<string[] | null>(null)
  const [styleLocked, setStyleLocked] = useState<boolean | null>(null)
  const [elementsLocked, setElementsLocked] = useState<boolean | null>(null)
  const [note, setNote] = useState<string | null>(null)

  const lockedFields = locked ?? existing?.lockedFields ?? []
  // Recomputed each render: the report reads the policies store.
  void policies
  const report = governanceReport(design)

  const options = useMemo(
    () => TEMPLATES.map((t) => ({ value: t.id, label: t.name, hint: t.id, group: KINDS[t.kind].label })),
    [],
  )

  const pick = (id: string) => {
    setTemplateId(id)
    setLocked(null)
    setStyleLocked(null)
    setElementsLocked(null)
    setNote(null)
  }

  const save = () => {
    useGovernance.getState().savePolicy({
      templateId,
      lockedFields,
      styleLocked: styleLocked ?? existing?.styleLocked ?? false,
      elementsLocked: elementsLocked ?? existing?.elementsLocked ?? false,
      note: note ?? existing?.note ?? "",
    })
    toast(`Governance saved for ${TEMPLATES.find((t) => t.id === templateId)?.name}`, { tone: "success" })
  }

  return (
    <Section title="Brand governance" icon={<Lock size={15} />} defaultOpen={false} count={policies.length}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Lock the parts of a template that must not change (the legal line, the brand name, the offer terms) and leave
        the rest as editable regions. The editor holds the policy however an edit arrives: canvas, Content panel,
        plugins, bulk fill.
      </p>

      <div className="rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
        <p className="text-[12px] font-[650] text-fg-2">The open design</p>
        {report.lines.map((line) => (
          <p key={line} className="mt-0.5 text-[12px] leading-[1.45] text-fg-3">{line}</p>
        ))}
      </div>

      {!mayEdit ? (
        <p className="text-[12px] text-fg-3">Your role here cannot change governance. Owners and admins can.</p>
      ) : (
        <>
          <Select label="Template" value={templateId} options={options} onChange={pick} />
          <div>
            <p className="mb-1.5 text-[12px] font-[650] text-fg-2">Locked fields</p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Locked fields">
              {GOVERNABLE_FIELDS.map((path) => (
                <Chip
                  key={path}
                  on={lockedFields.includes(path)}
                  onClick={() =>
                    setLocked(lockedFields.includes(path) ? lockedFields.filter((f) => f !== path) : [...lockedFields, path])
                  }
                >
                  {pathLabel(path)}
                </Chip>
              ))}
            </div>
            <p className="mt-1.5 text-[11.5px] text-fg-3">Everything not locked stays an editable region.</p>
          </div>
          <Toggle
            label="Lock the style"
            hint="Colours and fonts stay as the template's own."
            checked={styleLocked ?? existing?.styleLocked ?? false}
            onChange={setStyleLocked}
          />
          <Toggle
            label="Lock free elements"
            hint="Nothing may be added, moved or removed on the canvas."
            checked={elementsLocked ?? existing?.elementsLocked ?? false}
            onChange={setElementsLocked}
          />
          <TextField
            label="Note for the team"
            value={note ?? existing?.note ?? ""}
            onChange={setNote}
            placeholder="Legal approved this wording. Ask brand before changing the offer."
          />
          <div className="flex gap-2">
            <Button variant="primary" className="flex-1" onClick={save}>
              Save policy
            </Button>
            {existing && (
              <Button
                variant="ghost"
                onClick={() => {
                  useGovernance.getState().removePolicy(templateId)
                  pick(templateId)
                  toast("Policy removed. The template is fully editable again.", { tone: "success" })
                }}
              >
                <Trash2 size={14} /> Remove
              </Button>
            )}
          </div>
        </>
      )}

      {policies.length > 0 && (
        <div className="grid gap-1.5">
          <p className="text-[12px] font-[650] text-fg-2">Policies</p>
          {policies.map((p) => (
            <p key={p.templateId} className="text-[12px] leading-[1.45] text-fg-3">
              <strong className="text-fg-2">{TEMPLATES.find((t) => t.id === p.templateId)?.name ?? p.templateId}</strong>
              {" — "}
              {p.lockedFields.length ? `${p.lockedFields.length} locked field${p.lockedFields.length === 1 ? "" : "s"}` : "no locked fields"}
              {p.styleLocked ? ", style locked" : ""}
              {p.elementsLocked ? ", elements locked" : ""}
            </p>
          ))}
        </div>
      )}
    </Section>
  )
}
