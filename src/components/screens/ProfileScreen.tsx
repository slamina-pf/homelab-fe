"use client";

import { ProfilePage } from "@slamina-pf/projects-story-book";
import { sampleUser } from "@/lib/sample-data";

export function ProfileScreen() {
  // TODO: GET /users/me; change password via the API.
  return (
    <ProfilePage
      user={sampleUser}
      changePassword={{ onSubmit: () => console.info("change password") }}
    />
  );
}
