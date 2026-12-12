import { useId } from "react"

/** The Paperlume mark: a paper lantern, lit from inside. */
export function Mark({ size = 28 }: { size?: number }) {
  const id = useId().replace(/:/g, "")
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="flex-none">
      <defs>
        <radialGradient id={`${id}g`} cx="32" cy="33" r="26" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#cfff1a" stopOpacity=".45" />
          <stop offset="1" stopColor="#cfff1a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}b`} cx="30" cy="29" r="20" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f4ffc2" />
          <stop offset=".55" stopColor="#cfff1a" />
          <stop offset="1" stopColor="#a8d40f" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="#111214" />
      <circle cx="32" cy="33" r="26" fill={`url(#${id}g)`} />
      <rect x="27" y="12" width="10" height="3.5" rx="1.75" fill="#f4f3ee" />
      <rect x="27" y="50.5" width="10" height="3.5" rx="1.75" fill="#f4f3ee" />
      <path d="M23 16h18c5.5 4.6 7.5 10 7.5 17S46.5 45.4 41 50H23c-5.5-4.6-7.5-10-7.5-17S17.5 20.6 23 16z" fill={`url(#${id}b)`} />
      <path
        d="M32 16v34M26.2 16c-2.6 5-3.6 10.4-3.6 17s1 12 3.6 17M37.8 16c2.6 5 3.6 10.4 3.6 17s-1 12-3.6 17"
        stroke="#111214"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
        opacity=".4"
      />
    </svg>
  )
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <Mark />
      <span className="text-[17px] font-[750] tracking-[-0.035em]">paperlume</span>
    </span>
  )
}
