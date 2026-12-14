"use client"

import { Check, CloudUpload, Code2, Copy, Eye, Fingerprint, Globe, LayoutTemplate, Link2, LogOut, Mail, MessageCircle, Pin, Users, RefreshCw, RotateCcw, Trash2, X } from "lucide-react"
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
import { useComments } from "@/lib/comments"
import { getSession as cloudSession } from "@/lib/cloud"
import { pageIndexOf } from "@/lib/pages"
import { usePresence } from "@/lib/presence"
import { bioPageLink, ogImage, ogMetaTags, publicPageLink } from "@/lib/publish"
import {
  creditOptIn,
  referralBalance,
  referralCode,
  referralLink,
  REFERRER_CREDITS,
  setCreditOptIn,
  WELCOME_CREDITS,
} from "@/lib/referral"
import { CLOUD_DRIVES, getDriveToken, printerLink, saveDriveToken, sendToDrive, type CloudDriveId } from "@/lib/send"
import { useCurrent } from "@/lib/store"
import { ago } from "@/lib/time"
import { toast } from "@/lib/toast"
import { Button, PanelHeader, Section, Segmented, TextField, Toggle } from "../ui"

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
        <PublishSection />
        <SendSection />
        <CommentsSection />
        <CoEditSection />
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

function PublishSection() {
  const design = useCurrent()
  const [credit, setCredit] = useState(() => creditOptIn())
  const [balance] = useState(() => referralBalance())
  const [page, setPage] = useState("")
  const [bio, setBio] = useState("")
  const [tags, setTags] = useState("")
  const [busy, setBusy] = useState(false)

  const downloadOg = async () => {
    setBusy(true)
    try {
      const { download, fileNameFor } = await import("@/lib/exporter")
      const blob = await ogImage(design)
      const name = `${fileNameFor(design.name)}-og.png`
      download(blob, name)
      const pageUrl = page || publicPageLink(design, authorName())
      setTags(ogMetaTags(design, pageUrl, name))
      toast("Open Graph image downloaded (1200×630).", { tone: "success" })
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't make the Open Graph image.", { tone: "error" })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section title="Publish" icon={<Globe size={15} />}>
      <p className="text-[12.5px] leading-[1.5] text-fg-3">
        Publish the design as a public page, or turn it into a link-in-bio page from its own brand and links. Both
        links carry the design, so they work from any hosting.
      </p>
      <div className="grid gap-2">
        <Button
          className="justify-center"
          onClick={() => {
            const link = publicPageLink(design, authorName())
            setPage(link)
            void copyText(link, "Public page link")
          }}
        >
          <Globe size={15} /> Copy public page link
        </Button>
        <Button
          className="justify-center"
          onClick={() => {
            const link = bioPageLink(design, authorName())
            setBio(link)
            void copyText(link, "Link-in-bio link")
          }}
        >
          <Link2 size={15} /> Copy link-in-bio link
        </Button>
        <Button className="justify-center" disabled={busy} onClick={() => void downloadOg()}>
          <Eye size={15} /> {busy ? "Making the image…" : "Download OG image"}
        </Button>
      </div>
      <Toggle
        label="“Made with Paperlume” credit"
        hint={`Off by default. On, shared pages carry a small credit linking back with your referral code: a new person gets ${WELCOME_CREDITS} hosted AI credits, you earn ${REFERRER_CREDITS}.`}
        checked={credit}
        onChange={(on) => {
          setCredit(on)
          setCreditOptIn(on)
        }}
      />
      {credit && (
        <div className="grid gap-1.5">
          <TextField label="Your referral link" value={referralLink(referralCode(authorName()))} onChange={() => {}} />
          <p className="text-[12px] leading-[1.45] text-fg-3">
            {balance > 0 ? `Referral credits so far: ${balance}. ` : ""}
            Credits and attribution are kept in this browser until a server and payments are connected; no credit
            here is money.
          </p>
        </div>
      )}
      {page && <TextField label="Public page" value={page} onChange={setPage} />}
      {bio && <TextField label="Link in bio" value={bio} onChange={setBio} />}
      {tags && (
        <div className="grid gap-1.5">
          <TextField label="Open Graph tags" value={tags} onChange={setTags} multiline />
          <p className="text-[12px] leading-[1.45] text-fg-3">
            Paste these tags into the page that hosts your design, beside the downloaded image, so chats and feeds
            show the right card. Crawlers do not run the app, so a bare link shows the app&apos;s own card until the
            page is hosted with the tags — your own server can host both properly.
          </p>
        </div>
      )}
    </Section>
  )
}

function SendSection() {
  const design = useCurrent()
  const [link, setLink] = useState("")
  const [tokens, setTokens] = useState<Record<CloudDriveId, string>>(() => ({
    drive: getDriveToken("drive"),
    dropbox: getDriveToken("dropbox"),
    onedrive: getDriveToken("onedrive"),
  }))
  const [busy, setBusy] = useState<CloudDriveId | null>(null)

  const send = async (id: CloudDriveId, name: string) => {
    setBusy(id)
    try {
      const { fileNameFor, renderDesignFile } = await import("@/lib/exporter")
      const blob = await renderDesignFile(design, "pdf", 2400, 0.95, { bleed: true, marks: true })
      const where = await sendToDrive(id, blob, `${fileNameFor(design.name)}-print.pdf`)
      toast(where, { tone: "success" })
    } catch (e) {
      toast(e instanceof Error ? e.message : `Couldn't send to ${name}.`, { tone: "error" })
    } finally {
      setBusy(null)
    }
  }

  return (
    <Section title="Send it out" icon={<CloudUpload size={15} />}>
      <p className="text-[12.5px] leading-[1.5] text-fg-3">
        A printer link opens a download page with the print-ready PDF (bleed and crop marks), no account needed. Or
        send that PDF straight to your own cloud drive with your own token, kept in this browser only.
      </p>
      <Button
        className="justify-center"
        onClick={() => {
          const value = printerLink(design, authorName())
          setLink(value)
          void copyText(value, "Printer link")
        }}
      >
        <Link2 size={15} /> Copy printer link
      </Button>
      {link && <TextField label="Printer link" value={link} onChange={setLink} />}
      {CLOUD_DRIVES.map((drive) => (
        <div key={drive.id} className="grid gap-2">
          <TextField
            label={`${drive.name} token`}
            value={tokens[drive.id]}
            onChange={(v) => {
              setTokens((t) => ({ ...t, [drive.id]: v }))
              saveDriveToken(drive.id, v)
            }}
            placeholder={drive.tokenHint}
          />
          <Button className="justify-center" disabled={busy !== null} onClick={() => void send(drive.id, drive.name)}>
            <CloudUpload size={15} /> {busy === drive.id ? "Sending…" : `Send to ${drive.name}`}
          </Button>
        </div>
      ))}
    </Section>
  )
}

function CommentsSection() {
  const design = useCurrent()
  const { threads, review, activeId } = useComments()
  const [placing, setPlacing] = useState(false)
  const [pin, setPin] = useState<{ page: number; x: number; y: number } | null>(null)
  const [body, setBody] = useState("")
  const [replies, setReplies] = useState<Record<string, string>>({})
  const [note, setNote] = useState("")

  useEffect(() => {
    void useComments.getState().load(design.id)
  }, [design.id])

  // Placing a pin: the next click on the design sets it. Clicks in the
  // panel are ignored, so the button that started placing cannot place.
  useEffect(() => {
    if (!placing) return
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.closest("aside")) return
      const fit = document.querySelector(".desk .pl-fit")?.getBoundingClientRect()
      if (!fit) return
      const x = ((e.clientX - fit.left) / fit.width) * 100
      const y = ((e.clientY - fit.top) / fit.height) * 100
      if (x < 0 || x > 100 || y < 0 || y > 100) return
      e.preventDefault()
      e.stopPropagation()
      setPin({ page: pageIndexOf(design), x, y })
      setPlacing(false)
    }
    const t = setTimeout(() => window.addEventListener("click", onClick, true), 0)
    return () => {
      clearTimeout(t)
      window.removeEventListener("click", onClick, true)
    }
  }, [placing, design])

  const open = threads.filter((t) => !t.resolved).length
  const reviewLine =
    review.status === "requested"
      ? `Review requested by ${review.by}${review.at ? ` ${ago(review.at)}` : ""}.`
      : review.status === "approved"
        ? `Approved by ${review.by}${review.at ? ` ${ago(review.at)}` : ""}.`
        : review.status === "changes"
          ? `Changes requested by ${review.by}${review.at ? ` ${ago(review.at)}` : ""}.`
          : "No review yet."

  return (
    <Section title="Comments" icon={<MessageCircle size={15} />} count={open || undefined}>
      <p className="text-[12.5px] leading-[1.5] text-fg-3">
        Pin a comment to a spot on the design. Mention someone with @name.
        {cloudSession() ? " Threads sync through your account." : " Signed out, threads stay in this browser."}
      </p>

      {pin ? (
        <div className="grid gap-2">
          <TextField label="Comment" value={body} onChange={setBody} multiline placeholder="What should change here? @name to mention" />
          <div className="flex gap-2">
            <Button
              variant="primary"
              className="flex-1 justify-center"
              disabled={!body.trim()}
              onClick={() => {
                void useComments.getState().add(pin, body)
                setBody("")
                setPin(null)
              }}
            >
              <Pin size={15} /> Post comment
            </Button>
            <Button onClick={() => setPin(null)} aria-label="Cancel comment">
              <X size={15} />
            </Button>
          </div>
        </div>
      ) : (
        <Button className="justify-center" onClick={() => setPlacing(!placing)}>
          <Pin size={15} /> {placing ? "Click the design to place the pin…" : "Add a comment"}
        </Button>
      )}
      {placing && <p className="text-[12px] text-fg-3">Click the design where the comment belongs.</p>}

      {threads.length === 0 ? (
        <p className="text-[12.5px] text-fg-3">No comments on this design yet.</p>
      ) : (
        <ul className="grid gap-3">
          {threads.map((t, i) => (
            <li
              key={t.id}
              className={`grid gap-1.5 rounded-[16px] border p-3 ${activeId === t.id ? "border-fg/40" : "border-hair"} ${t.resolved ? "opacity-60" : ""}`}
            >
              <button type="button" className="text-left" onClick={() => useComments.getState().setActive(t.id)}>
                <span className="text-[12px] font-[700]">
                  {i + 1}. {t.author}
                </span>{" "}
                <span className="text-[11.5px] text-fg-3">
                  {ago(t.at)}
                  {t.page > 0 ? ` · page ${t.page + 1}` : ""}
                  {t.resolved ? " · resolved" : ""}
                </span>
                <span className="block text-[13px] leading-[1.45]">{t.body}</span>
                {t.mentions.length > 0 && (
                  <span className="mt-0.5 block text-[11.5px] text-fg-3">Mentions {t.mentions.map((m) => `@${m}`).join(", ")}</span>
                )}
              </button>
              {t.replies.map((r) => (
                <p key={r.id} className="border-l-2 border-hair pl-2.5 text-[12.5px] leading-[1.45]">
                  <span className="font-[700]">{r.author}</span> <span className="text-fg-3">{ago(r.at)}</span>
                  <span className="block">{r.body}</span>
                </p>
              ))}
              <div className="flex gap-1.5">
                <input
                  aria-label="Reply"
                  value={replies[t.id] ?? ""}
                  onChange={(e) => setReplies({ ...replies, [t.id]: e.target.value })}
                  placeholder="Reply…"
                  className="h-9 min-w-0 flex-1 rounded-[11px] border border-hair bg-card-2/60 px-2.5 text-[13px] outline-none focus:border-fg/35"
                />
                <Button
                  size="sm"
                  disabled={!(replies[t.id] ?? "").trim()}
                  onClick={() => {
                    void useComments.getState().reply(t.id, replies[t.id])
                    setReplies({ ...replies, [t.id]: "" })
                  }}
                >
                  Reply
                </Button>
              </div>
              <div className="flex gap-1.5">
                {t.resolved ? (
                  <Button size="sm" onClick={() => void useComments.getState().setResolved(t.id, false)}>
                    <RotateCcw size={13} /> Reopen
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => void useComments.getState().setResolved(t.id, true)}>
                    <Check size={13} /> Resolve
                  </Button>
                )}
                <Button size="sm" onClick={() => void useComments.getState().remove(t.id)} aria-label="Delete comment">
                  <Trash2 size={13} /> Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-2 border-t border-hair pt-3">
        <p className="text-[13px] font-[650]">{reviewLine}</p>
        {review.note && <p className="text-[12.5px] text-fg-3">“{review.note}”</p>}
        <TextField label="Review note" value={note} onChange={setNote} placeholder="Optional, travels with the decision" />
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" onClick={() => void useComments.getState().setReview("requested", note)}>
            Request review
          </Button>
          <Button size="sm" variant="primary" onClick={() => void useComments.getState().setReview("approved", note)}>
            <Check size={13} /> Approve
          </Button>
          <Button size="sm" onClick={() => void useComments.getState().setReview("changes", note)}>
            Request changes
          </Button>
        </div>
      </div>
    </Section>
  )
}

function CoEditSection() {
  const design = useCurrent()
  const enabled = usePresence((s) => s.enabled)
  const roomId = usePresence((s) => s.designId)
  const peers = usePresence((s) => s.peers)
  const settings = getCloudSettings()
  const onServer = settings.provider === "server" && !!settings.endpoint && !!cloudSession()

  // The room follows the open design while co-editing is on.
  useEffect(() => {
    if (enabled && roomId !== design.id) usePresence.getState().start(design.id)
  }, [enabled, roomId, design.id])

  return (
    <Section title="Co-editing" icon={<Users size={15} />} count={peers.length || undefined}>
      <Toggle
        label="Co-edit this design"
        hint={
          onServer
            ? "Presence, cursors and edits travel through your server."
            : "With the demo, open this design in another tab to co-edit. Other devices need your server."
        }
        checked={enabled}
        onChange={(on) => (on ? usePresence.getState().start(design.id) : usePresence.getState().stop())}
      />
      {enabled &&
        (peers.length === 0 ? (
          <p className="text-[12.5px] text-fg-3">Nobody else here yet. Open the same saved design in another tab{onServer ? " or on another device" : ""} and turn co-editing on there too.</p>
        ) : (
          <div className="grid gap-1.5">
            <p className="text-[12.5px] font-[650]">
              {peers.length} other {peers.length === 1 ? "person" : "people"} also here
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {peers.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center gap-1.5 rounded-full bg-card-2 px-2.5 py-1 text-[12px] font-[650]"
                >
                  <span className="size-2 rounded-full" style={{ background: p.color }} />
                  {p.name}
                </li>
              ))}
            </ul>
            <p className="text-[12px] leading-[1.45] text-fg-3">
              Edits land in both places as you make them, newest version wins. Save still decides what is kept.
            </p>
          </div>
        ))}
    </Section>
  )
}
