"use client"

import { ArrowRight, CheckCircle2, Globe, Mail, Phone } from "lucide-react"
import { Fill, Icon, Logo, Photo, QR, Socials, useDesign, T, flatItems } from "@/templates/kit"
import s from "./Sky.module.css"

/** Friendly and bright: a sky hero with floating cards, a feature grid and a "Meet" band. */
export function Sky() {
  const { c, show, compact } = useDesign()
  const items = flatItems(c)
  const [s1, s2, s3] = c.stats

  return (
    <div className={s.page} data-surface>
      <section className={s.hero}>
        <div className={s.top}>
          <div className={s.brand}>
            <Logo size={42} tone="accent" />
            <b><T k="brand.name" /></b>
          </div>
          {show("badge") && <span className={s.badge}><T k="badge" /></span>}
        </div>

        <div className={s.heroGrid}>
          <div className={s.heroText}>
            <p className={s.kicker}><T k="brand.role" /></p>
            <h1 className={s.h1}>
              <T k="headline.lead" /> <span><T k="headline.accent" /></span>
            </h1>
            <p className={s.lede}><T k="lede" /></p>
            <span className={s.button}>
              <T k="cta.button" />
              <ArrowRight size={18} strokeWidth={2.4} aria-hidden />
            </span>
          </div>

          <div className={s.visual}>
            <div className={s.ring} />
            <Photo className={s.photo} alt={c.brand.name} />
            {show("stats") && s1 && (
              <div className={`${s.float} ${s.f1}`}>
                <b><T k="stats.0.value" /></b>
                <span><T k="stats.0.label" /></span>
              </div>
            )}
            {show("stats") && s2 && (
              <div className={`${s.float} ${s.f2}`}>
                <i>
                  <Icon name="sparkles" size={18} />
                </i>
                <div>
                  <b><T k="stats.1.value" /></b>
                  <span><T k="stats.1.label" /></span>
                </div>
              </div>
            )}
            {show("stats") && s3 && (
              <div className={`${s.float} ${s.f3}`}>
                <b><T k="stats.2.value" /></b>
                <span><T k="stats.2.label" /></span>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className={s.body}>
        {show("areas") && (
          <section>
            <h2 className={s.h2}><T k="areasTitle" /></h2>
            <div className={s.grid}>
              {items.slice(0, compact ? 3 : 6).map((it) => (
                <article key={it.path} className={s.card}>
                  <i>
                    <Icon name={it.icon} size={22} />
                  </i>
                  <b><T k={`${it.path}.name`} /></b>
                  {!compact && <p><T k={`${it.path}.body`} /></p>}
                </article>
              ))}
            </div>
          </section>
        )}

        <Fill />

        {show("steps") && !compact && (
          <section className={s.meet}>
            <div className={s.meetText}>
              <h2 className={s.h2}><T k="stepsTitle" /></h2>
              <ul>
                {c.steps.map((st, _i) => (
                  <li key={_i}>
                    <CheckCircle2 size={20} strokeWidth={2.2} aria-hidden />
                    <div>
                      <b><T k={`steps.${_i}.title`} /></b>
                      <span><T k={`steps.${_i}.body`} /></span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            {show("statement") && (
              <blockquote className={s.quote}>
                <p>
                  <T k="statement.lead" /> <span><T k="statement.accent" /></span>
                </p>
                <div className={s.quoteFoot}>
                  <Logo size={30} tone="accent" />
                  <T k="brand.name" />
                </div>
              </blockquote>
            )}
          </section>
        )}

        <Fill />

        {show("cta") && (
          <section className={s.cta}>
            <div>
              <h2><T k="cta.title" /></h2>
              <p><T k="cta.body" /></p>
              {show("stack") && (
                <div className={s.stack}>
                  {c.stack.map((t, _i) => (
                    <span key={_i}><T k={`stack.${_i}`} /></span>
                  ))}
                </div>
              )}
            </div>
            {show("contact") && (
              <div className={s.contact}>
                <span>
                  <Globe size={18} aria-hidden />
                  <T k="contact.website" />
                </span>
                <span>
                  <Mail size={18} aria-hidden />
                  <T k="contact.email" />
                </span>
                {c.contact.phone && (
                  <span>
                    <Phone size={18} aria-hidden />
                    <T k="contact.phone" />
                  </span>
                )}
                <Socials size={17} gap={14} />
                {show("qr") && (
                  <span className={s.qrRow}>
                    <QR size={76} tone="paper" />
                    <T k="qr.label" />
                  </span>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
