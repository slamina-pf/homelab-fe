"use client";

import { useState, useTransition } from "react";
import { AddMemberPage, type ApiProblem, type User } from "@slamina-pf/projects-story-book";
import { createMember } from "@/app/actions";

/** `forbidden` is set for non-ADMINs, so they see the API's 403 message before trying. */
export function AddMemberScreen({ forbidden }: { forbidden?: ApiProblem }) {
  const [submitting, startSubmit] = useTransition();
  const [error, setError] = useState<ApiProblem | undefined>(forbidden);
  const [created, setCreated] = useState<User>();
  return (
    <AddMemberPage
      submitting={submitting}
      error={error}
      created={created}
      memberHref={(id) => `/members/${id}`}
      onAddAnother={() => {
        setCreated(undefined);
        setError(undefined);
      }}
      onSubmit={(values) =>
        startSubmit(async () => {
          const result = await createMember(values);
          setError(result.ok ? undefined : result.problem);
          if (result.ok) setCreated(result.data);
        })
      }
    />
  );
}
