"use client"

import { useEffect, useState, type RefObject } from "react"

/** True once the element has come near the viewport. Stays true after that: it gates work, not display. */
export function useInView<T extends HTMLElement>(ref: RefObject<T | null>, rootMargin = "200px"): boolean {
  // Without IntersectionObserver there is nothing to wait for.
  const [inView, setInView] = useState(() => typeof IntersectionObserver === "undefined")
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { rootMargin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, rootMargin])
  return inView
}
