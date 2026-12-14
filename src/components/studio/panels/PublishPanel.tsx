"use client"

import { CalendarClock, CalendarDays, KeyRound, Send, Trash2 } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { publicPageLink } from "@/lib/publish"
import { useT } from "@/lib/i18n"
import {
  bestSlotsOn,
  captionFor,
  duePosts,
  getSocialToken,
  groupByDay,
  nextBestSlot,
  overLimit,
  PLATFORMS,
  platformOf,
  saveSocialToken,
  useQueue,
  type PlatformId,
  type ScheduledPost,
} from "@/lib/schedule"
import { useCurrent } from "@/lib/store"
import { toast } from "@/lib/toast"
import { Button, Chip, PanelHeader, Section, TextField } from "../ui"
import { PreviewsSection } from "./publish/PreviewsSection"
import { PrintSection } from "./publish/PrintSection"
import { MockupsSection } from "./publish/MockupsSection"
import { PlansSection } from "./publish/PlansSection"
import { MarketplaceSection } from "./publish/MarketplaceSection"

/**
 * Publish (Stage 9): scheduling, platform previews, print ordering,
 * mockups, plans and the marketplace. Everything local is free and
 * stays free; real posting, print orders and payments run on the
 * person's own accounts and partner setup. The panel loads on demand,
 * like Share and Motion.
 */
export function PublishPanel() {
  return (
    <div>
      <PanelHeader
        title="Publish"
        sub="Schedule posts, preview them as each platform shows them, order prints, and see the plans. Posting for real uses your own account tokens, kept in this browser."
      />
      <div className="px-5">
        <ScheduleSection />
        <PreviewsSection />
        <PrintSection />
        <MockupsSection />
        <PlansSection />
        <MarketplaceSection />
        <CalendarSection />
        <TokensSection />
      </div>
    </div>
  )
}

const fmtDay = (d: Date) => d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })
const fmtTime = (t: number) => new Date(t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
const toLocalInput = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function ScheduleSection() {
  const t = useT()
  const design = useCurrent()
  const posts = useQueue((s) => s.posts)
  const [caption, setCaption] = useState(() => captionFor(design))
  const [picked, setPicked] = useState<PlatformId[]>(["instagram"])
  const [when, setWhen] = useState(() => toLocalInput(nextBestSlot("instagram", new Date())))
  const [busy, setBusy] = useState(false)

  // The queue loads once; due posts go out when the panel opens, since a
  // browser queue only runs while the app is open.
  useEffect(() => {
    void (async () => {
      await useQueue.getState().load()
      const sent = await useQueue.getState().sendDue((p) => p.link)
      if (sent > 0) toast(sent === 1 ? "1 due post sent" : `${sent} due posts sent`, { tone: "success" })
    })()
  }, [])

  const toggle = (id: PlatformId) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  const tooLong = overLimit(caption, picked)
  const at = new Date(when).getTime()
  const [now] = useState(() => Date.now())
  const due = duePosts(posts, now).length

  const schedule = () => {
    if (!picked.length) return toast("Pick at least one platform", { tone: "error" })
    if (!Number.isFinite(at)) return toast("Pick a date and time", { tone: "error" })
    useQueue.getState().add({
      designId: design.id,
      designName: design.name,
      caption,
      link: publicPageLink(design),
      platforms: picked,
      at,
    })
    toast(`Scheduled for ${fmtDay(new Date(at))} at ${fmtTime(at)}`, { tone: "success" })
  }

  const postNow = async () => {
    if (!picked.length) return toast("Pick at least one platform", { tone: "error" })
    setBusy(true)
    try {
      const post = useQueue.getState().add({
        designId: design.id,
        designName: design.name,
        caption,
        link: publicPageLink(design),
        platforms: picked,
        at: Date.now(),
      })
      await useQueue.getState().sendOne(post.id, post.link)
      const done = useQueue.getState().posts.find((p) => p.id === post.id)
      toast(done?.note ?? "Sent", { tone: done?.status === "posted" ? "success" : "error", duration: 7000 })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section title={t("publish.schedule")} icon={<CalendarClock size={15} />}>
      <TextField label="Caption" value={caption} onChange={setCaption} multiline placeholder="What the post says" />
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Platforms">
        {PLATFORMS.map((p) => (
          <Chip key={p.id} on={picked.includes(p.id)} onClick={() => toggle(p.id)}>
            {p.name}
          </Chip>
        ))}
      </div>
      {tooLong.length > 0 && (
        <p className="text-[12px] leading-[1.45] text-red-600 dark:text-red-400">
          Too long for {tooLong.map((p) => `${p.name} (${p.captionLimit} characters)`).join(", ")}. It will be refused there.
        </p>
      )}
      <div>
        <label htmlFor="schedule-when" className="mb-1.5 block text-[12px] font-[650] text-fg-2">
          When
        </label>
        <input
          id="schedule-when"
          type="datetime-local"
          value={when}
          onChange={(e) => setWhen(e.target.value)}
          className="h-11 w-full rounded-[14px] border border-hair bg-card-2/60 px-3 text-[14px] text-fg outline-none focus:border-fg/35"
        />
      </div>
      <BestTimes picked={picked} onPick={(d) => setWhen(toLocalInput(d))} />
      <div className="flex gap-2">
        <Button variant="primary" onClick={schedule} className="flex-1">
          <CalendarClock size={15} /> Schedule
        </Button>
        <Button onClick={() => void postNow()} disabled={busy} className="flex-1">
          <Send size={15} /> Post now
        </Button>
      </div>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        The queue lives in this browser and sends while Paperlume is open
        {due > 0 ? `; ${due} post${due === 1 ? " is" : "s are"} due now` : ""}. Without a token for a platform, posting
        there is a local demo and says so. Hosted scheduling that runs while you are away is part of Pro, once payments
        and a server are connected.
      </p>
    </Section>
  )
}

/** The next good slots for the picked platforms, one tap to use. */
function BestTimes({ picked, onPick }: { picked: PlatformId[]; onPick: (d: Date) => void }) {
  const now = useMemo(() => new Date(), [])
  if (!picked.length) return null
  return (
    <div className="grid gap-1.5">
      <p className="text-[12px] font-[650] text-fg-2">Best times</p>
      {picked.map((id) => {
        const next = nextBestSlot(id, now)
        const today = bestSlotsOn(id, now).filter((d) => d.getTime() > now.getTime())
        return (
          <div key={id} className="flex flex-wrap items-center gap-1.5 text-[12px] text-fg-3">
            <span className="w-[74px] font-[650] text-fg-2">{platformOf(id).name}</span>
            {(today.length ? today : [next]).map((slot) => (
              <Chip key={slot.getTime()} on={false} onClick={() => onPick(slot)}>
                {today.length ? fmtTime(slot.getTime()) : `${fmtDay(slot)} ${fmtTime(slot.getTime())}`}
              </Chip>
            ))}
          </div>
        )
      })}
    </div>
  )
}

function CalendarSection() {
  const t = useT()
  const posts = useQueue((s) => s.posts)
  const days = useMemo(() => groupByDay(posts), [posts])
  return (
    <Section title={t("publish.calendar")} icon={<CalendarDays size={15} />} count={posts.length}>
      {days.length === 0 ? (
        <p className="text-[13px] leading-[1.5] text-fg-3">Nothing scheduled yet. Queue a post above and it lands here by day.</p>
      ) : (
        days.map(({ day, posts: dayPosts }) => (
          <div key={day.getTime()} className="grid gap-1.5">
            <p className="text-[12px] font-[700] text-fg-2">{fmtDay(day)}</p>
            {dayPosts.map((post) => (
              <PostRow key={post.id} post={post} />
            ))}
          </div>
        ))
      )}
    </Section>
  )
}

function PostRow({ post }: { post: ScheduledPost }) {
  const [busy, setBusy] = useState(false)
  const send = async () => {
    setBusy(true)
    try {
      await useQueue.getState().sendOne(post.id, post.link)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[12px] text-fg-3">{fmtTime(post.at)}</span>
        <span className="min-w-0 flex-1 truncate text-[13px] font-[650]">{post.designName}</span>
        <span
          className={
            post.status === "posted"
              ? "text-[11px] font-[700] text-emerald-600 dark:text-emerald-400"
              : post.status === "failed"
                ? "text-[11px] font-[700] text-red-600 dark:text-red-400"
                : "text-[11px] font-[700] text-fg-3"
          }
        >
          {post.status}
        </span>
      </div>
      <p className="mt-0.5 line-clamp-2 text-[12px] leading-[1.45] text-fg-3">{post.caption}</p>
      <p className="mt-0.5 text-[11.5px] text-fg-3">{post.platforms.map((id) => platformOf(id).name).join(", ")}</p>
      {post.note && <p className="mt-1 text-[11.5px] leading-[1.45] text-fg-3">{post.note}</p>}
      <div className="mt-2 flex gap-2">
        {post.status !== "posted" && (
          <Button size="sm" onClick={() => void send()} disabled={busy}>
            <Send size={13} /> Send now
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={() => useQueue.getState().remove(post.id)} aria-label={`Remove ${post.designName} from the queue`}>
          <Trash2 size={13} /> Remove
        </Button>
      </div>
    </div>
  )
}

function TokensSection() {
  const [open, setOpen] = useState<PlatformId | null>(null)
  const [value, setValue] = useState("")
  const [saved, setSaved] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(PLATFORMS.map((p) => [p.id, !!getSocialToken(p.id)])),
  )
  return (
    <Section title="Platform tokens" icon={<KeyRound size={15} />} defaultOpen={false}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Posting for real runs on your own developer app and token for each platform, entered here and kept in this
        browser only. Platforms also review apps before they may post publicly; until yours is approved, a post can be
        refused, and Paperlume reports the refusal as it comes.
      </p>
      {PLATFORMS.map((p) => (
        <div key={p.id} className="grid gap-1.5">
          <div className="flex items-center gap-2">
            <span className="flex-1 text-[13px] font-[650]">{p.name}</span>
            <span className="text-[11.5px] text-fg-3">{saved[p.id] ? "token saved" : "demo only"}</span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setOpen(open === p.id ? null : p.id)
                setValue(getSocialToken(p.id))
              }}
            >
              {saved[p.id] ? "Change" : "Add token"}
            </Button>
          </div>
          {open === p.id && (
            <div className="grid gap-2">
              <TextField label={p.tokenHint} value={value} onChange={setValue} placeholder="Paste the token" />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    saveSocialToken(p.id, value)
                    setSaved((s) => ({ ...s, [p.id]: !!value.trim() }))
                    setOpen(null)
                    toast(value.trim() ? `${p.name} token saved in this browser` : `${p.name} token removed`, { tone: "success" })
                  }}
                >
                  Save token
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setOpen(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      ))}
    </Section>
  )
}
