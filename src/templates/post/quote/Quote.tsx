"use client"

import { Logo, Photo, useDesign } from "@/templates/kit"
import s from "./Quote.module.css"

/** A single strong statement with the author underneath. Square or portrait posts. */
export function Quote() {
  const { c, show } = useDesign()
  return (
    <div className={s.page} data-surface>
      <header className={s.top}>
        <Logo size={56} />
        {show("badge") && <span className={s.badge}>{c.badge}</span>}
      </header>

      <div className={s.mark} aria-hidden>
        “
      </div>

      <h1 className={s.quote}>
        {c.statement.lead} <span>{c.statement.accent}</span>
      </h1>

      <footer className={s.author}>
        {show("photo") && <Photo className={s.avatar} alt={c.brand.name} />}
        <div>
          <b data-heading>{c.brand.name}</b>
          <span>{c.brand.role}</span>
        </div>
        {show("contact") && <em>{c.contact.website}</em>}
      </footer>
    </div>
  )
}
