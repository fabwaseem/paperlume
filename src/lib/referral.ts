/**
 * "Made with Paperlume" and referrals (Stage 9, Growth).
 *
 * The credit line on shared pages is opt-in: off unless the person
 * turns it on, and when it is on it links back with their referral
 * code. A visitor who arrives through that link is welcomed with
 * hosted AI credits, and the referrer earns credits too. Attribution
 * and balances live in this browser until a server and payments are
 * connected; the panel says so, and no credit here is money.
 */

const CREDIT_KEY = "paperlume:credit-opt-in"
const CODE_KEY = "paperlume:referral-code"
const BALANCE_KEY = "paperlume:referral-credits"
const REFERRED_KEY = "paperlume:referred-by"

/** Credits the referrer earns when someone starts through their link. */
export const REFERRER_CREDITS = 100
/** Credits the new person is welcomed with. */
export const WELCOME_CREDITS = 50

export function creditOptIn(): boolean {
  if (typeof localStorage === "undefined") return false
  return localStorage.getItem(CREDIT_KEY) === "1"
}

export function setCreditOptIn(on: boolean) {
  if (typeof localStorage === "undefined") return
  if (on) localStorage.setItem(CREDIT_KEY, "1")
  else localStorage.removeItem(CREDIT_KEY)
}

/** A readable referral code from a name, e.g. "sunrise-bakery-4f2". */
export function makeReferralCode(name: string, random = Math.random): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24)
  const suffix = Math.floor(random() * 0xfff)
    .toString(16)
    .padStart(3, "0")
  return `${slug || "paperlume"}-${suffix}`
}

/** This browser's referral code, created on first ask and kept. */
export function referralCode(name = ""): string {
  if (typeof localStorage === "undefined") return makeReferralCode(name)
  const existing = localStorage.getItem(CODE_KEY)
  if (existing) return existing
  const code = makeReferralCode(name)
  localStorage.setItem(CODE_KEY, code)
  return code
}

/** The link to share: the app, carrying the code. */
export function referralLink(code: string): string {
  const base = typeof location !== "undefined" ? `${location.origin}${location.pathname}` : "/"
  return `${base}?ref=${encodeURIComponent(code)}`
}

export function referralBalance(): number {
  if (typeof localStorage === "undefined") return 0
  const v = Number(localStorage.getItem(BALANCE_KEY))
  return Number.isFinite(v) && v > 0 ? v : 0
}

function addCredits(n: number): number {
  const balance = referralBalance() + n
  if (typeof localStorage !== "undefined") localStorage.setItem(BALANCE_KEY, String(balance))
  return balance
}

/**
 * Records an arrival through a referral link. Once only: the welcome
 * credits land the first time, and arriving through your own code
 * earns nothing. Returns the welcome credits granted, or 0.
 */
export function claimReferral(code: string | null): number {
  if (!code || typeof localStorage === "undefined") return 0
  if (localStorage.getItem(REFERRED_KEY)) return 0
  if (code === localStorage.getItem(CODE_KEY)) return 0
  localStorage.setItem(REFERRED_KEY, code)
  addCredits(WELCOME_CREDITS)
  return WELCOME_CREDITS
}

/**
 * Demo attribution for the referrer's side: when a referral link is
 * opened in this browser, the referrer's earnings are recorded here
 * so the panel can show what a signup is worth. Real attribution
 * needs the server.
 */
export function recordReferralEarning(): number {
  return addCredits(REFERRER_CREDITS)
}
