import type { ApiProblem, ShoppingItem, ShoppingList } from "@slamina-pf/projects-story-book";

/** What a Server Action or API call returns: the data, or the API's problem+json. */
export type Result<T> = { ok: true; data: T } | { ok: false; problem: ApiProblem };

/** A shopping list with everything on it: what its page shows and `/shopping/{id}/data` returns. */
export interface ShoppingListData {
  list: ShoppingList;
  items: ShoppingItem[];
}
