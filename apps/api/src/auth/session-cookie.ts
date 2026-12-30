import { CookieOptions } from "express";

export const REFRESH_COOKIE = "lp_rt";
export const AUTH_PATH = "/api/v1/auth";

/**
 * The refresh token only travels to /auth routes. The web app and API share a site (the web app
 * proxies /api), so SameSite=Strict works and blocks CSRF.
 */
export const refreshCookieOptions = (isProduction: boolean): CookieOptions => ({
    httpOnly: true,
    secure: isProduction,
    sameSite: "strict",
    path: AUTH_PATH,
});