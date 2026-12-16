# homelab-fe

Web front end for the homelab family system. Next.js (App Router) + TypeScript, talking to
[homelab-api](../homelab-api). Every screen comes from the
[`@slamina-pf/projects-story-book`](https://github.com/slamina-pf/projects-story-book) component
library ([Storybook](https://slamina-pf.github.io/projects-story-book/)).

## Setup

The component library is installed from a tarball committed in `vendor/` (packed from the
released library version), so no GitHub Packages token is needed:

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
| `/profile` | `ProfilePage` | `GET /users/me`, `POST /users/me:change-password` |
| `/devices` | `DevicesPage` | `GET /sessions`, `DELETE /sessions/{id}`, `DELETE /sessions/current` |
| `/members` | `MembersPage` | `GET /users` |
| `/members/new` | `AddMemberPage` (ADMIN only) | `POST /users` |
| `/members/[id]` | `MemberDetailPage` | `GET /users/{id}` |

Every signed-in page renders inside the library's `AppShell` (sidebar navigation, account, theme
switch, sign-out).

## How it talks to homelab-api

- **The browser never calls the API.** Pages (Server Components) and Server Actions
  (`src/app/actions.ts`) call it from the Next.js server through `apiFetch` (`src/lib/api.ts`).
- **The token lives in an httpOnly cookie** (`homelab_session`), set on sign-in and cleared on
  sign-out. Page JavaScript can't read it, and the API needs no CORS.
- `src/proxy.ts` sends visitors without the cookie to `/sign-in`. When the API answers 401
  (expired or revoked session), pages redirect to `/auth/expired`, which clears the cookie.
- `apiFetch` forwards the browser's `User-Agent` (so *Devices* names the right browser) and
  `X-Forwarded-For`. The API trusts that header only from the proxies in its
  `FORWARDED_ALLOW_IPS`: set it to this server's address (or the reverse proxy in front of both)
  so the sign-in rate limits count real client IPs. Locally, `127.0.0.1` is trusted by default.

## CI

`.github/workflows/ci.yml` runs lint, typecheck and build on pull requests and pushes to `main`.

## Updating the component library

In `projects-story-book`, check out the release tag and pack it into this repo, then install it:

```sh
git checkout vX.Y.Z && npm ci && npm run build && npm pack --pack-destination ../homelab-fe/vendor
cd ../homelab-fe && git rm vendor/slamina-pf-projects-story-book-<old>.tgz
npm install ./vendor/slamina-pf-projects-story-book-X.Y.Z.tgz
```

To install from GitHub Packages instead, add an `.npmrc` with
`@slamina-pf:registry=https://npm.pkg.github.com` and
`//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}` (a token with `read:packages`), run
`npm install @slamina-pf/projects-story-book@X.Y.Z`, and give CI `packages: read` plus the
package's **Manage Actions access** for this repo.
