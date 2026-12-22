"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { MembersPage, type ApiProblem, type Page, type User } from "@slamina-pf/projects-story-book";
import { loadMembers } from "@/app/actions";
import { fileUrl } from "@/lib/files";

export function MembersScreen({ firstPage, canAddMember }: { firstPage: Page<User>; canAddMember: boolean }) {
  const [members, setMembers] = useState(firstPage.items);
  const [cursor, setCursor] = useState(firstPage.next_cursor);
  const [error, setError] = useState<ApiProblem>();
  const [loading, startLoad] = useTransition();
  return (
    <MembersPage
      members={members}
      memberHref={(id) => `/members/${id}`}
      canAddMember={canAddMember}
      addMemberHref="/members/new"
      linkAs={Link}
      avatarUrl={fileUrl}
      hasMore={cursor !== null}
      loading={loading}
      error={error}
      onLoadMore={() =>
        cursor &&
        startLoad(async () => {
          const result = await loadMembers(cursor);
          if (!result.ok) return setError(result.problem);
          setError(undefined);
          setMembers((all) => [...all, ...result.data.items]);
          setCursor(result.data.next_cursor);
        })
      }
    />
  );
}
