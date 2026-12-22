import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppFrame } from "@/components/screens/AppFrame";
import { Loading } from "@/components/screens/Loading";
import { CHANGE_PASSWORD_PATH, getCurrentUser } from "@/lib/session";

/** The signed-in app: every page here renders inside the library's AppShell. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<Loading />}>
      <Frame>{children}</Frame>
    </Suspense>
  );
}

async function Frame({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  // The API refuses everything else until a temporary password is replaced.
  if (user.must_change_password) redirect(CHANGE_PASSWORD_PATH);
  return <AppFrame user={user}>{children}</AppFrame>;
}
