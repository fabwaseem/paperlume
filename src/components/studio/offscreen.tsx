"use client"

import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { DesignCanvas } from "@/components/DesignCanvas"
import type { Design } from "@/lib/design"

/**
 * Renders a design off-screen (for example at another size), hands its node
 * to `fn`, then cleans up. Used to export every size in one go.
 */
export async function withOffscreen<T>(design: Design, fn: (node: HTMLElement) => Promise<T>) {
  const host = document.createElement("div")
  host.setAttribute("aria-hidden", "true")
  Object.assign(host.style, { position: "fixed", left: "-20000px", top: "0", pointerEvents: "none" })
  document.body.appendChild(host)
  const root = createRoot(host)
  let node: HTMLDivElement | null = null
  flushSync(() =>
    root.render(
      <DesignCanvas
        design={design}
        ref={(el) => {
          node = el
        }}
      />,
    ),
  )
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  try {
    if (!node) throw new Error("Couldn’t render the design")
    return await fn(node)
  } finally {
    root.unmount()
    host.remove()
  }
}
