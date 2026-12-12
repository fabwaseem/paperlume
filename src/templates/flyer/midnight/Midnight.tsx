"use client"

import { ArrowUpRight } from "lucide-react"
import { Fill, Icon, Logo, Photo, QR, Socials, useDesign, T, flatItems } from "@/templates/kit"
import s from "./Midnight.module.css"

/** Dark editorial: serif headline with an italic accent line, hairline rules, one warm accent. */
export function Midnight() {
  const { c, show } = useDesign()
  const items = flatItems(c).slice(0, 6)
  return (
    <div className={s.page} data-surface>
      <header className={s.top}>
        <div className={s.brand}>
          <Logo size={44} tone="accent" />
          <div>
            <b><T k="brand.name" /></b>
            <span><T k="brand.role" /></span>
          </div>
        </div>
        {show("badge") && (
          <span className={s.badge}>
            <i aria-hidden />
            <T k="badge" />
          </span>
        )}
      </header>

      <section className={s.hero}>
        <div>
          <h1 className={s.h1}>
            <T k="headline.lead" /> <span><T k="headline.accent" /></span>
          </h1>
          <p className={s.lede}><T k="lede" /></p>
        </div>
        <figure className={s.portrait} style={{ margin: 0 }}>
          <Photo className={s.photo} alt={c.brand.name} />
          <figcaption className={s.caption}>
            <T k="brand.name" />
            <span>{new Date().getFullYear()}</span>
          </figcaption>
        </figure>
      </section>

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

      <Fill />

      {show("areas") && (
        <section className={s.services}>
          <h2 className={s.h2}>
            <T k="areasTitle" />
            <small>{String(items.length).padStart(2, "0")} services</small>
          </h2>
          <ul>
            {items.map((it) => (
              <li key={it.path}>
                <span className={s.ico}>
                  <Icon name={it.icon} size={24} />
                </span>
                <div>
                  <b><T k={`${it.path}.name`} /></b>
                  <p><T k={`${it.path}.body`} /></p>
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
            <h2><T k="cta.title" /></h2>
            {show("contact") && (
              <p>
                <T k="contact.website" /> · <T k="contact.email" />
              </p>
            )}
            <Socials size={17} className={s.socials} />
          </div>
          {show("qr") ? (
            <QR size={120} tone="paper" />
          ) : (
            <span className={s.go}>
              <T k="cta.button" />
              <ArrowUpRight size={24} strokeWidth={2.4} aria-hidden />
            </span>
          )}
        </footer>
      )}
    </div>
  )
}
