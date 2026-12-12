"use client"

import { ArrowUpRight, Globe, Mail, Phone } from "lucide-react"
import { Fill, Icon, Logo, Photo, QR, Socials, useDesign } from "@/templates/kit"
import s from "./Bento.module.css"

/** Bold tiles on light grey: a black pill bar, huge uppercase type, the photo on an accent tile. */
export function Bento() {
  const { c, show, density } = useDesign()
  const compact = density === "compact"

  return (
    <div className={s.page} data-surface>
      <header className={s.bar}>
        <div className={s.barBrand}>
          <Logo size={34} className={s.barLogo} />
          <span>{c.brand.name}</span>
        </div>
        <span className={s.barCta}>{c.contact.website}</span>
      </header>

      <section className={s.hero}>
        <div className={s.heroText}>
          <h1 className={s.h1}>
            {c.headline.lead} <mark>{c.headline.accent}</mark>
          </h1>
          <p className={s.lede}>{c.lede}</p>
          <div className={s.heroActions}>
            <span className={s.button}>
              {c.cta.button}
              <ArrowUpRight size={18} strokeWidth={2.4} aria-hidden />
            </span>
            {show("badge") && (
              <span className={s.badge}>
                <i />
                {c.badge}
              </span>
            )}
          </div>
        </div>
        <div className={s.photoTile}>
          <Photo className={s.photo} alt={c.brand.name} />
          <div className={s.nameCard}>
            <b>{c.brand.name}</b>
            <span>{c.brand.role}</span>
          </div>
        </div>
      </section>

      {show("stats") && (
        <section className={s.stats}>
          {c.stats.map((st, i) => (
            <div key={st.label} className={s.tile} data-dark={i === 0 ? "" : undefined}>
              <b className={s.statValue}>{st.value}</b>
              <span className={s.statLabel}>{st.label}</span>
            </div>
          ))}
        </section>
      )}

      {show("areas") && (
        <section className={s.areas}>
          {c.areas.map((a) => (
            <article key={a.title} className={s.tile}>
              <span className={s.blob}>
                <Icon name={a.icon} size={30} strokeWidth={2} />
              </span>
              <h2>{a.title}</h2>
              <ul>
                {a.items.map((it) => (
                  <li key={it.name}>
                    <b>{it.name}</b>
                    {!compact && <span>{it.body}</span>}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      )}

      {show("steps") && !compact && (
        <section className={s.steps}>
          <div className={`${s.tile} ${s.stepsHead}`}>
            <h2>{c.stepsTitle}</h2>
          </div>
          {c.steps.map((st, i) => (
            <div key={st.title} className={s.tile}>
              <span className={s.stepNum}>{String(i + 1).padStart(2, "0")}</span>
              <b>{st.title}</b>
              <span>{st.body}</span>
            </div>
          ))}
        </section>
      )}

      <Fill />

      <section className={s.bottom}>
        {show("cta") && (
          <div className={`${s.tile} ${s.cta}`}>
            <h2>{c.cta.title}</h2>
            <p>{c.cta.body}</p>
            {show("contact") && (
              <div className={s.contacts}>
                <span>
                  <i>
                    <Mail size={18} strokeWidth={2.2} aria-hidden />
                  </i>
                  {c.contact.email}
                </span>
                <span>
                  <i>
                    <Globe size={18} strokeWidth={2.2} aria-hidden />
                  </i>
                  {c.contact.website}
                </span>
                {c.contact.phone && (
                  <span>
                    <i>
                      <Phone size={18} strokeWidth={2.2} aria-hidden />
                    </i>
                    {c.contact.phone}
                  </span>
                )}
              </div>
            )}
            <Socials className={s.socials} size={18} />
          </div>
        )}
        {(show("stack") || c.promise || show("qr")) && (
          <div className={`${s.tile} ${s.stackTile}`} data-dark="">
            {show("stack") && (
              <div className={s.stack}>
                {c.stack.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            )}
            {c.promise && <p className={s.promise}>{c.promise}</p>}
            {show("qr") && (
              <div className={s.qrRow}>
                <QR size={84} tone="paper" />
                <span>{c.qr.label}</span>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
