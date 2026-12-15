/**
 * Workspaces, roles and permissions (Stage 10, Teams and enterprise).
 *
 * A workspace is where a team's designs, brand and members live.
 * Roles say who may do what inside it: owner, admin, editor, viewer,
 * against a fixed permission list. The matrix is code, not settings,
 * so it can be reasoned about and tested; what an organisation
 * configures is who holds which role.
 *
 * This browser holds the workspaces, members and roles, and the
 * person's own role in each, so the whole model is real to use and
 * check today. Shared workspaces that sync between people, with
 * server-side enforcement, await the user's own server; the panel
 * says so. Nothing here gates the editor for a person working alone:
 * your own workspace makes you its owner, with every permission.
 */

import { create } from "zustand"
import { uid } from "./design"
import { recordAudit } from "./audit"

export type Role = "owner" | "admin" | "editor" | "viewer"

export const ROLES: { id: Role; label: string; blurb: string }[] = [
  { id: "owner", label: "Owner", blurb: "Everything, including billing and deleting the workspace." },
  { id: "admin", label: "Admin", blurb: "Members, brand, plugins, API keys and audit logs. Not billing." },
  { id: "editor", label: "Editor", blurb: "Create, edit, export and publish designs." },
  { id: "viewer", label: "Viewer", blurb: "Look at designs and export copies. No changes." },
]

export const PERMISSIONS = [
  { id: "design:create", label: "Create designs" },
  { id: "design:edit", label: "Edit designs" },
  { id: "design:delete", label: "Delete designs" },
  { id: "design:publish", label: "Publish and share pages" },
  { id: "brand:edit", label: "Edit brand kits and governance" },
  { id: "members:invite", label: "Invite members" },
  { id: "members:manage", label: "Change roles and remove members" },
  { id: "workspace:manage", label: "Rename and configure the workspace" },
  { id: "plugins:manage", label: "Install and enable plugins" },
  { id: "api:manage", label: "API keys, webhooks and MCP access" },
  { id: "audit:view", label: "Read the audit log" },
  { id: "billing:manage", label: "Billing and seats" },
] as const

export type Permission = (typeof PERMISSIONS)[number]["id"]

const MATRIX: Record<Role, Permission[]> = {
  owner: PERMISSIONS.map((p) => p.id),
  admin: [
    "design:create", "design:edit", "design:delete", "design:publish", "brand:edit",
    "members:invite", "members:manage", "workspace:manage", "plugins:manage", "api:manage", "audit:view",
  ],
  editor: ["design:create", "design:edit", "design:publish"],
  viewer: [],
}

/** Whether a role holds a permission. The whole matrix, in one place. */
export const can = (role: Role, permission: Permission): boolean => MATRIX[role].includes(permission)

export type Workspace = { id: string; name: string; createdAt: number; demo?: boolean }
export type WorkspaceMember = {
  id: string
  workspaceId: string
  email: string
  role: Role
  status: "active" | "invited"
}

const WORKSPACES_KEY = "paperlume:workspaces"

type Stored = {
  workspaces: Workspace[]
  members: WorkspaceMember[]
  currentId: string
  /** The person's own role per workspace, as their account would report it. */
  myRoles: Record<string, Role>
}

function seed(): Stored {
  const mine: Workspace = { id: "mine", name: "My workspace", createdAt: Date.now() }
  const demo: Workspace = { id: "acme", name: "Acme Studio (demo)", createdAt: Date.now(), demo: true }
  return {
    workspaces: [mine, demo],
    members: [
      { id: uid(), workspaceId: "mine", email: "you", role: "owner", status: "active" },
      { id: uid(), workspaceId: "acme", email: "you", role: "editor", status: "active" },
      { id: uid(), workspaceId: "acme", email: "priya@acme.example", role: "owner", status: "active" },
      { id: uid(), workspaceId: "acme", email: "sam@acme.example", role: "viewer", status: "invited" },
    ],
    currentId: "mine",
    myRoles: { mine: "owner", acme: "editor" },
  }
}

function read(): Stored {
  if (typeof localStorage === "undefined") return seed()
  try {
    const raw = localStorage.getItem(WORKSPACES_KEY)
    if (!raw) return seed()
    const parsed = JSON.parse(raw) as Stored
    return parsed.workspaces?.length ? parsed : seed()
  } catch {
    return seed()
  }
}

function persist(state: Stored) {
  if (typeof localStorage !== "undefined") localStorage.setItem(WORKSPACES_KEY, JSON.stringify(state))
}

type WorkspaceState = Stored & {
  current: () => Workspace
  myRole: () => Role
  membersOf: (workspaceId: string) => WorkspaceMember[]
  createWorkspace: (name: string) => void
  renameWorkspace: (id: string, name: string) => void
  deleteWorkspace: (id: string) => string | null
  switchWorkspace: (id: string) => void
  invite: (workspaceId: string, email: string, role: Role) => string | null
  setMemberRole: (memberId: string, role: Role) => void
  removeMember: (memberId: string) => void
  /** Demo only: see the workspace as another role would. Your own workspace stays yours. */
  setMyRole: (workspaceId: string, role: Role) => void
}

export const useWorkspaces = create<WorkspaceState>()((set, get) => {
  const save = (patch: Partial<Stored>) => {
    const next = { ...get(), ...patch }
    persist({
      workspaces: next.workspaces,
      members: next.members,
      currentId: next.currentId,
      myRoles: next.myRoles,
    })
    set(patch)
  }
  return {
    ...read(),

    current: () => get().workspaces.find((w) => w.id === get().currentId) ?? get().workspaces[0],
    myRole: () => get().myRoles[get().currentId] ?? "viewer",
    membersOf: (workspaceId) => get().members.filter((m) => m.workspaceId === workspaceId),

    createWorkspace: (name) => {
      const workspace: Workspace = { id: uid(), name: name.trim() || "New workspace", createdAt: Date.now() }
      save({
        workspaces: [...get().workspaces, workspace],
        members: [...get().members, { id: uid(), workspaceId: workspace.id, email: "you", role: "owner", status: "active" }],
        currentId: workspace.id,
        myRoles: { ...get().myRoles, [workspace.id]: "owner" },
      })
      recordAudit("workspace.created", workspace.name)
    },

    renameWorkspace: (id, name) => {
      if (!name.trim()) return
      save({ workspaces: get().workspaces.map((w) => (w.id === id ? { ...w, name: name.trim() } : w)) })
      recordAudit("workspace.renamed", name.trim())
    },

    deleteWorkspace: (id) => {
      if (get().workspaces.length <= 1) return "Keep at least one workspace."
      if (!can(get().myRoles[id] ?? "viewer", "workspace:manage"))
        return "Only an owner or admin can delete this workspace."
      const deletedName = get().workspaces.find((w) => w.id === id)?.name ?? id
      const workspaces = get().workspaces.filter((w) => w.id !== id)
      save({
        workspaces,
        members: get().members.filter((m) => m.workspaceId !== id),
        currentId: get().currentId === id ? workspaces[0].id : get().currentId,
      })
      recordAudit("workspace.deleted", deletedName)
      return null
    },

    switchWorkspace: (id) => {
      if (get().workspaces.some((w) => w.id === id)) save({ currentId: id })
    },

    invite: (workspaceId, email, role) => {
      const clean = email.trim().toLowerCase()
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) return "That email does not look right."
      if (!can(get().myRoles[workspaceId] ?? "viewer", "members:invite"))
        return "Your role in this workspace cannot invite members."
      if (get().members.some((m) => m.workspaceId === workspaceId && m.email === clean))
        return "They are already a member here."
      save({
        members: [...get().members, { id: uid(), workspaceId, email: clean, role, status: "invited" }],
      })
      recordAudit("member.invited", clean, role)
      return null
    },

    setMemberRole: (memberId, role) => {
      const member = get().members.find((m) => m.id === memberId)
      save({
        members: get().members.map((m) =>
          // The owner stays the owner; handing over ownership is its own flow.
          m.id === memberId && m.role !== "owner" && m.email !== "you" ? { ...m, role } : m,
        ),
      })
      if (member && member.role !== "owner" && member.email !== "you")
        recordAudit("member.role-changed", member.email, role)
    },

    removeMember: (memberId) => {
      const member = get().members.find((m) => m.id === memberId)
      save({ members: get().members.filter((m) => m.id !== memberId || m.email === "you" || m.role === "owner") })
      if (member && member.email !== "you" && member.role !== "owner")
        recordAudit("member.removed", member.email)
    },

    setMyRole: (workspaceId, role) => {
      save({ myRoles: { ...get().myRoles, [workspaceId]: role } })
    },
  }
})

/** Whether the person may do this in the current workspace. */
export const usePermission = (permission: Permission): boolean =>
  useWorkspaces((s) => can(s.myRoles[s.currentId] ?? "viewer", permission))
