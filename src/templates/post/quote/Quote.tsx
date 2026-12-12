"use client"

import { Logo, Photo, useDesign, T } from "@/templates/kit"
import s from "./Quote.module.css"

/** A single strong statement with the author underneath. Square or portrait posts. */
export function Quote() {
  const { c, show } = useDesign()
  return (
    <div className={s.page} data-surface>
      <header className={s.top}>
        <Logo size={56} />
        {show("badge") && <span className={s.badge}><T k="badge" /></span>}
      </header>

      <div className={s.mark} aria-hidden>
        “
      </div>

      <h1 className={s.quote}>
        <T k="statement.lead" /> <span><T k="statement.accent" /></span>
      </h1>

      <footer className={s.author}>
        {show("photo") && <Photo className={s.avatar} alt={c.brand.name} />}
        <div>
          <b data-heading><T k="brand.name" /></b>
          <span><T k="brand.role" /></span>
        </div>
        {show("contact") && <em><T k="contact.website" /></em>}
      </footer>
    </div>
  )
}
