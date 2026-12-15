"use client"

import { Download, ScrollText } from "lucide-react"
import { useMemo, useState } from "react"
import { AUDIT_LIMIT, auditCsv, filterAudit, useAudit } from "@/lib/audit"
import { usePermission, useWorkspaces } from "@/lib/workspaces"
import { Button, Chip, Section, TextField } from "../../ui"

const GROUPS = [
  { prefix: "", label: "Everything" },
  { prefix: "workspace.", label: "Workspaces" },
  { prefix: "member.", label: "Members" },
  { prefix: "plugin.", label: "Plugins" },
  { prefix: "api-key.", label: "API keys" },
  { prefix: "webhook.", label: "Webhooks" },
  { prefix: "sso.", label: "SSO" },
  { prefix: "design.", label: "Publishing" },
]

/**
 * Audit logs (Stage 10, Teams and enterprise): who did what, when.
 * Append-only from the app's side, exportable for the organisation's
 * records, and readable only with the audit:view permission.
 */
export function AuditSection() {
  const events = useAudit((s) => s.events)
  const mayView = usePermission("audit:view")
  const workspaceName = useWorkspaces((s) => s.workspaces.find((w) => w.id === s.currentId)?.name ?? "")
  const [search, setSearch] = useState("")
  const [prefix, setPrefix] = useState("")
  const shown = useMemo(() => filterAudit(events, search, prefix), [events, search, prefix])

  const download = (filename: string, content: string, type: string) => {
    const url = URL.createObjectURL(new Blob([content], { type }))
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  }

  return (
    <Section title="Audit log" icon={<ScrollText size={15} />} defaultOpen={false} count={events.length}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Workspace and member changes, plugins, API keys, webhooks, SSO and publishing are recorded as they happen,
        with who did them. There is no edit or delete here; retention settings govern how long entries are kept, and
        a server collects them from every member once hosting is connected.
      </p>
      {!mayView ? (
        <p className="text-[12px] leading-[1.45] text-fg-3">
          Your role in {workspaceName} cannot read the audit log. Owners and admins can.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Audit groups">
            {GROUPS.map((g) => (
              <Chip key={g.label} on={prefix === g.prefix} onClick={() => setPrefix(g.prefix)}>
                {g.label}
              </Chip>
            ))}
          </div>
          <TextField label="Search the log" value={search} onChange={setSearch} placeholder="member.invited, an email, a workspace…" />
          {shown.length === 0 ? (
            <p className="text-[12px] text-fg-3">Nothing recorded yet. Invite a member or create an API key and it lands here.</p>
          ) : (
            <div className="grid gap-1.5">
              {shown.slice(0, 30).map((e) => (
                <p key={e.id} className="text-[12px] leading-[1.5] text-fg-3">
                  <span className="font-mono text-[11px]">{new Date(e.at).toLocaleString()}</span>{" "}
                  <strong className="text-fg-2">{e.actor}</strong> · <span className="font-mono">{e.action}</span> ·{" "}
                  {e.target}
                  {e.detail ? ` · ${e.detail}` : ""}
                </p>
              ))}
              {shown.length > 30 && <p className="text-[12px] text-fg-3">Showing 30 of {shown.length}. Export for the rest.</p>}
            </div>
          )}
          <div className="flex gap-2">
            <Button size="sm" onClick={() => download("paperlume-audit.csv", auditCsv(events), "text/csv")}>
              <Download size={13} /> Export CSV
            </Button>
            <Button
              size="sm"
              onClick={() => download("paperlume-audit.json", JSON.stringify(events, null, 2), "application/json")}
            >
              <Download size={13} /> Export JSON
            </Button>
          </div>
          <p className="text-[11.5px] text-fg-3">The newest {AUDIT_LIMIT} entries are kept in this browser.</p>
        </>
      )}
    </Section>
  )
}
