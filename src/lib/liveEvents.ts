/**
 * What changed: the ids of the resources, or null when anything may have (just connected, or
 * live updates aren't available), so everything on screen should be loaded again.
 */
export type LiveChange = ReadonlySet<string> | null;
type Listener = (change: LiveChange) => void;

/** Changes that arrive together (someone clears ten items) are reported once. */
const BURST_MS = 50;
const MAX_RETRY_MS = 30_000;

/**
 * The browser's single connection to `/events`, shared by every module. It is closed while the
 * tab is hidden: browsers allow only 6 connections per site over HTTP/1.1, and coming back
 * reloads what's on screen anyway.
 *
 * `EventSource` reconnects by itself after a dropped connection, but gives up for good after
 * an error response (Redis or the API down, too many streams), so those are retried here.
 */
export function createLiveEvents() {
  const listeners = new Map<string, Set<Listener>>();
  let pending = new Map<string, Set<string>>();
  let burst: ReturnType<typeof setTimeout> | undefined;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let failures = 0;
  let ready = false;
  let source: EventSource | undefined;

  const everythingMayHaveChanged = () => {
    pending = new Map();
    for (const group of listeners.values()) for (const listener of group) listener(null);
  };

  const flush = () => {
    burst = undefined;
    const changes = pending;
    pending = new Map();
    for (const [type, ids] of changes) for (const listener of listeners.get(type) ?? []) listener(ids);
  };

  const close = () => {
    clearTimeout(retry);
    clearTimeout(burst);
    burst = undefined;
    ready = false;
    source?.close();
    source = undefined;
  };

  const open = () => {
    close();
    const current = new EventSource("/events");
    source = current;
    current.addEventListener("ready", () => {
      failures = 0;
      ready = true;
      everythingMayHaveChanged();
    });
    current.addEventListener("change", (event: MessageEvent<string>) => {
      const { resource_type, resource_id } = JSON.parse(event.data) as { resource_type: string; resource_id: string };
      pending.set(resource_type, (pending.get(resource_type) ?? new Set()).add(resource_id));
      burst ??= setTimeout(flush, BURST_MS);
    });
    // The session ended: loading the page again goes to /sign-in (or /change-password).
    current.addEventListener("signed-out", () => {
      close();
      window.location.reload();
    });
    current.onerror = () => {
      ready = false;
      if (current.readyState !== EventSource.CLOSED) return;
      const wait = Math.min(MAX_RETRY_MS, 1000 * 2 ** failures++);
      retry = setTimeout(open, wait * (0.75 + Math.random() / 2));
      // Without live updates, each attempt at least brings the screen up to date.
      everythingMayHaveChanged();
    };
  };

  return {
    /** Connect while the tab is visible; returns the function that disconnects. */
    start() {
      const onVisibility = () => (document.hidden ? close() : open());
      document.addEventListener("visibilitychange", onVisibility);
      onVisibility();
      return () => {
        document.removeEventListener("visibilitychange", onVisibility);
        close();
      };
    },
    /** Listen to one kind of resource (`resource_type` of the API's events). */
    subscribe(type: string, listener: Listener) {
      const group = listeners.get(type) ?? new Set();
      listeners.set(type, group.add(listener));
      // Already connected: something may have changed since the page was rendered.
      if (ready) listener(null);
      return () => {
        group.delete(listener);
      };
    },
  };
}

export type LiveEvents = ReturnType<typeof createLiveEvents>;
