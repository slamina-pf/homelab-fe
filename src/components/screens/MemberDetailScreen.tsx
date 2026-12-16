"use client";

import Link from "next/link";
import { MemberDetailPage, type ApiProblem, type User } from "@slamina-pf/projects-story-book";

export function MemberDetailScreen({ member, error }: { member?: User; error?: ApiProblem }) {
  return <MemberDetailPage member={member} error={error} backHref="/members" linkAs={Link} />;
}
