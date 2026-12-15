"use client"

import { Building2, Check, Plus, Trash2, X } from "lucide-react"
import { useState } from "react"
import { can, PERMISSIONS, ROLES, useWorkspaces, type Role } from "@/lib/workspaces"
import { toast } from "@/lib/toast"
import { Button, Chip, Section, Select, TextField } from "../../ui"

/**
 * Workspaces, roles and permissions (Stage 10, Teams and
 * enterprise): where a team's work lives and who may do what in it.
 * The demo workspace shows the view from a member's seat; your own
 * workspace makes you its owner. Shared sync and server-side
 * enforcement await the user's own server.
 */
export function WorkspacesSection() {
  const workspaces = useWorkspaces((s) => s.workspaces)
  const currentId = useWorkspaces((s) => s.currentId)
  const myRoles = useWorkspaces((s) => s.myRoles)
  const members = useWorkspaces((s) => s.members)
  const current = workspaces.find((w) => w.id === currentId) ?? workspaces[0]
  const myRole = myRoles[currentId] ?? "viewer"
  const [newName, setNewName] = useState("")
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState<Role>("editor")
  const [showMatrix, setShowMatrix] = useState(false)

  const here = members.filter((m) => m.workspaceId === currentId)

  return (
    <Section title="Workspaces" icon={<Building2 size={15} />} defaultOpen={false}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        A workspace holds a team&apos;s designs, brand and members. Roles decide who may do what. Workspaces live in
        this browser for now; shared sync between people, enforced on a server, waits for your own hosting. Working
        alone, you are the owner of your workspace and nothing is gated.
      </p>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Workspaces">
        {workspaces.map((w) => (
          <Chip key={w.id} on={w.id === currentId} onClick={() => useWorkspaces.getState().switchWorkspace(w.id)}>
            {w.name} · {myRoles[w.id] ?? "viewer"}
          </Chip>
        ))}
      </div>

      <div className="rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
        <p className="text-[13px] font-[700]">
          {current.name} <span className="font-normal text-fg-3">— you are {myRole === "owner" ? "the" : "an"} {myRole}</span>
        </p>
        <div className="mt-2 grid gap-1.5">
          {here.map((m) => (
            <div key={m.id} className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate text-[13px]">
                {m.email}
                {m.status === "invited" && <span className="ml-1.5 text-[11px] text-fg-3">invited</span>}
              </span>
              {m.email === "you" || m.role === "owner" || !can(myRole, "members:manage") ? (
                <span className="text-[12px] font-[650] text-fg-2">{m.role}</span>
              ) : (
                <>
                  <div className="w-[118px]">
                    <Select
                      ariaLabel={`Role for ${m.email}`}
                      value={m.role}
                      options={ROLES.filter((r) => r.id !== "owner").map((r) => ({ value: r.id, label: r.label }))}
                      onChange={(v) => useWorkspaces.getState().setMemberRole(m.id, v as Role)}
                    />
                  </div>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Remove ${m.email}`}
                    onClick={() => useWorkspaces.getState().removeMember(m.id)}
                  >
                    <Trash2 size={13} />
                  </Button>
                </>
              )}
            </div>
          ))}
        </div>

        {can(myRole, "members:invite") ? (
          <div className="mt-3 flex items-end gap-2">
            <div className="flex-1">
              <TextField label="Invite by email" value={inviteEmail} onChange={setInviteEmail} type="email" placeholder="teammate@example.com" />
            </div>
            <div className="w-[118px]">
              <Select
                label="Role"
                value={inviteRole}
                options={ROLES.filter((r) => r.id !== "owner").map((r) => ({ value: r.id, label: r.label }))}
                onChange={(v) => setInviteRole(v as Role)}
              />
            </div>
            <Button
              onClick={() => {
                const problem = useWorkspaces.getState().invite(currentId, inviteEmail, inviteRole)
                if (problem) return toast(problem, { tone: "error" })
                toast(`${inviteEmail} invited as ${inviteRole}`, { tone: "success" })
                setInviteEmail("")
              }}
            >
              Invite
            </Button>
          </div>
        ) : (
          <p className="mt-2 text-[12px] text-fg-3">Your role here cannot invite members. An owner or admin can.</p>
        )}

        {current.demo && (
          <div className="mt-3">
            <p className="mb-1.5 text-[12px] font-[650] text-fg-2">See this demo workspace as</p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Demo role">
              {ROLES.map((r) => (
                <Chip key={r.id} on={myRole === r.id} onClick={() => useWorkspaces.getState().setMyRole(currentId, r.id)}>
                  {r.label}
                </Chip>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-end gap-2">
        <div className="flex-1">
          <TextField label="New workspace" value={newName} onChange={setNewName} placeholder="Client work" />
        </div>
        <Button
          onClick={() => {
            useWorkspaces.getState().createWorkspace(newName)
            setNewName("")
            toast("Workspace created; you are its owner", { tone: "success" })
          }}
        >
          <Plus size={14} /> Create
        </Button>
      </div>

      <Button size="sm" variant="ghost" onClick={() => setShowMatrix(!showMatrix)} aria-expanded={showMatrix}>
        {showMatrix ? "Hide" : "Show"} what each role may do
      </Button>
      {showMatrix && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="text-fg-3">
                <th className="py-1 pr-2 font-[650]">Permission</th>
                {ROLES.map((r) => (
                  <th key={r.id} className="px-1 py-1 text-center font-[650]">{r.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((p) => (
                <tr key={p.id} className="border-t border-hair">
                  <td className="py-1.5 pr-2">{p.label}</td>
                  {ROLES.map((r) => (
                    <td key={r.id} className="px-1 py-1.5 text-center">
                      {can(r.id, p.id) ? (
                        <Check size={13} className="inline text-emerald-600 dark:text-emerald-400" aria-label="yes" />
                      ) : (
                        <X size={13} className="inline text-fg-3" aria-label="no" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-2 grid gap-1">
            {ROLES.map((r) => (
              <p key={r.id} className="text-[12px] text-fg-3">
                <strong className="text-fg-2">{r.label}:</strong> {r.blurb}
              </p>
            ))}
          </div>
        </div>
      )}
    </Section>
  )
}
