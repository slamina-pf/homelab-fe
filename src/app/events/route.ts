import { apiEvents } from "@/lib/api";

const STREAM_HEADERS = {
  "Content-Type": "text/event-stream",
  // no-transform: compressing the stream would hold messages back.
  "Cache-Control": "no-store, no-transform",
  "X-Accel-Buffering": "no",
};

/**
 * Relay the API's live updates (`GET /events`) with the signed-in user's token, which stays in
 * its httpOnly cookie. `EventSource` can't see a response's status, so a session that ended is
 * a `signed-out` message instead of a 401.
 */
export async function GET(request: Request) {
  const upstream = await apiEvents(request.signal);
  if (upstream === "signed-out") return new Response("event: signed-out\ndata: {}\n\n", { headers: STREAM_HEADERS });
  if (!upstream?.ok || !upstream.body) {
    await upstream?.body?.cancel();
    return new Response(null, { status: upstream?.status === 429 ? 429 : 503 });
  }
  return new Response(upstream.body, { headers: STREAM_HEADERS });
}
