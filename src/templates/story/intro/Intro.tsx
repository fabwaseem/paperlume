"use client"

import { ArrowUp } from "lucide-react"
import { Icon, Logo, Photo, useDesign, T } from "@/templates/kit"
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
            <T k="badge" />
          </span>
        )}
      </header>

      <div className={s.bottom}>
        <p className={s.name}>
          <T k="brand.name" /> · <T k="brand.role" />
        </p>
        <h1 className={s.h1}>
          <T k="headline.lead" /> <span><T k="headline.accent" /></span>
        </h1>

        {show("areas") && (
          <ul className={s.list}>
            {c.areas.map((a, _i) => (
              <li key={_i}>
                <Icon name={a.icon} size={30} />
                <T k={`areas.${_i}.title`} />
              </li>
            ))}
          </ul>
        )}

        {show("cta") && (
          <div className={s.cta}>
            <ArrowUp size={30} strokeWidth={2.6} aria-hidden />
            <span><T k="cta.button" /></span>
            {show("contact") && <em><T k="contact.website" /></em>}
          </div>
        )}
      </div>
    </div>
  )
}
