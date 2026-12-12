"use client"

import { ArrowUp } from "lucide-react"
import { Icon, Logo, Photo, useDesign } from "@/templates/kit"
import s from "./Intro.module.css"

/** A 9:16 introduction: full-bleed photo, headline, services and a swipe-up line. */
export function Intro() {
  const { c, show } = useDesign()
  return (
    <div className={s.page} data-surface>
      {show("photo") && <Photo className={s.photo} alt={c.brand.name} />}
      <div className={s.shade} />

      <header className={s.top}>
        <Logo size={64} tone="accent" />
        {show("badge") && (
          <span className={s.badge}>
            <i />
            {c.badge}
          </span>
        )}
      </header>

      <div className={s.bottom}>
        <p className={s.name}>
          {c.brand.name} · {c.brand.role}
        </p>
        <h1 className={s.h1}>
          {c.headline.lead} <span>{c.headline.accent}</span>
        </h1>

        {show("areas") && (
          <ul className={s.list}>
            {c.areas.map((a) => (
              <li key={a.title}>
                <Icon name={a.icon} size={30} />
                {a.title}
              </li>
            ))}
          </ul>
        )}

        {show("cta") && (
          <div className={s.cta}>
            <ArrowUp size={30} strokeWidth={2.6} aria-hidden />
            <span>{c.cta.button}</span>
            {show("contact") && <em>{c.contact.website}</em>}
          </div>
        )}
      </div>
    </div>
  )
}
