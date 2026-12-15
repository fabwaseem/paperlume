import { expect, test, type Page } from "@playwright/test"
import {
  authnRequestXml,
  authorizationUrl,
  checkClaims,
  decodeIdToken,
  EMPTY_SSO,
  mustUseSso,
  parseCallback,
  parseSamlResponse,
  pkceChallenge,
  pkceVerifier,
  samlRedirectUrl,
  spMetadataXml,
  ssoProblems,
} from "../src/lib/sso"

/**
 * SSO (Stage 10, Teams and enterprise): OIDC with PKCE and SAML
 * requests, built properly; verification belongs on the server.
 */

test("configuration problems are named before sign-in is offered", () => {
  expect(ssoProblems(EMPTY_SSO)).toEqual([])
  expect(ssoProblems({ ...EMPTY_SSO, protocol: "oidc" }).length).toBe(2)
  expect(
    ssoProblems({ ...EMPTY_SSO, protocol: "oidc", issuer: "https://login.example.com", clientId: "paperlume" }),
  ).toEqual([])
  expect(ssoProblems({ ...EMPTY_SSO, protocol: "saml" }).length).toBe(3)
  expect(mustUseSso({ ...EMPTY_SSO, enforcedDomain: "acme.example" }, "sam@acme.example")).toBe(true)
  expect(mustUseSso({ ...EMPTY_SSO, enforcedDomain: "acme.example" }, "sam@other.example")).toBe(false)
  expect(mustUseSso(EMPTY_SSO, "sam@acme.example")).toBe(false)
})

test("the OIDC request carries PKCE, state and nonce", async () => {
  const verifier = pkceVerifier(() => 0.5)
  expect(verifier).toHaveLength(64)
  const challenge = await pkceChallenge(verifier)
  expect(challenge).toMatch(/^[A-Za-z0-9_-]+$/)
  expect(await pkceChallenge(verifier)).toBe(challenge)

  const url = new URL(
    authorizationUrl({
      authorizationEndpoint: "https://login.example.com/authorize",
      clientId: "paperlume",
      redirectUri: "https://app.example/#/auth/sso",
      state: "state-1",
      nonce: "nonce-1",
      codeChallenge: challenge,
      loginHint: "sam@acme.example",
    }),
  )
  expect(url.searchParams.get("response_type")).toBe("code")
  expect(url.searchParams.get("scope")).toContain("openid")
  expect(url.searchParams.get("code_challenge_method")).toBe("S256")
  expect(url.searchParams.get("state")).toBe("state-1")

  expect(parseCallback("?code=abc&state=state-1")).toEqual({ code: "abc", state: "state-1" })
  expect(parseCallback("?error=access_denied&error_description=Nope")).toEqual({ error: "Nope" })
})

test("ID token claims decode and are shape-checked", () => {
  const payload = Buffer.from(
    JSON.stringify({ iss: "https://login.example.com", aud: "paperlume", sub: "u1", email: "sam@acme.example", exp: 9999999999, nonce: "n1" }),
  ).toString("base64url")
  const claims = decodeIdToken(`header.${payload}.signature`)!
  expect(claims.email).toBe("sam@acme.example")
  const expected = { issuer: "https://login.example.com", clientId: "paperlume", nonce: "n1" }
  expect(checkClaims(claims, expected)).toBeNull()
  expect(checkClaims(claims, { ...expected, nonce: "other" })).toContain("does not answer")
  expect(checkClaims({ ...claims, exp: 1 }, expected)).toContain("expired")
  expect(decodeIdToken("not-a-token")).toBeNull()
})

test("SAML requests, metadata and response parsing", () => {
  const xml = authnRequestXml({
    id: "_abc",
    issueInstant: "2026-12-15T00:00:00Z",
    destination: "https://idp.example.com/sso",
    assertionConsumerServiceUrl: "https://app.example/api/sso/acs",
    spEntityId: "https://app.example/api/sso/metadata",
  })
  expect(xml).toContain("AuthnRequest")
  expect(xml).toContain("emailAddress")
  const redirect = new URL(samlRedirectUrl("https://idp.example.com/sso", xml, "state-1"))
  expect(redirect.searchParams.get("SAMLRequest")).toBeTruthy()
  expect(redirect.searchParams.get("RelayState")).toBe("state-1")

  const metadata = spMetadataXml({
    spEntityId: "https://app.example/api/sso/metadata",
    assertionConsumerServiceUrl: "https://app.example/api/sso/acs",
  })
  expect(metadata).toContain("WantAssertionsSigned=\"true\"")

  const response = `<samlp:Response><saml:Assertion><saml:Subject><saml:NameID>sam@acme.example</saml:NameID></saml:Subject>
    <saml:AttributeStatement><saml:Attribute Name="displayName"><saml:AttributeValue>Sam</saml:AttributeValue></saml:Attribute>
    </saml:AttributeStatement></saml:Assertion></samlp:Response>`
  expect(parseSamlResponse(response)).toEqual({
    nameId: "sam@acme.example",
    attributes: { displayName: "Sam" },
  })
  expect(parseSamlResponse("<nothing/>")).toBeNull()
})

async function waitForStudio(page: Page) {
  await page.goto("/")
  await expect(page.getByTitle("Rename")).toBeVisible({ timeout: 20_000 })
}

test("configure OIDC and demo sign-in, through the real tab", async ({ page }) => {
  await waitForStudio(page)
  await page.getByRole("button", { name: "Platform", exact: true }).click()
  const panel = page.locator("aside")
  await panel.getByRole("button", { name: /Single sign-on/ }).click()

  await panel.getByRole("radio", { name: "OIDC" }).click()
  await expect(panel.getByText(/issuer must be an https URL/)).toBeVisible()
  await panel.getByLabel("Issuer").fill("https://login.example.com")
  await panel.getByLabel("Client id").fill("paperlume")
  await expect(panel.getByText(/issuer must be/)).toHaveCount(0)

  await panel.getByLabel("Work email").fill("sam@acme.example")
  await panel.getByRole("button", { name: "Sign in with SSO (demo)" }).click()
  await expect(panel.getByText(/Signed in as/)).toBeVisible()
  await expect(panel.getByText("sam@acme.example").first()).toBeVisible()
  await panel.getByRole("button", { name: "Sign out" }).click()
  await expect(panel.getByLabel("Work email")).toBeVisible()
})
