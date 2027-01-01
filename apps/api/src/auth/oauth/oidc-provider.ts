import { createRemoteJWKSet, importPKCS8, SignJWT, jwtVerify, type JWTVerifyGetKey } from "jose";

/** What we trust about a person after the provider has vouched for them. */
export interface OAuthProfile {
  /** Stable provider-side user id (the OIDC `sub`). Never the email, which can change. */
  subject: string;
  email: string;
  emailVerified: boolean;
  name: string | null;
}

export interface OidcProviderConfig {
  name: string;
  issuer: string | string[];
  authorizationEndpoint: string;
  tokenEndpoint: string;
  jwksUri: string;
  clientId: string;
  /** A fixed secret, or one minted per request (Apple). */
  clientSecret: string | (() => Promise<string>);
  /** Extra authorization parameters. */
  params?: Record<string, string>;
  scopes: string[];
}

interface Deps {
  fetch?: typeof fetch;
  /** Override the signing-key source (tests use a local key set). */
  keys?: JWTVerifyGetKey;
}

export class OAuthExchangeError extends Error {}

/**
 * OpenID Connect authorization-code flow with PKCE. The ID token is verified here (signature,
 * issuer, audience, expiry and our nonce) before anything in it is believed.
 */
export class OidcProvider {
  private readonly http: typeof fetch;
  private readonly keys: JWTVerifyGetKey;

  constructor(
    readonly config: OidcProviderConfig,
    deps: Deps = {},
  ) {
    this.http = deps.fetch ?? fetch;
    this.keys = deps.keys ?? createRemoteJWKSet(new URL(config.jwksUri));
  }

  authorizationUrl(input: {
    redirectUri: string;
    state: string;
    nonce: string;
    codeChallenge: string;
  }): string {
    const url = new URL(this.config.authorizationEndpoint);
    url.search = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: input.redirectUri,
      response_type: "code",
      scope: this.config.scopes.join(" "),
      state: input.state,
      nonce: input.nonce,
      code_challenge: input.codeChallenge,
      code_challenge_method: "S256",
      ...this.config.params,
    }).toString();
    return url.toString();
  }

  async exchange(input: {
    code: string;
    redirectUri: string;
    codeVerifier: string;
    nonce: string;
  }): Promise<OAuthProfile> {
    const { clientSecret } = this.config;
    const secret = typeof clientSecret === "string" ? clientSecret : await clientSecret();
    const response = await this.http(this.config.tokenEndpoint, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: input.code,
        redirect_uri: input.redirectUri,
        client_id: this.config.clientId,
        client_secret: secret,
        code_verifier: input.codeVerifier,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new OAuthExchangeError(`Token endpoint answered ${response.status}`);

    const body = (await response.json()) as { id_token?: unknown };
    if (typeof body.id_token !== "string") throw new OAuthExchangeError("No id_token returned");

    const { payload } = await jwtVerify(body.id_token, this.keys, {
      issuer: this.config.issuer,
      audience: this.config.clientId,
    });
    if (payload["nonce"] !== input.nonce) throw new OAuthExchangeError("Nonce mismatch");
    if (!payload.sub) throw new OAuthExchangeError("id_token has no subject");

    const email = typeof payload["email"] === "string" ? payload["email"] : null;
    if (!email) throw new OAuthExchangeError("Provider did not share an email address");
    return {
      subject: payload.sub,
      email,
      // Google sends a boolean; some providers send the string "true".
      emailVerified: payload["email_verified"] === true || payload["email_verified"] === "true",
      name: typeof payload["name"] === "string" ? payload["name"] : null,
    };
  }
}

export const googleProvider = (clientId: string, clientSecret: string, deps?: Deps) =>
  new OidcProvider(
    {
      name: "google",
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenEndpoint: "https://oauth2.googleapis.com/token",
      jwksUri: "https://www.googleapis.com/oauth2/v3/certs",
      clientId,
      clientSecret,
      scopes: ["openid", "email", "profile"],
      // Always let the person pick an account, so a shared device does not silently reuse one.
      params: { prompt: "select_account" },
    },
    deps,
  );

export interface AppleCredentials {
  clientId: string;
  teamId: string;
  keyId: string;
  /** Contents of the .p8 file; literal "\\n" sequences are accepted. */
  privateKey: string;
}

export const appleProvider = (apple: AppleCredentials, deps?: Deps) =>
  new OidcProvider(
    {
      name: "apple",
      issuer: "https://appleid.apple.com",
      authorizationEndpoint: "https://appleid.apple.com/auth/authorize",
      tokenEndpoint: "https://appleid.apple.com/auth/token",
      jwksUri: "https://appleid.apple.com/auth/keys",
      clientId: apple.clientId,
      // Apple's "client secret" is a short-lived JWT signed with your private key.
      clientSecret: async () =>
        new SignJWT({})
          .setProtectedHeader({ alg: "ES256", kid: apple.keyId })
          .setIssuer(apple.teamId)
          .setSubject(apple.clientId)
          .setAudience("https://appleid.apple.com")
          .setIssuedAt()
          .setExpirationTime("5m")
          .sign(await importPKCS8(apple.privateKey.replace(/\\n/g, "\n"), "ES256")),
      scopes: ["name", "email"],
      // Required by Apple when asking for name or email: the answer comes back as a POST.
      params: { response_mode: "form_post" },
    },
    deps,
  );