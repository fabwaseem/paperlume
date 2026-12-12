"use client"

import { ChevronUp } from "lucide-react"
import { Fill, Icon, Logo, useDesign } from "@/templates/kit"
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
          <b>{c.brand.name}</b>
          <span>{c.brand.role}</span>
        </div>
      </header>

      <h1 className={s.h1}>{c.areasTitle}</h1>

      <Fill />

      <section className={s.cards}>
        {areas.map((a, i) => (
          <div key={a.title} className={s.card} data-tone={i % 2}>
            <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
            <Icon name={a.icon} size={52} />
            <b data-heading>{a.title}</b>
            <p>{a.items.map((it) => it.name).join(" · ")}</p>
          </div>
        ))}
      </section>

      <Fill />

      {show("cta") && (
        <footer className={s.foot}>
          <ChevronUp size={44} strokeWidth={2.5} aria-hidden />
          <b>{c.cta.button}</b>
          {show("contact") && <span>{c.contact.website}</span>}
        </footer>
      )}
    </div>
  )
}
