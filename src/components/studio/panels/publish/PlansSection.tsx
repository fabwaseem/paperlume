"use client"

import { BadgeCheck, CreditCard, UserPlus, Users } from "lucide-react"
import { useState } from "react"
import {
  demoInvoice,
  PLANS,
  teamMonthly,
  upgradeReason,
  usePlan,
  useTeam,
  type PlanId,
  type TeamRole,
} from "@/lib/plans"
import { toast } from "@/lib/toast"
import { useT } from "@/lib/i18n"
import { Button, Section, Segmented, TextField } from "../../ui"

/**
 * Plans (Stage 9): Free, Pro and Teams. Everything local stays free
 * on every plan; a plan only adds hosted things. Payments are not
 * connected, so choosing a plan previews it in this browser.
 */
export function PlansSection() {
  const t = useT()
  const plan = usePlan((s) => s.plan)
  const preview = usePlan((s) => s.preview)
  const credits = usePlan((s) => s.credits)

  return (
    <Section title={t("publish.plans")} icon={<CreditCard size={15} />}>
      <p className="text-[12.5px] leading-[1.5] text-fg-2">
        Everything that runs in your browser is free, unlimited and without a watermark, on every plan. Pro and Teams
        only add hosted things.
      </p>
      {PLANS.map((p) => {
        const current = plan === p.id
        return (
          <div
            key={p.id}
            className={`rounded-[16px] border px-3.5 py-3 ${current ? "border-fg/40 bg-card" : "border-hair bg-card-2/50"}`}
          >
            <div className="flex items-baseline gap-2">
              <span className="text-[15px] font-[800]">{p.name}</span>
              <span className="text-[13px] text-fg-3">
                {p.price === 0 ? "Free" : `$${p.price}/month${p.perPerson ? " per person" : ""}`}
              </span>
              {current && (
                <span className="ml-auto inline-flex items-center gap-1 text-[11.5px] font-[700] text-emerald-600 dark:text-emerald-400">
                  <BadgeCheck size={13} /> {preview && p.id !== "free" ? "Previewing" : "Current plan"}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[12.5px] text-fg-3">{p.blurb}</p>
            <ul className="mt-2 grid gap-1">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-[12.5px] leading-[1.45] text-fg-2">
                  <BadgeCheck size={13} className="mt-0.5 flex-none text-fg-3" />
                  {f}
                </li>
              ))}
            </ul>
            {!current && (
              <Button
                size="sm"
                variant={p.id === "free" ? "ghost" : "primary"}
                className="mt-2.5"
                onClick={() => {
                  usePlan.getState().setPlan(p.id)
                  toast(
                    p.id === "free"
                      ? "Back on Free. Everything local is still here."
                      : `Previewing ${p.name} in this browser. No card taken, nothing charged.`,
                    { tone: "success", duration: 6000 },
                  )
                }}
              >
                {p.id === "free" ? "Switch to Free" : `Preview ${p.name}`}
              </Button>
            )}
          </div>
        )
      })}
      <p className="text-[12px] leading-[1.45] text-fg-3">
        {upgradeReason("hosted-scheduling")} Payments are not connected yet, so a paid plan here is a preview in this
        browser; real checkout arrives with the payment provider.
        {plan !== "free" && ` Hosted AI credits in this preview: ${credits}.`}
      </p>
      {plan === "teams" && <TeamSection />}
    </Section>
  )
}

function TeamSection() {
  const members = useTeam((s) => s.members)
  const invoices = useTeam((s) => s.invoices)
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<TeamRole>("editor")
  const seats = members.length

  return (
    <div className="grid gap-3 rounded-[16px] border border-hair bg-card-2/50 px-3.5 py-3">
      <p className="flex items-center gap-2 text-[13.5px] font-[750]">
        <Users size={15} /> Your team
        <span className="ml-auto text-[12px] font-[650] text-fg-3">
          {seats} seat{seats === 1 ? "" : "s"} · ${teamMonthly(seats)}/month
        </span>
      </p>
      {members.map((m) => (
        <div key={m.id} className="flex items-center gap-2 text-[13px]">
          <span className="min-w-0 flex-1 truncate font-[650]">{m.email}</span>
          <span className="text-[11.5px] text-fg-3">{m.status}</span>
          {m.role === "owner" ? (
            <span className="text-[12px] font-[700] text-fg-2">owner</span>
          ) : (
            <>
              <Segmented<TeamRole>
                value={m.role}
                onChange={(r) => useTeam.getState().setRole(m.id, r)}
                options={[
                  { value: "editor", label: "Editor" },
                  { value: "viewer", label: "Viewer" },
                ]}
              />
              <Button size="sm" variant="ghost" onClick={() => useTeam.getState().remove(m.id)} aria-label={`Remove ${m.email}`}>
                Remove
              </Button>
            </>
          )}
        </div>
      ))}
      <TextField label="Invite by email" value={email} onChange={setEmail} placeholder="teammate@example.com" type="email" />
      <div className="flex items-center gap-2">
        <Segmented<TeamRole>
          label="Role"
          value={role}
          onChange={setRole}
          options={[
            { value: "editor", label: "Editor" },
            { value: "viewer", label: "Viewer" },
          ]}
        />
        <Button
          size="sm"
          variant="primary"
          className="ml-auto"
          onClick={() => {
            if (useTeam.getState().invite(email, role)) {
              toast(`Invited ${email.trim().toLowerCase()} as ${role}. The invite sends once a server is connected.`, {
                tone: "success",
                duration: 6000,
              })
              setEmail("")
            } else {
              toast("That email does not look right, or is already on the team", { tone: "error" })
            }
          }}
        >
          <UserPlus size={13} /> Invite
        </Button>
      </div>
      <div className="grid gap-1.5">
        <p className="text-[12px] font-[650] text-fg-2">Invoices</p>
        {invoices.length === 0 ? (
          <p className="text-[12px] leading-[1.45] text-fg-3">
            No invoices yet. They appear here once payments are connected; this is what one will look like:{" "}
            {demoInvoice(seats).label} · ${demoInvoice(seats).amount.toFixed(2)}.
          </p>
        ) : (
          invoices.map((inv) => (
            <p key={inv.id} className="flex justify-between text-[12.5px] text-fg-2">
              <span>{inv.label}</span>
              <span>
                ${inv.amount.toFixed(2)} · {inv.status}
              </span>
            </p>
          ))
        )}
      </div>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Shared brand kits and team templates ride on the same sync as Pro; approvals use the review flow in the Share
        tab. All of it runs locally in this preview until a server is connected.
      </p>
    </div>
  )
}

export type { PlanId }
