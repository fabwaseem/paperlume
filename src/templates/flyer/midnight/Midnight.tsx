"use client"

import { ArrowUpRight } from "lucide-react"
import { Fill, Icon, Logo, Photo, QR, Socials, useDesign } from "@/templates/kit"
import s from "./Midnight.module.css"

/** Dark and luminous: glowing accent, a portrait in a ring, services in a list. */
export function Midnight() {
  const { c, show } = useDesign()
  const items = c.areas.flatMap((a) => a.items.map((it) => ({ ...it, icon: a.icon }))).slice(0, 6)
  return (
    <div className={s.page} data-surface>
      <header className={s.top}>
        <div className={s.brand}>
          <Logo size={44} tone="accent" />
          <div>
            <b>{c.brand.name}</b>
            <span>{c.brand.role}</span>
          </div>
        </div>
        {show("badge") && (
          <span className={s.badge}>
            <i aria-hidden />
            {c.badge}
          </span>
        )}
      </header>

      <section className={s.hero}>
        <div>
          <h1 className={s.h1}>
            {c.headline.lead} <span>{c.headline.accent}</span>
          </h1>
          <p className={s.lede}>{c.lede}</p>
        </div>
        <div className={s.portrait}>
          <Photo className={s.photo} alt={c.brand.name} />
        </div>
      </section>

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

      <Fill />

      {show("areas") && (
        <section className={s.services}>
          <h2 className={s.h2}>{c.areasTitle}</h2>
          <ul>
            {items.map((it) => (
              <li key={it.name}>
                <span className={s.ico}>
                  <Icon name={it.icon} size={24} />
                </span>
                <div>
                  <b>{it.name}</b>
                  <p>{it.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Fill />

      {show("cta") && (
        <footer className={s.foot}>
          <div className={s.footText}>
            <h2>{c.cta.title}</h2>
            {show("contact") && (
              <p>
                {c.contact.website} · {c.contact.email}
              </p>
            )}
            <Socials size={17} className={s.socials} />
          </div>
          {show("qr") ? (
            <QR size={120} tone="paper" />
          ) : (
            <span className={s.go}>
              {c.cta.button}
              <ArrowUpRight size={24} strokeWidth={2.4} aria-hidden />
            </span>
          )}
        </footer>
      )}
    </div>
  )
}
