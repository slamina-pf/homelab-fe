"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MemberDetailPage, type ApiProblem, type Page, type Permission, type Session, type User } from "@slamina-pf/projects-story-book";
import {
  deactivateMember,
  loadMemberSessions,
  reactivateMember,
  removeMemberAvatar,
  resetMemberPassword,
  revokeMemberSession,
  revokeMemberSessions,
  updateMember,
  uploadMemberAvatar,
} from "@/app/actions";
import { fileUrl } from "@/lib/files";
import { AVATAR_MAX_BYTES } from "@/lib/limits";

interface Props {
  member?: User;
  error?: ApiProblem;
  /** The signed-in user's permissions */
  permissions?: Permission[];
  /** The member is the signed-in user */
  isSelf?: boolean;
  /** First page of the member's devices (only with `sessions.manage`) */
  sessions?: Page<Session>;
  /** The devices couldn't be loaded */
  sessionsError?: ApiProblem;
}

export function MemberDetailScreen({ member: initial, error, permissions, isSelf = false, sessions: firstSessions, sessionsError }: Props) {
  if (!initial) return <MemberDetailPage error={error} backHref="/members" linkAs={Link} />;
  return <Manage initial={initial} permissions={permissions} isSelf={isSelf} firstSessions={firstSessions} sessionsError={sessionsError} />;
}

function Manage({ initial, permissions, isSelf, firstSessions, sessionsError }: { initial: User; permissions?: Permission[]; isSelf: boolean; firstSessions?: Page<Session>; sessionsError?: ApiProblem }) {
  const router = useRouter();
  const id = initial.id;
  const [member, setMember] = useState(initial);

  const [saving, startSave] = useTransition();
  const [editError, setEditError] = useState<ApiProblem>();
  const [saved, setSaved] = useState(false);

  const [uploading, startUpload] = useTransition();
  const [removing, startRemove] = useTransition();
  const [avatarError, setAvatarError] = useState<ApiProblem>();

  const [statusPending, startStatus] = useTransition();
  const [statusError, setStatusError] = useState<ApiProblem>();

  const [resetting, startReset] = useTransition();
  const [resetError, setResetError] = useState<ApiProblem>();
  const [resetDone, setResetDone] = useState(false);

  const [sessions, setSessions] = useState(firstSessions?.items ?? []);
  const [cursor, setCursor] = useState(firstSessions?.next_cursor ?? null);
  const [devicesError, setDevicesError] = useState<ApiProblem | undefined>(sessionsError);
  const [loadingMore, startLoadMore] = useTransition();
  const [pendingId, setPendingId] = useState<string>();
  const [signingOutAll, startSignOutAll] = useTransition();

  /** Apply the API's new copy of the member; the AppShell needs a refresh when it's you. */
  const updated = (next: User) => {
    setMember(next);
    if (isSelf) router.refresh();
  };
  /** The API signed the member out everywhere (role change, reset, deactivate). */
  const signedOutEverywhere = () => {
    setSessions([]);
    setCursor(null);
  };

  return (
    <MemberDetailPage
      member={member}
      backHref="/members"
      linkAs={Link}
      avatarUrl={fileUrl}
      permissions={permissions}
      isSelf={isSelf}
      edit={{
        submitting: saving,
        error: editError,
        saved,
        onSubmit: (values) =>
          startSave(async () => {
            const result = await updateMember(id, values);
            setEditError(result.ok ? undefined : result.problem);
            setSaved(result.ok);
            if (!result.ok) return;
            if (values.role) signedOutEverywhere();
            updated(result.data);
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
            const result = await uploadMemberAvatar(id, form);
            setAvatarError(result.ok ? undefined : result.problem);
            if (result.ok) updated(result.data);
          }),
        onRemove: () =>
          startRemove(async () => {
            const result = await removeMemberAvatar(id);
            setAvatarError(result.ok ? undefined : result.problem);
            if (result.ok) updated({ ...member, avatar_file_id: null });
          }),
      }}
      status={{
        pending: statusPending,
        error: statusError,
        onDeactivate: () =>
          startStatus(async () => {
            const result = await deactivateMember(id);
            setStatusError(result.ok ? undefined : result.problem);
            if (!result.ok) return;
            signedOutEverywhere();
            updated(result.data);
          }),
        onReactivate: () =>
          startStatus(async () => {
            const result = await reactivateMember(id);
            setStatusError(result.ok ? undefined : result.problem);
            if (result.ok) updated(result.data);
          }),
      }}
      resetPassword={{
        submitting: resetting,
        error: resetError,
        success: resetDone,
        onSubmit: (values) =>
          startReset(async () => {
            const result = await resetMemberPassword(id, values);
            setResetError(result.ok ? undefined : result.problem);
            setResetDone(result.ok);
            if (!result.ok) return;
            signedOutEverywhere();
            setMember((m) => ({ ...m, must_change_password: true }));
          }),
      }}
      sessions={{
        sessions,
        hasMore: cursor !== null,
        loading: loadingMore,
        pendingId,
        signingOutEverywhere: signingOutAll,
        error: devicesError,
        onLoadMore: () =>
          cursor &&
          startLoadMore(async () => {
            const result = await loadMemberSessions(id, cursor);
            if (!result.ok) return setDevicesError(result.problem);
            setDevicesError(undefined);
            setSessions((all) => [...all, ...result.data.items]);
            setCursor(result.data.next_cursor);
          }),
        onSignOut: async (sessionId) => {
          setPendingId(sessionId);
          const result = await revokeMemberSession(id, sessionId);
          setPendingId(undefined);
          // 404: already gone. Either way it's no longer a signed-in device.
          setDevicesError(result.ok ? undefined : result.problem);
          if (result.ok || result.problem.status === 404) setSessions((all) => all.filter((s) => s.id !== sessionId));
        },
        onSignOutEverywhere: () =>
          startSignOutAll(async () => {
            const result = await revokeMemberSessions(id);
            setDevicesError(result.ok ? undefined : result.problem);
            if (result.ok) signedOutEverywhere();
          }),
      }}
    />
  );
}
