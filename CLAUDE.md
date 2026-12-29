@AGENTS.md

# homelab-fe

Next.js 16 (App Router, Cache Components) + TypeScript front end for `homelab-api`.

## Commands

- `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm run ci` (run before pushing)
- The library comes from GitHub Packages, pinned to an exact released version (auth: git-ignored `.npmrc` locally, `GITHUB_TOKEN` in CI); see README → Updating the component library. Never point it at `../projects-story-book` with a `file:` folder path: that only works on one machine.

## Conventions

- **UI comes from `@slamina-pf/projects-story-book`.** Screens are its `templates/homelab`
  pages (`SignInPage`, `ProfilePage`, `ChangePasswordRequiredPage`, `DevicesPage`, `MembersPage`,
  `AddMemberPage`, `MemberDetailPage`, `AuditLogPage`, `ShoppingListsPage`, `ShoppingListPage`) and
  its components. Need a new screen or component? Add it to the library first, release it, then
  bump the dependency here; don't build one-off UI in this app.
- The library ships no `"use client"` directive (its bundle creates React contexts at import), so
  **import it only from client components** (`src/components/screens/`); server files may
  `import type` from it.
- API JSON is passed to the templates unchanged: use the library's types (`User`, `Me`, `Session`,
  `Page`, `Role`, `AuditEvent`, `ApiProblem`…) and snake_case fields. Errors are problem+json → `ApiProblem`.
- **Only the server calls the API**: `apiFetch` (`src/lib/api.ts`, `server-only`) from Server
  Components and the Server Actions in `src/app/actions.ts`. Never call the API from the browser
  or expose the token: it's in the httpOnly `homelab_session` cookie (`src/lib/session.ts`).
- Calls return `Result<T>` (`{ ok, data } | { ok: false, problem }`). On 401, pages use
  `orSignIn()` (→ `/auth/expired`, which clears the cookie); actions clear it and go to `/sign-in`.
  On 403 `PASSWORD_CHANGE_REQUIRED` both go to `/change-password` (the `(app)` layout does too
  when `/users/me` has `must_change_password`).
- Admin UI is decided by `getCurrentUser().permissions` (`GET /users/me`), never by role names.
- Stored files (avatars) are shown through `fileUrl(id)` (`src/lib/files.ts`) → the
  `/files/[id]` route handler, which proxies the API with the cookie's token.
- **Live updates, the same way in every module:** `useLiveEvents("<resource_type>", onChange)`
  (`src/components/LiveEventsProvider.tsx`) on the app's single `/events` connection; never open
  another `EventSource`. Events say what to load again, not the values: add a `data` route
  handler (`jsonResult`) and read it with `getJson` (`src/lib/client.ts`). Don't load with a
  Server Action: they run one at a time and would delay the user's changes.
- When the screen also changes that data, a copy requested before a change finished must be
  thrown away: see `src/components/screens/useShoppingList.ts`.
- Pages keep their client state after navigating away (Cache Components): reset forms when done.
- Uploads go through Server Actions as `FormData`; `apiFetch` sends a `FormData` body as
  multipart. Keep `AVATAR_MAX_BYTES` (`src/lib/limits.ts`) below the body limits in `next.config.ts`.
- API base URL: server-only `API_URL` (`src/lib/config.ts`).
- Signed-in pages live in the `(app)` route group, whose layout renders the library's `AppShell`
  (`src/components/screens/AppFrame.tsx`). Pages fetch inside `<Suspense>` and hand the data to
  a client screen.
- Styling: the library's `styles.css` (imported in `layout.tsx` after `globals.css`) provides
  the tokens and light/dark theme (`.dark` on `<html>`, set before paint by `ThemeScript` in `<head>` and kept in step by `ThemeProvider`). Use its color
  utilities (`bg-background`, `text-foreground`, `text-fg-3`, `bg-surface-1`…); don't redefine
  theme colors in `globals.css`.
- Cache Components is on: navigation hooks (`useParams`, `useSearchParams`…) and request data
  need a `<Suspense>` boundary. Check `node_modules/next/dist/docs/` before using Next APIs.
