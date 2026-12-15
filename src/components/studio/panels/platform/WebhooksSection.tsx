"use client"

import { Send, Trash2, Webhook, Zap } from "lucide-react"
import { useState } from "react"
import {
  buildPayload,
  deliver,
  samplePayload,
  useWebhooks,
  WEBHOOK_EVENTS,
  type SubscriptionKind,
  type WebhookEvent,
} from "@/lib/webhooks"
import { toast } from "@/lib/toast"
import { Button, Chip, Section, Segmented, Switch, TextField } from "../../ui"

/**
 * Webhooks and Zapier/Make (Stage 10, Platform): subscriptions that
 * hear about saves, exports and posts, signed so receivers can check
 * them, with the delivery log to prove what went where. Zapier and
 * Make are catch-hook subscriptions with setup notes and a sample
 * payload to map.
 */
export function WebhooksSection() {
  const subscriptions = useWebhooks((s) => s.subscriptions)
  const log = useWebhooks((s) => s.log)
  return (
    <Section title="Webhooks" icon={<Webhook size={15} />} defaultOpen={false} count={subscriptions.length}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Paperlume POSTs a signed JSON payload when something happens, so other tools can react. Deliveries send from
        this browser while Paperlume is open; a server that delivers while you are away, with retries, waits for your
        own hosting. The payload and signature are the contract either way.
      </p>
      {subscriptions.map((sub) => (
        <div key={sub.id} className="rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-[700]">
                {sub.name}
                <span className="ml-1.5 rounded-full bg-card-2 px-1.5 py-0.5 text-[10px] font-[700] text-fg-3">
                  {sub.kind === "webhook" ? "webhook" : sub.kind === "zapier" ? "Zapier" : "Make"}
                </span>
              </p>
              <p className="truncate font-mono text-[11px] text-fg-3">{sub.url}</p>
              <p className="mt-0.5 text-[11.5px] text-fg-3">
                {sub.events.map((e) => WEBHOOK_EVENTS.find((x) => x.id === e)?.label).join(" · ")}
              </p>
              <p className="mt-0.5 break-all font-mono text-[10.5px] text-fg-3">secret: {sub.secret}</p>
            </div>
            <Switch
              checked={sub.enabled}
              onChange={(v) => useWebhooks.getState().setEnabled(sub.id, v)}
              label={`Enable ${sub.name}`}
            />
          </div>
          <div className="mt-2 flex gap-1.5">
            <Button
              size="sm"
              onClick={async () => {
                const d = await deliver(sub, buildPayload("ping", { message: "Hello from Paperlume" }))
                toast(d.status === "delivered" ? `Ping delivered to ${sub.name}` : `Ping failed: ${d.detail}`, {
                  tone: d.status === "delivered" ? "success" : "error",
                })
              }}
            >
              <Send size={13} /> Send a test ping
            </Button>
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Remove ${sub.name}`}
              onClick={() => useWebhooks.getState().remove(sub.id)}
            >
              <Trash2 size={13} /> Remove
            </Button>
          </div>
        </div>
      ))}
      <AddSubscription />
      <ZapierMakeNotes />
      {log.length > 0 && (
        <div className="grid gap-1.5">
          <p className="text-[12px] font-[650] text-fg-2">Delivery log</p>
          {log.slice(0, 10).map((d) => (
            <p key={d.id} className="text-[12px] leading-[1.45] text-fg-3">
              <span className={d.status === "delivered" ? "font-[700] text-emerald-600 dark:text-emerald-400" : "font-[700] text-red-600 dark:text-red-400"}>
                {d.status}
              </span>{" "}
              {d.event} → {d.subscriptionName} · {new Date(d.at).toLocaleTimeString()} · {d.detail}
            </p>
          ))}
        </div>
      )}
    </Section>
  )
}

function AddSubscription() {
  const [name, setName] = useState("")
  const [kind, setKind] = useState<SubscriptionKind>("webhook")
  const [url, setUrl] = useState("")
  const [events, setEvents] = useState<WebhookEvent[]>(["design.exported"])

  const toggle = (id: WebhookEvent) =>
    setEvents((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]))

  const add = () => {
    const problem = useWebhooks.getState().add({ name, kind, url, events })
    if (problem) return toast(problem, { tone: "error" })
    toast("Subscription added. Send a test ping to check it.", { tone: "success" })
    setName("")
    setUrl("")
  }

  return (
    <div className="grid gap-2.5 rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
      <Segmented
        label="Kind"
        value={kind}
        onChange={(v) => setKind(v as SubscriptionKind)}
        options={[
          { value: "webhook", label: "Webhook" },
          { value: "zapier", label: "Zapier" },
          { value: "make", label: "Make" },
        ]}
      />
      <TextField label="Name" value={name} onChange={setName} placeholder={kind === "zapier" ? "My Zap" : kind === "make" ? "My scenario" : "My server"} />
      <TextField
        label={kind === "webhook" ? "URL" : "Catch-hook URL"}
        value={url}
        onChange={setUrl}
        type="url"
        placeholder={
          kind === "zapier"
            ? "https://hooks.zapier.com/hooks/catch/…"
            : kind === "make"
              ? "https://hook.eu1.make.com/…"
              : "https://example.com/paperlume-hook"
        }
      />
      <div>
        <p className="mb-1.5 text-[12px] font-[650] text-fg-2">Events</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Events">
          {WEBHOOK_EVENTS.filter((e) => e.id !== "ping").map((e) => (
            <Chip key={e.id} on={events.includes(e.id)} onClick={() => toggle(e.id)}>
              {e.label}
            </Chip>
          ))}
        </div>
      </div>
      <Button variant="primary" onClick={add}>
        Add subscription
      </Button>
    </div>
  )
}

function ZapierMakeNotes() {
  const [show, setShow] = useState(false)
  return (
    <div className="grid gap-2">
      <Button size="sm" variant="ghost" onClick={() => setShow(!show)} aria-expanded={show}>
        <Zap size={13} /> {show ? "Hide" : "Wiring up Zapier or Make"}
      </Button>
      {show && (
        <div className="grid gap-2 text-[12px] leading-[1.5] text-fg-3">
          <p>
            In Zapier, start a Zap with <strong>Webhooks by Zapier → Catch Hook</strong> and paste its URL above as a
            Zapier subscription. In Make, add a <strong>Webhooks → Custom webhook</strong> module and paste its URL as
            a Make subscription. Send a test ping, then map the fields. Every payload looks like this:
          </p>
          <pre className="overflow-x-auto rounded-[12px] bg-card-2/70 px-3 py-2.5 font-mono text-[11px] leading-[1.6] text-fg-2">
            {JSON.stringify(samplePayload("design.exported"), null, 2)}
          </pre>
          <p>
            The other direction works too: a Zap or scenario can call{" "}
            <span className="font-mono">POST /api/v1/render</span> on your server to fill a template and get an image
            back. Signatures arrive in the <span className="font-mono">X-Paperlume-Signature</span> header as{" "}
            <span className="font-mono">sha256=…</span>, an HMAC of the body with the subscription&apos;s secret.
          </p>
        </div>
      )}
    </div>
  )
}
