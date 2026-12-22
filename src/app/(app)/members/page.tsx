import { Suspense } from "react";
import type { Page as ApiPage, User } from "@slamina-pf/projects-story-book";
import { ErrorScreen } from "@/components/screens/ErrorScreen";
import { Loading } from "@/components/screens/Loading";
import { MembersScreen } from "@/components/screens/MembersScreen";
import { apiFetch } from "@/lib/api";
import { getCurrentUser, orSignIn } from "@/lib/session";

export default function Page() {
  return (
    <Suspense fallback={<Loading label="Loading members…" />}>
      <Members />
    </Suspense>
  );
}

async function Members() {
  const [me, result] = await Promise.all([getCurrentUser(), apiFetch<ApiPage<User>>("GET", "/users").then(orSignIn)]);
  if (!result.ok) return <ErrorScreen title="Family members" problem={result.problem} />;
  return <MembersScreen firstPage={result.data} canAddMember={me.permissions.includes("users.write")} />;
}
