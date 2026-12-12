"use client"

import { CalendarDays, Clock, MapPin } from "lucide-react"
import { Fill, Logo, Photo, QR, Socials, useDesign, T, flatItems } from "@/templates/kit"
import s from "./Event.module.css"

/** An event or offer: a big title, date, time and place, and a QR code to sign up. */
export function Event() {
  const { c, show } = useDesign()
  return (
    <div className={s.page} data-surface>
      <header className={s.top}>
        <div className={s.brand}>
          <Logo size={44} />
          <span><T k="brand.name" /></span>
        </div>
        {show("badge") && <span className={s.badge}><T k="badge" /></span>}
      </header>

      <section className={s.hero}>
        <div className={s.heroText}>
          <p className={s.kicker}><T k="headline.lead" /></p>
          <h1 className={s.h1}><T k="event.title" /></h1>
          <p className={s.lede}><T k="lede" /></p>
        </div>
        <Photo className={s.photo} alt={c.brand.name} />
      </section>

      {show("event") && (
        <section className={s.facts}>
          <div>
            <CalendarDays size={30} aria-hidden />
            <span>Date</span>
            <b data-heading><T k="event.date" /></b>
          </div>
          <div>
            <Clock size={30} aria-hidden />
            <span>Time</span>
            <b data-heading><T k="event.time" /></b>
          </div>
          <div>
            <MapPin size={30} aria-hidden />
            <span>Where</span>
            <b data-heading><T k="event.place" /></b>
          </div>
        </section>
      )}

      <Fill />

      {show("areas") && (
        <section className={s.agenda}>
          <h2 className={s.h2}><T k="areasTitle" /></h2>
          <ol>
            {flatItems(c).slice(0, 4).map((it, i) => (
              <li key={it.path}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <b><T k={`${it.path}.name`} /></b>
                  <p><T k={`${it.path}.body`} /></p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <Fill />

      <footer className={s.foot}>
        <div className={s.footText}>
          {show("cta") && <h2 className={s.cta}><T k="cta.title" /></h2>}
          {show("contact") && (
            <p>
              <T k="contact.website" /> · <T k="contact.email" />
            </p>
          )}
          <Socials size={18} className={s.socials} />
        </div>
        {show("qr") && (
          <div className={s.qr}>
            <QR size={150} />
            <span><T k="qr.label" /></span>
          </div>
        )}
      </footer>
    </div>
  )
}
