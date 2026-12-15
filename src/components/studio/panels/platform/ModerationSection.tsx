"use client"

import { ShieldAlert } from "lucide-react"
import { REPORT_REASONS, useModeration } from "@/lib/moderation"
import { toast } from "@/lib/toast"
import { usePermission } from "@/lib/workspaces"
import { Button, Section } from "../../ui"

/**
 * Content reporting and takedowns (Stage 10, Trust and safety): the
 * moderation queue. Actioning unpublishes the page; every step is
 * audit-logged. Pages ride in their links here, so unpublishing is
 * honoured by this browser; on your server it deletes the hosted
 * page for everyone.
 */
export function ModerationSection() {
  const reports = useModeration((s) => s.reports)
  const takedowns = useModeration((s) => s.takedowns)
  const unpublished = useModeration((s) => s.unpublished)
  const mayAct = usePermission("workspace:manage")
  const open = reports.filter((r) => r.status === "open").length + takedowns.filter((t) => t.status === "open").length

  return (
    <Section title="Moderation" icon={<ShieldAlert size={15} />} defaultOpen={false} count={open}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Reports and takedown requests from public pages land here. Nothing changes until a person reviews it;
        actioning unpublishes the page and writes the audit log. Unpublished pages: {unpublished.length}.
      </p>
      {!mayAct && (
        <p className="text-[12px] text-fg-3">Your role here can read the queue but not act on it. Owners and admins can.</p>
      )}

      {reports.length === 0 && takedowns.length === 0 && (
        <p className="text-[12px] text-fg-3">The queue is empty. Public pages carry a Report link in their footer.</p>
      )}

      {reports.map((r) => (
        <div key={r.id} className="rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
          <p className="text-[13px] font-[650]">
            {REPORT_REASONS.find((x) => x.id === r.reason)?.label} · {r.designName}
            <span className="ml-1.5 rounded-full bg-card-2 px-1.5 py-0.5 text-[10px] font-[700] text-fg-3">{r.status}</span>
          </p>
          {r.detail && <p className="mt-0.5 text-[12px] leading-[1.45] text-fg-3">{r.detail}</p>}
          <p className="mt-0.5 text-[11.5px] text-fg-3">{new Date(r.at).toLocaleString()}</p>
          {r.status === "open" && mayAct && (
            <div className="mt-2 flex gap-1.5">
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  useModeration.getState().actionReport(r.id)
                  toast(`"${r.designName}" unpublished`, { tone: "success" })
                }}
              >
                Unpublish page
              </Button>
              <Button size="sm" variant="ghost" onClick={() => useModeration.getState().dismissReport(r.id)}>
                Dismiss
              </Button>
            </div>
          )}
          {r.status === "actioned" && mayAct && (
            <Button
              size="sm"
              variant="ghost"
              className="mt-2"
              onClick={() => {
                useModeration.getState().republish(r.designId)
                toast(`"${r.designName}" restored`, { tone: "success" })
              }}
            >
              Restore page
            </Button>
          )}
        </div>
      ))}

      {takedowns.map((t) => (
        <div key={t.id} className="rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
          <p className="text-[13px] font-[650]">
            Takedown · {t.work}
            <span className="ml-1.5 rounded-full bg-card-2 px-1.5 py-0.5 text-[10px] font-[700] text-fg-3">{t.status}</span>
          </p>
          <p className="mt-0.5 text-[12px] leading-[1.45] text-fg-3">
            {t.claimant} ({t.contact}) · {t.statement}
          </p>
          <p className="mt-0.5 truncate font-mono text-[11px] text-fg-3">{t.url}</p>
          {t.status === "open" && mayAct && (
            <div className="mt-2 flex gap-1.5">
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  useModeration.getState().actionTakedown(t.id)
                  toast("Takedown actioned; the page is unpublished", { tone: "success" })
                }}
              >
                Action takedown
              </Button>
              <Button size="sm" variant="ghost" onClick={() => useModeration.getState().rejectTakedown(t.id)}>
                Reject
              </Button>
            </div>
          )}
        </div>
      ))}
    </Section>
  )
}
