import { expect, test, type Page } from "@playwright/test"
import { createDesign } from "@/lib/design"
import type { CanvasElement } from "@/lib/elements"
import { FORMATS, formatOf, panoramaSlides, sizeMm } from "@/lib/formats"
import { designAtSize, linkSizes, switchSize, unlinkSizes, linkedSizeRefs, sizeKey } from "@/lib/linked-sizes"
import { buildSavedTemplate, toTemplateDef } from "@/lib/my-templates"
import { addPage, allPages, deletePage, goToPage, makeDoubleSided, movePage, pageCount, pageDesign, pageIndexOf } from "@/lib/pages"
import { cells, cutMarks, impose } from "@/lib/sheets"
import { getTemplate, TEMPLATES, templatesThisMonth } from "@/templates/registry"
import { KINDS, templateFormats, type Kind } from "@/templates/types"

// Print PDFs and sheet exports render slowly on a modest machine.
test.setTimeout(240_000)

/**
 * Stage 4: new kinds and sizes, the seasonal shelf, My templates, N-up
 * sheets, multi-page designs, panorama carousels and linked sizes.
 */

const box = (over: Partial<CanvasElement>): CanvasElement => ({ id: "e", name: "Shape", type: "shape", shape: "rect", x: 100, y: 100, w: 200, h: 160, ...over })

test.describe("catalogue", () => {
  test("every size a kind lists exists, and every template's own size is one of its kind's", () => {
    for (const kind of Object.keys(KINDS) as Kind[]) {
      for (const id of KINDS[kind].formats) expect(FORMATS.some((f) => f.id === id), `${kind}: ${id}`).toBe(true)
      expect(KINDS[kind].formats).toContain(KINDS[kind].defaultFormat)
    }
    for (const t of TEMPLATES) {
      if (t.format) expect(templateFormats(t), `${t.id} format`).toContain(t.format)
      for (const id of templateFormats(t)) expect(KINDS[t.kind].formats, `${t.id}: ${id}`).toContain(id)
    }
  })

  test("the new kinds have their real sizes", () => {
    expect(sizeMm(formatOf({ format: "business-card" }))).toEqual({ w: 90, h: 55 })
    expect(sizeMm(formatOf({ format: "certificate" }))).toEqual({ w: 297, h: 210 })
    expect(sizeMm(formatOf({ format: "invitation-5x7" })).h).toBeCloseTo(177.8, 1)
    expect(FORMATS.find((f) => f.id === "email-header")).toMatchObject({ w: 1200, h: 400 })
    expect(KINDS.card.formats).toContain("business-card")
  })

  test("a template with its own size starts a fresh design there", () => {
    expect(createDesign("business-card").format).toBe("business-card")
    expect(createDesign("menu").format).toBe("menu")
    expect(createDesign("linkedin").format).toBe("linkedin-banner")
    expect(createDesign("editorial").format).toBe("flyer-4x5")
  })

  test("panorama formats say how many slides they are cut into", () => {
    expect(panoramaSlides({ id: "panorama-3" })).toBe(3)
    expect(panoramaSlides({ id: "panorama-2" })).toBe(2)
    expect(panoramaSlides({ id: "ig-square" })).toBe(0)
  })

  test("seasonal templates carry the months they belong to", () => {
    const month = (m: number) => templatesThisMonth(new Date(2026, m - 1, 15)).map((t) => t.id)
    expect(month(10)).toContain("halloween")
    expect(month(10)).toContain("diwali")
    expect(month(11)).toContain("black-friday")
    expect(month(11)).toContain("diwali")
    expect(month(11)).toContain("thanksgiving")
    expect(month(11)).toContain("cyber-monday")
    expect(month(12)).toContain("new-year")
    expect(month(12)).toContain("christmas")
    expect(month(1)).toContain("new-year")
    expect(month(2)).toContain("valentines")
    expect(month(2)).toContain("ramadan")
    expect(month(3)).toContain("ramadan")
    expect(month(3)).toContain("eid")
    expect(month(3)).toContain("holi")
    expect(month(3)).toContain("st-patricks")
    expect(month(5)).toContain("mothers-day")
    expect(month(6)).toContain("fathers-day")
    expect(month(6)).toContain("summer-sale")
    expect(month(7)).toContain("summer-sale")
    expect(month(8)).toContain("back-to-school")
    expect(month(4)).toHaveLength(0)
  })

  test("every tree template fits inside its own page", () => {
    for (const t of TEMPLATES) {
      if (!t.tree) continue
      const f = formatOf({ format: t.format ?? KINDS[t.kind].defaultFormat })
      const page = { w: 1200, h: Math.round((1200 * f.h) / f.w) }
      for (const el of t.tree) {
        expect(el.x, `${t.id}/${el.id} left`).toBeGreaterThanOrEqual(0)
        expect(el.y, `${t.id}/${el.id} top`).toBeGreaterThanOrEqual(0)
        expect(el.x + el.w, `${t.id}/${el.id} right edge`).toBeLessThanOrEqual(page.w)
        expect(el.y + el.h, `${t.id}/${el.id} bottom`).toBeLessThanOrEqual(page.h + 1)
      }
    }
  })
})

test.describe("N-up sheets", () => {
  const card = { w: 90, h: 55 }

  test("business cards on A4 turn the paper when that fits more", () => {
    const imp = impose("a4", card, 8, 4)
    expect(imp).toMatchObject({ landscape: true, cols: 3, rows: 3, count: 9 })
    expect(cells(imp, card)).toHaveLength(9)
  })

  test("business cards on Letter stay upright, and the grid is centred", () => {
    const imp = impose("letter", card, 8, 4)
    expect(imp).toMatchObject({ landscape: false, cols: 2, rows: 4, count: 8 })
    const spots = cells(imp, card)
    const left = spots[0].x
    const right = imp.pageW - (spots[1].x + card.w)
    expect(left).toBeCloseTo(right, 5)
  })

  test("a design bigger than the sheet gives zero", () => {
    expect(impose("a4", { w: 300, h: 400 }, 8, 4).count).toBe(0)
  })

  test("a tie keeps the paper upright", () => {
    expect(impose("a4", { w: 60, h: 60 }, 10, 0).landscape).toBe(false)
  })

  test("cut marks sit outside the trim, inside the gap", () => {
    const marks = cutMarks({ x: 20, y: 20 }, card, 4)
    expect(marks).toHaveLength(8)
    for (const [x1, y1, x2, y2] of marks) {
      // No tick crosses into the copy itself.
      for (const [x, y] of [[x1, y1], [x2, y2]]) expect(x > 20 && x < 110 && y > 20 && y < 75).toBe(false)
    }
  })
})

test.describe("pages", () => {
  test("adding a page opens a blank one that keeps the words, and pages keep their own layouts", () => {
    const d = createDesign("editorial")
    expect(pageCount(d)).toBe(1)
    expect(addPage(d, "blank")).toBe(true)
    expect(pageCount(d)).toBe(2)
    expect(pageIndexOf(d)).toBe(1)
    expect(d.templateId).toBe("blank")
    expect(d.content.headline.lead).toBe(createDesign("editorial").content.headline.lead)
    d.elements = [box({ id: "on-page-2" })]
    expect(goToPage(d, 0)).toBe(true)
    expect(d.templateId).toBe("editorial")
    expect(d.elements).toHaveLength(0)
    expect(goToPage(d, 1)).toBe(true)
    expect(d.elements.map((e) => e.id)).toEqual(["on-page-2"])
  })

  test("a duplicate copies everything, and names stay numbered", () => {
    const d = createDesign("studio")
    addPage(d, "duplicate")
    expect(d.elements.length).toBeGreaterThan(5)
    expect(allPages(d).map((p) => p.name)).toEqual(["Page 1", "Page 1 copy"])
    // The copy's elements are its own: editing one page leaves the other alone.
    d.elements = d.elements.slice(1)
    expect(allPages(d)[0].elements.length).toBe(allPages(d)[1].elements.length + 1)
  })

  test("deleting down to one page makes the design single-page again", () => {
    const d = createDesign("editorial")
    addPage(d, "blank")
    expect(deletePage(d, 1)).toBe(true)
    expect(pageCount(d)).toBe(1)
    expect(d.pages).toBeUndefined()
    expect(d.templateId).toBe("editorial")
    expect(deletePage(d, 0)).toBe(false)
  })

  test("moving a page keeps the open page open", () => {
    const d = createDesign("editorial")
    addPage(d, "blank")
    addPage(d, "blank")
    expect(pageIndexOf(d)).toBe(2)
    d.elements = [box({ id: "third" })]
    expect(movePage(d, 2, -1)).toBe(true)
    expect(pageIndexOf(d)).toBe(1)
    expect(d.elements.map((e) => e.id)).toEqual(["third"])
    expect(movePage(d, 0, -1)).toBe(false)
  })

  test("double-sided makes a front and a back, with the front open", () => {
    const d = createDesign("business-card")
    expect(makeDoubleSided(d)).toBe(true)
    expect(allPages(d).map((p) => p.name)).toEqual(["Front", "Back"])
    expect(pageIndexOf(d)).toBe(0)
    expect(d.templateId).toBe("business-card")
    expect(makeDoubleSided(d)).toBe(false)
  })

  test("pageDesign is a single-page design of that page, with the live page up to date", () => {
    const d = createDesign("editorial")
    addPage(d, "blank")
    d.elements = [box({ id: "live" })]
    const first = pageDesign(d, 0)
    const second = pageDesign(d, 1)
    expect(first.templateId).toBe("editorial")
    expect(first.pages).toBeUndefined()
    expect(second.elements.map((e) => e.id)).toEqual(["live"])
  })

  test("adding a page ends any linked sizes", () => {
    const d = createDesign("blank")
    linkSizes(d, [{ format: "a4" }])
    expect(d.linked).toBeTruthy()
    addPage(d, "blank")
    expect(d.linked).toBeUndefined()
    expect(linkSizes(d, [{ format: "a5" }])).toBe(false)
  })
})

test.describe("linked sizes", () => {
  const seed = () => {
    const d = createDesign("blank")
    d.elements = [
      box({ id: "plain", x: 100, y: 100 }),
      box({ id: "pinned", x: 100, y: 1300, constraints: { bottom: true } }),
      box({ id: "text", type: "text", text: "Hello", x: 100, y: 500, w: 400, h: 80, style: { size: 40 } }),
    ]
    return d
  }
  const find = (els: CanvasElement[], id: string) => els.find((e) => e.id === id)

  test("a linked size is the master resized under its constraints", () => {
    const d = seed()
    expect(linkSizes(d, [{ format: "a3" }])).toBe(true)
    expect(sizeKey({ format: d.format })).toBe("flyer-4x5")
    const at = designAtSize(d, { format: "a3" })
    // 1200 x 1500 to 1200 x 1697: the pinned element follows the bottom edge.
    expect(find(at.elements, "pinned")!.y).toBe(1300 + 197)
    expect(find(at.elements, "plain")!.y).toBe(100)
    // The open design is untouched.
    expect(find(d.elements, "pinned")!.y).toBe(1300)
  })

  test("what you change in one size stays there, and survives edits to the master", () => {
    const d = seed()
    linkSizes(d, [{ format: "a3" }])
    switchSize(d, { format: "a3" })
    expect(d.format).toBe("a3")
    // Take over the plain element's place in the A3 size.
    d.elements = d.elements.map((e) => (e.id === "plain" ? { ...e, x: 700, y: 900 } : e))
    switchSize(d, { format: "flyer-4x5" })
    // The master never saw it.
    expect(find(d.elements, "plain")).toMatchObject({ x: 100, y: 100 })
    // Edit the master: restyle the text and move the pinned one.
    d.elements = d.elements.map((e) => (e.id === "text" ? { ...e, text: "Changed in the master" } : e.id === "pinned" ? { ...e, x: 400 } : e))
    switchSize(d, { format: "a3" })
    expect(find(d.elements, "plain")).toMatchObject({ x: 700, y: 900 })
    expect(find(d.elements, "text")!.text).toBe("Changed in the master")
    expect(find(d.elements, "pinned")).toMatchObject({ x: 400, y: 1497 })
  })

  test("elements added or removed in one size stay in that size", () => {
    const d = seed()
    linkSizes(d, [{ format: "a3" }])
    switchSize(d, { format: "a3" })
    d.elements = [...d.elements.filter((e) => e.id !== "text"), box({ id: "only-a3", x: 50, y: 50 })]
    switchSize(d, { format: "flyer-4x5" })
    expect(find(d.elements, "text")).toBeTruthy()
    expect(find(d.elements, "only-a3")).toBeUndefined()
    switchSize(d, { format: "a3" })
    expect(find(d.elements, "text")).toBeUndefined()
    expect(find(d.elements, "only-a3")).toBeTruthy()
  })

  test("a size changed only in stacking order keeps that order", () => {
    const d = seed()
    linkSizes(d, [{ format: "a3" }])
    switchSize(d, { format: "a3" })
    d.elements = [...d.elements].reverse()
    const order = d.elements.map((e) => e.id)
    switchSize(d, { format: "flyer-4x5" })
    expect(d.elements.map((e) => e.id)).toEqual(["plain", "pinned", "text"])
    switchSize(d, { format: "a3" })
    expect(d.elements.map((e) => e.id)).toEqual(order)
  })

  test("opening a size that is not linked yet links it, and unlinking keeps the open size", () => {
    const d = seed()
    linkSizes(d, [{ format: "a3" }])
    switchSize(d, { format: "ig-34" })
    expect(linkedSizeRefs(d).map((r) => r.format)).toEqual(["flyer-4x5", "a3", "ig-34"])
    unlinkSizes(d)
    expect(d.linked).toBeUndefined()
    expect(d.format).toBe("ig-34")
  })

  test("designAtSize shows a size's own changes without opening it", () => {
    const d = seed()
    linkSizes(d, [{ format: "a3" }])
    switchSize(d, { format: "a3" })
    d.elements = d.elements.map((e) => (e.id === "plain" ? { ...e, x: 640 } : e))
    // Open at A3; ask for the master and for A3 itself.
    expect(find(designAtSize(d, { format: "flyer-4x5" }).elements, "plain")!.x).toBe(100)
    expect(find(designAtSize(d, { format: "a3" }).elements, "plain")!.x).toBe(640)
    // The open design's own link is left as it was.
    expect(d.format).toBe("a3")
  })
})

test.describe("My templates", () => {
  test("a saved template keeps the look, the words and the elements, and leaves the photo out", () => {
    const d = createDesign("blank", "Spring flyer")
    d.style.accent = "#ff0066"
    d.content.headline.lead = "Spring is here"
    d.content.photo.src = "data:image/png;base64,AAAA"
    d.elements = [box({ id: "mine", name: "Mine" })]
    const saved = buildSavedTemplate(d, "Spring")
    expect(saved.id.startsWith("my-")).toBe(true)
    expect(saved.baseTemplateId).toBe("blank")
    expect(saved.format).toBe("flyer-4x5")
    expect(saved.sampleContent.photo.src).toBe("")
    expect(saved.tree[0].fromTemplate).toBe(true)
    // The design it came from is not changed.
    expect(d.content.photo.src).toBe("data:image/png;base64,AAAA")
    expect(d.elements[0].fromTemplate).toBeUndefined()

    const def = toTemplateDef(saved)
    expect(def.category).toBe("my")
    expect(def.Component).toBe(getTemplate("blank").Component)
    expect(def.sampleContent?.headline?.lead).toBe("Spring is here")
    expect(def.style.accent).toBe("#ff0066")
  })

  test("a custom size falls back to the layout's own size", () => {
    const d = createDesign("business-card")
    d.format = "custom"
    d.custom = { w: 100, h: 100, unit: "mm" }
    expect(buildSavedTemplate(d, "x").format).toBe("business-card")
  })
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
  const hint = page.getByRole("button", { name: /Click any text on the design/ })
  if (await hint.isVisible().catch(() => false)) await hint.click()
}

async function pickTemplate(page: Page, name: RegExp) {
  await page.getByTitle("Templates (1)").click()
  await page.locator("aside section").getByRole("button", { name }).first().click()
}

test("picking a card template opens it at its own size", async ({ page }) => {
  await waitForStudio(page)
  await pickTemplate(page, /^Business Card/)
  await expect(page.locator(".desk [data-template='business-card']")).toBeVisible()
  await page.getByTitle("Size (6)").click()
  await expect(page.locator("aside").getByRole("button", { name: /^Business card(?! \()/ })).toHaveAttribute("aria-pressed", "true")
  await expect(page.locator(".desk").getByText("Software that does real work.").first()).toBeVisible()
})

test("This month lists the seasonal templates for the current month, and Blank page starts empty", async ({ page }) => {
  await waitForStudio(page)
  await page.getByTitle("Templates (1)").click()
  const aside = page.locator("aside")
  await aside.getByRole("button", { name: "Seasonal", exact: true }).click()
  await expect(aside.getByRole("button", { name: /^Halloween Night/ }).first()).toBeVisible()
  await aside.getByRole("button", { name: "Blank page", exact: true }).click()
  await expect(page.locator(".desk [data-template='blank']")).toBeVisible()
})

test("save a design as a template, and it is still there after a reload", async ({ page }) => {
  await waitForStudio(page)
  await page.getByTitle("Templates (1)").click()
  const aside = page.locator("aside")
  await aside.getByRole("button", { name: "Save as template" }).click()
  await aside.getByLabel("Template name").fill("My launch look")
  await aside.getByRole("button", { name: "Save", exact: true }).click()
  await expect(aside.getByRole("button", { name: /^My launch look/ }).first()).toBeVisible()
  await expect(aside.getByRole("button", { name: "Delete template My launch look" })).toBeVisible()

  await page.reload()
  await waitForStudio(page)
  await page.getByTitle("Templates (1)").click()
  await page.locator("aside").getByRole("button", { name: "My templates", exact: true }).click()
  await expect(page.locator("aside").getByRole("button", { name: /^My launch look/ }).first()).toBeVisible()

  await page.locator("aside").getByRole("button", { name: "Delete template My launch look" }).click()
  await expect(page.locator("aside").getByRole("button", { name: /^My launch look/ })).toHaveCount(0)
})

test("pages: add one, move between them, and delete", async ({ page }) => {
  await waitForStudio(page)
  await page.getByTitle("Size (6)").click()
  const aside = page.locator("aside")
  await aside.getByRole("button", { name: /^Pages/ }).click()
  await aside.getByRole("button", { name: "Add page", exact: true }).click()
  const bar = page.getByRole("navigation", { name: "Pages" }).last()
  await expect(bar.getByRole("button", { name: /^Page 2/ })).toHaveAttribute("aria-current", "page")
  await expect(page.locator(".desk [data-template='blank']")).toBeVisible()
  await bar.getByRole("button", { name: /^Page 1/ }).click()
  await expect(page.locator(".desk [data-template='editorial']")).toBeVisible()
  await aside.getByRole("button", { name: "Delete Page 2" }).click()
  await expect(page.getByRole("navigation", { name: "Pages" })).toHaveCount(0)
  await expect(page.locator(".desk [data-template='editorial']")).toBeVisible()
})

test("a double-sided PDF has one page for each side", async ({ page }) => {
  await waitForStudio(page)
  await page.getByTitle("Size (6)").click()
  const aside = page.locator("aside")
  await aside.getByRole("button", { name: /^Pages/ }).click()
  await aside.getByRole("button", { name: "Make it double-sided" }).click()
  await page.keyboard.press("Control+e")
  const dialog = page.getByRole("dialog", { name: "Export" })
  // A pixel format opens on PNG; the PDF is a choice.
  await dialog.getByRole("button", { name: /^PDF/ }).click()
  await expect(dialog.getByText("All 2 pages go into one PDF")).toBeVisible()
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 60_000 }), dialog.getByRole("button", { name: /^Export PDF/ }).click()])
  const path = await download.path()
  const bytes = (await import("node:fs")).readFileSync(path)
  expect(bytes.subarray(0, 5).toString()).toBe("%PDF-")
  // jsPDF writes one /Type /Page object per page.
  expect((bytes.toString("latin1").match(/\/Type\s*\/Page\b(?!s)/g) ?? []).length).toBe(2)
})

test("Sheet PDF says how many fit, and downloads a PDF", async ({ page }) => {
  await waitForStudio(page)
  await pickTemplate(page, /^Business Card/)
  await page.keyboard.press("Control+e")
  const dialog = page.getByRole("dialog", { name: "Export" })
  await dialog.getByRole("button", { name: /^Sheet PDF/ }).click()
  await expect(dialog.getByTestId("sheet-count")).toContainText("9 per sheet")
  await dialog.getByRole("radio", { name: "US Letter" }).click()
  await expect(dialog.getByTestId("sheet-count")).toContainText("8 per sheet")
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 60_000 }), dialog.getByRole("button", { name: /^Export Sheet PDF/ }).click()])
  expect(download.suggestedFilename()).toMatch(/\.pdf$/)
  const bytes = (await import("node:fs")).readFileSync((await download.path())!)
  expect(bytes.subarray(0, 5).toString()).toBe("%PDF-")
})

test("a panorama exports as seamless slides in a ZIP", async ({ page }) => {
  await waitForStudio(page)
  await page.getByTitle("Size (6)").click()
  const aside = page.locator("aside")
  await aside.getByRole("button", { name: /^Pages/ }).click()
  await aside.getByRole("button", { name: "Panorama, 3 slides", exact: true }).click()
  await expect(page.locator(".desk [data-template='blank']")).toBeVisible()
  await page.keyboard.press("Control+e")
  const dialog = page.getByRole("dialog", { name: "Export" })
  const [download] = await Promise.all([page.waitForEvent("download", { timeout: 60_000 }), dialog.getByRole("button", { name: /^Cut into 3 slides/ }).click()])
  expect(download.suggestedFilename()).toMatch(/-slides\.zip$/)
  const bytes = (await import("node:fs")).readFileSync((await download.path())!)
  // A ZIP: three PNG entries.
  expect(bytes.subarray(0, 2).toString()).toBe("PK")
  expect((bytes.toString("latin1").match(/-slide-\d\.png/g) ?? []).length).toBeGreaterThanOrEqual(3)
})

test("link sizes from the Size panel, open one, and unlink", async ({ page }) => {
  await waitForStudio(page)
  await page.getByTitle("Size (6)").click()
  const aside = page.locator("aside")
  await aside.getByRole("button", { name: /^Linked sizes/ }).click()
  await aside.getByRole("group", { name: "Sizes to link" }).getByRole("button", { name: /^A4/ }).click()
  await aside.getByRole("button", { name: /^Link 1 size$/ }).click()
  const list = aside.getByRole("list", { name: "Linked sizes" })
  await expect(list.getByRole("button", { name: /Digital flyer/ })).toHaveAttribute("aria-pressed", "true")
  await list.getByRole("button", { name: /^A4/ }).click()
  await expect(list.getByRole("button", { name: /^A4/ })).toHaveAttribute("aria-pressed", "true")
  await aside.getByRole("button", { name: "Unlink sizes" }).click()
  await expect(aside.getByRole("list", { name: "Linked sizes" })).toHaveCount(0)
})
