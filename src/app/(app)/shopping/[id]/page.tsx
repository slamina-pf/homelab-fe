import { Suspense } from "react";
import type { Page as ApiPage, User } from "@slamina-pf/projects-story-book";
import { Loading } from "@/components/screens/Loading";
import { ShoppingListErrorScreen, ShoppingListScreen } from "@/components/screens/ShoppingListScreen";
import { apiFetch } from "@/lib/api";
import { getCurrentUser, orSignIn } from "@/lib/session";
import { getShoppingList } from "@/lib/shopping";

export default function Page({ params }: PageProps<"/shopping/[id]">) {
  return (
    <Suspense fallback={<Loading label="Loading list…" />}>
      <ShoppingList params={params} />
    </Suspense>
  );
}

async function ShoppingList({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [me, result, members] = await Promise.all([
    getCurrentUser(),
    getShoppingList(id).then(orSignIn),
    apiFetch<ApiPage<User>>("GET", "/users?limit=200").then(orSignIn),
  ]);
  if (!result.ok) return <ShoppingListErrorScreen user={me} problem={result.problem} />;
  return <ShoppingListScreen key={id} user={me} initial={result.data} members={members.ok ? members.data.items : []} />;
}
