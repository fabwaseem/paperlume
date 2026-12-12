"use client"

import { ArrowRight, CheckCircle2, Globe, Mail, Phone } from "lucide-react"
import { Fill, Icon, Logo, Photo, QR, Socials, useDesign } from "@/templates/kit"
import s from "./Sky.module.css"

/** Friendly and bright: a sky hero with floating cards, a feature grid and a "Meet" band. */
export function Sky() {
  const { c, show, compact } = useDesign()
  const items = c.areas.flatMap((a) => a.items.map((it) => ({ ...it, icon: a.icon })))
  const [s1, s2, s3] = c.stats

  return (
    <div className={s.page} data-surface>
      <section className={s.hero}>
        <header className={s.top}>
          <div className={s.brand}>
            <Logo size={42} tone="accent" />
            <b>{c.brand.name}</b>
          </div>
          {show("badge") && <span className={s.badge}>{c.badge}</span>}
        </header>

        <div className={s.heroGrid}>
          <div className={s.heroText}>
            <p className={s.kicker}>{c.brand.role}</p>
            <h1 className={s.h1}>
              {c.headline.lead} <span>{c.headline.accent}</span>
            </h1>
            <p className={s.lede}>{c.lede}</p>
            <span className={s.button}>
              {c.cta.button}
              <ArrowRight size={18} strokeWidth={2.4} aria-hidden />
            </span>
          </div>

          <div className={s.visual}>
            <div className={s.ring} />
            <Photo className={s.photo} alt={c.brand.name} />
            {show("stats") && s1 && (
              <div className={`${s.float} ${s.f1}`}>
                <b>{s1.value}</b>
                <span>{s1.label}</span>
              </div>
            )}
            {show("stats") && s2 && (
              <div className={`${s.float} ${s.f2}`}>
                <i>
                  <Icon name="sparkles" size={18} />
                </i>
                <div>
                  <b>{s2.value}</b>
                  <span>{s2.label}</span>
                </div>
              </div>
            )}
            {show("stats") && s3 && (
              <div className={`${s.float} ${s.f3}`}>
                <b>{s3.value}</b>
                <span>{s3.label}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className={s.body}>
        {show("areas") && (
          <section>
            <h2 className={s.h2}>{c.areasTitle}</h2>
            <div className={s.grid}>
              {items.slice(0, compact ? 3 : 6).map((it) => (
                <article key={it.name} className={s.card}>
                  <i>
                    <Icon name={it.icon} size={22} />
                  </i>
                  <b>{it.name}</b>
                  {!compact && <p>{it.body}</p>}
                </article>
              ))}
            </div>
          </section>
        )}

        <Fill />

        {show("steps") && !compact && (
          <section className={s.meet}>
            <div className={s.meetText}>
              <h2 className={s.h2}>{c.stepsTitle}</h2>
              <ul>
                {c.steps.map((st) => (
                  <li key={st.title}>
                    <CheckCircle2 size={20} strokeWidth={2.2} aria-hidden />
                    <div>
                      <b>{st.title}</b>
                      <span>{st.body}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            {show("statement") && (
              <blockquote className={s.quote}>
                <p>
                  {c.statement.lead} <span>{c.statement.accent}</span>
                </p>
                <footer>
                  <Logo size={30} tone="accent" />
                  {c.brand.name}
                </footer>
              </blockquote>
            )}
          </section>
        )}

        <Fill />

        {show("cta") && (
          <section className={s.cta}>
            <div>
              <h2>{c.cta.title}</h2>
              <p>{c.cta.body}</p>
              {show("stack") && (
                <div className={s.stack}>
                  {c.stack.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              )}
            </div>
            {show("contact") && (
              <div className={s.contact}>
                <span>
                  <Globe size={18} aria-hidden />
                  {c.contact.website}
                </span>
                <span>
                  <Mail size={18} aria-hidden />
                  {c.contact.email}
                </span>
                {c.contact.phone && (
                  <span>
                    <Phone size={18} aria-hidden />
                    {c.contact.phone}
                  </span>
                )}
                <Socials size={17} gap={14} />
                {show("qr") && (
                  <span className={s.qrRow}>
                    <QR size={76} tone="paper" />
                    {c.qr.label}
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
