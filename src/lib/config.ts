import "server-only";

/** Base URL of homelab-api. Only the Next.js server calls it; the browser never does. */
export const API_URL = (process.env.API_URL ?? "http://localhost:8000").replace(/\/$/, "");

/** httpOnly cookie that holds the homelab-api bearer token. */
export const SESSION_COOKIE = "homelab_session";

/** The API ends a session after at most 90 days (SESSION_MAX_AGE_DAYS); it owns real expiry. */
export const SESSION_COOKIE_MAX_AGE = 90 * 24 * 60 * 60;
