import { exportJWK, generateKeyPair, SignJWT, createLocalJWKSet, type JWK } from "jose";
import { describe, expect, it } from "vitest";
import { OAuthExchangeError, OidcProvider } from "./oidc-provider";

type Key = Awaited<ReturnType<typeof generateKeyPair>>["privateKey"];
const CLIENT_ID = "client-123";
const ISSUER = "https://issuer.test";

async function setup() {
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const jwk: JWK = { ...(await exportJWK(publicKey)), kid: "k1", alg: "RS256", use: "sig" };
  const other = await generateKeyPair("RS256");

  const sign = (claims: Record<string, unknown>, opts: { key?: Key; aud?: string; iss?: string; exp?: string } = {}) =>
    new SignJWT(claims)
      .setProtectedHeader({ alg: "RS256", kid: "k1" })
      .setIssuer(opts.iss ?? ISSUER)
      .setAudience(opts.aud ?? CLIENT_ID)
      .setSubject("sub-1")
      .setIssuedAt()
      .setExpirationTime(opts.exp ?? "5m")
      .sign(opts.key ?? privateKey);

  const calls: { url: string; body: URLSearchParams }[] = [];
  const provider = (idToken: () => Promise<string>, status = 200) =>
    new OidcProvider(
      {
        name: "test",
        issuer: ISSUER,
        authorizationEndpoint: "https://issuer.test/authorize",
        tokenEndpoint: "https://issuer.test/token",
        jwksUri: "https://issuer.test/jwks",
        clientId: CLIENT_ID,
        clientSecret: "secret",
        scopes: ["openid", "email"],
      },
      {
        keys: createLocalJWKSet({ keys: [jwk] }),
        fetch: (async (url: string, init: RequestInit) => {
          calls.push({ url, body: init.body as URLSearchParams });
          return new Response(JSON.stringify({ id_token: await idToken() }), { status });
        }) as unknown as typeof fetch,
      },
    );
  return { sign, provider, calls, other };
}

const input = { code: "c0de", redirectUri: "https://app.test/cb", codeVerifier: "v3rifier", nonce: "n0nce" };
const good = { nonce: "n0nce", email: "Ada@Example.com", email_verified: true, name: "Ada L" };

describe("OidcProvider", () => {
  it("builds an authorization URL with PKCE, state and nonce", async () => {
    const { provider, sign } = await setup();
    const url = new URL(
      provider(() => sign(good)).authorizationUrl({
        redirectUri: "https://app.test/cb",
        state: "st",
        nonce: "no",
        codeChallenge: "ch",
      }),
    );
    expect(url.origin + url.pathname).toBe("https://issuer.test/authorize");
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: CLIENT_ID,
      response_type: "code",
      state: "st",
      nonce: "no",
      code_challenge: "ch",
      code_challenge_method: "S256",
      scope: "openid email",
    });
  });

  it("returns the verified profile and sends the PKCE verifier", async () => {
    const { provider, sign, calls } = await setup();
    const profile = await provider(() => sign(good)).exchange(input);
    expect(profile).toEqual({ subject: "sub-1", email: "Ada@Example.com", emailVerified: true, name: "Ada L" });
    expect(calls[0]!.body.get("code_verifier")).toBe("v3rifier");
    expect(calls[0]!.body.get("grant_type")).toBe("authorization_code");
  });

  it.each([
    ["wrong nonce", (s: ReturnType<typeof setup> extends Promise<infer T> ? T : never) => s.sign({ ...good, nonce: "other" })],
    ["wrong audience", (s: any) => s.sign(good, { aud: "someone-else" })],
    ["wrong issuer", (s: any) => s.sign(good, { iss: "https://evil.test" })],
    ["expired", (s: any) => s.sign(good, { exp: "-1m" })],
    ["signed by an unknown key", (s: any) => s.sign(good, { key: s.other.privateKey })],
    ["no email", (s: any) => s.sign({ nonce: "n0nce" })],
  ])("rejects an id_token with %s", async (_name, make) => {
    const s = await setup();
    await expect(s.provider(() => make(s)).exchange(input)).rejects.toThrow();
  });

  it("rejects when the token endpoint fails", async () => {
    const s = await setup();
    await expect(s.provider(() => s.sign(good), 400).exchange(input)).rejects.toBeInstanceOf(OAuthExchangeError);
  });

  it("reports an unverified email as unverified", async () => {
    const s = await setup();
    const profile = await s.provider(() => s.sign({ ...good, email_verified: false })).exchange(input);
    expect(profile.emailVerified).toBe(false);
  });
});
