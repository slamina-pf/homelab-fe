"use client";

import { useState, useTransition } from "react";
import { ChangePasswordRequiredPage, type ApiProblem } from "@slamina-pf/projects-story-book";
import { changePassword, signOut } from "@/app/actions";

export function ChangePasswordRequiredScreen({ displayName }: { displayName: string }) {
  const [submitting, startSubmit] = useTransition();
  const [signingOut, startSignOut] = useTransition();
  const [error, setError] = useState<ApiProblem>();
  const [success, setSuccess] = useState(false);
  return (
    <ChangePasswordRequiredPage
      displayName={displayName}
      continueHref="/profile"
      signingOut={signingOut}
      onSignOut={() => startSignOut(() => signOut())}
      changePassword={{
        submitting,
        error,
        success,
        onSubmit: (values) =>
          startSubmit(async () => {
            const result = await changePassword(values);
            setError(result.ok ? undefined : result.problem);
            setSuccess(result.ok);
          }),
      }}
    />
  );
}
