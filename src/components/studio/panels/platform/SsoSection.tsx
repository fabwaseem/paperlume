"use client"

import { KeyRound } from "lucide-react"
import { useState } from "react"
import {
  authorizationUrl,
  discoveryUrl,
  mustUseSso,
  newState,
  pkceChallenge,
  pkceVerifier,
  spMetadataXml,
  ssoProblems,
  useSso,
  type SsoProtocol,
} from "@/lib/sso"
import { ROLES, type Role } from "@/lib/workspaces"
import { toast } from "@/lib/toast"
import { Button, Section, Segmented, Select, TextField } from "../../ui"

/**
 * SSO (Stage 10, Teams and enterprise): sign in through the
 * organisation's identity provider, OIDC or SAML. The client side is
 * complete here; verifying answers and issuing sessions happens on
 * the user's server with their provider, so the sign-in below is a
 * labelled demo until that is connected.
 */
export function SsoSection() {
  const settings = useSso((s) => s.settings)
  const session = useSso((s) => s.session)
  const save = useSso.getState().saveSettings
  const [email, setEmail] = useState("")
  const problems = ssoProblems(settings)
  const origin = typeof location === "undefined" ? "" : location.origin

  const startReal = async () => {
    if (problems.length) return toast(problems[0], { tone: "error" })
    if (settings.protocol === "oidc") {
      try {
        const discovery = (await (await fetch(discoveryUrl(settings.issuer))).json()) as {
          authorization_endpoint?: string
        }
        if (!discovery.authorization_endpoint) throw new Error("no endpoint")
        const verifier = pkceVerifier(() => {
          const buf = new Uint32Array(1)
          crypto.getRandomValues(buf)
          return buf[0] / 2 ** 32
        })
        sessionStorage.setItem("paperlume:sso-verifier", verifier)
        location.assign(
          authorizationUrl({
            authorizationEndpoint: discovery.authorization_endpoint,
            clientId: settings.clientId,
            redirectUri: `${origin}/#/auth/sso`,
            state: newState(),
            nonce: newState(),
            codeChallenge: await pkceChallenge(verifier),
            loginHint: email || undefined,
          }),
        )
      } catch {
        toast("Your provider's discovery document could not be read from this browser.", { tone: "error" })
      }
    } else {
      toast("SAML sign-in starts from your server, which verifies the response. The metadata below is what your provider registers.", {
        tone: "error",
        duration: 8000,
      })
    }
  }

  return (
    <Section title="Single sign-on" icon={<KeyRound size={15} />} defaultOpen={false}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Your organisation signs in through its own identity provider. The request side is built here; verifying the
        provider&apos;s answer and issuing sessions happens on your server, so sign-in below is a demo until that is
        connected. Email sign-in keeps working either way.
      </p>

      <Segmented
        label="Protocol"
        value={settings.protocol}
        onChange={(v) => save({ protocol: v as SsoProtocol })}
        options={[
          { value: "none", label: "Off" },
          { value: "oidc", label: "OIDC" },
          { value: "saml", label: "SAML" },
        ]}
      />

      {settings.protocol === "oidc" && (
        <>
          <TextField label="Issuer" value={settings.issuer} onChange={(v) => save({ issuer: v })} type="url" placeholder="https://login.example.com" />
          <TextField label="Client id" value={settings.clientId} onChange={(v) => save({ clientId: v })} placeholder="paperlume" />
          <p className="text-[12px] leading-[1.45] text-fg-3">
            Register the redirect address <span className="font-mono">{origin}/#/auth/sso</span> with your provider.
            Discovery: <span className="font-mono">{settings.issuer ? discoveryUrl(settings.issuer) : "…"}</span>
          </p>
        </>
      )}

      {settings.protocol === "saml" && (
        <>
          <TextField label="Identity provider entity id" value={settings.idpEntityId} onChange={(v) => save({ idpEntityId: v })} placeholder="https://idp.example.com/metadata" />
          <TextField label="SSO URL" value={settings.ssoUrl} onChange={(v) => save({ ssoUrl: v })} type="url" placeholder="https://idp.example.com/sso" />
          <TextField label="Signing certificate (PEM)" value={settings.certificate} onChange={(v) => save({ certificate: v })} multiline placeholder="-----BEGIN CERTIFICATE-----" />
          <p className="text-[12px] font-[650] text-fg-2">Metadata for your provider admin</p>
          <pre className="max-h-40 overflow-auto rounded-[12px] bg-card-2/70 px-3 py-2.5 font-mono text-[10.5px] leading-[1.6] text-fg-2">
            {spMetadataXml({ spEntityId: `${origin}/api/sso/metadata`, assertionConsumerServiceUrl: `${origin}/api/sso/acs` })}
          </pre>
        </>
      )}

      {settings.protocol !== "none" && (
        <>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <TextField
                label="Domain that must use SSO"
                value={settings.enforcedDomain}
                onChange={(v) => save({ enforcedDomain: v })}
                placeholder="acme.example (optional)"
              />
            </div>
            <div className="w-[150px]">
              <Select
                label="New members join as"
                value={settings.provisionRole}
                options={ROLES.filter((r) => r.id !== "owner").map((r) => ({ value: r.id, label: r.label }))}
                onChange={(v) => save({ provisionRole: v as Role })}
              />
            </div>
          </div>
          {problems.length > 0 && (
            <div className="grid gap-1">
              {problems.map((p) => (
                <p key={p} className="text-[12px] leading-[1.45] text-red-600 dark:text-red-400">{p}</p>
              ))}
            </div>
          )}
        </>
      )}

      <div className="rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
        {session ? (
          <div className="flex items-center gap-2">
            <p className="min-w-0 flex-1 text-[13px]">
              Signed in as <strong>{session.email}</strong> via {session.protocol.toUpperCase()}
              {session.demo && <span className="ml-1.5 rounded-full bg-card-2 px-1.5 py-0.5 text-[10px] font-[700] text-fg-3">demo</span>}
            </p>
            <Button size="sm" variant="ghost" onClick={() => useSso.getState().signOut()}>
              Sign out
            </Button>
          </div>
        ) : (
          <div className="grid gap-2.5">
            <TextField label="Work email" value={email} onChange={setEmail} type="email" placeholder="you@acme.example" />
            {email && mustUseSso(settings, email) && (
              <p className="text-[12px] text-fg-3">This domain signs in through SSO.</p>
            )}
            <div className="flex gap-2">
              <Button
                variant="primary"
                className="flex-1"
                onClick={() => {
                  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()))
                    return toast("That email does not look right.", { tone: "error" })
                  useSso.getState().demoSignIn(email)
                  toast("Demo sign-in complete. A real provider answers on your server.", { tone: "success" })
                }}
              >
                Sign in with SSO (demo)
              </Button>
              {settings.protocol !== "none" && (
                <Button className="flex-1" onClick={() => void startReal()}>
                  Start real sign-in
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </Section>
  )
}
