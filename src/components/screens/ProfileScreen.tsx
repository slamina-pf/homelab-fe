"use client";

import { useState, useTransition } from "react";
import { ProfilePage, type ApiProblem, type User } from "@slamina-pf/projects-story-book";
import { changePassword } from "@/app/actions";

export function ProfileScreen({ user }: { user: User }) {
  const [submitting, startSubmit] = useTransition();
  const [error, setError] = useState<ApiProblem>();
  const [success, setSuccess] = useState(false);
  return (
    <ProfilePage
      user={user}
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
