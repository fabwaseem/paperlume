import { expect, test, type Page } from "@playwright/test"
import { auditCsv, filterAudit, pruneAudit, type AuditEvent } from "../src/lib/audit"

/**
 * Audit logs (Stage 10, Teams and enterprise): recorded as things
 * happen, exportable, readable only with permission.
 */

const event = (over: Partial<AuditEvent> = {}): AuditEvent => ({
  id: "1",
  at: 0,
  actor: "sam@acme.example",
  workspaceId: "mine",
  action: "member.invited",
  target: "priya@acme.example",
  ...over,
})

test("filtering, pruning and CSV export", () => {
  const events = [
    event(),
    event({ id: "2", action: "api-key.created", target: "My website", actor: "you" }),
    event({ id: "3", action: "member.role-changed", target: "priya@acme.example", detail: "editor → admin" }),
  ]
  expect(filterAudit(events, "", "member.")).toHaveLength(2)
  expect(filterAudit(events, "priya")).toHaveLength(2)
  expect(filterAudit(events, "api-key")).toHaveLength(1)
  expect(filterAudit(events, "nobody")).toHaveLength(0)

  expect(pruneAudit(events, 2)).toHaveLength(2)
  const csv = auditCsv([event({ target: 'a "quoted" target' })])
  expect(csv.split("\n")[0]).toBe("at,actor,workspace,action,target,detail")
  expect(csv).toContain('"a ""quoted"" target"')
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("actions land in the log, through the real tab", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")

  await panel.getByRole("button", { name: "Workspaces", exact: true }).first().click()
  await panel.getByLabel("New workspace").fill("Audited work")
  await panel.getByRole("button", { name: "Create", exact: true }).click()
  await expect(panel.getByText(/Audited work — you are the owner/)).toBeVisible()

  await panel.getByRole("button", { name: /Audit log/ }).click()
  await expect(panel.getByText(/workspace\.created/)).toBeVisible()
  await expect(panel.getByText(/Audited work/).first()).toBeVisible()

  const download = page.waitForEvent("download")
  await panel.getByRole("button", { name: "Export CSV" }).click()
  expect((await download).suggestedFilename()).toBe("paperlume-audit.csv")
})
