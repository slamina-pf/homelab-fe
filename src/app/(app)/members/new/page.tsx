import { Suspense } from "react";
import { AddMemberScreen } from "@/components/screens/AddMemberScreen";
import { Loading } from "@/components/screens/Loading";
import { getCurrentUser } from "@/lib/session";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <AddMember />
    </Suspense>
  );
}

async function AddMember() {
  const me = await getCurrentUser();
  // Only `users.write` can add members (the API answers 403 FORBIDDEN otherwise); say so up front.
  const forbidden = me.permissions.includes("users.write") ? undefined : { status: 403, code: "FORBIDDEN" };
  return <AddMemberScreen forbidden={forbidden} />;
}
