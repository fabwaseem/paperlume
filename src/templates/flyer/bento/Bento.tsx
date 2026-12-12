"use client"

import { ArrowUpRight, Globe, Mail, Phone } from "lucide-react"
import { Fill, Icon, Logo, Photo, QR, Socials, useDesign, T } from "@/templates/kit"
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
          <span><T k="brand.name" /></span>
        </div>
        <span className={s.barCta}><T k="contact.website" /></span>
      </header>

      <section className={s.hero}>
        <div className={s.heroText}>
          <h1 className={s.h1}>
            <T k="headline.lead" /> <mark><T k="headline.accent" /></mark>
          </h1>
          <p className={s.lede}><T k="lede" /></p>
          <div className={s.heroActions}>
            <span className={s.button}>
              <T k="cta.button" />
              <ArrowUpRight size={18} strokeWidth={2.4} aria-hidden />
            </span>
            {show("badge") && (
              <span className={s.badge}>
                <i />
                <T k="badge" />
              </span>
            )}
          </div>
        </div>
        <div className={s.photoTile}>
          <Photo className={s.photo} alt={c.brand.name} />
          <div className={s.nameCard}>
            <b><T k="brand.name" /></b>
            <span><T k="brand.role" /></span>
          </div>
        </div>
      </section>

      {show("stats") && (
        <section className={s.stats}>
          {c.stats.map((st, i) => (
            <div key={i} className={s.tile} data-dark={i === 0 ? "" : undefined}>
              <b className={s.statValue}><T k={`stats.${i}.value`} /></b>
              <span className={s.statLabel}><T k={`stats.${i}.label`} /></span>
            </div>
          ))}
        </section>
      )}

      {show("areas") && (
        <section className={s.areas}>
          {c.areas.map((a, _i) => (
            <article key={_i} className={s.tile}>
              <span className={s.blob}>
                <Icon name={a.icon} size={30} strokeWidth={2} />
              </span>
              <h2><T k={`areas.${_i}.title`} /></h2>
              <ul>
                {a.items.map((it, _j) => (
                  <li key={_j}>
                    <b><T k={`areas.${_i}.items.${_j}.name`} /></b>
                    {!compact && <span><T k={`areas.${_i}.items.${_j}.body`} /></span>}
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
            <h2><T k="stepsTitle" /></h2>
          </div>
          {c.steps.map((st, i) => (
            <div key={i} className={s.tile}>
              <span className={s.stepNum}>{String(i + 1).padStart(2, "0")}</span>
              <b><T k={`steps.${i}.title`} /></b>
              <span><T k={`steps.${i}.body`} /></span>
            </div>
          ))}
        </section>
      )}

      <Fill />

      <section className={s.bottom}>
        {show("cta") && (
          <div className={`${s.tile} ${s.cta}`}>
            <h2><T k="cta.title" /></h2>
            <p><T k="cta.body" /></p>
            {show("contact") && (
              <div className={s.contacts}>
                <span>
                  <i>
                    <Mail size={18} strokeWidth={2.2} aria-hidden />
                  </i>
                  <T k="contact.email" />
                </span>
                <span>
                  <i>
                    <Globe size={18} strokeWidth={2.2} aria-hidden />
                  </i>
                  <T k="contact.website" />
                </span>
                {c.contact.phone && (
                  <span>
                    <i>
                      <Phone size={18} strokeWidth={2.2} aria-hidden />
                    </i>
                    <T k="contact.phone" />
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
                {c.stack.map((t, _i) => (
                  <span key={_i}><T k={`stack.${_i}`} /></span>
                ))}
              </div>
            )}
            {c.promise && <p className={s.promise}><T k="promise" /></p>}
            {show("qr") && (
              <div className={s.qrRow}>
                <QR size={84} tone="paper" />
                <span><T k="qr.label" /></span>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
