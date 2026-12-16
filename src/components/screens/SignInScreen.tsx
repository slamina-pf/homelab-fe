"use client";

import { useState, useTransition } from "react";
import { SignInPage, type ApiProblem } from "@slamina-pf/projects-story-book";
import { signIn } from "@/app/actions";

export function SignInScreen() {
  const [submitting, startSubmit] = useTransition();
  const [error, setError] = useState<ApiProblem>();
  return (
    <SignInPage
      description="Homelab"
      submitting={submitting}
      error={error}
      onSubmit={(values) =>
        startSubmit(async () => {
          // On success the action redirects to /profile and never returns.
          const result = await signIn(values);
          if (!result.ok) setError(result.problem);
        })
      }
    />
  );
}
