import { Body, Controller, Get, Post, Logger, Param, Query, Req, Res } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import { Public } from "../../common/decorators/public.decorator";
import type { Env } from "../../config/env";
import { REFRESH_COOKIE, refreshCookieOptions } from "../session-cookie";
import {
  OAUTH_ATTEMPT_TTL_SECONDS,
  OAUTH_COOKIE,
  OAUTH_COOKIE_PATH,
  OAuthService,
} from "./oauth.service";

/**
 * Browser redirects, not JSON endpoints: the person leaves for the provider and comes back here,
 * and we send them on to the web app. Failures never show provider details, only a short code
 * on the sign-in page.
 */
@ApiTags("auth")
@Public()
@Controller("auth/oauth")
export class OAuthController {
  private readonly log = new Logger(OAuthController.name);

  constructor(
    private readonly oauth: OAuthService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /** Which providers are configured, so the web app only shows working buttons. */
  @Get("providers")
  providers() {
    return { providers: this.oauth.enabledProviders() };
  }

  @Get(":provider/start")
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  async start(@Param("provider") provider: string, @Res() res: Response) {
    if (!this.oauth.enabledProviders().includes(provider)) {
      return res.redirect(this.webUrl("/sign-in?error=oauth_unavailable"));
    }
    const { url, cookie } = await this.oauth.begin(provider);
    res.cookie(OAUTH_COOKIE, cookie, this.attemptCookie(provider));
    return res.redirect(url);
  }

  /** Apple answers with a cross-site form POST instead of a redirect. */
  @Post(":provider/callback")
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  async postCallback(
    @Param("provider") provider: string,
    @Body() body: Record<string, unknown>,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    return this.callback(provider, body, req, res);
  }

  @Get(":provider/callback")
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  async callback(
    @Param("provider") provider: string,
    @Query() query: Record<string, unknown>,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const attempt = (req.cookies as Record<string, unknown> | undefined)?.[OAUTH_COOKIE];
    res.clearCookie(OAUTH_COOKIE, this.attemptCookie(provider));

    if (typeof query["error"] === "string") {
      // The person pressed "Cancel" at the provider, or the provider refused.
      return res.redirect(this.webUrl("/sign-in?error=oauth_denied"));
    }
    try {
      const { session, isNew } = await this.oauth.complete(
        provider,
        query,
        typeof attempt === "string" ? attempt : undefined,
        { ip: req.ip, userAgent: req.headers["user-agent"] },
      );
      res.cookie(REFRESH_COOKIE, session.refreshToken, {
        ...refreshCookieOptions(this.isProduction()),
        expires: session.refreshExpiresAt,
      });
      return res.redirect(this.webUrl(`/oauth/callback?new=${isNew ? 1 : 0}`));
    } catch (error) {
      // Network failures surface as "fetch failed" with the real reason in `cause`.
      const cause = (error as { cause?: { code?: string; message?: string } }).cause;
      const detail = cause ? ` (${cause.code ?? cause.message ?? "unknown cause"})` : "";
      this.log.warn(`OAuth ${provider} sign-in failed: ${(error as Error).message || (error as Error).name}${detail}`);
      return res.redirect(this.webUrl("/sign-in?error=oauth_failed"));
    }
  }

  private webUrl(path: string) {
    return `${this.config.get("APP_URL", { infer: true }).replace(/\/$/, "")}${path}`;
  }

  private isProduction() {
    return this.config.get("NODE_ENV", { infer: true }) === "production";
  }

  /** Lax, not Strict: the callback is a cross-site navigation coming back from the provider. */
  private attemptCookie(provider: string) {
    // A cross-site POST only carries SameSite=None cookies, which must also be Secure.
    const posted = provider === "apple";
    return {
      httpOnly: true,
      secure: posted || this.isProduction(),
      sameSite: posted ? ("none" as const) : ("lax" as const),
      path: OAUTH_COOKIE_PATH,
      maxAge: OAUTH_ATTEMPT_TTL_SECONDS * 1000,
    };
  }
}