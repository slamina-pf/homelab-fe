import { Suspense } from "react";
import { Loading } from "@/components/screens/Loading";
import { ProfileScreen } from "@/components/screens/ProfileScreen";
import { getCurrentUser } from "@/lib/session";

export default function Page() {
  return (
    <Suspense fallback={<Loading label="Loading your profile…" />}>
      <Profile />
    </Suspense>
  );
}

async function Profile() {
  return <ProfileScreen user={await getCurrentUser()} />;
}
