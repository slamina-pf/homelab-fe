import { Suspense } from "react";
import type { User } from "@slamina-pf/projects-story-book";
import { Loading } from "@/components/screens/Loading";
import { MemberDetailScreen } from "@/components/screens/MemberDetailScreen";
import { apiFetch } from "@/lib/api";
import { orSignIn } from "@/lib/session";

export default function Page({ params }: PageProps<"/members/[id]">) {
  return (
    <Suspense fallback={<Loading label="Loading member…" />}>
      <Member params={params} />
    </Suspense>
  );
}

async function Member({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = orSignIn(await apiFetch<User>("GET", `/users/${encodeURIComponent(id)}`));
  return result.ok ? <MemberDetailScreen member={result.data} /> : <MemberDetailScreen error={result.problem} />;
}
