/**
 * Sending a design out (Stage 8, Feature 7): a print-ready download
 * link for printers, and sending the rendered file to Google Drive,
 * Dropbox or OneDrive.
 *
 * The printer link is the share link's `print` mode: the design rides
 * in the address and the page offers the print PDF (bleed and crop
 * marks) and a PNG, so a printer needs no account and no attachment
 * survives an inbox.
 *
 * Cloud sending uses the person's own access token for each service,
 * entered in the Share panel and stored in this browser only — the
 * same pattern as the AI and stock-photo keys. There is no Paperlume
 * account in the middle and no token in the code. Without a token the
 * panel says so and offers the download instead; nothing pretends to
 * have sent.
 */

import type { Design } from "./design"
import { shareLink } from "./share"

export type CloudDriveId = "drive" | "dropbox" | "onedrive"

export const CLOUD_DRIVES: { id: CloudDriveId; name: string; tokenHint: string }[] = [
  { id: "drive", name: "Google Drive", tokenHint: "An OAuth access token with Drive file access." },
  { id: "dropbox", name: "Dropbox", tokenHint: "An access token from a Dropbox app with files.content.write." },
  { id: "onedrive", name: "OneDrive", tokenHint: "A Microsoft Graph access token with Files.ReadWrite." },
]

const tokenKey = (id: CloudDriveId) => `cloud-drive-${id}`

export function getDriveToken(id: CloudDriveId): string {
  if (typeof localStorage === "undefined") return ""
  try {
    return localStorage.getItem(tokenKey(id)) ?? ""
  } catch {
    return ""
  }
}

export function saveDriveToken(id: CloudDriveId, token: string): void {
  if (typeof localStorage === "undefined") return
  try {
    if (token.trim()) localStorage.setItem(tokenKey(id), token.trim())
    else localStorage.removeItem(tokenKey(id))
  } catch {
    // A browser that refuses storage simply keeps no token.
  }
}

/** The printer's download link for a design. */
export const printerLink = (design: Design, by?: string) => shareLink("print", design, by)

async function checked(res: Response, name: string): Promise<void> {
  if (res.ok) return
  if (res.status === 401 || res.status === 403)
    throw new Error(`${name} refused the token. Check it in the Share panel and try again.`)
  throw new Error(`${name} answered ${res.status}. The file was not sent.`)
}

/**
 * Sends a rendered file to one of the cloud drives with the person's
 * own token. Resolves with where it landed, in plain words.
 */
export async function sendToDrive(id: CloudDriveId, file: Blob, filename: string): Promise<string> {
  const token = getDriveToken(id)
  const name = CLOUD_DRIVES.find((d) => d.id === id)?.name ?? id
  if (!token) throw new Error(`No ${name} token saved yet. Add one in the Share panel, or download the file instead.`)

  if (id === "drive") {
    const boundary = `paperlume-${Date.now()}`
    const metadata = JSON.stringify({ name: filename, mimeType: file.type || "application/octet-stream" })
    const body = new Blob([
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: ${file.type || "application/octet-stream"}\r\n\r\n`,
      file,
      `\r\n--${boundary}--`,
    ])
    const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": `multipart/related; boundary=${boundary}` },
      body,
    }).catch(() => null)
    if (!res) throw new Error("Google Drive could not be reached. The file was not sent.")
    await checked(res, name)
    return `${filename} is in your Google Drive.`
  }

  if (id === "dropbox") {
    const res = await fetch("https://content.dropboxapi.com/2/files/upload", {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/octet-stream",
        "dropbox-api-arg": JSON.stringify({ path: `/Paperlume/${filename}`, mode: "add", autorename: true }),
      },
      body: file,
    }).catch(() => null)
    if (!res) throw new Error("Dropbox could not be reached. The file was not sent.")
    await checked(res, name)
    return `${filename} is in Dropbox, in the Paperlume folder.`
  }

  const res = await fetch(
    `https://graph.microsoft.com/v1.0/me/drive/root:/Paperlume/${encodeURIComponent(filename)}:/content`,
    {
      method: "PUT",
      headers: { authorization: `Bearer ${token}`, "content-type": file.type || "application/octet-stream" },
      body: file,
    },
  ).catch(() => null)
  if (!res) throw new Error("OneDrive could not be reached. The file was not sent.")
  await checked(res, name)
  return `${filename} is in OneDrive, in the Paperlume folder.`
}
