"use client";

import { SignInPage } from "@slamina-pf/projects-story-book";

export function SignInScreen() {
  // TODO: POST /auth/login, then route to /profile.
  return (
    <SignInPage
      description="Homelab"
      onSubmit={(values) => console.info("sign in", values.username)}
    />
  );
}
