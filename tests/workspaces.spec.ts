import { expect, test, type Page } from "@playwright/test"
import { can, PERMISSIONS, ROLES } from "../src/lib/workspaces"

/**
 * Workspaces, roles and permissions (Stage 10, Teams and
 * enterprise): the matrix is code, and it is checked here.
 */

test("the permission matrix holds its shape", () => {
  for (const p of PERMISSIONS) expect(can("owner", p.id)).toBe(true)
  expect(can("admin", "billing:manage")).toBe(false)
  expect(can("admin", "members:manage")).toBe(true)
  expect(can("admin", "audit:view")).toBe(true)
  expect(can("editor", "design:publish")).toBe(true)
  expect(can("editor", "design:delete")).toBe(false)
  expect(can("editor", "members:invite")).toBe(false)
  for (const p of PERMISSIONS) expect(can("viewer", p.id)).toBe(false)
  expect(ROLES.map((r) => r.id)).toEqual(["owner", "admin", "editor", "viewer"])
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("workspaces, members and roles through the real tab", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: "Workspaces", exact: true }).first().click()

  await expect(panel.getByText("— you are the owner")).toBeVisible()
  await panel.getByLabel("Invite by email").fill("teammate@example.com")
  await panel.getByRole("button", { name: "Invite", exact: true }).click()
  await expect(panel.getByText("teammate@example.com").first()).toBeVisible()

  // The demo workspace shows the member's seat: an editor cannot invite.
  await panel.getByRole("button", { name: /Acme Studio \(demo\)/ }).click()
  await expect(panel.getByText(/you are an editor/)).toBeVisible()
  await expect(panel.getByText(/cannot invite members/)).toBeVisible()
  await expect(panel.getByText("priya@acme.example").first()).toBeVisible()

  // Seeing it as admin brings the invite back.
  await panel.getByRole("button", { name: "Admin", exact: true }).click()
  await expect(panel.getByLabel("Invite by email")).toBeVisible()

  // A new workspace is yours, as owner.
  await panel.getByLabel("New workspace").fill("Client work")
  await panel.getByRole("button", { name: "Create", exact: true }).click()
  await expect(panel.getByText(/Client work — you are the owner/).first()).toBeVisible()

  // The matrix is there to read.
  await panel.getByRole("button", { name: /Show what each role may do/ }).click()
  await expect(panel.getByText("Billing and seats")).toBeVisible()
  await expect(panel.getByText("Read the audit log")).toBeVisible()
})
