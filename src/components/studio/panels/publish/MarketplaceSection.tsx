"use client"

import { Store } from "lucide-react"
import { useEffect, useState } from "react"
import { createDesign } from "@/lib/design"
import { useT } from "@/lib/i18n"
import {
  listingProblems,
  PACKS,
  packTemplates,
  revenueSplit,
  useMarketplace,
} from "@/lib/marketplace"
import { useCurrent } from "@/lib/store"
import { toast } from "@/lib/toast"
import { Thumb } from "../../Thumb"
import { Button, Section, TextField } from "../../ui"

/**
 * The template marketplace (Stage 9): premium packs with a revenue
 * share for designers. Buying and selling here are local demos until
 * a server and payments are connected; free templates never move.
 */
export function MarketplaceSection() {
  const t = useT()
  const design = useCurrent()
  const owned = useMarketplace((s) => s.owned)
  const listings = useMarketplace((s) => s.listings)
  const sales = useMarketplace((s) => s.sales)
  const [name, setName] = useState("")
  const [designer, setDesigner] = useState(design.content.brand.name)
  const [price, setPrice] = useState("9")

  useEffect(() => {
    void useMarketplace.getState().load()
  }, [])

  const earned = sales.reduce((sum, s) => sum + s.designerEarns, 0)

  return (
    <Section title={t("publish.marketplace")} icon={<Store size={15} />}>
      <p className="text-[12.5px] leading-[1.5] text-fg-2">
        Premium packs from designers. The designer keeps 70% of every sale. Buying here is a local demo until payments
        and a server are connected; the pack joins your picker either way, and every free template stays free.
      </p>
      {PACKS.map((pack) => {
        const split = revenueSplit(pack.price)
        const have = owned.includes(pack.id)
        return (
          <div key={pack.id} className="rounded-[16px] border border-hair bg-card-2/50 px-3.5 py-3">
            <div className="flex items-baseline gap-2">
              <span className="text-[14.5px] font-[800]">{pack.name}</span>
              <span className="text-[12px] text-fg-3">by {pack.designer}</span>
              <span className="ml-auto text-[14px] font-[800]">${pack.price}</span>
            </div>
            <p className="mt-0.5 text-[12.5px] leading-[1.45] text-fg-3">{pack.blurb}</p>
            <div className="mt-2.5 flex gap-1.5 overflow-hidden">
              {packTemplates(pack).map((t) => (
                <div key={t.id} className="overflow-hidden rounded-[8px] border border-hair">
                  <Thumb design={createDesign(t.id)} width={64} />
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-[11.5px] text-fg-3">
                Designer earns ${split.designer.toFixed(2)} of ${pack.price}
              </span>
              <Button
                size="sm"
                variant={have ? "ghost" : "primary"}
                className="ml-auto"
                disabled={have}
                onClick={() => {
                  const sale = useMarketplace.getState().buy(pack)
                  toast(
                    `Demo purchase: ${pack.name} is in your picker. ${pack.designer} would earn $${sale.designerEarns.toFixed(2)}; no money moved.`,
                    { tone: "success", duration: 7000 },
                  )
                }}
              >
                {have ? "In your picker" : "Buy pack"}
              </Button>
            </div>
          </div>
        )
      })}

      <div className="grid gap-2.5 rounded-[16px] border border-hair bg-card-2/50 px-3.5 py-3">
        <p className="text-[13.5px] font-[750]">Sell your own pack</p>
        <p className="text-[12px] leading-[1.45] text-fg-3">
          List the open design as a template. It joins the picker here straight away; a shared catalogue and payouts
          arrive with the server and payment provider.
        </p>
        <TextField label="Pack name" value={name} onChange={setName} placeholder="Bakery launch kit" />
        <TextField label="Designer name" value={designer} onChange={setDesigner} placeholder="Who the share is paid to" />
        <TextField label="Price in dollars" value={price} onChange={setPrice} inputMode="numeric" placeholder="9" />
        <Button
          variant="primary"
          onClick={() => {
            const problems = listingProblems(name, designer, Number(price))
            if (problems.length) return toast(problems[0], { tone: "error" })
            const listing = useMarketplace.getState().list(design, name, designer, Number(price))
            toast(
              `Listed "${listing.name}" at $${listing.price}. You would earn $${revenueSplit(listing.price).designer.toFixed(2)} a sale.`,
              { tone: "success", duration: 7000 },
            )
            setName("")
          }}
        >
          List this design
        </Button>
        {listings.length > 0 && (
          <div className="grid gap-1">
            {listings.map((l) => (
              <p key={l.id} className="flex justify-between text-[12.5px] text-fg-2">
                <span>
                  {l.name} · by {l.designer}
                </span>
                <span>
                  ${l.price} · {l.status}
                </span>
              </p>
            ))}
          </div>
        )}
      </div>

      {sales.length > 0 && (
        <p className="text-[12px] leading-[1.45] text-fg-3">
          Demo sales recorded here: {sales.length}. Designers would have earned ${earned.toFixed(2)} so far.
        </p>
      )}
    </Section>
  )
}
