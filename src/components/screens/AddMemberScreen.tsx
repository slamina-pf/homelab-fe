"use client";

import { useState } from "react";
import { AddMemberPage, type User } from "@slamina-pf/projects-story-book";
import { sampleUser } from "@/lib/sample-data";

export function AddMemberScreen() {
  // TODO: POST /users.
  const [created, setCreated] = useState<User>();
  return (
    <AddMemberPage
      created={created}
      onSubmit={(values) =>
        setCreated({ ...sampleUser, id: crypto.randomUUID(), ...values, is_active: true })
      }
      onAddAnother={() => setCreated(undefined)}
    />
  );
}
