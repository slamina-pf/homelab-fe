# homelab-fe

Web front end for the homelab family system. Next.js (App Router) + TypeScript, talking to
[homelab-api](../homelab-api). Every screen comes from the
[`@slamina-pf/projects-story-book`](https://github.com/slamina-pf/projects-story-book) component
library ([Storybook](https://slamina-pf.github.io/projects-story-book/)).

## Setup

The component library is installed from GitHub Packages, which needs a GitHub personal access
token (classic) with `read:packages`. Create a git-ignored `.npmrc` in this folder:

```
@slamina-pf:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=<your token>
```

Then:

```sh
npm install
cp .env.example .env.local            # API_URL → homelab-api (server-side only)
npm run dev                           # http://localhost:3000
```

## Scripts

- `npm run dev` — dev server
- `npm run build` / `npm start` — production build / serve it
- `npm run lint` — ESLint
- `npm run typecheck` — route types + `tsc --noEmit`
- `npm run ci` — lint, typecheck, build (what CI runs)

## Routes

| Route | Screen (library template) | API |
|---|---|---|
| `/` | redirects to `/profile` | |
| `/sign-in` | `SignInPage` | `POST /sessions` |
| `/change-password` | `ChangePasswordRequiredPage` (outside the AppShell) | `POST /users/me:change-password` |
| `/profile` | `ProfilePage` | `GET`/`PATCH /users/me`, `PUT`/`DELETE /users/me/avatar`, `POST /users/me:change-password` |
| `/devices` | `DevicesPage` | `GET /sessions`, `DELETE /sessions/{id}`, `DELETE /sessions/current` |
| `/members` | `MembersPage` | `GET /users` |
| `/members/new` | `AddMemberPage` (`users.write`) | `POST /users` |
| `/members/[id]` | `MemberDetailPage` (admin tools with `users.write` / `sessions.manage`) | `GET`/`PATCH /users/{id}`, `PUT`/`DELETE /users/{id}/avatar`, `POST /users/{id}:deactivate` / `:reactivate` / `:reset-password`, `GET`/`DELETE /users/{id}/sessions[/{session_id}]` |
| `/audit` | `AuditLogPage` (`audit.read`; filters in the URL) | `GET /audit-events` |
| `/shopping` | `ShoppingListsPage` (`shopping.read`) | `GET`/`POST /shopping-lists` |
| `/shopping/[id]` | `ShoppingListPage` | `GET`/`PATCH`/`DELETE /shopping-lists/{id}`, `POST …:clear-checked`, `GET`/`POST …/items`, `PATCH`/`DELETE …/items/{item_id}` |
| `/shopping/data`, `/shopping/[id]/data` | route handlers: the same data as JSON, to load it again | `GET /shopping-lists[/{id}[/items]]` |
| `/events` | route handler: relays live updates | `GET /events` |
| `/files/[id]` | route handler: streams a stored file (profile pictures) | `GET /files/{id}/content` |

Every signed-in page renders inside the library's `AppShell` (sidebar navigation, account, theme
switch, sign-out). Its admin links come from the `permissions` in `GET /users/me`.

## How it talks to homelab-api

- **The browser never calls the API.** Pages (Server Components) and Server Actions
  (`src/app/actions.ts`) call it from the Next.js server through `apiFetch` (`src/lib/api.ts`).
- **The token lives in an httpOnly cookie** (`homelab_session`), set on sign-in and cleared on
  sign-out. Page JavaScript can't read it, and the API needs no CORS.
- `src/proxy.ts` sends visitors without the cookie to `/sign-in`. When the API answers 401
  (expired or revoked session), pages redirect to `/auth/expired`, which clears the cookie.
- **Temporary passwords:** after an admin resets a password (or adds a member who must choose
  their own), the API answers 403 `PASSWORD_CHANGE_REQUIRED` to everything except a few
  routes. Sign-in, the `(app)` layout and every API call send the user to `/change-password`
  until they pick a new one.
- **Pictures and other stored files** are served by `src/app/files/[id]/route.ts`, which fetches
  `GET /files/{id}/content` with the cookie's token and streams it back, so `<img src="/files/…">`
  works without exposing the token. The API decides who may see each file.
- **Live updates:** while a tab is visible it keeps one `EventSource` open to `/events`, which
  relays the API's stream with the cookie's token. An event only says what changed; the page
  loads it again from its `data` route handler, so the API checks permissions every time. The
  connection comes back by itself after a restart of the API or Redis. A reverse proxy in front
  must not buffer or compress `/events`.
- **Uploads** (profile pictures) go through Server Actions. The app caps them at 10 MiB
  (`src/lib/limits.ts`); `next.config.ts` raises the Server Action body limit and the proxy's
  buffered-body limit to 12 MB to fit that.
- `apiFetch` forwards the browser's `User-Agent` (so *Devices* names the right browser) and
  `X-Forwarded-For`. The API trusts that header only from the proxies in its
  `FORWARDED_ALLOW_IPS`: set it to this server's address (or the reverse proxy in front of both)
  so the sign-in rate limits count real client IPs. Locally, `127.0.0.1` is trusted by default.

## CI

`.github/workflows/ci.yml` runs lint, typecheck and build on pull requests and pushes to `main`.

## Updating the component library

After a library release (`vX.Y.Z` tag, published by its workflow), bump the pinned version here:

```sh
npm install @slamina-pf/projects-story-book@X.Y.Z --save-exact
```

CI installs it with the workflow's `GITHUB_TOKEN` (`packages: read`), so the package's
**Manage Actions access** must give this repo read access.
