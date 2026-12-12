"use client"

import { Icon, Logo, Photo, Socials, useDesign, T } from "@/templates/kit"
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
          <span><T k="brand.name" /></span>
          <i><T k="brand.role" /></i>
        </div>
        <h1 className={s.h1}>
          <T k="headline.lead" /> <em><T k="headline.accent" /></em>
        </h1>
        {show("areas") && (
          <ul className={s.chips}>
            {c.areas.slice(0, 4).map((a, _i) => (
              <li key={_i}>
                <Icon name={a.icon} size={18} />
                <T k={`areas.${_i}.title`} />
              </li>
            ))}
          </ul>
        )}
        <div className={s.meta}>
          {show("contact") && <b><T k="contact.website" /></b>}
          <Socials size={16} gap={12} handles={false} />
        </div>
      </div>
      {show("photo") && <Photo className={s.photo} alt={c.brand.name} />}
    </div>
  )
}
