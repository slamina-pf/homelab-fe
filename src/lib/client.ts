import { unstable_rethrow } from "next/navigation";
import type { ApiProblem } from "@slamina-pf/projects-story-book";
import type { Result } from "./types";

// Helpers for client components that keep working through a bad connection.

const offline: ApiProblem = { status: 503, code: "SERVICE_UNAVAILABLE" };

/** Run a Server Action; a lost connection becomes a problem instead of an exception. */
export async function attempt<T>(action: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    return await action();
  } catch (error) {
    unstable_rethrow(error); // the action redirected (signed out)
    return { ok: false, problem: offline };
  }
}

/** GET one of this app's JSON route handlers (see `jsonResult`). Never throws. */
export async function getJson<T>(url: string): Promise<Result<T>> {
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    // Signed out (proxy.ts redirects when the cookie is gone): the page goes to /sign-in.
    if (response.status === 401 || response.redirected) {
      window.location.reload();
      return { ok: false, problem: { status: 401, code: "UNAUTHENTICATED" } };
    }
    if (!response.ok) return { ok: false, problem: (await response.json()) as ApiProblem };
    return { ok: true, data: (await response.json()) as T };
  } catch {
    return { ok: false, problem: offline };
  }
}
