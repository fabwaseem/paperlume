"use client"

import { ChevronDown } from "lucide-react"
import { useId, useState, type ButtonHTMLAttributes, type ReactNode } from "react"

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ")

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "volt" | "ghost" | "soft"
  size?: "sm" | "md" | "icon"
}

export function Button({ variant = "soft", size = "md", className, ...props }: BtnProps) {
  return (
    <button
      type="button"
      {...props}
      className={cx(
        "sq inline-flex select-none items-center whitespace-nowrap justify-center gap-2 font-[650] transition-[background,color,transform,box-shadow] duration-200 ease-out-soft active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg",
        size === "sm" && "h-8 rounded-[10px] px-3 text-[13px]",
        size === "md" && "h-10 rounded-[12px] px-4 text-[14px]",
        size === "icon" && "size-9 rounded-[11px] text-[14px]",
        variant === "primary" && "bg-fg text-bg hover:bg-volt hover:text-ink",
        variant === "volt" && "bg-volt text-ink shadow-[0_8px_20px_-10px_rgb(150_190_0/0.9)] hover:brightness-[1.04]",
        variant === "soft" && "bg-card-2 text-fg hover:bg-hair-2",
        variant === "ghost" && "text-fg-2 hover:bg-card-2 hover:text-fg",
        className,
      )}
    />
  )
}

export function Label({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <span className="mb-1.5 flex items-baseline justify-between text-[12px] font-[650] text-fg-2">
      {children}
      {hint != null && <span className="font-mono text-[11px] font-normal text-fg-3">{hint}</span>}
    </span>
  )
}

const fieldCls =
  "sq w-full rounded-[11px] border border-hair bg-card-2/60 px-3 text-[14px] text-fg outline-none transition-[border,background,box-shadow] duration-200 placeholder:text-fg-3 hover:border-hair-2 focus:border-fg/40 focus:bg-card focus:shadow-[0_0_0_4px_var(--hair)]"

export function TextField({
  label,
  value,
  onChange,
  multiline,
  placeholder,
}: {
  label?: string
  value: string
  onChange: (v: string) => void
  multiline?: boolean
  placeholder?: string
}) {
  const id = useId()
  return (
    <label htmlFor={id} className="block">
      {label && <Label>{label}</Label>}
      {multiline ? (
        <textarea
          id={id}
          value={value}
          placeholder={placeholder}
          rows={3}
          onChange={(e) => onChange(e.target.value)}
          className={cx(fieldCls, "resize-y py-2.5 leading-[1.45]")}
        />
      ) : (
        <input id={id} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cx(fieldCls, "h-10")} />
      )}
    </label>
  )
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (v) => String(v),
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
}) {
  return (
    <label className="block">
      <Label hint={format(value)}>{label}</Label>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-5 w-full cursor-pointer" />
    </label>
  )
}

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: { value: T; label: ReactNode; title?: string }[]
  onChange: (v: T) => void
  label?: string
}) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <div className="sq flex rounded-[12px] bg-card-2 p-1" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={o.value === value}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={cx(
              "sq flex h-8 flex-1 items-center justify-center gap-1.5 rounded-[9px] px-2 text-[12.5px] font-[650] transition-[background,color,box-shadow] duration-200",
              o.value === value ? "bg-card text-fg shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--hair)]" : "text-fg-2 hover:text-fg",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Toggle({ label, checked, onChange, hint }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group flex w-full items-center justify-between gap-3 py-1.5 text-left"
    >
      <span>
        <span className="block text-[13.5px] font-[600] text-fg">{label}</span>
        {hint && <span className="block text-[12px] text-fg-3">{hint}</span>}
      </span>
      <span className={cx("relative h-[22px] w-[38px] flex-none rounded-full transition-colors duration-200", checked ? "bg-fg" : "bg-hair-2")}>
        <span
          className={cx(
            "absolute top-[3px] size-4 rounded-full transition-[left,background] duration-200 ease-out-soft",
            checked ? "left-[19px] bg-volt" : "left-[3px] bg-card",
          )}
        />
      </span>
    </button>
  )
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId()
  return (
    <label htmlFor={id} className="block">
      <Label>{label}</Label>
      <span className={cx(fieldCls, "flex h-10 items-center gap-2 pl-1.5")}>
        <span className="sq relative size-7 flex-none overflow-hidden rounded-[8px] shadow-[inset_0_0_0_1px_var(--hair-2)]" style={{ background: value }}>
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" aria-label={label} />
        </span>
        <input
          id={id}
          value={value}
          spellCheck={false}
          onChange={(e) => /^#[0-9a-f]{0,6}$/i.test(e.target.value) && onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent font-mono text-[12.5px] uppercase outline-none"
        />
      </span>
    </label>
  )
}

/** A collapsible group in a panel. */
export function Section({ title, children, defaultOpen = true, aside }: { title: string; children: ReactNode; defaultOpen?: boolean; aside?: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className="border-b border-hair last:border-b-0">
      <div className="flex items-center">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex flex-1 items-center gap-2 py-3.5 text-left">
          <ChevronDown size={15} className={cx("text-fg-3 transition-transform duration-200", !open && "-rotate-90")} />
          <span className="text-[13px] font-[700] tracking-[-0.01em]">{title}</span>
        </button>
        {aside}
      </div>
      {open && <div className="grid gap-3.5 pb-5">{children}</div>}
    </section>
  )
}

export function PanelHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <header className="px-5 pb-2 pt-5">
      <h2 className="text-[20px] font-[750] tracking-[-0.025em]">{title}</h2>
      {sub && <p className="mt-1 text-[13px] leading-[1.45] text-fg-3">{sub}</p>}
    </header>
  )
}
