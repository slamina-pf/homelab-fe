import type { ApiProblem } from "@slamina-pf/projects-story-book";

/** What a Server Action or API call returns: the data, or the API's problem+json. */
export type Result<T> = { ok: true; data: T } | { ok: false; problem: ApiProblem };
