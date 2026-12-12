"use client"

import { Globe, Mail, Phone, ShieldCheck } from "lucide-react"
import { Fill, Icon, Logo, Photo, QR, Socials, useDesign, T } from "@/templates/kit"
import s from "./Editorial.module.css"

/** The original flyer: off-white page, one accent, an arched portrait. */
export function Editorial() {
  const { c, show, density } = useDesign()
  const compact = density === "compact"

  return (
    <div className={s.page} data-surface>
      <section className={s.top}>
        <div className={s.intro}>
          <div className={s.brand}>
            <Logo size={52} className={s.logo} />
            <div>
              <div className={s.brandName}><T k="brand.name" /></div>
              <div className={s.brandRole}><T k="brand.role" /></div>
            </div>
          </div>
          <div className={s.rule} />
          <h1 className={s.h1}>
            <T k="headline.lead" />
            <span><T k="headline.accent" /></span>
          </h1>
          <p className={s.lede}><T k="lede" /></p>
          {show("badge") && (
            <div className={s.status}>
              <i />
              <T k="badge" />
            </div>
          )}
        </div>
        <div className={s.portrait}>
          {show("greeting") && (
            <div className={s.bubble}>
              <b><T k="greeting.title" /></b>
              <small><T k="greeting.subtitle" /></small>
            </div>
          )}
          <Photo className={s.arch} alt={c.brand.name} />
        </div>
      </section>

      <Fill />

      {show("areas") && (
        <>
          <p className={s.eyebrow}><T k="areasTitle" /></p>
          <section className={s.areas}>
            {c.areas.map((a, _i) => (
              <article key={_i} className={s.card}>
                <div className={s.cardHead}>
                  <span className={s.icon}>
                    <Icon name={a.icon} size={22} />
                  </span>
                  <h2><T k={`areas.${_i}.title`} /></h2>
                </div>
                {a.items.map((it, _j) => (
                  <div key={_j} className={s.item}>
                    <h3><T k={`areas.${_i}.items.${_j}.name`} /></h3>
                    {!compact && <p><T k={`areas.${_i}.items.${_j}.body`} /></p>}
                  </div>
                ))}
              </article>
            ))}
          </section>
          {c.moreLine && <p className={s.more}>→ <T k="moreLine" /></p>}
        </>
      )}

      {show("statement") && !compact && (
        <>
          <Fill />
          <p className={s.statement}>
            <T k="statement.lead" /> <span data-accent><T k="statement.accent" /></span>
          </p>
        </>
      )}

      <Fill />

      <section className={s.bottom} data-single={!show("steps") || compact ? "" : undefined}>
        {show("steps") && !compact && (
          <article className={`${s.card} ${s.process}`}>
            <div className={s.processHead}>
              <p className={s.eyebrow}><T k="stepsTitle" /></p>
            </div>
            <ol className={s.steps}>
              {c.steps.map((st, i) => (
                <li key={i}>
                  <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3><T k={`steps.${i}.title`} /></h3>
                    <p><T k={`steps.${i}.body`} /></p>
                  </div>
                </li>
              ))}
            </ol>
          </article>
        )}
        {show("cta") && (
          <article className={s.dark}>
            <h2><T k="cta.title" /></h2>
            <p><T k="cta.body" /></p>
            {show("stack") && (
              <div className={s.stack}>
                {c.stack.map((t, _i) => (
                  <span key={_i}><T k={`stack.${_i}`} /></span>
                ))}
              </div>
            )}
            {show("qr") && (
              <div className={s.qrRow}>
                <QR size={88} />
                <span><T k="qr.label" /></span>
              </div>
            )}
            {c.promise && (
              <div className={s.promise}>
                <ShieldCheck size={18} strokeWidth={2} aria-hidden />
                <T k="promise" />
              </div>
            )}
          </article>
        )}
      </section>

      {show("contact") && (
        <footer className={s.footer}>
          <span>
            <Globe size={22} strokeWidth={1.8} aria-hidden />
            <T k="contact.website" />
          </span>
          {c.contact.phone && (
            <span>
              <Phone size={20} strokeWidth={1.8} aria-hidden />
              <T k="contact.phone" />
            </span>
          )}
          <span>
            <Mail size={22} strokeWidth={1.8} aria-hidden />
            <T k="contact.email" />
          </span>
        </footer>
      )}
      <Socials className={s.socials} size={18} />
    </div>
  )
}
