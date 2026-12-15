/**
 * Smart help (Stage 5): the AI provider interface and settings.
 *
 * There is no key in the app. The user picks one of two providers:
 *
 * - "demo": a built-in stand-in that runs entirely in this browser and
 *   needs no key. Its answers are canned and clearly labelled, so the
 *   whole flow can be tried and tested without spending anything.
 * - "openai": an OpenAI-compatible chat API. The user enters their own
 *   key, endpoint and model in the Smart help panel; the key is stored
 *   in this browser only (localStorage) and sent only to that endpoint.
 *
 * Every AI action, whichever provider runs it, follows the stage rules:
 * it shows its cost before it runs, it is applied through the studio
 * store so it is one undo step, and it never sends a whole design
 * anywhere — only the text or prompt the action needs, after the user
 * presses its Run button. That press is the consent.
 */

export type AIProviderId = "demo" | "openai"

export type AIActionKind =
  | "rewrite"
  | "translate"
  | "text-to-design"
  | "generate-image"
  | "alt-text"
  | "social"
  | "review"

export type AISettings = {
  provider: AIProviderId
  /** The user's own key, this browser only. Empty means none saved. */
  key: string
  /** Chat-completions endpoint, e.g. https://api.openai.com/v1 */
  endpoint: string
  model: string
}

export const DEFAULT_AI_ENDPOINT = "https://api.openai.com/v1"
export const DEFAULT_AI_MODEL = "gpt-4o-mini"

export const AI_PROVIDERS: { id: AIProviderId; name: string; needsKey: boolean; keyUrl: string | null }[] = [
  { id: "demo", name: "Built-in demo", needsKey: false, keyUrl: null },
  { id: "openai", name: "OpenAI-compatible API", needsKey: true, keyUrl: "https://platform.openai.com/api-keys" },
]

export function providerName(id: AIProviderId): string {
  return AI_PROVIDERS.find((p) => p.id === id)?.name ?? "Built-in demo"
}

const LS_PROVIDER = "ai-provider"
const LS_KEY = "ai-key"
const LS_ENDPOINT = "ai-endpoint"
const LS_MODEL = "ai-model"

function lsGet(key: string): string | null {
  if (typeof localStorage === "undefined") return null
  return localStorage.getItem(key)
}

function lsSet(key: string, value: string): void {
  if (typeof localStorage === "undefined") return
  if (value) localStorage.setItem(key, value)
  else localStorage.removeItem(key)
}

/** The saved settings, or the defaults when nothing is saved. */
export function getAISettings(): AISettings {
  return {
    provider: (lsGet(LS_PROVIDER) as AIProviderId) || "demo",
    key: lsGet(LS_KEY) ?? "",
    endpoint: lsGet(LS_ENDPOINT) ?? DEFAULT_AI_ENDPOINT,
    model: lsGet(LS_MODEL) ?? DEFAULT_AI_MODEL,
  }
}

export function saveAISettings(patch: Partial<AISettings>): AISettings {
  const next = { ...getAISettings(), ...patch }
  lsSet(LS_PROVIDER, next.provider)
  lsSet(LS_KEY, next.key)
  lsSet(LS_ENDPOINT, next.endpoint === DEFAULT_AI_ENDPOINT ? "" : next.endpoint)
  lsSet(LS_MODEL, next.model === DEFAULT_AI_MODEL ? "" : next.model)
  return next
}

export function clearAIKey(): AISettings {
  return saveAISettings({ key: "" })
}

/** What an AI action costs, before it runs. */
export type CostEstimate = {
  /** Estimated dollars, 0 when the action is free. */
  usd: number
  /** Plain words, e.g. "Free with the built-in demo" or "about $0.01". */
  label: string
}

/**
 * A rough price for one run, from the text going in and the text
 * expected back. The demo is free. A keyed provider is priced from its
 * published per-token rates for the chosen model (about 4 characters
 * per token), so the figure is an estimate, not a bill.
 */
export function estimateCost(action: AIActionKind, inputChars: number, settings: AISettings): CostEstimate {
  if (settings.provider === "demo") return { usd: 0, label: "Free with the built-in demo" }
  // Published rates for the default model, per million tokens; other
  // models on the same endpoint are close enough for an estimate.
  const inPerToken = 0.15 / 1_000_000
  const outPerToken = 0.6 / 1_000_000
  const outChars: Record<AIActionKind, number> = {
    rewrite: inputChars,
    translate: inputChars * 1.3,
    "text-to-design": 600,
    "generate-image": 0,
    "alt-text": 200,
    social: 300,
    review: 500,
  }
  const usd = (inputChars / 4) * inPerToken + (outChars[action] / 4) * outPerToken
  if (usd < 0.005) return { usd, label: "less than a cent" }
  return { usd, label: `about $${usd.toFixed(2)}` }
}

/** The notice every AI action shows before it runs. */
export function aiPrivacyNote(settings: AISettings): string {
  if (settings.provider === "demo") return "Runs in this browser with the built-in demo. Nothing is sent anywhere."
  return `Sends only the text this action needs to ${settings.endpoint}. The whole design never leaves this browser.`
}

export type RewriteKind = "headline" | "shorter" | "longer" | "friendlier" | "formal" | "cta" | "brand-voice"

export type RewriteInput = {
  text: string
  kind: RewriteKind
  /** The active brand kit's voice, in the user's own words. */
  voice?: string
}

export type TranslateInput = {
  text: string
  /** BCP 47 tag, e.g. "es", "ur", "fr". */
  lang: string
}

export type TextToDesignResult = {
  kind: string
  headline: string
  lede: string
  cta: string
  palette: { accent: string; accent2: string; paper: string; ink: string }
  headingFont: string
  bodyFont: string
}

export type GenerateImageInput = {
  prompt: string
  width: number
  height: number
}

export type AltTextInput = {
  /** The design's own words, so the description fits what it is about. */
  context: string
}

export type SocialInput = {
  context: string
}

export type SocialResult = {
  caption: string
  hashtags: string[]
}

export type AIProvider = {
  id: AIProviderId
  name: string
  rewrite: (input: RewriteInput) => Promise<string>
  translate: (input: TranslateInput) => Promise<string>
  textToDesign: (description: string) => Promise<TextToDesignResult>
  generateImage: (input: GenerateImageInput) => Promise<{ src: string; label: string }>
  altText: (input: AltTextInput) => Promise<string>
  social: (input: SocialInput) => Promise<SocialResult>
}

/**
 * The provider the settings pick, or the demo when nothing is set up.
 * Every call is counted for usage analytics (Stage 10) and checked
 * against the workspace abuse limit; a refused call throws the
 * limit's own message, naming the numbers and the reset.
 */
export function getAIProvider(settings: AISettings = getAISettings()): AIProvider {
  const provider = settings.provider === "openai" && settings.key ? openAIProvider(settings) : demoProvider
  const counted = <A extends unknown[], R>(fn: (...args: A) => Promise<R>) =>
    async (...args: A): Promise<R> => {
      const { useAllowance } = await import("./limits")
      const refusal = useAllowance("ai")
      if (refusal) throw new Error(refusal)
      void import("./analytics").then((a) => a.trackUsage("ai.called"))
      return fn(...args)
    }
  return {
    ...provider,
    rewrite: counted(provider.rewrite),
    translate: counted(provider.translate),
    textToDesign: counted(provider.textToDesign),
    generateImage: counted(provider.generateImage),
    altText: counted(provider.altText),
    social: counted(provider.social),
  }
}

function firstSentence(text: string): string {
  const m = text.match(/^[^.!?]+[.!?]?/)
  return (m ? m[0] : text).trim()
}

function words(text: string): string[] {
  return text.split(/\s+/).filter(Boolean)
}

/** The built-in demo: deterministic canned answers, no key, no server. */
export const demoProvider: AIProvider = {
  id: "demo",
  name: "Built-in demo",

  async rewrite({ text, kind, voice }) {
    const t = text.trim()
    switch (kind) {
      case "headline":
        return t.length > 60 ? firstSentence(t) : t
      case "shorter": {
        const w = words(t)
        return w.length > 8 ? w.slice(0, 8).join(" ") + "…" : t
      }
      case "longer":
        return `${t} And more, in one place.`
      case "friendlier":
        return t.endsWith("!") ? t : `${t.replace(/[.]$/, "")}!`
      case "formal":
        return t.replace(/!/g, ".").replace(/\bhey\b/i, "Hello").replace(/\bthanks\b/i, "Thank you")
      case "cta":
        return t.toLowerCase().includes("start") ? t : `Start today: ${t.charAt(0).toLowerCase()}${t.slice(1)}`
      case "brand-voice":
        return voice ? `${t} (${voice})` : t
    }
  },

  async translate({ text, lang }) {
    // A stand-in, not a translation: it marks the language and grows
    // the text by about a third, the way a real translation usually
    // does, so the overflow check still has something to measure.
    return `[${lang}] ${text} — translated text runs longer`
  },

  async textToDesign() {
    return {
      kind: "flyer",
      headline: "Fresh bakes, every morning.",
      lede: "Warm bread, real butter, and a queue worth joining. Open from seven.",
      cta: "Come by today",
      palette: { accent: "#b45309", accent2: "#fde68a", paper: "#fdf8ef", ink: "#24170b" },
      headingFont: "urbanist",
      bodyFont: "urbanist",
    }
  },

  async generateImage({ prompt, width, height }) {
    // A locally drawn placeholder, not a real generation: a warm
    // gradient with the prompt's first words on it, so the flow can be
    // tried end to end without a key. It is always labelled AI-made.
    let hash = 0
    for (const c of prompt) hash = (hash * 31 + c.charCodeAt(0)) >>> 0
    const hue = hash % 360
    const label = prompt.trim() || "AI image"
    const drawn = words(prompt).slice(0, 3).join(" ") || "AI image"
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},70%,60%)"/><stop offset="1" stop-color="hsl(${(hue + 60) % 360},70%,40%)"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="52%" font-family="sans-serif" font-size="42" fill="white" text-anchor="middle">${drawn.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text></svg>`
    return { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, label }
  },

  async altText({ context }) {
    return context ? `A design about ${context}.` : "A design made in Paperlume."
  },

  async social({ context }) {
    const tags = words(context)
      .filter((w) => /^[A-Za-z]{4,}$/.test(w))
      .slice(0, 4)
      .map((w) => `#${w.toLowerCase()}`)
    return {
      caption: context ? `${context} — made in Paperlume.` : "Made in Paperlume.",
      hashtags: tags.length ? tags : ["#paperlume"],
    }
  },
}

type ChatMessage = { role: "system" | "user"; content: string }

async function callChat(settings: AISettings, messages: ChatMessage[], json = false): Promise<string> {
  const url = `${settings.endpoint.replace(/\/$/, "")}/chat/completions`
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${settings.key}` },
    body: JSON.stringify({
      model: settings.model,
      messages,
      temperature: 0.7,
      ...(json ? { response_format: { type: "json_object" } } : {}),
    }),
  })
  if (res.status === 401 || res.status === 403) throw new Error("That AI key was rejected. Check it and try again.")
  if (!res.ok) throw new Error(`The AI service answered ${res.status}`)
  const data = await res.json()
  const content = data?.choices?.[0]?.message?.content
  if (typeof content !== "string" || !content.trim()) throw new Error("The AI service answered with nothing usable.")
  return content.trim()
}

const REWRITE_INSTRUCTIONS: Record<RewriteKind, string> = {
  headline: "Rewrite this as a short, punchy headline. Return only the headline.",
  shorter: "Shorten this to about half its length, keeping the meaning. Return only the shortened text.",
  longer: "Expand this a little, adding one useful detail. Return only the expanded text.",
  friendlier: "Rewrite this in a warmer, friendlier tone. Return only the rewritten text.",
  formal: "Rewrite this in a more formal, professional tone. Return only the rewritten text.",
  cta: "Rewrite this as a clear call to action. Return only the call to action.",
  "brand-voice": "Rewrite this in the brand voice described below. Return only the rewritten text.",
}

/** A provider that talks to an OpenAI-compatible chat API with the user's own key. */
export function openAIProvider(settings: AISettings): AIProvider {
  return {
    id: "openai",
    name: "OpenAI-compatible API",

    rewrite: ({ text, kind, voice }) =>
      callChat(settings, [
        { role: "system", content: voice ? `${REWRITE_INSTRUCTIONS[kind]} Brand voice: ${voice}` : REWRITE_INSTRUCTIONS[kind] },
        { role: "user", content: text },
      ]),

    translate: ({ text, lang }) =>
      callChat(settings, [
        { role: "system", content: `Translate this text into language code ${lang}. Return only the translation.` },
        { role: "user", content: text },
      ]),

    textToDesign: async (description) => {
      const raw = await callChat(
        settings,
        [
          {
            role: "system",
            content:
              "You fill a design brief. Return only JSON with keys: kind (flyer, post, story or wide), headline, lede, cta, palette {accent, accent2, paper, ink as hex colours}, headingFont, bodyFont.",
          },
          { role: "user", content: description },
        ],
        true,
      )
      const parsed = JSON.parse(raw) as Partial<TextToDesignResult>
      if (!parsed.headline || !parsed.lede || !parsed.cta) throw new Error("The AI service answered with an incomplete design.")
      return {
        kind: ["flyer", "post", "story", "wide"].includes(parsed.kind ?? "") ? (parsed.kind as string) : "flyer",
        headline: parsed.headline,
        lede: parsed.lede,
        cta: parsed.cta,
        palette: parsed.palette ?? { accent: "#65a30d", accent2: "#bef264", paper: "#f3f3f1", ink: "#0d0f12" },
        headingFont: parsed.headingFont ?? "urbanist",
        bodyFont: parsed.bodyFont ?? "urbanist",
      }
    },

    generateImage: async ({ prompt }) => {
      // An image model needs its own endpoint; the chat API cannot make
      // one, so this says so plainly instead of pretending.
      throw new Error(`Image generation needs an image model, which ${settings.endpoint} does not offer through the chat API. The built-in demo draws a placeholder instead. Prompt kept: ${prompt}`)
    },

    altText: ({ context }) =>
      callChat(settings, [
        { role: "system", content: "Write one plain sentence of alt text for a design, from this description of it. Return only the sentence." },
        { role: "user", content: context },
      ]),

    social: async ({ context }) => {
      const raw = await callChat(
        settings,
        [
          {
            role: "system",
            content:
              "Write a social post caption and hashtags for this design. Return only JSON with keys: caption (one or two sentences) and hashtags (an array of up to 6 tags with the # included).",
          },
          { role: "user", content: context },
        ],
        true,
      )
      const parsed = JSON.parse(raw) as Partial<SocialResult>
      if (!parsed.caption) throw new Error("The AI service answered with an incomplete caption.")
      return { caption: parsed.caption, hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags.slice(0, 6) : [] }
    },
  }
}
