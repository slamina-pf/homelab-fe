"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingListsPage, type ApiProblem, type Me, type ShoppingList, type User } from "@slamina-pf/projects-story-book";
import { createShoppingList } from "@/app/actions";
import { useLiveEvents } from "@/components/LiveEventsProvider";
import { attempt, getJson } from "@/lib/client";

export function ShoppingListsScreen({ user, initial, members, gone }: { user: Me; initial: ShoppingList[]; members: User[]; gone: boolean }) {
  const router = useRouter();
  const [lists, setLists] = useState(initial);
  const [creating, startCreate] = useTransition();
  const [createError, setCreateError] = useState<ApiProblem>();
  const [created, setCreated] = useState(0);
  const lastLoad = useRef(0);

  useLiveEvents("shopping_lists", async () => {
    const load = ++lastLoad.current;
    const result = await getJson<ShoppingList[]>("/shopping/data");
    // Only the newest request counts. A failed one keeps what's on screen; the next event retries.
    if (result.ok && load === lastLoad.current) setLists(result.data);
  });

  return (
    <ShoppingListsPage
      // Next.js keeps this page's state after leaving it: a new key closes the form once used.
      key={created}
      user={user}
      lists={lists}
      members={members}
      listHref={(id) => `/shopping/${id}`}
      linkAs={Link}
      notice={gone ? "That list was deleted, or it isn’t shared with you any more." : undefined}
      create={{
        submitting: creating,
        error: createError,
        onSubmit: (values) =>
          startCreate(async () => {
            const result = await attempt(() => createShoppingList(values));
            setCreateError(result.ok ? undefined : result.problem);
            if (!result.ok) return;
            setCreated((n) => n + 1);
            router.push(`/shopping/${result.data.id}`);
          }),
      }}
    />
  );
}
