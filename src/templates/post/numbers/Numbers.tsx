"use client"

import { Logo, useDesign, T } from "@/templates/kit"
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
          <span><T k="brand.name" /></span>
        </div>
        <span className={s.kicker}><T k="brand.role" /></span>
      </header>

      {hero && (
        <section className={s.hero}>
          <b data-heading><T k="stats.0.value" /></b>
          <span><T k="stats.0.label" /></span>
        </section>
      )}

      <section className={s.rest}>
        {rest.map((st, si) => (
          <div key={si}>
            <b data-heading><T k={`stats.${si + 1}.value`} /></b>
            <span><T k={`stats.${si + 1}.label`} /></span>
          </div>
        ))}
      </section>

      <footer className={s.foot}>
        <h2>
          <T k="statement.lead" /> <em><T k="statement.accent" /></em>
        </h2>
        {show("contact") && <span className={s.site}><T k="contact.website" /></span>}
      </footer>
    </div>
  )
}
