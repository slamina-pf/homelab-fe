import { Suspense } from "react";
import type { Page as ApiPage, Session } from "@slamina-pf/projects-story-book";
import { DevicesScreen } from "@/components/screens/DevicesScreen";
import { ErrorScreen } from "@/components/screens/ErrorScreen";
import { Loading } from "@/components/screens/Loading";
import { apiFetch } from "@/lib/api";
import { orSignIn } from "@/lib/session";

export default function Page() {
  return (
    <Suspense fallback={<Loading label="Loading your devices…" />}>
      <Devices />
    </Suspense>
  );
}

async function Devices() {
  const result = orSignIn(await apiFetch<ApiPage<Session>>("GET", "/sessions"));
  if (!result.ok) return <ErrorScreen title="My devices" problem={result.problem} />;
  return <DevicesScreen firstPage={result.data} />;
}
