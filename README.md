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
cp .env.example .env.local            # NEXT_PUBLIC_API_URL → homelab-api
npm run dev                           # http://localhost:3000
```

## Scripts

- `npm run dev` — dev server
- `npm run build` / `npm start` — production build / serve it
- `npm run lint` — ESLint
- `npm run typecheck` — route types + `tsc --noEmit`
- `npm run ci` — lint, typecheck, build (what CI runs)

## Routes

| Route | Screen (library template) |
|---|---|
| `/` | redirects to `/sign-in` |
| `/sign-in` | `SignInPage` |
| `/profile` | `ProfilePage` |
| `/devices` | `DevicesPage` |
| `/members/new` | `AddMemberPage` |
| `/members/[id]` | `MemberDetailPage` |

The screens use placeholder data (`src/lib/sample-data.ts`) until they're wired to the API.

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
