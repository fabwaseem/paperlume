"use client"

import { ArrowUpRight, Globe, Mail, Phone } from "lucide-react"
import { Fill, Icon, Logo, Photo, QR, Socials, useDesign } from "@/templates/kit"
import s from "./Deck.module.css"

/** Presentation-deck look: a colour field holding white cards, a second accent, a numbered pill list. */
export function Deck() {
  const { c, show, density } = useDesign()
  const compact = density === "compact"
  const items = c.areas.flatMap((a) => a.items.map((it) => ({ ...it, icon: a.icon })))
  const [firstStat, secondStat, thirdStat] = c.stats

  return (
    <div className={s.page} data-surface>
      <div className={s.caption}>
        <span>{c.brand.role}</span>
        <span>{c.contact.website}</span>
      </div>

      <section className={`${s.card} ${s.hero}`}>
        <div className={s.heroLeft}>
          <div className={s.brandRow}>
            <Logo size={46} className={s.logo} />
          </div>
          <h1 className={s.name}>
            {c.brand.name}
            <sup>*</sup>
          </h1>
          <p className={s.tagline}>
            <span>*</span>
            {c.headline.lead} <b>{c.headline.accent}</b>
          </p>
          {show("stats") && (
            <div className={s.statBoxes}>
              {[firstStat, secondStat].filter(Boolean).map((st) => (
                <div key={st.label}>
                  <b>{st.value}</b>
                  <span>{st.label}</span>
                </div>
              ))}
            </div>
          )}
          <span className={s.outline}>
            {c.cta.button}
            <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden />
          </span>
        </div>
        <div className={s.heroRight}>
          <Photo className={s.photo} alt={c.brand.name} />
          {show("stats") && thirdStat && (
            <div className={s.chip}>
              <b>{thirdStat.value}</b>
              <span>{thirdStat.label}</span>
            </div>
          )}
          <div className={s.dots}>
            {c.areas.map((a, i) => (
              <i key={a.title} data-tone={i % 3}>
                <Icon name={a.icon} size={18} strokeWidth={2} />
              </i>
            ))}
          </div>
        </div>
      </section>

      <Fill />

      <section className={s.row}>
        {show("statement") && (
          <div className={`${s.card} ${s.why}`}>
            <div className={s.whyBlock}>
              <span className={s.question}>?</span>
              <p>
                {c.statement.lead} <b>{c.statement.accent}</b>
              </p>
            </div>
          </div>
        )}
        {show("areas") && (
          <div className={`${s.card} ${s.get}`}>
            <h2>
              {c.areasTitle} <span>.</span>
            </h2>
            <div className={s.getGrid}>
              {items.slice(0, compact ? 4 : 6).map((it, i) => (
                <div key={it.name}>
                  <i data-tone={i % 3} />
                  <b>{it.name}</b>
                  {!compact && <span>{it.body}</span>}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {show("steps") && !compact && (
        <>
          <Fill />
          <section className={`${s.card} ${s.steps}`}>
            <h2>{c.stepsTitle}</h2>
            <div className={s.stepRow}>
              {c.steps.map((st, i) => (
                <div key={st.title} data-tone={i % 2}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <b>{st.title}</b>
                  <p>{st.body}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <Fill />

      <section className={`${s.card} ${s.closing}`}>
        {show("cta") && (
          <div className={s.ctaBlock}>
            {show("qr") && <QR size={84} className={s.qr} />}
            <h2>{c.cta.title}</h2>
            <p>{c.cta.body}</p>
            {show("contact") && (
              <div className={s.contact}>
                <span>
                  <Mail size={17} strokeWidth={2} aria-hidden />
                  {c.contact.email}
                </span>
                <span>
                  <Globe size={17} strokeWidth={2} aria-hidden />
                  {c.contact.website}
                </span>
                {c.contact.phone && (
                  <span>
                    <Phone size={17} strokeWidth={2} aria-hidden />
                    {c.contact.phone}
                  </span>
                )}
                <Socials size={16} gap={12} />
              </div>
            )}
          </div>
        )}
        {show("stack") && (
          <ol className={s.pills}>
            {c.stack.map((t, i) => (
              <li key={t} data-tone={i % 2}>
                <span>{t}</span>
                <i>{String(i + 1).padStart(2, "0")}</i>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}
