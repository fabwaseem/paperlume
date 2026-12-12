"use client"

import { Fill, Logo, QR, Socials, useDesign } from "@/templates/kit"
import s from "./Minimal.module.css"

/** Swiss-style typography: huge headline, hairline rules, a numbered list. No boxes. */
export function Minimal() {
  const { c, show } = useDesign()
  const items = c.areas.flatMap((a) => a.items)
  return (
    <div className={s.page} data-surface>
      <header className={s.top}>
        <span>{c.brand.name}</span>
        <span>{c.brand.role}</span>
        <Logo size={40} />
      </header>

      <h1 className={s.h1}>
        {c.headline.lead} <em>{c.headline.accent}</em>
      </h1>

      <div className={s.intro}>
        <p>{c.lede}</p>
        {show("badge") && <span className={s.badge}>● {c.badge}</span>}
      </div>

      <Fill />

      {show("areas") && (
        <section>
          <div className={s.label}>{c.areasTitle}</div>
          <ol className={s.list}>
            {items.map((it, i) => (
              <li key={it.name}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <b data-heading>{it.name}</b>
                <p>{it.body}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <Fill />

      {show("stats") && (
        <section className={s.stats}>
          {c.stats.map((st) => (
            <div key={st.label}>
              <b data-heading>{st.value}</b>
              <span>{st.label}</span>
            </div>
          ))}
        </section>
      )}

      <footer className={s.foot}>
        <div>
          {show("cta") && <h2>{c.cta.title}</h2>}
          {show("contact") && (
            <p>
              {c.contact.website} — {c.contact.email}
              {c.contact.phone && ` — ${c.contact.phone}`}
            </p>
          )}
          <Socials size={16} className={s.socials} />
        </div>
        {show("qr") && <QR size={110} />}
      </footer>
    </div>
  )
}
