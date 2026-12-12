"use client"

import { CalendarDays, Clock, MapPin } from "lucide-react"
import { Fill, Logo, Photo, QR, Socials, useDesign } from "@/templates/kit"
import s from "./Event.module.css"

/** An event or offer: a big title, date, time and place, and a QR code to sign up. */
export function Event() {
  const { c, show } = useDesign()
  return (
    <div className={s.page} data-surface>
      <header className={s.top}>
        <div className={s.brand}>
          <Logo size={44} />
          <span>{c.brand.name}</span>
        </div>
        {show("badge") && <span className={s.badge}>{c.badge}</span>}
      </header>

      <section className={s.hero}>
        <div className={s.heroText}>
          <p className={s.kicker}>{c.headline.lead}</p>
          <h1 className={s.h1}>{c.event.title}</h1>
          <p className={s.lede}>{c.lede}</p>
        </div>
        <Photo className={s.photo} alt={c.brand.name} />
      </section>

      {show("event") && (
        <section className={s.facts}>
          <div>
            <CalendarDays size={30} aria-hidden />
            <span>Date</span>
            <b data-heading>{c.event.date}</b>
          </div>
          <div>
            <Clock size={30} aria-hidden />
            <span>Time</span>
            <b data-heading>{c.event.time}</b>
          </div>
          <div>
            <MapPin size={30} aria-hidden />
            <span>Where</span>
            <b data-heading>{c.event.place}</b>
          </div>
        </section>
      )}

      <Fill />

      {show("areas") && (
        <section className={s.agenda}>
          <h2 className={s.h2}>{c.areasTitle}</h2>
          <ol>
            {c.areas.flatMap((a) => a.items).slice(0, 4).map((it, i) => (
              <li key={it.name}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <b>{it.name}</b>
                  <p>{it.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <Fill />

      <footer className={s.foot}>
        <div className={s.footText}>
          {show("cta") && <h2 className={s.cta}>{c.cta.title}</h2>}
          {show("contact") && (
            <p>
              {c.contact.website} · {c.contact.email}
            </p>
          )}
          <Socials size={18} className={s.socials} />
        </div>
        {show("qr") && (
          <div className={s.qr}>
            <QR size={150} />
            <span>{c.qr.label}</span>
          </div>
        )}
      </footer>
    </div>
  )
}
