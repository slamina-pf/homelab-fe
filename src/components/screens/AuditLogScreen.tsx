"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AuditLogPage, type ApiProblem, type AuditEvent, type AuditEventFilters, type Page, type User } from "@slamina-pf/projects-story-book";
import { loadAuditEvents } from "@/app/actions";

export function AuditLogScreen({ filters, firstPage, members }: { filters: AuditEventFilters; firstPage: Page<AuditEvent>; members: User[] }) {
  const router = useRouter();
  const [events, setEvents] = useState(firstPage.items);
  const [cursor, setCursor] = useState(firstPage.next_cursor);
  const [error, setError] = useState<ApiProblem>();
  const [loading, startLoad] = useTransition();
  const [filtering, startFilter] = useTransition();
  return (
    <AuditLogPage
      events={events}
      members={members}
      filters={filters}
      hasMore={cursor !== null}
      loading={loading || filtering}
      error={error}
      onFiltersChange={(next) => {
        const query = new URLSearchParams();
        if (next.type) query.set("type", next.type);
        if (next.subject_user_id) query.set("subject_user_id", next.subject_user_id);
        // The page reloads the first page for the new URL (and remounts this screen).
        startFilter(() => router.replace(query.size ? `/audit?${query}` : "/audit"));
      }}
      onLoadMore={() =>
        cursor &&
        startLoad(async () => {
          const result = await loadAuditEvents(filters, cursor);
          if (!result.ok) return setError(result.problem);
          setError(undefined);
          setEvents((all) => [...all, ...result.data.items]);
          setCursor(result.data.next_cursor);
        })
      }
    />
  );
}
