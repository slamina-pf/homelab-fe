"use client";

import { createContext, useContext, useEffect, useEffectEvent, useState, type ReactNode } from "react";
import { createLiveEvents, type LiveChange, type LiveEvents } from "@/lib/liveEvents";

const LiveEventsContext = createContext<LiveEvents | null>(null);

/** Keeps the app's one live-update connection open; rendered once, around the signed-in app. */
export function LiveEventsProvider({ children }: { children: ReactNode }) {
  const [events] = useState(createLiveEvents);
  useEffect(() => events.start(), [events]);
  return <LiveEventsContext value={events}>{children}</LiveEventsContext>;
}

/**
 * Call `onChange` when something of `resourceType` (as the API names it, e.g.
 * `shopping_lists`) may have changed: with the ids that did, or null for "load everything
 * again". It says what to load, not the new values. May be called more often than needed.
 */
export function useLiveEvents(resourceType: string, onChange: (change: LiveChange) => void) {
  const events = useContext(LiveEventsContext);
  const notify = useEffectEvent(onChange);
  useEffect(() => events?.subscribe(resourceType, (change) => notify(change)), [events, resourceType]);
}
