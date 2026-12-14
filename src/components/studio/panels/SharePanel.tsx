"use client"

import { CloudUpload, Code2, Copy, Eye, Fingerprint, LayoutTemplate, Link2, LogOut, Mail, RefreshCw } from "lucide-react"
import { useEffect, useState } from "react"
import {
  authorName,
  CLOUD_PROVIDERS,
  getCloudProvider,
  getCloudSettings,
  getSession,
  lastSyncAt,
  saveCloudSettings,
  syncNow,
  type CloudProviderId,
  type CloudSession,
  type CloudSettings,
} from "@/lib/cloud"
import { embedCode, LONG_LINK_CHARS, shareLink, templateLink } from "@/lib/share"
import { useCurrent } from "@/lib/store"
import { ago } from "@/lib/time"
import { toast } from "@/lib/toast"
import { Button, PanelHeader, Section, Segmented, TextField } from "../ui"

/**
 * Share (Stage 8): the optional account and everything that hangs off
 * it. Local-only stays free and fully working; nothing here gates the
 * editor. The panel loads on demand, like Smart help and Motion.
 */
export function SharePanel() {
  return (
    <div>
      <PanelHeader
        title="Share"
        sub="Optional. Without an account everything stays in this browser, free and fully working. An account only adds sync and sharing."
      />
      <div className="px-5">
        <LinksSection />
        <AccountSection />
      </div>
    </div>
  )
}

function AccountSection() {
  const [settings, setSettings] = useState<CloudSettings>(() => getCloudSettings())
  const [session, setSession] = useState<CloudSession | null>(() => getSession())
  const [busy, setBusy] = useState<string | null>(null)
  const [demoLink, setDemoLink] = useState<string | null>(null)
  const [syncNote, setSyncNote] = useState<string | null>(null)
  const [lastSync, setLastSync] = useState<number | null>(() => lastSyncAt())

  const patch = (p: Partial<CloudSettings>) => setSettings(saveCloudSettings(p))

  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label)
    try {
      await fn()
    } catch (e) {
      toast(e instanceof Error ? e.message : "That did not work. Nothing was changed.", { tone: "error" })
    } finally {
      setBusy(null)
    }
  }

  // A magic link lands back here as #/auth/<token>; finish the sign-in.
  useEffect(() => {
    const m = location.hash.match(/^#\/auth\/([A-Za-z0-9_-]+)$/)
    if (!m) return
    history.replaceState(null, "", location.pathname + location.search)
    queueMicrotask(() => void run("link", async () => {
      const s = await getCloudProvider().completeMagicLink(m[1])
      setSession(s)
      toast(`Signed in as ${s.email}`, { tone: "success" })
    }))
    // Once, on mount: the token is consumed from the address above.
  }, [])

  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(settings.email.trim())

  return (
    <Section title="Account and sync" icon={<CloudUpload size={15} />}>
      <Segmented<CloudProviderId>
        label="Account"
        value={settings.provider}
        onChange={(provider) => patch({ provider })}
        options={CLOUD_PROVIDERS.map((p) => ({ value: p.id, label: p.name }))}
      />
      <p className="text-[12px] leading-[1.45] text-fg-3">
        {CLOUD_PROVIDERS.find((p) => p.id === settings.provider)?.hint}
        {settings.provider === "server" && !settings.endpoint
          ? " Until an endpoint is set, the built-in demo runs instead."
          : ""}
      </p>

      {settings.provider === "server" && (
        <TextField
          label="Server endpoint"
          value={settings.endpoint}
          onChange={(endpoint) => patch({ endpoint })}
          placeholder="https://your-server.example/api"
        />
      )}

      {session ? (
        <>
          <p className="text-[13px] leading-[1.5] text-fg-2">
            Signed in as <span className="font-[700] text-fg">{session.name}</span> ({session.email})
            {session.provider === "demo" ? ", with the built-in demo. The server copy lives in this browser." : "."}
          </p>
          <div className="flex gap-2">
            <Button
              variant="primary"
              className="flex-1 justify-center"
              disabled={busy != null}
              onClick={() =>
                void run("sync", async () => {
                  const r = await syncNow()
                  setLastSync(r.at)
                  setSyncNote(
                    `Synced ${r.total} saved design${r.total === 1 ? "" : "s"}: ${r.pulled} pulled in, ${r.pushed} pushed out.`,
                  )
                  toast("Designs synced", { tone: "success" })
                })
              }
            >
              <RefreshCw size={15} /> {busy === "sync" ? "Syncing…" : "Sync now"}
            </Button>
            <Button
              disabled={busy != null}
              onClick={() =>
                void run("out", async () => {
                  await getCloudProvider().signOut()
                  setSession(null)
                  setSyncNote(null)
                  toast("Signed out. Your designs stay in this browser.", { tone: "success" })
                })
              }
            >
              <LogOut size={15} /> Sign out
            </Button>
          </div>
          <p className="text-[12px] leading-[1.45] text-fg-3">
            {syncNote ?? (lastSync ? `Last synced ${ago(lastSync)}.` : "Not synced yet.")} Only saved designs sync;
            the open design joins when you press Save. Edits made offline on two devices merge design by design, newest
            wins.
          </p>
        </>
      ) : (
        <>
          <TextField label="Your name" value={settings.name} onChange={(name) => patch({ name })} placeholder="Shown to collaborators" />
          <TextField label="Email" type="email" value={settings.email} onChange={(email) => patch({ email })} placeholder="you@example.com" />
          <div className="grid gap-2">
            <Button
              variant="primary"
              className="justify-center"
              disabled={!emailOk || busy != null}
              onClick={() =>
                void run("magic", async () => {
                  const r = await getCloudProvider(settings).requestMagicLink(settings.email.trim(), settings.name.trim())
                  if (r.demoLink) {
                    setDemoLink(r.demoLink)
                    toast("Demo sign-in link ready below. A real server would email it.", { tone: "success" })
                  } else {
                    toast(`Sign-in link sent to ${settings.email.trim()}`, { tone: "success" })
                  }
                })
              }
            >
              <Mail size={15} /> Email me a sign-in link
            </Button>
            {demoLink && (
              <Button
                className="justify-center"
                disabled={busy != null}
                onClick={() =>
                  void run("link", async () => {
                    const token = demoLink.split("#/auth/")[1]
                    const s = await getCloudProvider(settings).completeMagicLink(token)
                    setDemoLink(null)
                    setSession(s)
                    toast(`Signed in as ${s.email}`, { tone: "success" })
                  })
                }
              >
                <Link2 size={15} /> Open the demo sign-in link
              </Button>
            )}
            <Button
              className="justify-center"
              disabled={!emailOk || busy != null}
              onClick={() =>
                void run("passkey", async () => {
                  const s = await getCloudProvider(settings).signInPasskey(settings.email.trim(), settings.name.trim())
                  setSession(s)
                  toast(`Signed in as ${s.email}`, { tone: "success" })
                })
              }
            >
              <Fingerprint size={15} /> Use a passkey
            </Button>
          </div>
          <p className="text-[12px] leading-[1.45] text-fg-3">
            No password. Settings are stored in this browser only
            {settings.provider === "server" ? ", and sign-in goes to your endpoint alone." : "."}
          </p>
        </>
      )}
    </Section>
  )
}

/** Copy text, and say so. The field below keeps the link either way. */
async function copyText(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast(`${what} copied`, { tone: "success" })
  } catch {
    toast(`${what} is in the field below; copy it from there.`, { tone: "success" })
  }
}

function LinksSection() {
  const design = useCurrent()
  const [link, setLink] = useState("")
  const [embed, setEmbed] = useState("")

  const make = (what: string, value: string) => {
    setLink(value)
    void copyText(value, what)
  }

  return (
    <Section title="Share links" icon={<Link2 size={15} />}>
      <p className="text-[12.5px] leading-[1.5] text-fg-3">
        The link carries the design itself, so it works with no account and no server, and it keeps showing exactly
        what you shared. Anyone with the link can see it.
      </p>
      <div className="grid gap-2">
        <Button className="justify-center" onClick={() => make("View-only link", shareLink("view", design, authorName()))}>
          <Eye size={15} /> Copy view-only link
        </Button>
        <Button className="justify-center" onClick={() => make("Make-a-copy link", shareLink("copy", design, authorName()))}>
          <Copy size={15} /> Copy “make a copy” link
        </Button>
        <Button
          className="justify-center"
          onClick={() => make("Template link", templateLink(design.templateId, authorName()))}
        >
          <LayoutTemplate size={15} /> Copy link to this template
        </Button>
        <Button
          className="justify-center"
          onClick={() => {
            const code = embedCode(design, authorName())
            setEmbed(code)
            void copyText(code, "Embed code")
          }}
        >
          <Code2 size={15} /> Copy embed code
        </Button>
      </div>
      {link && (
        <div className="grid gap-1.5">
          <TextField label="Link" value={link} onChange={setLink} />
          <p className="text-[12px] leading-[1.45] text-fg-3">
            {link.length > LONG_LINK_CHARS
              ? `This link is long (${Math.round(link.length / 1000)}k characters) because the design carries embedded photos. Some chat apps may cut it short; a smaller photo, or exporting instead, travels better.`
              : "Paste it anywhere. It opens read-only; “make a copy” gives the visitor their own editable design."}
          </p>
        </div>
      )}
      {embed && <TextField label="Embed code" value={embed} onChange={setEmbed} multiline />}
    </Section>
  )
}
