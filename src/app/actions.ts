"use server";

import { redirect } from "next/navigation";
import type {
  AddMemberValues,
  ChangePasswordValues,
  Page,
  Session,
  SignInValues,
  User,
} from "@slamina-pf/projects-story-book";
import { apiFetch } from "@/lib/api";
import { clearSessionCookie, isSignedOut, setSessionCookie } from "@/lib/session";
import type { Result } from "@/lib/types";

interface TokenOut {
  access_token: string;
  expires_at: string;
  session_id: string;
}

/** On 401 the session is gone: forget it and go to /sign-in. Otherwise return the result. */
async function orSignIn<T>(result: Result<T>): Promise<Result<T>> {
  if (!result.ok && isSignedOut(result.problem)) {
    await clearSessionCookie();
    redirect("/sign-in");
  }
  return result;
}

/** `POST /sessions`; on success the token goes into the httpOnly cookie. */
export async function signIn(values: SignInValues): Promise<Result<never>> {
  const result = await apiFetch<TokenOut>("POST", "/sessions", values);
  if (!result.ok) return result;
  await setSessionCookie(result.data.access_token);
  redirect("/profile");
}

/** `DELETE /sessions/current`, then forget the token. */
export async function signOut(): Promise<void> {
  // Signed out on the API or not (already expired, unreachable), this browser forgets the token.
  await apiFetch<void>("DELETE", "/sessions/current");
  await clearSessionCookie();
  redirect("/sign-in");
}

/** `POST /users/me:change-password`. The API signs out every other device. */
export async function changePassword(values: ChangePasswordValues): Promise<Result<void>> {
  return orSignIn(await apiFetch<void>("POST", "/users/me:change-password", values));
}

/** `GET /sessions?cursor=…`: the next page of devices. */
export async function loadSessions(cursor: string): Promise<Result<Page<Session>>> {
  return orSignIn(await apiFetch<Page<Session>>("GET", `/sessions?cursor=${encodeURIComponent(cursor)}`));
}

/** `DELETE /sessions/{id}`: sign out another device. */
export async function revokeSession(id: string): Promise<Result<void>> {
  return orSignIn(await apiFetch<void>("DELETE", `/sessions/${encodeURIComponent(id)}`));
}

/** `GET /users?cursor=…`: the next page of family members. */
export async function loadMembers(cursor: string): Promise<Result<Page<User>>> {
  return orSignIn(await apiFetch<Page<User>>("GET", `/users?cursor=${encodeURIComponent(cursor)}`));
}

/** `POST /users` (ADMIN only). */
export async function createMember(values: AddMemberValues): Promise<Result<User>> {
  return orSignIn(await apiFetch<User>("POST", "/users", values));
}
