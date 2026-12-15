/**
 * SSO: SAML and OIDC (Stage 10, Teams and enterprise).
 *
 * An organisation signs in through its own identity provider. This
 * file holds the whole client side: the settings an admin fills in
 * (issuer and client id for OIDC; entity id, SSO URL and certificate
 * for SAML), the authorization request with PKCE, the SAML
 * AuthnRequest and the service-provider metadata to hand the IdP
 * admin, and parsers for what comes back.
 *
 * What a browser must never do is trust those answers on its own:
 * ID-token and SAML signature checks, and turning a sign-in into a
 * session other devices honour, happen on the user's server with
 * their IdP. Until that is connected, the panel's demo sign-in runs
 * the same shapes locally and labels itself a demo. Email sign-in
 * from Stage 8 keeps working either way; SSO is an addition, and an
 * enforced domain is the organisation's choice, never a lock on a
 * person working alone.
 */

import { create } from "zustand"
import { deflateSync, strToU8 } from "fflate"
import { uid } from "./design"
import type { Role } from "./workspaces"
import { recordAudit } from "./audit"

export type SsoProtocol = "none" | "oidc" | "saml"

export type SsoSettings = {
  protocol: SsoProtocol
  /** OIDC issuer, e.g. https://login.example.com */
  issuer: string
  /** OIDC client id registered with the provider. */
  clientId: string
  /** SAML identity provider entity id. */
  idpEntityId: string
  /** SAML single sign-on URL (redirect binding). */
  ssoUrl: string
  /** SAML signing certificate, PEM, for the server to verify with. */
  certificate: string
  /** Email domain that must use SSO, e.g. acme.example. Empty means optional. */
  enforcedDomain: string
  /** Role a first SSO sign-in is provisioned with. */
  provisionRole: Role
}

export const EMPTY_SSO: SsoSettings = {
  protocol: "none",
  issuer: "",
  clientId: "",
  idpEntityId: "",
  ssoUrl: "",
  certificate: "",
  enforcedDomain: "",
  provisionRole: "editor",
}

/** What is missing before this configuration could sign anyone in for real. */
export function ssoProblems(settings: SsoSettings): string[] {
  const problems: string[] = []
  if (settings.protocol === "oidc") {
    if (!/^https:\/\//.test(settings.issuer)) problems.push("The issuer must be an https URL.")
    if (!settings.clientId.trim()) problems.push("Register Paperlume with your provider and paste the client id.")
  }
  if (settings.protocol === "saml") {
    if (!settings.idpEntityId.trim()) problems.push("The identity provider's entity id is missing.")
    if (!/^https:\/\//.test(settings.ssoUrl)) problems.push("The SSO URL must be an https URL.")
    if (!settings.certificate.includes("BEGIN CERTIFICATE"))
      problems.push("Paste the provider's signing certificate (PEM) so your server can verify responses.")
  }
  if (settings.enforcedDomain && !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(settings.enforcedDomain.trim()))
    problems.push("The enforced domain does not look like a domain.")
  return problems
}

/** Whether an email must sign in through SSO under these settings. */
export function mustUseSso(settings: SsoSettings, email: string): boolean {
  const domain = settings.enforcedDomain.trim().toLowerCase()
  return !!domain && email.trim().toLowerCase().endsWith(`@${domain}`)
}

/* ------------------------------------------------------------------ */
/* OIDC: discovery, authorization request with PKCE, callback.        */
/* ------------------------------------------------------------------ */

export const discoveryUrl = (issuer: string) =>
  `${issuer.replace(/\/$/, "")}/.well-known/openid-configuration`

const b64url = (bytes: Uint8Array) => {
  let bin = ""
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export function pkceVerifier(random: () => number = Math.random): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~"
  let out = ""
  for (let i = 0; i < 64; i++) out += alphabet[Math.floor(random() * alphabet.length)]
  return out
}

export async function pkceChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))
  return b64url(new Uint8Array(digest))
}

/** The authorization URL a browser is sent to. State and nonce come back and must match. */
export function authorizationUrl(input: {
  authorizationEndpoint: string
  clientId: string
  redirectUri: string
  state: string
  nonce: string
  codeChallenge: string
  loginHint?: string
}): string {
  const url = new URL(input.authorizationEndpoint)
  url.searchParams.set("response_type", "code")
  url.searchParams.set("client_id", input.clientId)
  url.searchParams.set("redirect_uri", input.redirectUri)
  url.searchParams.set("scope", "openid profile email")
  url.searchParams.set("state", input.state)
  url.searchParams.set("nonce", input.nonce)
  url.searchParams.set("code_challenge", input.codeChallenge)
  url.searchParams.set("code_challenge_method", "S256")
  if (input.loginHint) url.searchParams.set("login_hint", input.loginHint)
  return url.toString()
}

/** What came back on the redirect: a code, or the provider's refusal in its own words. */
export function parseCallback(search: string): { code: string; state: string } | { error: string } {
  const params = new URLSearchParams(search)
  const error = params.get("error")
  if (error) return { error: params.get("error_description") || error }
  const code = params.get("code")
  const state = params.get("state")
  if (!code || !state) return { error: "The provider sent neither a code nor an error." }
  return { code, state }
}

export type IdTokenClaims = {
  iss?: string
  aud?: string
  sub?: string
  email?: string
  name?: string
  exp?: number
  nonce?: string
}

/**
 * The claims inside an ID token, decoded for display and checks of
 * shape. The signature is verified on the server, never here: a
 * browser that trusted this alone would accept forged tokens.
 */
export function decodeIdToken(token: string): IdTokenClaims | null {
  const parts = token.split(".")
  if (parts.length !== 3) return null
  try {
    const json = atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
    return JSON.parse(json) as IdTokenClaims
  } catch {
    return null
  }
}

/** Shape checks a server repeats after verifying the signature. */
export function checkClaims(
  claims: IdTokenClaims,
  expected: { issuer: string; clientId: string; nonce: string },
  now = Date.now(),
): string | null {
  if (claims.iss !== expected.issuer) return "The token was issued by someone else."
  if (claims.aud !== expected.clientId) return "The token was issued for a different app."
  if (claims.nonce !== expected.nonce) return "The token does not answer this sign-in attempt."
  if (!claims.exp || claims.exp * 1000 < now) return "The token has expired."
  if (!claims.sub) return "The token names no person."
  return null
}

/* ------------------------------------------------------------------ */
/* SAML: AuthnRequest, SP metadata, response parsing.                 */
/* ------------------------------------------------------------------ */

const xmlEscape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

/** The AuthnRequest Paperlume sends the identity provider. */
export function authnRequestXml(input: {
  id: string
  issueInstant: string
  destination: string
  assertionConsumerServiceUrl: string
  spEntityId: string
}): string {
  return [
    `<samlp:AuthnRequest xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol"`,
    ` ID="${xmlEscape(input.id)}" Version="2.0" IssueInstant="${xmlEscape(input.issueInstant)}"`,
    ` Destination="${xmlEscape(input.destination)}"`,
    ` AssertionConsumerServiceURL="${xmlEscape(input.assertionConsumerServiceUrl)}"`,
    ` ProtocolBinding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST">`,
    `<saml:Issuer xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion">${xmlEscape(input.spEntityId)}</saml:Issuer>`,
    `<samlp:NameIDPolicy Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress" AllowCreate="true"/>`,
    `</samlp:AuthnRequest>`,
  ].join("")
}

/** The redirect-binding URL: deflated, base64, URL-encoded, as the binding requires. */
export function samlRedirectUrl(ssoUrl: string, requestXml: string, relayState?: string): string {
  const encoded = btoa(String.fromCharCode(...deflateSync(strToU8(requestXml), { level: 9 })))
  const url = new URL(ssoUrl)
  url.searchParams.set("SAMLRequest", encoded)
  if (relayState) url.searchParams.set("RelayState", relayState)
  return url.toString()
}

/** The metadata an IdP admin registers Paperlume with. */
export function spMetadataXml(input: { spEntityId: string; assertionConsumerServiceUrl: string }): string {
  return [
    `<md:EntityDescriptor xmlns:md="urn:oasis:names:tc:SAML:2.0:metadata" entityID="${xmlEscape(input.spEntityId)}">`,
    `<md:SPSSODescriptor AuthnRequestsSigned="false" WantAssertionsSigned="true"`,
    ` protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol">`,
    `<md:NameIDFormat>urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress</md:NameIDFormat>`,
    `<md:AssertionConsumerService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"`,
    ` Location="${xmlEscape(input.assertionConsumerServiceUrl)}" index="0"/>`,
    `</md:SPSSODescriptor></md:EntityDescriptor>`,
  ].join("")
}

/**
 * Who a SAML response names, parsed for display. Signature and
 * conditions are verified on the server before anyone is signed in;
 * parsing alone proves nothing, and the panel says so.
 */
export function parseSamlResponse(xml: string): { nameId: string; attributes: Record<string, string> } | null {
  const nameId = xml.match(/<[^>]*NameID[^>]*>([^<]+)</)?.[1]?.trim()
  if (!nameId) return null
  const attributes: Record<string, string> = {}
  for (const match of xml.matchAll(/<[^>]*Attribute[^>]*Name="([^"]+)"[^>]*>\s*<[^>]*AttributeValue[^>]*>([^<]*)</g)) {
    attributes[match[1]] = match[2].trim()
  }
  return { nameId, attributes }
}

/* ------------------------------------------------------------------ */
/* Settings and the demo session, kept in this browser.               */
/* ------------------------------------------------------------------ */

const SSO_KEY = "paperlume:sso"
const SSO_SESSION_KEY = "paperlume:sso-session"

export type SsoSession = { email: string; name: string; protocol: "oidc" | "saml"; demo: boolean; at: number }

function readSettings(): SsoSettings {
  if (typeof localStorage === "undefined") return EMPTY_SSO
  try {
    return { ...EMPTY_SSO, ...(JSON.parse(localStorage.getItem(SSO_KEY) ?? "{}") as Partial<SsoSettings>) }
  } catch {
    return EMPTY_SSO
  }
}

function readSession(): SsoSession | null {
  if (typeof localStorage === "undefined") return null
  try {
    return JSON.parse(localStorage.getItem(SSO_SESSION_KEY) ?? "null") as SsoSession | null
  } catch {
    return null
  }
}

type SsoState = {
  settings: SsoSettings
  session: SsoSession | null
  saveSettings: (patch: Partial<SsoSettings>) => void
  /** Runs the demo round trip locally. Labelled a demo wherever it shows. */
  demoSignIn: (email: string) => void
  signOut: () => void
}

export const useSso = create<SsoState>()((set, get) => ({
  settings: readSettings(),
  session: readSession(),

  saveSettings: (patch) => {
    const settings = { ...get().settings, ...patch }
    if (typeof localStorage !== "undefined") localStorage.setItem(SSO_KEY, JSON.stringify(settings))
    set({ settings })
    recordAudit("sso.settings-changed", settings.protocol)
  },

  demoSignIn: (email) => {
    const clean = email.trim().toLowerCase()
    const session: SsoSession = {
      email: clean,
      name: clean.split("@")[0].replace(/[._-]+/g, " "),
      protocol: get().settings.protocol === "saml" ? "saml" : "oidc",
      demo: true,
      at: Date.now(),
    }
    if (typeof localStorage !== "undefined") localStorage.setItem(SSO_SESSION_KEY, JSON.stringify(session))
    set({ session })
    recordAudit("sso.signed-in", clean, "demo")
  },

  signOut: () => {
    const email = get().session?.email
    if (typeof localStorage !== "undefined") localStorage.removeItem(SSO_SESSION_KEY)
    set({ session: null })
    if (email) recordAudit("sso.signed-out", email)
  },
}))

export const newState = () => uid() + uid()
