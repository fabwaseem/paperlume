"use client"

import { ArrowUpRight, Globe, Mail, Phone } from "lucide-react"
import { Fill, Icon, Logo, Photo, QR, Socials, useDesign, T, flatItems } from "@/templates/kit"
import s from "./Deck.module.css"

/** Presentation-deck look: a colour field holding white cards, a second accent, a numbered pill list. */
export function Deck() {
  const { c, show, density } = useDesign()
  const compact = density === "compact"
  const items = flatItems(c)
  const [firstStat, secondStat, thirdStat] = c.stats

  return (
    <div className={s.page} data-surface>
      <div className={s.caption}>
        <span><T k="brand.role" /></span>
        <span><T k="contact.website" /></span>
      </div>

      <section className={`${s.card} ${s.hero}`}>
        <div className={s.heroLeft}>
          <div className={s.brandRow}>
            <Logo size={46} className={s.logo} />
          </div>
          <h1 className={s.name}>
            <T k="brand.name" />
            <sup>*</sup>
          </h1>
          <p className={s.tagline}>
            <span>*</span>
            <T k="headline.lead" /> <b><T k="headline.accent" /></b>
          </p>
          {show("stats") && (
            <div className={s.statBoxes}>
              {[firstStat, secondStat].filter(Boolean).map((st, si) => (
                <div key={si}>
                  <b><T k={`stats.${si}.value`} /></b>
                  <span><T k={`stats.${si}.label`} /></span>
                </div>
              ))}
            </div>
          )}
          <span className={s.outline}>
            <T k="cta.button" />
            <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden />
          </span>
        </div>
        <div className={s.heroRight}>
          <Photo className={s.photo} alt={c.brand.name} />
          {show("stats") && thirdStat && (
            <div className={s.chip}>
              <b><T k="stats.2.value" /></b>
              <span><T k="stats.2.label" /></span>
            </div>
          )}
          <div className={s.dots}>
            {c.areas.map((a, i) => (
              <i key={i} data-tone={i % 3}>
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
                <T k="statement.lead" /> <b><T k="statement.accent" /></b>
              </p>
            </div>
          </div>
        )}
        {show("areas") && (
          <div className={`${s.card} ${s.get}`}>
            <h2>
              <T k="areasTitle" /> <span>.</span>
            </h2>
            <div className={s.getGrid}>
              {items.slice(0, compact ? 4 : 6).map((it, i) => (
                <div key={it.path}>
                  <i data-tone={i % 3} />
                  <b><T k={`${it.path}.name`} /></b>
                  {!compact && <span><T k={`${it.path}.body`} /></span>}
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
            <h2><T k="stepsTitle" /></h2>
            <div className={s.stepRow}>
              {c.steps.map((st, i) => (
                <div key={i} data-tone={i % 2}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <b><T k={`steps.${i}.title`} /></b>
                  <p><T k={`steps.${i}.body`} /></p>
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
            <h2><T k="cta.title" /></h2>
            <p><T k="cta.body" /></p>
            {show("contact") && (
              <div className={s.contact}>
                <span>
                  <Mail size={17} strokeWidth={2} aria-hidden />
                  <T k="contact.email" />
                </span>
                <span>
                  <Globe size={17} strokeWidth={2} aria-hidden />
                  <T k="contact.website" />
                </span>
                {c.contact.phone && (
                  <span>
                    <Phone size={17} strokeWidth={2} aria-hidden />
                    <T k="contact.phone" />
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
              <li key={i} data-tone={i % 2}>
                <span><T k={`stack.${i}`} /></span>
                <i>{String(i + 1).padStart(2, "0")}</i>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}
