"use client"

import { CheckCircle2, KeyRound, Printer, TriangleAlert, XCircle } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import {
  getPrintSettings,
  PRINT_PRODUCTS,
  printPreflight,
  productOf,
  QUANTITIES,
  quotePrint,
  savePrintSettings,
  usePrintOrders,
  type Delivery,
  type PrintProductId,
} from "@/lib/print-order"
import { printerLink } from "@/lib/send"
import { useT } from "@/lib/i18n"
import { useCurrent } from "@/lib/store"
import { toast } from "@/lib/toast"
import { Button, Chip, Section, Segmented, Select, TextField } from "../../ui"

/**
 * Order prints (Stage 9): product, size, finish and quantity, a
 * preflight check and a price quote before ordering. The demo partner
 * records the order locally and says so; a real partner is the
 * person's own print-on-demand account.
 */
export function PrintSection() {
  const t = useT()
  const design = useCurrent()
  const orders = usePrintOrders((s) => s.orders)
  const [productId, setProductId] = useState<PrintProductId>("flyer")
  const product = productOf(productId)
  const [sizeId, setSizeId] = useState(product.sizes[1]?.id ?? product.sizes[0].id)
  const [finishId, setFinishId] = useState(product.finishes[0].id)
  const [quantity, setQuantity] = useState(100)
  const [delivery, setDelivery] = useState<Delivery>("standard")
  const [busy, setBusy] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [endpoint, setEndpoint] = useState(() => getPrintSettings().endpoint)
  const [apiKey, setApiKey] = useState(() => getPrintSettings().apiKey)
  const connected = !!(endpoint.trim() && apiKey.trim())

  useEffect(() => {
    void usePrintOrders.getState().load()
  }, [])

  const pickProduct = (id: PrintProductId) => {
    const p = productOf(id)
    setProductId(id)
    setSizeId(p.sizes[0].id)
    setFinishId(p.finishes[0].id)
  }

  const quote = useMemo(
    () => quotePrint(productId, sizeId, finishId, quantity, delivery),
    [productId, sizeId, finishId, quantity, delivery],
  )
  const issues = useMemo(() => printPreflight(design, productId, sizeId), [design, productId, sizeId])
  const blocked = issues.some((i) => i.severity === "blocker")
  const money = (n: number) => `$${n.toFixed(2)}`

  const order = async () => {
    setBusy(true)
    try {
      const placed = await usePrintOrders.getState().place(
        {
          designId: design.id,
          designName: design.name,
          product: productId,
          size: sizeId,
          finish: finishId,
          quantity,
          delivery,
          total: quote.total,
          currency: "USD",
        },
        printerLink(design),
      )
      toast(placed.note, { tone: placed.status === "refused" ? "error" : "success", duration: 8000 })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section title={t("publish.print")} icon={<Printer size={15} />}>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Print product">
        {PRINT_PRODUCTS.map((p) => (
          <Chip key={p.id} on={productId === p.id} onClick={() => pickProduct(p.id)}>
            {p.name}
          </Chip>
        ))}
      </div>
      <Select
        label="Size"
        value={sizeId}
        onChange={(v) => v && setSizeId(v)}
        options={product.sizes.map((s) => ({ value: s.id, label: s.label }))}
      />
      <Select
        label="Paper and finish"
        value={finishId}
        onChange={(v) => v && setFinishId(v)}
        options={product.finishes.map((f) => ({ value: f.id, label: f.label }))}
      />
      <div>
        <p className="mb-1.5 text-[12px] font-[650] text-fg-2">Quantity</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quantity">
          {QUANTITIES.map((q) => (
            <Chip key={q} on={quantity === q} onClick={() => setQuantity(q)}>
              {q}
            </Chip>
          ))}
        </div>
      </div>
      <Segmented<Delivery>
        label="Delivery"
        value={delivery}
        onChange={setDelivery}
        options={[
          { value: "standard", label: "Standard · 5 days" },
          { value: "express", label: "Express · 2 days" },
        ]}
      />

      <div className="grid gap-1.5 rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5" aria-label="Print preflight">
        {issues.map((issue, i) => (
          <p key={i} className="flex items-start gap-2 text-[12px] leading-[1.45] text-fg-2">
            {issue.severity === "ok" ? (
              <CheckCircle2 size={14} className="mt-0.5 flex-none text-emerald-600 dark:text-emerald-400" />
            ) : issue.severity === "blocker" ? (
              <XCircle size={14} className="mt-0.5 flex-none text-red-600 dark:text-red-400" />
            ) : (
              <TriangleAlert size={14} className="mt-0.5 flex-none text-amber-600 dark:text-amber-400" />
            )}
            {issue.message}
          </p>
        ))}
      </div>

      <div className="grid gap-1 text-[13px]" aria-label="Price quote">
        <p className="flex justify-between text-fg-2">
          <span>
            {quantity} × {product.name.toLowerCase()} at {money(quote.unit)} each
          </span>
          <span>{money(quote.subtotal)}</span>
        </p>
        <p className="flex justify-between text-fg-2">
          <span>Delivery, about {quote.turnaroundDays} days</span>
          <span>{quote.shipping === 0 ? "Free" : money(quote.shipping)}</span>
        </p>
        <p className="flex justify-between border-t border-hair pt-1.5 text-[14px] font-[750]">
          <span>Total</span>
          <span>{money(quote.total)}</span>
        </p>
        {!connected && (
          <p className="text-[12px] leading-[1.45] text-fg-3">
            Sample prices from the built-in demo partner. Connect your print-on-demand account for real prices and real
            prints.
          </p>
        )}
      </div>

      <Button variant="primary" onClick={() => void order()} disabled={busy || blocked}>
        <Printer size={15} /> {connected ? "Place order" : "Place demo order"}
      </Button>
      {blocked && <p className="text-[12px] text-red-600 dark:text-red-400">Fix the shape above before ordering.</p>}

      <Button size="sm" variant="ghost" onClick={() => setSettingsOpen(!settingsOpen)} className="justify-self-start">
        <KeyRound size={13} /> {connected ? "Print partner connected" : "Connect a print partner"}
      </Button>
      {settingsOpen && (
        <div className="grid gap-2">
          <TextField label="Partner API endpoint" value={endpoint} onChange={setEndpoint} placeholder="https://api.your-printer.example/orders" />
          <TextField label="API key" value={apiKey} onChange={setApiKey} placeholder="Kept in this browser only" />
          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              savePrintSettings(endpoint, apiKey)
              setSettingsOpen(false)
              toast(endpoint.trim() && apiKey.trim() ? "Print partner saved in this browser" : "Print partner removed", {
                tone: "success",
              })
            }}
          >
            Save partner
          </Button>
        </div>
      )}

      {orders.length > 0 && (
        <div className="grid gap-1.5">
          <p className="text-[12px] font-[650] text-fg-2">Orders</p>
          {orders.slice(0, 5).map((o) => (
            <div key={o.id} className="rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5 text-[12px] leading-[1.45]">
              <p className="flex justify-between gap-2">
                <span className="font-[650]">
                  {o.quantity} × {productOf(o.product).name.toLowerCase()} · {o.designName}
                </span>
                <span className="font-[700]">{money(o.total)}</span>
              </p>
              <p className="text-fg-3">
                {o.status === "demo" ? "Demo order" : o.status === "placed" ? "Placed" : "Refused"} ·{" "}
                {new Date(o.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
              </p>
            </div>
          ))}
        </div>
      )}
    </Section>
  )
}
