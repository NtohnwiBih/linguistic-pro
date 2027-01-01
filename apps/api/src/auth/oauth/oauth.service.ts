import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { Env } from "../../config/env";
import { generateToken } from "../../common/utils/tokens";
import { AuthService, type AuthResult, type RequestMeta } from "../auth.service";
import { appleProvider, googleProvider, type OidcProvider } from "./oidc-provider";

/** Short-lived, signed record of one sign-in attempt, kept in a cookie on the person's browser. */
interface AttemptState {
  provider: string;
  state: string;
  nonce: string;
  verifier: string;
}

export const OAUTH_COOKIE = "lp_oauth";
export const OAUTH_COOKIE_PATH = "/api/v1/auth/oauth";
export const OAUTH_ATTEMPT_TTL_SECONDS = 600;

const sha256Base64Url = (value: string) => createHash("sha256").update(value).digest("base64url");

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Apple sends the name once, beside the code rather than in the ID token. */
function nameFromApple(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  try {
    const { name } = JSON.parse(raw) as { name?: { firstName?: string; lastName?: string } };
    return [name?.firstName, name?.lastName].filter(Boolean).join(" ").slice(0, 80) || null;
  } catch {
    return null;
  }
}

@Injectable()
export class OAuthService {
  private readonly providerMap = new Map<string, OidcProvider>();

  constructor(
    private readonly config: ConfigService<Env, true>,
    private readonly jwt: JwtService,
    private readonly auth: AuthService,
  ) {
    const id = this.config.get("GOOGLE_CLIENT_ID", { infer: true });
    const secret = this.config.get("GOOGLE_CLIENT_SECRET", { infer: true });
    if (id && secret) this.providerMap.set("google", googleProvider(id, secret));

    const clientId = this.config.get("APPLE_CLIENT_ID", { infer: true });
    const teamId = this.config.get("APPLE_TEAM_ID", { infer: true });
    const keyId = this.config.get("APPLE_KEY_ID", { infer: true });
    const privateKey = this.config.get("APPLE_PRIVATE_KEY", { infer: true });
    if (clientId && teamId && keyId && privateKey) {
      this.providerMap.set("apple", appleProvider({ clientId, teamId, keyId, privateKey }));
    }
  }

  /** Lets tests (and future providers) register a configured provider. */
  register(provider: OidcProvider) {
    this.providerMap.set(provider.config.name, provider);
  }

  enabledProviders(): string[] {
    return [...this.providerMap.keys()];
  }

  /** Builds the provider URL and the signed attempt cookie that the callback will check. */
  async begin(providerName: string): Promise<{ url: string; cookie: string }> {
    const provider = this.provider(providerName);
    const attempt: AttemptState = {
      provider: providerName,
      state: generateToken(),
      nonce: generateToken(),
      verifier: randomBytes(48).toString("base64url"),
    };
    const url = provider.authorizationUrl({
      redirectUri: this.redirectUri(providerName),
      state: attempt.state,
      nonce: attempt.nonce,
      codeChallenge: sha256Base64Url(attempt.verifier),
    });
    return { url, cookie: await this.sign(attempt) };
  }

  /** Verifies the returned state against the cookie, then trades the code for a signed-in session. */
  async complete(
    providerName: string,
    query: { code?: unknown; state?: unknown; user?: unknown },
    cookie: string | undefined,
    meta: RequestMeta,
  ): Promise<{ session: AuthResult; isNew: boolean }> {
    const provider = this.provider(providerName);
    if (typeof query.code !== "string" || typeof query.state !== "string" || !cookie) {
      throw new BadRequestException("Missing OAuth parameters");
    }
    const attempt = await this.verify(cookie);
    if (attempt.provider !== providerName || !safeEqual(attempt.state, query.state)) {
      throw new BadRequestException("OAuth state mismatch");
    }
    const profile = await provider.exchange({
      code: query.code,
      redirectUri: this.redirectUri(providerName),
      codeVerifier: attempt.verifier,
      nonce: attempt.nonce,
    });
    const name = profile.name ?? nameFromApple(query.user);
    return this.auth.signInWithIdentity(providerName, { ...profile, name }, meta);
  }

  redirectUri(providerName: string): string {
    const base =
      this.config.get("API_PUBLIC_URL", { infer: true }) ??
      `${this.config.get("APP_URL", { infer: true })}/api/v1`;
    return `${base.replace(/\/$/, "")}/auth/oauth/${providerName}/callback`;
  }

  private provider(name: string): OidcProvider {
    const provider = this.providerMap.get(name);
    if (!provider) throw new NotFoundException(`Sign-in with "${name}" is not available`);
    return provider;
  }

  /** A key derived from the access secret, so these cookies can never be replayed as access tokens. */
  private key() {
    return `${this.config.get("JWT_ACCESS_SECRET", { infer: true })}:oauth-attempt`;
  }

  private sign(attempt: AttemptState) {
    return this.jwt.signAsync(
      { ...attempt },
      { secret: this.key(), expiresIn: OAUTH_ATTEMPT_TTL_SECONDS },
    );
  }

  private async verify(cookie: string): Promise<AttemptState> {
    try {
      return await this.jwt.verifyAsync<AttemptState>(cookie, {
        secret: this.key(),
        algorithms: ["HS256"],
      });
    } catch {
      throw new BadRequestException("OAuth attempt expired. Please try again.");
    }
  }
}