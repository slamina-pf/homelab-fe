import { Suspense } from "react";
import { AppFrame } from "@/components/screens/AppFrame";
import { Loading } from "@/components/screens/Loading";
import { getCurrentUser } from "@/lib/session";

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
  return <AppFrame user={user}>{children}</AppFrame>;
}
