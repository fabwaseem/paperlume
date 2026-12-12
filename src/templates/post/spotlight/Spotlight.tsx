"use client"

import { ArrowUpRight } from "lucide-react"
import { Icon, Logo, Photo, useDesign, T, flatItems } from "@/templates/kit"
import s from "./Spotlight.module.css"

/** Services at a glance: headline, photo and four service tiles. */
export function Spotlight() {
  const { c, show } = useDesign()
  const items = flatItems(c).slice(0, 4)
  return (
    <div className={s.page} data-surface>
      <section className={s.head}>
        <div className={s.headText}>
          <div className={s.brand}>
            <Logo size={46} tone="accent" />
            <span><T k="brand.name" /></span>
          </div>
          <h1 className={s.h1}>
            <T k="headline.lead" /> <mark><T k="headline.accent" /></mark>
          </h1>
        </div>
        {show("photo") && <Photo className={s.photo} alt={c.brand.name} />}
      </section>

      {show("areas") && (
        <section className={s.grid}>
          {items.map((it, i) => (
            <div key={it.path} className={s.tile} data-hot={i === 0 ? "" : undefined}>
              <Icon name={it.icon} size={34} />
              <b data-heading><T k={`${it.path}.name`} /></b>
            </div>
          ))}
        </section>
      )}

      {show("cta") && (
        <footer className={s.foot}>
          <span>{show("contact") ? <T k="contact.website" /> : <T k="cta.title" />}</span>
          <span className={s.go}>
            <T k="cta.button" />
            <ArrowUpRight size={26} strokeWidth={2.4} aria-hidden />
          </span>
        </footer>
      )}
    </div>
  )
}
