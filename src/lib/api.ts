import "server-only";

import { cookies, headers } from "next/headers";
import type { ApiProblem } from "@slamina-pf/projects-story-book";
import { API_URL, SESSION_COOKIE } from "./config";
import type { Result } from "./types";

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

const unreachable: ApiProblem = {
  status: 503,
  code: "SERVICE_UNAVAILABLE",
  detail: "Can’t reach the homelab server. Try again in a moment.",
};

/** Open a stored file (`GET /files/{id}/content`) for streaming; the caller handles errors. */
export async function apiFile(fileId: string): Promise<Response | null> {
  const [cookieStore, incoming] = await Promise.all([cookies(), headers()]);
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const userAgent = incoming.get("user-agent");
  try {
    return await fetch(`${API_URL}/api/v1/files/${encodeURIComponent(fileId)}/content`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}`, ...(userAgent ? { "User-Agent": userAgent } : {}) },
    });
  } catch {
    return null;
  }
}

/**
 * Open the live-update stream (`GET /events`) for relaying. `signal` is the browser's request:
 * when it goes away, so does the API's stream (each member can only have a few open).
 */
export async function apiEvents(signal: AbortSignal): Promise<Response | "signed-out" | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return "signed-out";
  try {
    const response = await fetch(`${API_URL}/api/v1/events`, {
      cache: "no-store",
      headers: { Accept: "text/event-stream", Authorization: `Bearer ${token}` },
      signal,
    });
    // 403: a temporary password must be replaced first.
    if (response.status !== 401 && response.status !== 403) return response;
    await response.body?.cancel();
    return "signed-out";
  } catch {
    return null;
  }
}

/** Turn an error response (problem+json, RFC 9457) into an ApiProblem. */
async function problemOf(response: Response): Promise<ApiProblem> {
  const body = (await response.json().catch(() => null)) as Partial<ApiProblem> | null;
  const retryAfter = Number(response.headers.get("Retry-After"));
  return {
    status: response.status,
    code: body?.code ?? "UNKNOWN_ERROR",
    detail: body?.detail,
    errors: body?.errors,
    retryAfterSeconds: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
  };
}

/**
 * Call homelab-api from the server with the signed-in user's token (from the httpOnly cookie).
 *
 * Forwards the browser's User-Agent (the API stores it to name devices) and X-Forwarded-For
 * (the API's sign-in rate limits key on the client IP; it trusts the header only from the
 * proxies listed in its FORWARDED_ALLOW_IPS).
 *
 * A `FormData` body is sent as `multipart/form-data` (fetch sets the boundary); anything else
 * as JSON.
 */
export async function apiFetch<T>(method: Method, path: string, body?: unknown): Promise<Result<T>> {
  const [cookieStore, incoming] = await Promise.all([cookies(), headers()]);
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const forwardedFor = incoming.get("x-forwarded-for");
  const userAgent = incoming.get("user-agent");

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/v1${path}`, {
      method,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(body === undefined || body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(userAgent ? { "User-Agent": userAgent } : {}),
        ...(forwardedFor ? { "X-Forwarded-For": forwardedFor } : {}),
      },
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    });
  } catch {
    return { ok: false, problem: unreachable };
  }

  if (!response.ok) return { ok: false, problem: await problemOf(response) };
  if (response.status === 204) return { ok: true, data: undefined as T };
  return { ok: true, data: (await response.json()) as T };
}
