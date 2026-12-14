"use client"

import { Check, ChevronDown, ChevronsUpDown, Minus, Pipette, Plus, X } from "lucide-react"
import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react"

export const cx = (...c: (string | false | null | undefined | 0)[]) => c.filter(Boolean).join(" ")

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/* ───────────────────────── Buttons ───────────────────────── */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  ref?: Ref<HTMLButtonElement>
  variant?: "primary" | "volt" | "ghost" | "soft" | "danger"
  size?: "sm" | "md" | "lg" | "icon" | "icon-sm"
}

export function Button({ variant = "soft", size = "md", className, ...props }: BtnProps) {
  return (
    <button
      type="button"
      {...props}
      className={cx(
        "press inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-[650] transition-[background,color,box-shadow,opacity,scale] duration-200 ease-out-soft disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg",
        size === "sm" && "h-8 rounded-[12px] px-3 text-[13px]",
        size === "md" && "h-10 rounded-[14px] px-4 text-[14px]",
        size === "lg" && "h-12 rounded-[17px] px-5 text-[15px]",
        size === "icon" && "size-10 rounded-[14px] text-[14px]",
        size === "icon-sm" && "size-8 rounded-[11px] text-[13px]",
        variant === "primary" && "bg-fg text-bg hover:bg-fg/90",
        variant === "volt" && "bg-volt text-ink shadow-[0_10px_24px_-12px_rgb(150_190_0/0.95)] hover:brightness-[1.05]",
        variant === "soft" && "bg-card-2 text-fg hover:bg-hair-2",
        variant === "ghost" && "text-fg-2 hover:bg-card-2 hover:text-fg",
        variant === "danger" && "bg-red-500/10 text-red-600 hover:bg-red-500/15 dark:text-red-400",
        className,
      )}
    />
  )
}

export function Label({ children, hint, htmlFor }: { children: ReactNode; hint?: ReactNode; htmlFor?: string }) {
  return (
    <span className="mb-1.5 flex items-baseline justify-between gap-2 text-[12px] font-[650] text-fg-2">
      {htmlFor ? <label htmlFor={htmlFor}>{children}</label> : children}
      {hint != null && <span className="truncate font-mono text-[11px] font-normal text-fg-3">{hint}</span>}
    </span>
  )
}

/* ───────────────────────── Text ───────────────────────── */

export const fieldCls =
  "w-full rounded-[14px] border border-hair bg-card-2/60 px-3 text-[14px] text-fg outline-none transition-[border,background,box-shadow] duration-200 placeholder:text-fg-3 hover:border-hair-2 focus:border-fg/35 focus:bg-card focus:shadow-[0_0_0_4px_var(--hair)]"

export function TextField({
  label,
  value,
  onChange,
  multiline,
  placeholder,
  maxLength,
  icon,
  type = "text",
  inputMode,
  autoFocus,
}: {
  label?: string
  value: string
  onChange: (v: string) => void
  multiline?: boolean
  placeholder?: string
  maxLength?: number
  icon?: ReactNode
  type?: "text" | "url" | "email" | "tel"
  inputMode?: "text" | "url" | "email" | "tel" | "numeric"
  autoFocus?: boolean
}) {
  const id = useId()
  const hint = maxLength ? `${value.length}/${maxLength}` : undefined
  return (
    <div className="group/field">
      {label && (
        <Label htmlFor={id} hint={hint}>
          {label}
        </Label>
      )}
      {multiline ? (
        <textarea
          id={id}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          rows={2}
          onChange={(e) => onChange(e.target.value)}
          className={cx(fieldCls, "auto-grow block min-h-[68px] resize-none py-2.5 leading-[1.45]")}
        />
      ) : (
        <div className="relative">
          {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-3">{icon}</span>}
          <input
            id={id}
            type={type}
            inputMode={inputMode}
            autoFocus={autoFocus}
            onFocus={autoFocus ? (e) => e.currentTarget.select() : undefined}
            value={value}
            placeholder={placeholder}
            maxLength={maxLength}
            onChange={(e) => onChange(e.target.value)}
            className={cx(fieldCls, "h-11 pr-9", icon ? "pl-9" : null)}
          />
          {value && (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Clear"
              onClick={() => onChange("")}
              className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-[9px] text-fg-3 opacity-0 transition-opacity hover:bg-card-2 hover:text-fg group-focus-within/field:opacity-100 group-hover/field:opacity-100"
            >
              <X size={13} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/* ───────────────────────── Slider ───────────────────────── */

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (v) => String(v),
  defaultValue,
  icon,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
  /** Double-click the slider or its value to return here. */
  defaultValue?: number
  icon?: ReactNode
}) {
  const track = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)
  const pct = ((clamp(value, min, max) - min) / (max - min)) * 100
  const decimals = (String(step).split(".")[1] ?? "").length
  const snap = (v: number) => Number(clamp(Math.round((v - min) / step) * step + min, min, max).toFixed(decimals))

  // The knob is 18px wide. Its centre travels the track minus a knob
  // radius each side, so at the ends it sits on the track end, never
  // past it, and the pointer maps across the same span.
  const fromPointer = (clientX: number) => {
    const r = track.current!.getBoundingClientRect()
    const ratio = clamp((clientX - r.left - 9) / (r.width - 18), 0, 1)
    onChange(snap(min + ratio * (max - min)))
  }

  const onKey = (e: ReactKeyboardEvent) => {
    const big = e.shiftKey ? 10 : 1
    const map: Record<string, number> = {
      ArrowRight: value + step * big,
      ArrowUp: value + step * big,
      ArrowLeft: value - step * big,
      ArrowDown: value - step * big,
      PageUp: value + step * 10,
      PageDown: value - step * 10,
      Home: min,
      End: max,
    }
    if (!(e.key in map)) return
    e.preventDefault()
    onChange(snap(map[e.key]))
  }

  const reset = () => defaultValue != null && onChange(defaultValue)

  return (
    <div className="select-none">
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[12px] font-[650] text-fg-2">
        <span className="flex items-center gap-1.5">
          {icon}
          {label}
        </span>
        <button
          type="button"
          tabIndex={-1}
          onDoubleClick={reset}
          title={defaultValue != null ? "Double-click to reset" : undefined}
          className={cx(
            "rounded-[8px] px-1.5 py-0.5 font-mono text-[11px] font-normal tabular-nums transition-colors",
            dragging ? "bg-fg text-bg" : "text-fg-3",
          )}
        >
          {format(value)}
        </button>
      </div>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={format(value)}
        onKeyDown={onKey}
        onDoubleClick={reset}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          setDragging(true)
          fromPointer(e.clientX)
        }}
        onPointerMove={(e) => dragging && fromPointer(e.clientX)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="group/slider relative flex h-7 cursor-pointer touch-none items-center rounded-full outline-none focus-visible:[&>span:last-child]:shadow-[0_0_0_4px_var(--hair-2)]"
      >
        <span className="absolute inset-x-[9px] h-[6px] overflow-hidden rounded-full bg-hair-2">
          <span className="block h-full rounded-full bg-fg" style={{ width: `${pct}%` }} />
        </span>
        {defaultValue != null && defaultValue > min && defaultValue < max && (
          <span
            aria-hidden
            className="absolute h-[10px] w-[2px] -translate-x-1/2 rounded-full bg-fg-3/50"
            style={{ left: `calc(9px + ${((defaultValue - min) / (max - min)) * 100} * (100% - 18px) / 100)` }}
          />
        )}
        <span
          className={cx(
            "absolute size-[18px] -translate-x-1/2 rounded-full border-[2.5px] border-fg bg-card shadow-[0_2px_6px_rgb(0_0_0/0.2)] transition-[scale,box-shadow] duration-200 ease-out-soft group-hover/slider:scale-110",
            dragging && "scale-125",
          )}
          style={{ left: `calc(9px + ${pct} * (100% - 18px) / 100)` }}
        />
      </div>
    </div>
  )
}

/* ───────────────────────── Number stepper ───────────────────────── */

export function NumberField({
  label,
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  suffix,
  ariaLabel,
}: {
  label?: string
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
  /** Spoken name when the field sits under a shared visible label. */
  ariaLabel?: string
}) {
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null)
  const latest = useRef(value)
  useEffect(() => {
    latest.current = value
  }, [value])
  const decimals = (String(step).split(".")[1] ?? "").length
  const fix = (v: number) => Number(clamp(v, min, max).toFixed(decimals))

  const nudge = (dir: 1 | -1) => {
    const next = fix(latest.current + dir * step)
    latest.current = next
    onChange(next)
  }
  const startHold = (dir: 1 | -1) => {
    nudge(dir)
    let delay = 380
    const tick = () => {
      nudge(dir)
      delay = Math.max(40, delay * 0.82)
      hold.current = setTimeout(tick, delay)
    }
    hold.current = setTimeout(tick, delay)
  }
  const stopHold = () => {
    if (hold.current) clearTimeout(hold.current)
  }
  useEffect(() => stopHold, [])

  const commit = () => {
    if (draft == null) return
    const n = Number.parseFloat(draft.replace(",", "."))
    if (Number.isFinite(n)) onChange(fix(n))
    setDraft(null)
  }

  const stepBtn = "grid h-full w-9 flex-none place-items-center text-fg-2 transition-colors hover:bg-hair hover:text-fg active:bg-hair-2"
  return (
    <div>
      {label && <Label htmlFor={id}>{label}</Label>}
      <div className={cx(fieldCls, "flex h-11 items-center overflow-hidden px-0 focus-within:border-fg/35 focus-within:bg-card focus-within:shadow-[0_0_0_4px_var(--hair)]")}>
        <button type="button" tabIndex={-1} aria-label="Decrease" className={stepBtn} onPointerDown={() => startHold(-1)} onPointerUp={stopHold} onPointerLeave={stopHold}>
          <Minus size={14} />
        </button>
        <input
          id={id}
          inputMode="decimal"
          aria-label={label ? undefined : ariaLabel}
          value={draft ?? String(value)}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur()
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault()
              setDraft(null)
              nudge(e.key === "ArrowUp" ? 1 : -1)
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-center font-mono text-[13.5px] tabular-nums outline-none"
        />
        {suffix && <span className="pr-1 font-mono text-[11px] text-fg-3">{suffix}</span>}
        <button type="button" tabIndex={-1} aria-label="Increase" className={stepBtn} onPointerDown={() => startHold(1)} onPointerUp={stopHold} onPointerLeave={stopHold}>
          <Plus size={14} />
        </button>
      </div>
    </div>
  )
}

/* ───────────────────────── Segmented ───────────────────────── */

export function Segmented<T extends string | number | null>({
  value,
  options,
  onChange,
  label,
  size = "md",
  disabled,
}: {
  value: T
  options: { value: T; label: ReactNode; title?: string }[]
  onChange: (v: T) => void
  label?: string
  size?: "sm" | "md"
  disabled?: boolean
}) {
  const index = options.findIndex((o) => o.value === value)
  const n = options.length
  return (
    <div>
      {label && <Label>{label}</Label>}
      <div className={cx("relative flex rounded-[15px] bg-card-2 p-1", disabled && "pointer-events-none opacity-40")} role="radiogroup" aria-label={label} aria-disabled={disabled || undefined}>
        <span
          aria-hidden
          className={cx(
            "pointer-events-none absolute bottom-1 left-1 top-1 rounded-[11px] bg-card shadow-[0_1px_3px_rgb(0_0_0/0.1),0_0_0_1px_var(--hair)] transition-[translate,opacity] duration-300 ease-out-soft",
            index < 0 && "opacity-0",
          )}
          style={{ width: `calc((100% - 8px) / ${n})`, translate: `${Math.max(0, index) * 100}% 0` }}
        />
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={o.value === value}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={cx(
              "relative z-[1] flex min-w-0 flex-1 items-center justify-center gap-1.5 truncate px-1.5 font-[650] transition-colors duration-200",
              size === "md" ? "h-8 text-[12.5px]" : "h-7 text-[12px]",
              o.value === value ? "text-fg" : "text-fg-3 hover:text-fg",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ───────────────────────── Toggle and chips ───────────────────────── */

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative h-[26px] w-[44px] flex-none rounded-full transition-colors duration-300 ease-out-soft",
        checked ? "bg-fg" : "bg-hair-2",
      )}
    >
      <span
        className={cx(
          "round absolute top-[3px] h-5 rounded-full shadow-[0_1px_3px_rgb(0_0_0/0.25)] transition-[left,width,background] duration-300 ease-spring",
          checked ? "left-[21px] w-5 bg-volt" : "left-[3px] w-5 bg-card",
        )}
      />
    </button>
  )
}

export function Toggle({ label, checked, onChange, hint, icon }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; hint?: string; icon?: ReactNode }) {
  return (
    <label className="flex w-full cursor-pointer items-center justify-between gap-3 py-1">
      <span className="flex items-center gap-2.5">
        {icon && <span className="text-fg-3">{icon}</span>}
        <span>
          <span className="block text-[13.5px] font-[600] text-fg">{label}</span>
          {hint && <span className="block text-[12px] leading-[1.35] text-fg-3">{hint}</span>}
        </span>
      </span>
      <Switch checked={checked} onChange={onChange} label={typeof label === "string" ? label : undefined} />
    </label>
  )
}

export function Chip({
  on,
  onClick,
  children,
  title,
  tone = "solid",
}: {
  on: boolean
  onClick: () => void
  children: ReactNode
  title?: string
  /** "soft" for on/off lists where most items are on. */
  tone?: "solid" | "soft"
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      title={title}
      onClick={onClick}
      className={cx(
        "press inline-flex h-8 flex-none items-center gap-1.5 rounded-[11px] px-2.5 text-[12.5px] font-[650] transition-[background,color,scale] duration-200",
        on
          ? tone === "soft"
            ? "bg-card-2 text-fg ring-1 ring-inset ring-hair-2 hover:ring-fg/30"
            : "bg-fg text-bg"
          : tone === "soft"
            ? "border border-dashed border-hair-2 text-fg-3 hover:text-fg"
            : "bg-card-2 text-fg-3 hover:text-fg",
      )}
    >
      {children}
    </button>
  )
}

/* ───────────────────────── Popover ───────────────────────── */

/** True right after a popover anchored here closed by an outside click, so the same click does not reopen it. */
export const justClosed = (el: HTMLElement | null) => !!el && Date.now() - Number(el.dataset.closedAt ?? 0) < 350

const isPhone = () => typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches

/**
 * A floating panel in the top layer (never clipped by scrolling panels). It
 * anchors under its trigger on larger screens and becomes a bottom sheet on
 * phones. Escape and clicks outside close it.
 */
export function Popover({
  open,
  onClose,
  anchor,
  children,
  width = 300,
  title,
  className,
}: {
  open: boolean
  onClose: () => void
  anchor: RefObject<HTMLElement | null>
  children: ReactNode
  width?: number
  title?: string
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [sheet, setSheet] = useState(false)
  const [pos, setPos] = useState<CSSProperties>({})

  const place = useEffectEvent(() => {
    const a = anchor.current
    const el = ref.current
    if (!a || !el) return
    const phone = isPhone()
    setSheet(phone)
    if (phone) return setPos({})
    const r = a.getBoundingClientRect()
    const w = Math.min(width, window.innerWidth - 16)
    const h = el.offsetHeight
    const below = window.innerHeight - r.bottom - 12
    const top = below >= Math.min(h, 320) || below > r.top ? r.bottom + 8 : Math.max(8, r.top - h - 8)
    const left = clamp(r.left, 8, window.innerWidth - w - 8)
    setPos({ top, left, width: w, maxHeight: Math.max(220, top > r.top ? window.innerHeight - top - 12 : r.top - 16) })
  })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.matches(":popover-open")) {
      try {
        // `source` makes the trigger the invoker, so clicking it toggles instead of re-opening.
        ;(el.showPopover as (this: HTMLElement, o?: { source?: HTMLElement }) => void).call(el, { source: anchor.current ?? undefined })
      } catch {
        el.showPopover()
      }
      place()
      requestAnimationFrame(() => place())
    }
    if (!open && el.matches(":popover-open")) el.hidePopover()
  }, [open, anchor])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onToggle = (e: Event) => {
      if ((e as ToggleEvent).newState !== "closed") return
      if (anchor.current) anchor.current.dataset.closedAt = String(Date.now())
      onClose()
    }
    el.addEventListener("toggle", onToggle)
    return () => el.removeEventListener("toggle", onToggle)
  }, [onClose, anchor])

  useEffect(() => {
    if (!open) return
    const onMove = () => place()
    window.addEventListener("resize", onMove)
    window.addEventListener("scroll", onMove, true)
    return () => {
      window.removeEventListener("resize", onMove)
      window.removeEventListener("scroll", onMove, true)
    }
  }, [open])

  return (
    <div
      ref={ref}
      popover="auto"
      data-sheet={sheet ? "" : undefined}
      style={pos}
      className={cx("pop scroll-thin overflow-y-auto bg-card text-fg", className)}
    >
      {sheet && (
        <div className="sticky top-0 z-10 flex items-center justify-between bg-card px-4 pb-2 pt-3">
          <span className="mx-auto h-1 w-10 rounded-full bg-hair-2" aria-hidden />
          {title && <span className="absolute left-4 top-4 text-[14px] font-[750]">{title}</span>}
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-2.5 grid size-8 place-items-center rounded-full bg-card-2">
            <X size={15} />
          </button>
        </div>
      )}
      {open && children}
    </div>
  )
}

/* ───────────────────────── Select ───────────────────────── */

export type SelectOption<T> = { value: T; label: string; hint?: string; render?: ReactNode; group?: string }

export function Select<T extends string | number | null>({
  label,
  value,
  options,
  onChange,
  renderValue,
  width,
  onOpen,
  ariaLabel,
}: {
  label?: string
  value: T
  options: SelectOption<T>[]
  onChange: (v: T) => void
  renderValue?: (o: SelectOption<T> | undefined) => ReactNode
  width?: number
  onOpen?: () => void
  /** Spoken name when the field sits under a shared visible label. */
  ariaLabel?: string
}) {
  const id = useId()
  const btn = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [listWidth, setListWidth] = useState(280)
  const current = options.find((o) => o.value === value)

  const show = () => {
    onOpen?.()
    if (btn.current) setListWidth(btn.current.offsetWidth)
    setActive(Math.max(0, options.findIndex((o) => o.value === value)))
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    requestAnimationFrame(() => {
      list.current?.focus({ preventScroll: true })
      list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" })
    })
  }, [open])

  useEffect(() => {
    if (open) list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" })
  }, [active, open])

  const pick = (o: SelectOption<T>) => {
    onChange(o.value)
    setOpen(false)
    btn.current?.focus()
  }

  const onKey = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowDown") setActive((i) => Math.min(options.length - 1, i + 1))
    else if (e.key === "ArrowUp") setActive((i) => Math.max(0, i - 1))
    else if (e.key === "Home") setActive(0)
    else if (e.key === "End") setActive(options.length - 1)
    else if (e.key === "Enter" || e.key === " ") pick(options[active])
    else return
    e.preventDefault()
  }

  return (
    <div>
      {label && <Label htmlFor={id}>{label}</Label>}
      <button
        ref={btn}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => !justClosed(btn.current) && (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault()
            show()
          }
        }}
        className={cx(fieldCls, "press flex h-11 items-center justify-between gap-2 text-left", open && "border-fg/35 bg-card")}
      >
        <span className="min-w-0 flex-1 truncate">{renderValue ? renderValue(current) : (current?.label ?? "Choose…")}</span>
        <ChevronsUpDown size={15} className="flex-none text-fg-3" />
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchor={btn} width={width ?? listWidth} title={label}>
        <div ref={list} role="listbox" tabIndex={-1} aria-labelledby={id} onKeyDown={onKey} className="grid gap-0.5 p-1.5 outline-none">
          {options.map((o, i) => {
            const heading = o.group && o.group !== options[i - 1]?.group ? o.group : null
            const selected = o.value === value
            return (
              <div key={String(o.value)}>
                {heading && <div className="px-2.5 pb-1 pt-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">{heading}</div>}
                <div
                  role="option"
                  data-i={i}
                  aria-selected={selected}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => pick(o)}
                  className={cx(
                    "flex cursor-pointer items-center gap-2.5 rounded-[11px] px-2.5 py-2 transition-colors duration-150",
                    i === active ? "bg-card-2" : "",
                  )}
                >
                  <span className="min-w-0 flex-1">
                    {o.render ?? <span className="block truncate text-[14px] font-[600]">{o.label}</span>}
                    {o.hint && <span className="block truncate font-mono text-[11px] text-fg-3">{o.hint}</span>}
                  </span>
                  {selected && <Check size={15} strokeWidth={2.6} className="flex-none" />}
                </div>
              </div>
            )
          })}
        </div>
      </Popover>
    </div>
  )
}

/* ───────────────────────── Colour ───────────────────────── */

type HSV = { h: number; s: number; v: number }

function hexToHsv(hex: string): HSV | null {
  const m = hex.replace("#", "")
  const full = m.length === 3 ? m.split("").map((x) => x + x).join("") : m
  if (!/^[0-9a-f]{6}$/i.test(full)) return null
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  let h = 0
  if (d) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s: max ? d / max : 0, v: max }
}

function hsvToHex({ h, s, v }: HSV) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
  }
  return `#${[f(5), f(3), f(1)].map((x) => x.toString(16).padStart(2, "0")).join("")}`
}

const PRESET_SWATCHES = [
  "#111214", "#ffffff", "#f4f3ee", "#cfff1a", "#ffd600", "#ff9f1c", "#ff5a4e", "#f43f5e",
  "#ec4899", "#a78bfa", "#7c5cff", "#2563eb", "#3ea6f2", "#22d3ee", "#14b8a6", "#16a34a",
]

/** Hue strip and saturation/brightness square, all pointer-driven. */
export function ColorPicker({ value, onChange, swatches = [] }: { value: string; onChange: (hex: string) => void; swatches?: string[] }) {
  const [hsv, setHsv] = useState<HSV>(() => hexToHsv(value) ?? { h: 0, s: 0, v: 0 })
  const [hex, setHex] = useState(value)
  const [seen, setSeen] = useState(value)
  const area = useRef<HTMLDivElement>(null)
  const hue = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<"area" | "hue" | null>(null)

  // Follow outside changes (undo, palettes) without losing the hue of greys.
  if (value !== seen) {
    setSeen(value)
    setHex(value)
    if (hsvToHex(hsv).toLowerCase() !== value.toLowerCase()) {
      const next = hexToHsv(value)
      if (next) setHsv(next.s === 0 || next.v === 0 ? { ...next, h: hsv.h } : next)
    }
  }

  const emit = (next: HSV) => {
    setHsv(next)
    const out = hsvToHex(next)
    setHex(out)
    setSeen(out)
    onChange(out)
  }

  const move = (which: "area" | "hue", e: ReactPointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    if (which === "area") emit({ ...hsv, s: clamp((e.clientX - r.left) / r.width, 0, 1), v: clamp(1 - (e.clientY - r.top) / r.height, 0, 1) })
    else emit({ ...hsv, h: clamp(((e.clientX - r.left) / r.width) * 360, 0, 359.9) })
  }

  const begin = (which: "area" | "hue", e: ReactPointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag(which)
    move(which, e)
  }

  const canDrop = typeof window !== "undefined" && "EyeDropper" in window
  const eyedrop = async () => {
    try {
      // @ts-expect-error EyeDropper is not in the DOM typings everywhere yet.
      const res = await new window.EyeDropper().open()
      const next = hexToHsv(res.sRGBHex)
      if (next) emit(next)
    } catch {
      /* cancelled */
    }
  }

  const pure = hsvToHex({ h: hsv.h, s: 1, v: 1 })
  const uniq = [...new Set(swatches.map((s) => s.toLowerCase()))]

  return (
    <div className="grid gap-3 p-3">
      <div
        ref={area}
        onPointerDown={(e) => begin("area", e)}
        onPointerMove={(e) => drag === "area" && move("area", e)}
        onPointerUp={() => setDrag(null)}
        className="relative h-40 cursor-crosshair touch-none overflow-hidden rounded-[14px]"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${pure})` }}
      >
        <span
          className="round pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_2px_6px_rgb(0_0_0/0.35)]"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: hsvToHex(hsv) }}
        />
      </div>
      <div
        ref={hue}
        onPointerDown={(e) => begin("hue", e)}
        onPointerMove={(e) => drag === "hue" && move("hue", e)}
        onPointerUp={() => setDrag(null)}
        className="relative h-3.5 cursor-pointer touch-none rounded-full"
        style={{ background: "linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }}
      >
        <span
          className="round pointer-events-none absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_2px_6px_rgb(0_0_0/0.35)]"
          style={{ left: `${(hsv.h / 360) * 100}%`, background: pure }}
        />
      </div>
      <div className="flex items-center gap-2">
        <span className="size-10 flex-none rounded-[12px] shadow-[inset_0_0_0_1px_var(--hair-2)]" style={{ background: value }} />
        <input
          value={hex}
          spellCheck={false}
          aria-label="Hex colour"
          onChange={(e) => {
            const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`
            if (!/^#[0-9a-f]{0,6}$/i.test(v)) return
            setHex(v)
            const next = hexToHsv(v)
            if (next && v.length === 7) emit(next)
          }}
          className={cx(fieldCls, "h-10 font-mono text-[13px] uppercase")}
        />
        {canDrop && (
          <Button size="icon" variant="soft" onClick={eyedrop} title="Pick a colour from the screen" aria-label="Eyedropper">
            <Pipette size={16} />
          </Button>
        )}
      </div>
      {uniq.length > 0 && (
        <div>
          <div className="mb-1.5 text-[11px] font-[650] text-fg-3">This design</div>
          <SwatchRow colors={uniq} value={value} onPick={(c) => emit(hexToHsv(c)!)} />
        </div>
      )}
      <div>
        <div className="mb-1.5 text-[11px] font-[650] text-fg-3">Presets</div>
        <SwatchRow colors={PRESET_SWATCHES} value={value} onPick={(c) => emit(hexToHsv(c)!)} />
      </div>
    </div>
  )
}

function SwatchRow({ colors, value, onPick }: { colors: string[]; value: string; onPick: (c: string) => void }) {
  return (
    <div className="grid grid-cols-8 gap-1.5">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          title={c}
          onClick={() => onPick(c)}
          className={cx(
            "press aspect-square rounded-[10px] transition-[scale,box-shadow] hover:scale-110",
            c.toLowerCase() === value.toLowerCase() ? "shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--fg)]" : "shadow-[inset_0_0_0_1px_var(--hair-2)]",
          )}
          style={{ background: c }}
        />
      ))}
    </div>
  )
}

export function ColorField({ label, value, onChange, swatches }: { label: string; value: string; onChange: (v: string) => void; swatches?: string[] }) {
  const btn = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <div>
      <Label>{label}</Label>
      <button
        ref={btn}
        type="button"
        onClick={() => !justClosed(btn.current) && setOpen(!open)}
        aria-expanded={open}
        className={cx(fieldCls, "press flex h-11 items-center gap-2.5 pl-1.5 text-left", open && "border-fg/35 bg-card")}
      >
        <span className="size-8 flex-none rounded-[10px] shadow-[inset_0_0_0_1px_var(--hair-2)] transition-colors" style={{ background: value }} />
        <span className="font-mono text-[12.5px] uppercase">{value}</span>
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchor={btn} width={280} title={label}>
        <ColorPicker value={value} onChange={onChange} swatches={swatches} />
      </Popover>
    </div>
  )
}

/* ───────────────────────── Layout ───────────────────────── */

/** A collapsible group in a panel, with a smooth height animation. */
export function Section({
  title,
  children,
  defaultOpen = true,
  aside,
  icon,
  count,
}: {
  title: string
  children: ReactNode
  defaultOpen?: boolean
  aside?: ReactNode
  icon?: ReactNode
  count?: number
}) {
  const [open, setOpen] = useState(defaultOpen)
  const [settled, setSettled] = useState(defaultOpen)
  return (
    <section className="border-b border-hair last:border-b-0">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => {
            setSettled(false)
            setOpen(!open)
          }}
          aria-expanded={open}
          className="flex min-h-12 flex-1 items-center gap-2.5 py-3 text-left"
        >
          {icon && <span className="grid size-7 place-items-center rounded-[10px] bg-card-2 text-fg-2">{icon}</span>}
          <span className="text-[13.5px] font-[700] tracking-[-0.01em]">{title}</span>
          {count != null && <span className="rounded-full bg-card-2 px-1.5 font-mono text-[10.5px] text-fg-3">{count}</span>}
          <ChevronDown size={15} className={cx("ml-auto text-fg-3 transition-transform duration-300 ease-out-soft", !open && "-rotate-90")} />
        </button>
        {aside}
      </div>
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-out-soft"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
        onTransitionEnd={(e) => e.target === e.currentTarget && setSettled(open)}
        inert={!open}
      >
        <div className={cx("min-h-0", open && settled ? "overflow-visible" : "overflow-hidden")}>
          <div className={cx("grid gap-3.5 pb-5 transition-[opacity,translate] duration-300 ease-out-soft", open ? "opacity-100" : "-translate-y-1 opacity-0")}>
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}

export function PanelHeader({ title, sub, aside }: { title: string; sub?: string; aside?: ReactNode }) {
  return (
    <header className="flex items-start gap-3 px-5 pb-2 pt-5">
      <div className="min-w-0 flex-1">
        <h2 className="text-[21px] font-[750] tracking-[-0.025em]">{title}</h2>
        {sub && <p className="mt-1 text-[13px] leading-[1.45] text-fg-3">{sub}</p>}
      </div>
      {aside}
    </header>
  )
}

/** Small uppercase heading inside a section. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <h3 className="mb-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">{children}</h3>
}

/* ───────────────────────── Modal ───────────────────────── */

/**
 * A modal dialog that animates in and out. It stays mounted through the
 * closing animation, then drops its children so their state starts fresh
 * next time. A bottom sheet on phones.
 */
export function Modal({
  open,
  onClose,
  children,
  className,
  label,
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
  className?: string
  label: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [shown, setShown] = useState(open)
  if (open && !shown) setShown(true)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open) {
      if (!d.open) d.showModal()
      return
    }
    if (d.open) d.close()
    const t = setTimeout(() => setShown(false), 380)
    return () => clearTimeout(t)
  }, [open, shown])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cx(
        "sheet-dialog m-auto overflow-hidden bg-card p-0 text-fg shadow-[0_40px_100px_-30px_rgb(0_0_0/0.6)] backdrop:bg-black/40 backdrop:backdrop-blur-[3px] open:flex open:flex-col max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none",
        className,
      )}
    >
      {shown && children}
    </dialog>
  )
}
