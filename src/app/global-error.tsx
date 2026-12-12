"use client"

import { useState } from "react"
import { buildDebugReport } from "@/lib/crash"

/**
 * The last resort, when even the root layout fails. It must stand alone:
 * its own html and body, inline styles, no app components, no store.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(buildDebugReport(error))
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f4f3ee", color: "#111214", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ display: "grid", placeItems: "center", minHeight: "100dvh", padding: 16 }}>
          <div style={{ width: "100%", maxWidth: 480, background: "#fff", borderRadius: 28, padding: 28, boxShadow: "0 24px 60px -20px rgb(0 0 0 / 0.35)" }}>
            <h1 style={{ margin: "0 0 8px", fontSize: 21 }}>Something went wrong</h1>
            <p style={{ margin: "0 0 8px", fontSize: 14, lineHeight: 1.55, color: "#55575c" }}>
              Paperlume couldn’t start. Your saved designs are still in this browser.
            </p>
            <p style={{ margin: "0 0 20px", fontSize: 12, lineHeight: 1.5, color: "#65666a" }}>
              The debug info has the error, the app version, and your browser. It has no designs and nothing about you.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <button
                type="button"
                onClick={() => retry()}
                style={{ border: 0, borderRadius: 14, padding: "10px 18px", fontSize: 14, fontWeight: 700, background: "#cfff1a", color: "#111214", cursor: "pointer" }}
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() => location.reload()}
                style={{ border: 0, borderRadius: 14, padding: "10px 18px", fontSize: 14, fontWeight: 650, background: "#f0efe9", color: "#111214", cursor: "pointer" }}
              >
                Reload the page
              </button>
              <button
                type="button"
                onClick={() => void copy()}
                style={{ border: 0, borderRadius: 14, padding: "10px 18px", fontSize: 14, fontWeight: 650, background: "#f0efe9", color: "#111214", cursor: "pointer" }}
              >
                {copied ? "Debug info copied" : "Copy debug info"}
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}
