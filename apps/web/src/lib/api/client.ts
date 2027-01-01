export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** Structured problems from the API (e.g. the IELTS format issues on a rejected test upload). */
    readonly issues?: { level: string; path: string; message: string }[],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** True when the request never got an answer (offline, API down), as opposed to being refused. */
export const isNetworkError = (error: unknown) => !(error instanceof ApiError);

/**
 * The access token lives only in memory: it is short-lived and a page reload gets a new one from
 * the httpOnly refresh cookie. Nothing secret is ever written to localStorage.
 */
let accessToken: string | null = null;
let refreshing: Promise<SessionPayload | null> | null = null;
let onSessionLost: (() => void) | null = null;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

/** The store registers this so a dead session signs the learner out of the UI as well. */
export const setSessionLostHandler = (handler: (() => void) | null) => {
  onSessionLost = handler;
};

interface Options {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** Sends the access token and, on a 401, refreshes once and retries. Default true. */
  auth?: boolean;
}

const url = (path: string) => `${"/api/v1".replace(/\/$/, "")}${path}`;

async function errorFrom(response: Response): Promise<ApiError> {
  let message = `Request failed (${response.status})`;
  let issues: ApiError["issues"];
  try {
    const body = (await response.json()) as { message?: string | string[]; issues?: ApiError["issues"] };
    if (Array.isArray(body.message)) message = body.message.join(", ");
    else if (body.message) message = body.message;
    issues = body.issues;
  } catch {
    /* not JSON: keep the generic message */
  }
  return new ApiError(response.status, message, issues);
}

async function send(path: string, { method = "GET", body, auth = true }: Options) {
  const headers: Record<string, string> = {};
  // For uploads the browser sets the multipart content type itself.
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers["content-type"] = "application/json";
  if (auth && accessToken) headers["authorization"] = `Bearer ${accessToken}`;
  return fetch(url(path), {
    method,
    headers,
    credentials: "include",
    ...(body !== undefined && { body: isForm ? body : JSON.stringify(body) }),
  });
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  let response = await send(path, options);

  if (response.status === 401 && options.auth !== false) {
    if (await refreshSession()) response = await send(path, options);
    else {
      onSessionLost?.();
      throw await errorFrom(response);
    }
  }
  if (!response.ok) throw await errorFrom(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export interface SessionPayload {
  accessToken: string;
  expiresIn: number;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    emailVerified: boolean; avatarUrl?: string | null;
  };
}

/**
 * Trades the refresh cookie for a new access token. Refresh tokens are single-use, so concurrent
 * callers share one request: a second, parallel refresh would replay a spent token.
 * Resolves null when there is no valid session; rejects only on network failure.
 */
export function refreshSession(): Promise<SessionPayload | null> {
  refreshing ??= (async () => {
    const response = await fetch(url("/auth/refresh"), { method: "POST", credentials: "include" });
    if (!response.ok) {
      accessToken = null;
      return null;
    }
    const payload = (await response.json()) as SessionPayload;
    accessToken = payload.accessToken;
    return payload;
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}