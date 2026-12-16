"use client";

import { useParams } from "next/navigation";
import { MemberDetailPage } from "@slamina-pf/projects-story-book";
import { sampleUser } from "@/lib/sample-data";

export function MemberDetailScreen() {
  // TODO: GET /users/{id}.
  const { id } = useParams<{ id: string }>();
  return <MemberDetailPage member={{ ...sampleUser, id }} />;
}
