"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ProfilePage, type ApiProblem, type User } from "@slamina-pf/projects-story-book";
import { changePassword, removeMyAvatar, updateProfile, uploadMyAvatar } from "@/app/actions";
import { AVATAR_MAX_BYTES } from "@/lib/limits";
import { fileUrl } from "@/lib/files";

export function ProfileScreen({ user }: { user: User }) {
  const router = useRouter();
  const [submitting, startSubmit] = useTransition();
  const [error, setError] = useState<ApiProblem>();
  const [success, setSuccess] = useState(false);

  const [saving, startSave] = useTransition();
  const [profileError, setProfileError] = useState<ApiProblem>();
  const [saved, setSaved] = useState(false);

  const [uploading, startUpload] = useTransition();
  const [removing, startRemove] = useTransition();
  const [avatarError, setAvatarError] = useState<ApiProblem>();

  return (
    <ProfilePage
      user={user}
      avatarUrl={fileUrl}
      profile={{
        submitting: saving,
        error: profileError,
        saved,
        onSubmit: (values) =>
          startSave(async () => {
            const result = await updateProfile(values);
            setProfileError(result.ok ? undefined : result.problem);
            setSaved(result.ok);
            // Re-read /users/me so this page and the AppShell show the new values.
            if (result.ok) router.refresh();
          }),
      }}
      avatar={{
        uploading,
        removing,
        error: avatarError,
        maxBytes: AVATAR_MAX_BYTES,
        onUpload: (file) =>
          startUpload(async () => {
            const form = new FormData();
            form.set("file", file);
            const result = await uploadMyAvatar(form);
            setAvatarError(result.ok ? undefined : result.problem);
            if (result.ok) router.refresh();
          }),
        onRemove: () =>
          startRemove(async () => {
            const result = await removeMyAvatar();
            setAvatarError(result.ok ? undefined : result.problem);
            if (result.ok) router.refresh();
          }),
      }}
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
