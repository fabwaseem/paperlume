"use client"

import { ArrowRight, Globe, Mail, Sparkles } from "lucide-react"
import { Fill, Icon, Logo, Photo, QR, Socials, useDesign, T, flatItems } from "@/templates/kit"
import s from "./Lavender.module.css"

/** Airy SaaS landing look: soft gradient, two-tone headline, floating stat cards, icon row. */
export function Lavender() {
  const { c, show, density } = useDesign()
  const compact = density === "compact"
  const items = flatItems(c)

  return (
    <div className={s.page} data-surface>
      <header className={s.nav}>
        <div className={s.brand}>
          <Logo size={40} className={s.logo} />
          <div>
            <b><T k="brand.name" /></b>
            <span><T k="brand.role" /></span>
          </div>
        </div>
        <span className={s.navButton}><T k="cta.button" /></span>
      </header>

      <section className={s.hero}>
        <div className={s.heroText}>
          {show("badge") && <span className={s.pill}><T k="badge" /></span>}
          <h1 className={s.h1}>
            <span><T k="headline.lead" /></span> <span data-accent><T k="headline.accent" /></span>
          </h1>
          <p className={s.lede}><T k="lede" /></p>
          <div className={s.actions}>
            <span className={s.primary}>
              <T k="cta.button" />
              <ArrowRight size={18} strokeWidth={2.2} aria-hidden />
            </span>
            <span className={s.link}>
              <Globe size={18} strokeWidth={2} aria-hidden />
              <T k="contact.website" />
            </span>
          </div>
        </div>
        <div className={s.visual}>
          <div className={s.blob} />
          <Photo className={s.photo} alt={c.brand.name} />
          <svg className={s.squiggle} viewBox="0 0 120 60" fill="none" aria-hidden>
            <path d="M4 40 C 30 4, 52 60, 70 30 S 110 10, 116 26" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          {show("stats") && (
            <div className={s.statCards}>
              {c.stats.map((st, i) => (
                <div key={i} className={s.statCard}>
                  <i>
                    <Icon name={(["rocket", "search", "sparkles"] as const)[i % 3]} size={18} strokeWidth={2} />
                  </i>
                  <div>
                    <b><T k={`stats.${i}.value`} /></b>
                    <span><T k={`stats.${i}.label`} /></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Socials className={s.socials} size={18} />

      {show("stack") && (
        <section className={s.trust}>
          <p>Built with</p>
          <div>
            {c.stack.map((t, _i) => (
              <span key={_i}><T k={`stack.${_i}`} /></span>
            ))}
          </div>
        </section>
      )}

      <Fill />

      {show("areas") && (
        <section className={s.features}>
          <h2 className={s.h2}><T k="areasTitle" /></h2>
          <div className={s.featureRow} data-count={items.length}>
            {items.map((it) => (
              <div key={it.path} className={s.feature}>
                <i>
                  <Icon name={it.icon} size={26} strokeWidth={1.8} />
                </i>
                <b><T k={`${it.path}.name`} /></b>
                {!compact && <span><T k={`${it.path}.body`} /></span>}
              </div>
            ))}
          </div>
        </section>
      )}

      {show("steps") && !compact && (
        <>
          <Fill />
          <section className={s.stepsWrap}>
            <h2 className={s.h2}><T k="stepsTitle" /></h2>
            <ol className={s.steps}>
              {c.steps.map((st, i) => (
                <li key={i}>
                  <span>{i + 1}</span>
                  <b><T k={`steps.${i}.title`} /></b>
                  <p><T k={`steps.${i}.body`} /></p>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}

      <Fill />

      {show("cta") && (
        <section className={s.banner}>
          <i className={s.trophy}>
            <Sparkles size={34} strokeWidth={1.8} aria-hidden />
          </i>
          <div className={s.bannerText}>
            <h2><T k="cta.title" /></h2>
            <p><T k="cta.body" /></p>
          </div>
          {show("qr") && <QR size={96} />}
          <div className={s.bannerSide}>
            <span className={s.primary}>
              <T k="cta.button" />
              <ArrowRight size={18} strokeWidth={2.2} aria-hidden />
            </span>
            {show("contact") && (
              <span className={s.mail}>
                <Mail size={16} strokeWidth={2} aria-hidden />
                <T k="contact.email" />
              </span>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
