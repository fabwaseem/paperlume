"use client"

import { Logo, Photo, useDesign } from "@/templates/kit"
import s from "./Thumbnail.module.css"

/** A loud YouTube thumbnail or title slide: big words, photo, one sticker. */
export function Thumbnail() {
  const { c, show } = useDesign()
  return (
    <div className={s.page} data-surface>
      {show("photo") && <Photo className={s.photo} alt={c.brand.name} />}
      <div className={s.text}>
        {show("badge") && <span className={s.sticker}>{c.badge}</span>}
        <h1 className={s.h1}>
          <span>{c.headline.lead}</span> <mark>{c.headline.accent}</mark>
        </h1>
        <div className={s.brand}>
          <Logo size={36} />
          <span>{c.brand.name}</span>
        </div>
      </div>
    </div>
  )
}
