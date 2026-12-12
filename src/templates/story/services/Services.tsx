"use client"

import { Fragment } from "react"
import { ChevronUp } from "lucide-react"
import { Fill, Icon, Logo, useDesign, T } from "@/templates/kit"
import s from "./Services.module.css"

/** A story listing services as big stacked cards with a swipe-up CTA. */
export function Services() {
  const { c, show } = useDesign()
  const areas = c.areas.slice(0, 4)
  return (
    <div className={s.page} data-surface>
      <header className={s.top}>
        <Logo size={56} />
        <div>
          <b><T k="brand.name" /></b>
          <span><T k="brand.role" /></span>
        </div>
      </header>

      <h1 className={s.h1}><T k="areasTitle" /></h1>

      <Fill />

      <section className={s.cards}>
        {areas.map((a, i) => (
          <div key={i} className={s.card} data-tone={i % 2}>
            <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
            <Icon name={a.icon} size={52} />
            <b data-heading><T k={`areas.${i}.title`} /></b>
            <p>
              {a.items.map((it, j) => (
                <Fragment key={j}>
                  {j > 0 && " · "}
                  <T k={`areas.${i}.items.${j}.name`} />
                </Fragment>
              ))}
            </p>
          </div>
        ))}
      </section>

      <Fill />

      {show("cta") && (
        <footer className={s.foot}>
          <ChevronUp size={44} strokeWidth={2.5} aria-hidden />
          <b><T k="cta.button" /></b>
          {show("contact") && <span><T k="contact.website" /></span>}
        </footer>
      )}
    </div>
  )
}
