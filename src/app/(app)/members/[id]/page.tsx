import { Suspense } from "react";
import type { Page as ApiPage, Session, User } from "@slamina-pf/projects-story-book";
import { Loading } from "@/components/screens/Loading";
import { MemberDetailScreen } from "@/components/screens/MemberDetailScreen";
import { apiFetch } from "@/lib/api";
import { getCurrentUser, orSignIn } from "@/lib/session";

export default function Page({ params }: PageProps<"/members/[id]">) {
  return (
    <Suspense fallback={<Loading label="Loading member…" />}>
      <Member params={params} />
    </Suspense>
  );
}

async function Member({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const path = `/users/${encodeURIComponent(id)}`;
  const [me, result] = await Promise.all([getCurrentUser(), apiFetch<User>("GET", path).then(orSignIn)]);
  if (!result.ok) return <MemberDetailScreen error={result.problem} />;

  // Admins with `sessions.manage` also see where the member is signed in.
  const sessions = me.permissions.includes("sessions.manage") ? orSignIn(await apiFetch<ApiPage<Session>>("GET", `${path}/sessions`)) : undefined;
  return (
    <MemberDetailScreen
      key={result.data.id}
      member={result.data}
      permissions={me.permissions}
      isSelf={me.id === result.data.id}
      sessions={sessions?.ok ? sessions.data : undefined}
      sessionsError={sessions && !sessions.ok ? sessions.problem : undefined}
    />
  );
}
