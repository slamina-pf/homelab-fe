// Placeholder data shaped like homelab-api responses, until the screens call the API.
import type { Session, User } from "@slamina-pf/projects-story-book";

export const sampleUser: User = {
  id: "0193b5c4-7e2a-7c3d-9f10-2b4c6d8e0a1f",
  username: "sofia",
  display_name: "Sofía",
  role: "ADMIN",
  family_id: "0193b5c4-7e2a-7c3d-9f10-000000000001",
  is_active: true,
  created_at: "2026-12-10T15:04:05Z",
};

export const sampleSessions: Session[] = [
  {
    id: "0193b5c4-0000-7000-8000-000000000001",
    created_at: "2026-12-10T15:04:05Z",
    last_used_at: "2026-12-14T09:30:00Z",
    expires_at: "2027-01-13T09:30:00Z",
    user_agent: "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0",
    current: true,
  },
  {
    id: "0193b5c4-0000-7000-8000-000000000002",
    created_at: "2026-12-01T20:11:00Z",
    last_used_at: "2026-12-13T21:45:00Z",
    expires_at: "2027-01-12T21:45:00Z",
    user_agent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    current: false,
  },
];
