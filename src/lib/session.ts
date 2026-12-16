import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ApiProblem, User } from "@slamina-pf/projects-story-book";
import { apiFetch } from "./api";
import { SESSION_COOKIE, SESSION_COOKIE_MAX_AGE } from "./config";
import type { Result } from "./types";

/** Store the API token. Only from a Server Action or Route Handler. */
export async function setSessionCookie(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE,
  });
}

/** Forget the API token. Only from a Server Action or Route Handler. */
export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The token is missing, expired or revoked: the API said 401. */
export const isSignedOut = (problem: ApiProblem) => problem.status === 401;

/**
 * For data read while rendering: return the data, or redirect to /auth/expired (which clears
 * the cookie and goes to /sign-in) when the session is no longer valid. Other errors are
 * returned for the page to show.
 */
export function orSignIn<T>(result: Result<T>): Result<T> {
  if (!result.ok && isSignedOut(result.problem)) redirect("/auth/expired");
  return result;
}

/** The signed-in user (`GET /users/me`), read once per request. */
export const getCurrentUser = cache(async (): Promise<User> => {
  const result = orSignIn(await apiFetch<User>("GET", "/users/me"));
  if (!result.ok) throw new Error(result.problem.detail ?? result.problem.code);
  return result.data;
});
