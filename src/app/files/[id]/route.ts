import { apiFile } from "@/lib/api";

// The API's headers worth passing on: type and size, caching, and the ones that stop the
// browser from running an uploaded file as a page.
const PASSED_ON = [
  "content-type",
  "content-length",
  "content-disposition",
  "etag",
  "cache-control",
  "x-content-type-options",
  "content-security-policy",
];

/**
 * Stream a stored file (`GET /files/{id}/content`) with the signed-in user's token, so
 * `<img src="/files/…">` works while the token stays in its httpOnly cookie. The API decides
 * who may see the file; a file they may not see is a 404 here too.
 */
export async function GET(request: Request, ctx: RouteContext<"/files/[id]">) {
  const { id } = await ctx.params;
  const upstream = await apiFile(id);
  if (!upstream) return new Response(null, { status: 503 });
  if (!upstream.ok || !upstream.body) {
    // Only the status: the API's problem body is for API clients, not an <img>.
    return new Response(null, { status: upstream.status === 401 || upstream.status === 404 ? upstream.status : 502 });
  }

  // Files never change (a new picture is a new id), so the ETag alone answers revalidation.
  const etag = upstream.headers.get("etag");
  if (etag && request.headers.get("if-none-match") === etag) {
    await upstream.body.cancel();
    return new Response(null, { status: 304, headers: { etag } });
  }

  const headers = new Headers();
  for (const name of PASSED_ON) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(upstream.body, { status: 200, headers });
}
