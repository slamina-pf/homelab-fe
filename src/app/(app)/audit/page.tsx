import { Suspense } from "react";
import type { AuditEvent, AuditEventFilters, AuditEventType, Page as ApiPage, User } from "@slamina-pf/projects-story-book";
import { AuditLogScreen } from "@/components/screens/AuditLogScreen";
import { ErrorScreen } from "@/components/screens/ErrorScreen";
import { Loading } from "@/components/screens/Loading";
import { apiFetch } from "@/lib/api";
import { orSignIn } from "@/lib/session";

export default function Page({ searchParams }: PageProps<"/audit">) {
  return (
    <Suspense fallback={<Loading label="Loading the security log…" />}>
      <AuditLog searchParams={searchParams} />
    </Suspense>
  );
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) || undefined;

/** The filters live in the URL (`/audit?type=LOGIN_FAILED&subject_user_id=…`), so a filtered view can be shared. */
async function AuditLog({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const filters: AuditEventFilters = { type: first(params.type) as AuditEventType | undefined, subject_user_id: first(params.subject_user_id) };
  const query = new URLSearchParams();
  if (filters.type) query.set("type", filters.type);
  if (filters.subject_user_id) query.set("subject_user_id", filters.subject_user_id);

  const [events, members] = await Promise.all([
    apiFetch<ApiPage<AuditEvent>>("GET", `/audit-events?${query}`).then(orSignIn),
    // Names for the member column and filter. 200 is the API's page maximum, far more than a family.
    apiFetch<ApiPage<User>>("GET", "/users?limit=200").then(orSignIn),
  ]);
  if (!events.ok) return <ErrorScreen title="Security log" problem={events.problem} />;
  return <AuditLogScreen key={query.toString()} filters={filters} firstPage={events.data} members={members.ok ? members.data.items : []} />;
}
