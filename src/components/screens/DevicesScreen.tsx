"use client";

import { useState, useTransition } from "react";
import { DevicesPage, type ApiProblem, type Page, type Session } from "@slamina-pf/projects-story-book";
import { loadSessions, revokeSession, signOut } from "@/app/actions";

export function DevicesScreen({ firstPage }: { firstPage: Page<Session> }) {
  const [sessions, setSessions] = useState(firstPage.items);
  const [cursor, setCursor] = useState(firstPage.next_cursor);
  const [error, setError] = useState<ApiProblem>();
  const [pendingId, setPendingId] = useState<string>();
  const [loading, startLoad] = useTransition();
  const [, startAction] = useTransition();

  return (
    <DevicesPage
      sessions={sessions}
      hasMore={cursor !== null}
      loading={loading}
      pendingId={pendingId}
      error={error}
      onLoadMore={() =>
        cursor &&
        startLoad(async () => {
          const result = await loadSessions(cursor);
          if (!result.ok) return setError(result.problem);
          setError(undefined);
          setSessions((all) => [...all, ...result.data.items]);
          setCursor(result.data.next_cursor);
        })
      }
      onSignOutDevice={(id) => {
        setPendingId(id);
        startAction(async () => {
          const result = await revokeSession(id);
          setPendingId(undefined);
          // 404: it was already signed out, so drop it from the list too.
          if (result.ok || result.problem.status === 404) setSessions((all) => all.filter((s) => s.id !== id));
          setError(result.ok ? undefined : result.problem);
        });
      }}
      onSignOutHere={() => {
        setPendingId(sessions.find((s) => s.current)?.id);
        startAction(() => signOut());
      }}
    />
  );
}
