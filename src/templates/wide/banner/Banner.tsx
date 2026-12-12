"use client"

import { Icon, Logo, Photo, Socials, useDesign } from "@/templates/kit"
import s from "./Banner.module.css"

/**
 * Profile headers and link previews. Sizes run from 4:1 (LinkedIn banner)
 * to 16:9, so everything is sized in container-height units.
 */
export function Banner() {
  const { c, show } = useDesign()
  return (
    <div className={s.page} data-surface>
      <div className={s.text}>
        <div className={s.brand}>
          <Logo size={40} />
          <span>{c.brand.name}</span>
          <i>{c.brand.role}</i>
        </div>
        <h1 className={s.h1}>
          {c.headline.lead} <em>{c.headline.accent}</em>
        </h1>
        {show("areas") && (
          <ul className={s.chips}>
            {c.areas.slice(0, 4).map((a) => (
              <li key={a.title}>
                <Icon name={a.icon} size={18} />
                {a.title}
              </li>
            ))}
          </ul>
        )}
        <div className={s.meta}>
          {show("contact") && <b>{c.contact.website}</b>}
          <Socials size={16} gap={12} handles={false} />
        </div>
      </div>
      {show("photo") && <Photo className={s.photo} alt={c.brand.name} />}
    </div>
  )
}
