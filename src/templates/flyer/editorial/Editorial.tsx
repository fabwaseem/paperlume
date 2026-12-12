"use client"

import { Globe, Mail, Phone, ShieldCheck } from "lucide-react"
import { Fill, Icon, Logo, Photo, QR, Socials, useDesign } from "@/templates/kit"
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
              <div className={s.brandName}>{c.brand.name}</div>
              <div className={s.brandRole}>{c.brand.role}</div>
            </div>
          </div>
          <div className={s.rule} />
          <h1 className={s.h1}>
            {c.headline.lead}
            <span>{c.headline.accent}</span>
          </h1>
          <p className={s.lede}>{c.lede}</p>
          {show("badge") && (
            <div className={s.status}>
              <i />
              {c.badge}
            </div>
          )}
        </div>
        <div className={s.portrait}>
          {show("greeting") && (
            <div className={s.bubble}>
              <b>{c.greeting.title}</b>
              <small>{c.greeting.subtitle}</small>
            </div>
          )}
          <Photo className={s.arch} alt={c.brand.name} />
        </div>
      </section>

      <Fill />

      {show("areas") && (
        <>
          <p className={s.eyebrow}>{c.areasTitle}</p>
          <section className={s.areas}>
            {c.areas.map((a) => (
              <article key={a.title} className={s.card}>
                <div className={s.cardHead}>
                  <span className={s.icon}>
                    <Icon name={a.icon} size={22} />
                  </span>
                  <h2>{a.title}</h2>
                </div>
                {a.items.map((it) => (
                  <div key={it.name} className={s.item}>
                    <h3>{it.name}</h3>
                    {!compact && <p>{it.body}</p>}
                  </div>
                ))}
              </article>
            ))}
          </section>
          {c.moreLine && <p className={s.more}>→ {c.moreLine}</p>}
        </>
      )}

      {show("statement") && !compact && (
        <>
          <Fill />
          <p className={s.statement}>
            {c.statement.lead} <span data-accent>{c.statement.accent}</span>
          </p>
        </>
      )}

      <Fill />

      <section className={s.bottom} data-single={!show("steps") || compact ? "" : undefined}>
        {show("steps") && !compact && (
          <article className={`${s.card} ${s.process}`}>
            <div className={s.processHead}>
              <p className={s.eyebrow}>{c.stepsTitle}</p>
            </div>
            <ol className={s.steps}>
              {c.steps.map((st, i) => (
                <li key={st.title}>
                  <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{st.title}</h3>
                    <p>{st.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </article>
        )}
        {show("cta") && (
          <article className={s.dark}>
            <h2>{c.cta.title}</h2>
            <p>{c.cta.body}</p>
            {show("stack") && (
              <div className={s.stack}>
                {c.stack.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            )}
            {show("qr") && (
              <div className={s.qrRow}>
                <QR size={88} />
                <span>{c.qr.label}</span>
              </div>
            )}
            {c.promise && (
              <div className={s.promise}>
                <ShieldCheck size={18} strokeWidth={2} aria-hidden />
                {c.promise}
              </div>
            )}
          </article>
        )}
      </section>

      {show("contact") && (
        <footer className={s.footer}>
          <span>
            <Globe size={22} strokeWidth={1.8} aria-hidden />
            {c.contact.website}
          </span>
          {c.contact.phone && (
            <span>
              <Phone size={20} strokeWidth={1.8} aria-hidden />
              {c.contact.phone}
            </span>
          )}
          <span>
            <Mail size={22} strokeWidth={1.8} aria-hidden />
            {c.contact.email}
          </span>
        </footer>
      )}
      <Socials className={s.socials} size={18} />
    </div>
  )
}
