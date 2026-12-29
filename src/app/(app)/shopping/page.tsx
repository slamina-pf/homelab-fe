import { Suspense } from "react";
import type { Page as ApiPage, User } from "@slamina-pf/projects-story-book";
import { ErrorScreen } from "@/components/screens/ErrorScreen";
import { Loading } from "@/components/screens/Loading";
import { ShoppingListsScreen } from "@/components/screens/ShoppingListsScreen";
import { apiFetch } from "@/lib/api";
import { getCurrentUser, orSignIn } from "@/lib/session";
import { getShoppingLists } from "@/lib/shopping";

export default function Page({ searchParams }: PageProps<"/shopping">) {
  return (
    <Suspense fallback={<Loading label="Loading lists…" />}>
      <ShoppingLists searchParams={searchParams} />
    </Suspense>
  );
}

async function ShoppingLists({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [params, me, lists, members] = await Promise.all([
    searchParams,
    getCurrentUser(),
    getShoppingLists().then(orSignIn),
    // Owners' names and who a list can be shared with.
    apiFetch<ApiPage<User>>("GET", "/users?limit=200").then(orSignIn),
  ]);
  if (!lists.ok) return <ErrorScreen title="Shopping" problem={lists.problem} />;
  // `?gone`: the list the user was looking at isn't there any more.
  return <ShoppingListsScreen user={me} initial={lists.data} members={members.ok ? members.data.items : []} gone={params.gone !== undefined} />;
}
