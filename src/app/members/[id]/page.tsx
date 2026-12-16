import { Suspense } from "react";
import { MemberDetailScreen } from "@/components/screens/MemberDetailScreen";

export default function Page() {
  // The member id is read on the client (useParams), so it needs a Suspense boundary
  // under Cache Components.
  return (
    <Suspense>
      <MemberDetailScreen />
    </Suspense>
  );
}
