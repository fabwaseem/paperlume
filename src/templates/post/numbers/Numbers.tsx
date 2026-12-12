"use client"

import { Logo, useDesign } from "@/templates/kit"
import s from "./Numbers.module.css"

/** Proof in numbers: one hero figure, two supporting ones, a short line. */
export function Numbers() {
  const { c, show } = useDesign()
  const [hero, ...rest] = c.stats
  return (
    <div className={s.page} data-surface>
      <header className={s.top}>
        <div className={s.brand}>
          <Logo size={44} />
          <span>{c.brand.name}</span>
        </div>
        <span className={s.kicker}>{c.brand.role}</span>
      </header>

      {hero && (
        <section className={s.hero}>
          <b data-heading>{hero.value}</b>
          <span>{hero.label}</span>
        </section>
      )}

      <section className={s.rest}>
        {rest.map((st) => (
          <div key={st.label}>
            <b data-heading>{st.value}</b>
            <span>{st.label}</span>
          </div>
        ))}
      </section>

      <footer className={s.foot}>
        <h2>
          {c.statement.lead} <em>{c.statement.accent}</em>
        </h2>
        {show("contact") && <span className={s.site}>{c.contact.website}</span>}
      </footer>
    </div>
  )
}
