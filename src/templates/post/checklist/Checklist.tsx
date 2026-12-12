"use client"

import { Check } from "lucide-react"
import { Logo, Photo, useDesign, T, flatItems } from "@/templates/kit"
import s from "./Checklist.module.css"

/** A checklist post: what you get, ticked off, with a small portrait. */
export function Checklist() {
  const { c, show } = useDesign()
  const items = flatItems(c).slice(0, 5)
  return (
    <div className={s.page} data-surface>
      <header className={s.head}>
        <div>
          <span className={s.kicker}><T k="areasTitle" /></span>
          <h1 className={s.h1}><T k="headline.lead" /></h1>
        </div>
        {show("photo") && <Photo className={s.photo} alt={c.brand.name} />}
      </header>

      <ul className={s.list}>
        {items.map((it) => (
          <li key={it.path}>
            <span className={s.tick}>
              <Check size={26} strokeWidth={3} aria-hidden />
            </span>
            <b data-heading><T k={`${it.path}.name`} /></b>
          </li>
        ))}
      </ul>

      <footer className={s.foot}>
        <div className={s.brand}>
          <Logo size={40} />
          <span><T k="brand.name" /></span>
        </div>
        {show("cta") && <span className={s.cta}><T k="cta.button" /> →</span>}
      </footer>
    </div>
  )
}
