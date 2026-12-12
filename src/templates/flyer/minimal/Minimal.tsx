"use client"

import { Fill, Logo, QR, Socials, useDesign, T, flatItems } from "@/templates/kit"
import s from "./Minimal.module.css"

/** Swiss-style typography: huge headline, hairline rules, a numbered list. No boxes. */
export function Minimal() {
  const { c, show } = useDesign()
  const items = flatItems(c)
  return (
    <div className={s.page} data-surface>
      <header className={s.top}>
        <span><T k="brand.name" /></span>
        <span><T k="brand.role" /></span>
        <Logo size={40} />
      </header>

      <h1 className={s.h1}>
        <T k="headline.lead" /> <em><T k="headline.accent" /></em>
      </h1>

      <div className={s.intro}>
        <p><T k="lede" /></p>
        {show("badge") && <span className={s.badge}>● <T k="badge" /></span>}
      </div>

      <Fill />

      {show("areas") && (
        <section>
          <div className={s.label}><T k="areasTitle" /></div>
          <ol className={s.list}>
            {items.map((it, i) => (
              <li key={it.path}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <b data-heading><T k={`${it.path}.name`} /></b>
                <p><T k={`${it.path}.body`} /></p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <Fill />

      {show("stats") && (
        <section className={s.stats}>
          {c.stats.map((st, _i) => (
            <div key={_i}>
              <b data-heading><T k={`stats.${_i}.value`} /></b>
              <span><T k={`stats.${_i}.label`} /></span>
            </div>
          ))}
        </section>
      )}

      <footer className={s.foot}>
        <div>
          {show("cta") && <h2><T k="cta.title" /></h2>}
          {show("contact") && (
            <p>
              <T k="contact.website" /> — <T k="contact.email" />
              {c.contact.phone && ` — $<T k="contact.phone" />`}
            </p>
          )}
          <Socials size={16} className={s.socials} />
        </div>
        {show("qr") && <QR size={110} />}
      </footer>
    </div>
  )
}
