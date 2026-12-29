"use server";

import { redirect } from "next/navigation";
import type {
  AddMemberValues,
  AuditEvent,
  AuditEventFilters,
  ChangePasswordValues,
  MemberUpdate,
  Page,
  ProfileUpdate,
  ResetPasswordValues,
  Session,
  ShoppingItem,
  ShoppingItemCreate,
  ShoppingItemUpdate,
  ShoppingList,
  ShoppingListCreate,
  ShoppingListUpdate,
  SignInValues,
  User,
} from "@slamina-pf/projects-story-book";
import { apiFetch } from "@/lib/api";
import { AVATAR_MAX_BYTES } from "@/lib/limits";
import { CHANGE_PASSWORD_PATH, clearSessionCookie, isSignedOut, mustChangePassword, setSessionCookie } from "@/lib/session";
import type { Result } from "@/lib/types";

interface TokenOut {
  access_token: string;
  expires_at: string;
  session_id: string;
  must_change_password: boolean;
}

/**
 * On 401 the session is gone: forget it and go to /sign-in. On 403 PASSWORD_CHANGE_REQUIRED
 * go to /change-password. Otherwise return the result.
 */
async function orSignIn<T>(result: Result<T>): Promise<Result<T>> {
  if (!result.ok && isSignedOut(result.problem)) {
    await clearSessionCookie();
    redirect("/sign-in");
  }
  if (!result.ok && mustChangePassword(result.problem)) redirect(CHANGE_PASSWORD_PATH);
  return result;
}

const call = async <T>(...args: Parameters<typeof apiFetch>) => orSignIn(await apiFetch<T>(...args));
const seg = encodeURIComponent;

/** `POST /sessions`; on success the token goes into the httpOnly cookie. */
export async function signIn(values: SignInValues): Promise<Result<never>> {
  const result = await apiFetch<TokenOut>("POST", "/sessions", values);
  if (!result.ok) return result;
  await setSessionCookie(result.data.access_token);
  redirect(result.data.must_change_password ? CHANGE_PASSWORD_PATH : "/profile");
}

/** `DELETE /sessions/current`, then forget the token. */
export async function signOut(): Promise<void> {
  // Signed out on the API or not (already expired, unreachable), this browser forgets the token.
  await apiFetch<void>("DELETE", "/sessions/current");
  await clearSessionCookie();
  redirect("/sign-in");
}

/** `POST /users/me:change-password`. The API signs out every other device and clears a pending reset. */
export async function changePassword(values: ChangePasswordValues): Promise<Result<void>> {
  return call<void>("POST", "/users/me:change-password", values);
}

/** `PATCH /users/me`: only the changed fields. */
export async function updateProfile(values: ProfileUpdate): Promise<Result<User>> {
  return call<User>("PATCH", "/users/me", values);
}

/** The picture as the API's multipart body, or a 413 problem without calling it. */
function avatarBody(form: FormData): Result<FormData> {
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, problem: { status: 422, code: "VALIDATION_FAILED", detail: "Choose a picture." } };
  }
  if (file.size > AVATAR_MAX_BYTES) return { ok: false, problem: { status: 413, code: "CONTENT_TOO_LARGE" } };
  const body = new FormData();
  body.set("file", file, file.name);
  return { ok: true, data: body };
}

/** `PUT /users/me/avatar` with the `file` field of `form`. */
export async function uploadMyAvatar(form: FormData): Promise<Result<User>> {
  const body = avatarBody(form);
  return body.ok ? call<User>("PUT", "/users/me/avatar", body.data) : body;
}

/** `DELETE /users/me/avatar`. */
export async function removeMyAvatar(): Promise<Result<void>> {
  return call<void>("DELETE", "/users/me/avatar");
}

/** `GET /sessions?cursor=…`: the next page of devices. */
export async function loadSessions(cursor: string): Promise<Result<Page<Session>>> {
  return call<Page<Session>>("GET", `/sessions?cursor=${seg(cursor)}`);
}

/** `DELETE /sessions/{id}`: sign out another device. */
export async function revokeSession(id: string): Promise<Result<void>> {
  return call<void>("DELETE", `/sessions/${seg(id)}`);
}

/** `GET /users?cursor=…`: the next page of family members. */
export async function loadMembers(cursor: string): Promise<Result<Page<User>>> {
  return call<Page<User>>("GET", `/users?cursor=${seg(cursor)}`);
}

/** `POST /users` (ADMIN only). */
export async function createMember(values: AddMemberValues): Promise<Result<User>> {
  return call<User>("POST", "/users", values);
}

/** `PATCH /users/{id}` (ADMIN only). A role change signs the member out everywhere. */
export async function updateMember(id: string, values: MemberUpdate): Promise<Result<User>> {
  return call<User>("PATCH", `/users/${seg(id)}`, values);
}

/** `PUT /users/{id}/avatar` (ADMIN only). */
export async function uploadMemberAvatar(id: string, form: FormData): Promise<Result<User>> {
  const body = avatarBody(form);
  return body.ok ? call<User>("PUT", `/users/${seg(id)}/avatar`, body.data) : body;
}

/** `DELETE /users/{id}/avatar` (ADMIN only). */
export async function removeMemberAvatar(id: string): Promise<Result<void>> {
  return call<void>("DELETE", `/users/${seg(id)}/avatar`);
}

/** `POST /users/{id}:deactivate` (ADMIN only). Signs them out everywhere. */
export async function deactivateMember(id: string): Promise<Result<User>> {
  return call<User>("POST", `/users/${seg(id)}:deactivate`);
}

/** `POST /users/{id}:reactivate` (ADMIN only). */
export async function reactivateMember(id: string): Promise<Result<User>> {
  return call<User>("POST", `/users/${seg(id)}:reactivate`);
}

/** `POST /users/{id}:reset-password` (ADMIN only): a temporary password they must replace. */
export async function resetMemberPassword(id: string, values: ResetPasswordValues): Promise<Result<void>> {
  return call<void>("POST", `/users/${seg(id)}:reset-password`, values);
}

/** `GET /users/{id}/sessions` (`sessions.manage`): first page, or the next one with a cursor. */
export async function loadMemberSessions(id: string, cursor?: string): Promise<Result<Page<Session>>> {
  return call<Page<Session>>("GET", `/users/${seg(id)}/sessions${cursor ? `?cursor=${seg(cursor)}` : ""}`);
}

/** `DELETE /users/{id}/sessions/{session_id}` (`sessions.manage`). */
export async function revokeMemberSession(id: string, sessionId: string): Promise<Result<void>> {
  return call<void>("DELETE", `/users/${seg(id)}/sessions/${seg(sessionId)}`);
}

/** `DELETE /users/{id}/sessions` (`sessions.manage`): sign the member out everywhere. */
export async function revokeMemberSessions(id: string): Promise<Result<void>> {
  return call<void>("DELETE", `/users/${seg(id)}/sessions`);
}

/** `GET /audit-events` (`audit.read`) with the filters; the next page with a cursor. */
export async function loadAuditEvents(filters: AuditEventFilters, cursor?: string): Promise<Result<Page<AuditEvent>>> {
  return call<Page<AuditEvent>>("GET", `/audit-events?${auditQuery(filters, cursor)}`);
}

function auditQuery(filters: AuditEventFilters, cursor?: string) {
  const query = new URLSearchParams();
  if (filters.type) query.set("type", filters.type);
  if (filters.subject_user_id) query.set("subject_user_id", filters.subject_user_id);
  if (cursor) query.set("cursor", cursor);
  return query.toString();
}

/** `POST /shopping-lists` (`shopping.write`). */
export async function createShoppingList(values: ShoppingListCreate): Promise<Result<ShoppingList>> {
  return call<ShoppingList>("POST", "/shopping-lists", values);
}

/** `PATCH /shopping-lists/{id}`: only the changed fields. */
export async function updateShoppingList(id: string, changes: ShoppingListUpdate): Promise<Result<ShoppingList>> {
  return call<ShoppingList>("PATCH", `/shopping-lists/${seg(id)}`, changes);
}

/** `DELETE /shopping-lists/{id}`, with everything on it. */
export async function deleteShoppingList(id: string): Promise<Result<void>> {
  return call<void>("DELETE", `/shopping-lists/${seg(id)}`);
}

/** `POST /shopping-lists/{id}:clear-checked`: remove the checked items. */
export async function clearCheckedItems(id: string): Promise<Result<void>> {
  return call<void>("POST", `/shopping-lists/${seg(id)}:clear-checked`);
}

/** `POST /shopping-lists/{id}/items`. */
export async function addShoppingItem(listId: string, values: ShoppingItemCreate): Promise<Result<ShoppingItem>> {
  return call<ShoppingItem>("POST", `/shopping-lists/${seg(listId)}/items`, values);
}

/** `PATCH /shopping-lists/{id}/items/{item_id}`: only the changed fields, `checked` included. */
export async function updateShoppingItem(listId: string, itemId: string, changes: ShoppingItemUpdate): Promise<Result<ShoppingItem>> {
  return call<ShoppingItem>("PATCH", `/shopping-lists/${seg(listId)}/items/${seg(itemId)}`, changes);
}

/** `DELETE /shopping-lists/{id}/items/{item_id}`. */
export async function deleteShoppingItem(listId: string, itemId: string): Promise<Result<void>> {
  return call<void>("DELETE", `/shopping-lists/${seg(listId)}/items/${seg(itemId)}`);
}
