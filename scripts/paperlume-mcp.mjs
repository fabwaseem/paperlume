#!/usr/bin/env node
/**
 * Paperlume MCP server, stdio bridge.
 *
 * For MCP clients that launch a local command (Claude Code, Cursor,
 * VS Code), this reads JSON-RPC messages from stdin, one per line,
 * forwards each to your Paperlume server's /api/mcp endpoint, and
 * writes the answer back. The tools themselves live in the app
 * (src/lib/mcp.ts), so this file never drifts from them.
 *
 *   PAPERLUME_URL=https://designs.example.com \
 *   PAPERLUME_API_KEY=pl_live_… \
 *   node scripts/paperlume-mcp.mjs
 */
import { createInterface } from "node:readline"

const base = (process.env.PAPERLUME_URL ?? "").replace(/\/$/, "")
const key = process.env.PAPERLUME_API_KEY ?? ""

if (!base || !key) {
  console.error("Set PAPERLUME_URL (your Paperlume server) and PAPERLUME_API_KEY (a key from the Platform tab).")
  process.exit(1)
}

const lines = createInterface({ input: process.stdin })
for await (const line of lines) {
  if (!line.trim()) continue
  let id = null
  try {
    id = JSON.parse(line)?.id ?? null
  } catch {
    // Forwarded as-is; the server answers with a parse error.
  }
  try {
    const res = await fetch(`${base}/api/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: line,
    })
    const text = await res.text()
    if (text.trim()) process.stdout.write(text.trim() + "\n")
  } catch (e) {
    if (id !== null) {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: "2.0",
          id,
          error: { code: -32000, message: `Could not reach ${base}/api/mcp: ${e.message}` },
        }) + "\n",
      )
    }
  }
}
