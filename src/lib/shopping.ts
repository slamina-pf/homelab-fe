import "server-only";

import type { Page, ShoppingItem, ShoppingList } from "@slamina-pf/projects-story-book";
import { apiFetch } from "./api";
import type { Result, ShoppingListData } from "./types";

/** Every page of a list endpoint. */
async function allPages<T>(path: string): Promise<Result<T[]>> {
  const items: T[] = [];
  let cursor: string | null = null;
  do {
    const query: string = cursor ? `&cursor=${encodeURIComponent(cursor)}` : "";
    const page: Result<Page<T>> = await apiFetch<Page<T>>("GET", `${path}?limit=200${query}`);
    if (!page.ok) return page;
    items.push(...page.data.items);
    cursor = page.data.next_cursor;
  } while (cursor);
  return { ok: true, data: items };
}

/** `GET /shopping-lists`: every list the user can see. */
export const getShoppingLists = () => allPages<ShoppingList>("/shopping-lists");

/** `GET /shopping-lists/{id}` and all its items. */
export async function getShoppingList(id: string): Promise<Result<ShoppingListData>> {
  const path = `/shopping-lists/${encodeURIComponent(id)}`;
  const [list, items] = await Promise.all([apiFetch<ShoppingList>("GET", path), allPages<ShoppingItem>(`${path}/items`)]);
  if (!list.ok) return list;
  if (!items.ok) return items;
  return { ok: true, data: { list: list.data, items: items.data } };
}
