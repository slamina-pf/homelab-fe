"use client";

import { useState } from "react";
import { DevicesPage } from "@slamina-pf/projects-story-book";
import { sampleSessions } from "@/lib/sample-data";

export function DevicesScreen() {
  // TODO: GET /sessions, DELETE /sessions/{id}, DELETE /sessions/current.
  const [sessions, setSessions] = useState(sampleSessions);
  return (
    <DevicesPage
      sessions={sessions}
      onSignOutDevice={(id) => setSessions((all) => all.filter((s) => s.id !== id))}
      onSignOutHere={() => console.info("sign out here")}
    />
  );
}
