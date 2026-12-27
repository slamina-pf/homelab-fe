"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { ShoppingItem, ShoppingList } from "@slamina-pf/projects-story-book";
import { updateShoppingItem } from "@/app/actions";
import { useLiveEvents } from "@/components/LiveEventsProvider";
import { attempt, getJson } from "@/lib/client";
import type { Result, ShoppingListData } from "@/lib/types";

const RETRY_MS = 5000;

/**
 * A shopping list that stays up to date while several people change it.
 *
 * Live events say *that* it changed, and it's loaded again. A copy that was requested before a
 * change made here finished may not include it, so it's thrown away and requested again:
 * otherwise an item just checked off would jump back for a moment.
 */
export function useShoppingList(initial: ShoppingListData, onGone: () => void) {
  const id = initial.list.id;
  const [data, setData] = useState(initial);
  // Items checked or unchecked here whose request hasn't finished, shown as if it had.
  const [checks, setChecks] = useState<Record<string, { checked: boolean; tap: number }>>({});
  const [, startChange] = useTransition();
  const sync = useRef({ visible: false, changing: 0, version: 0, loading: false, stale: false, taps: 0, retry: undefined as ReturnType<typeof setTimeout> | undefined });

  useEffect(() => {
    const s = sync.current;
    s.visible = true;
    return () => {
      s.visible = false;
      clearTimeout(s.retry);
    };
  }, []);

  const reload = async () => {
    const s = sync.current;
    clearTimeout(s.retry);
    s.stale = true;
    if (s.loading) return;
    s.loading = true;
    while (s.stale && s.changing === 0 && s.visible) {
      s.stale = false;
      const version = s.version;
      const result = await getJson<ShoppingListData>(`/shopping/${id}/data`);
      if (version !== s.version) s.stale = true;
      else if (result.ok) setData(result.data);
      else if (result.problem.status === 404) {
        if (s.visible) onGone();
      } else if (s.visible && result.problem.status !== 401) s.retry = setTimeout(reload, RETRY_MS);
    }
    s.loading = false;
  };

  useLiveEvents("shopping_lists", (changed) => {
    if (!changed || changed.has(id)) void reload();
  });

  /** Send a change to the API, then hand its result to `done`. */
  const change = <T,>(action: () => Promise<Result<T>>, done: (result: Result<T>) => void) =>
    startChange(async () => {
      const s = sync.current;
      s.changing++;
      s.version++;
      try {
        const result = await attempt(action);
        // Often it failed because someone else changed or deleted the same thing.
        if (!result.ok) s.stale = true;
        done(result);
      } finally {
        s.changing--;
        s.version++;
        if (s.stale && s.changing === 0) void reload();
      }
    });

  const setItems = (update: (items: ShoppingItem[]) => ShoppingItem[]) => setData((now) => ({ ...now, items: update(now.items) }));
  const putItem = (item: ShoppingItem) =>
    setItems((items) => (items.some((other) => other.id === item.id) ? items.map((other) => (other.id === item.id ? item : other)) : [...items, item]));
  const setList = (list: ShoppingList) => setData((now) => ({ ...now, list }));

  /** Check an item off, or put it back: shown at once, undone if the API refuses. */
  const toggle = (itemId: string, checked: boolean, done: (result: Result<ShoppingItem>) => void) => {
    const tap = ++sync.current.taps;
    setChecks((now) => ({ ...now, [itemId]: { checked, tap } }));
    change(
      () => updateShoppingItem(id, itemId, { checked }),
      (result) => {
        if (result.ok) putItem(result.data);
        // Unless it was tapped again meanwhile: that newer tap is still on its way.
        setChecks((now) => {
          if (now[itemId]?.tap !== tap) return now;
          const rest = { ...now };
          delete rest[itemId];
          return rest;
        });
        done(result);
      },
    );
  };

  const items = data.items.map((item) => (checks[item.id] ? { ...item, checked: checks[item.id].checked } : item));
  return { list: data.list, items, change, toggle, putItem, setItems, setList };
}
