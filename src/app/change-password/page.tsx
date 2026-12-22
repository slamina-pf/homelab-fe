import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ChangePasswordRequiredScreen } from "@/components/screens/ChangePasswordRequiredScreen";
import { Loading } from "@/components/screens/Loading";
import { getCurrentUser } from "@/lib/session";

/** Replace a temporary password (set by an admin). Outside the AppShell: nothing else works yet. */
export default function Page() {
  return (
    <Suspense fallback={<Loading label="Loading…" />}>
      <ChangePassword />
    </Suspense>
  );
}

async function ChangePassword() {
  const me = await getCurrentUser();
  if (!me.must_change_password) redirect("/profile");
  return <ChangePasswordRequiredScreen displayName={me.display_name} />;
}
