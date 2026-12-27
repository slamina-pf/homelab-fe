import "server-only";

import type { Result } from "./types";

/** A `Result` as the response of a route handler: the data, or the problem with its status. */
export function jsonResult<T>(result: Result<T>): Response {
  const headers = { "Cache-Control": "no-store" };
  if (result.ok) return Response.json(result.data, { headers });
  return Response.json(result.problem, { status: result.problem.status, headers });
}
