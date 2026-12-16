@AGENTS.md

# homelab-fe

Next.js 16 (App Router, Cache Components) + TypeScript front end for `homelab-api`.

## Commands

- `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm run ci` (run before pushing)
- The library comes from a tarball in `vendor/` (a released version, packed with `npm pack`); see README → Updating the component library. Never point it at `../projects-story-book` with a `file:` folder path: that only works on one machine.

## Conventions

- **UI comes from `@slamina-pf/projects-story-book`.** Screens are its `templates/homelab`
  pages (`SignInPage`, `ProfilePage`, `DevicesPage`, `AddMemberPage`, `MemberDetailPage`) and
  its components. Need a new screen or component? Add it to the library first, release it, then
  bump the dependency here; don't build one-off UI in this app.
- The library ships no `"use client"` directive and its templates take callbacks, so each route's
  `page.tsx` (server) renders a client component from `src/components/screens/`. Keep data
  loading and API calls in those screens (or in `src/lib/`), and keep `page.tsx` thin.
- API JSON is passed to the templates unchanged: use the library's types (`User`, `Session`,
  `Role`, `ApiProblem`) and snake_case fields. Errors are problem+json → `ApiProblem`.
- API base URL: `API_URL` from `src/lib/config.ts` (`NEXT_PUBLIC_API_URL`).
- Styling: the library's `styles.css` (imported in `layout.tsx` after `globals.css`) provides
  the tokens and light/dark theme (`.dark` on `<html>`, set by `ThemeProvider`). Use its color
  utilities (`bg-background`, `text-foreground`, `text-fg-3`, `bg-surface-1`…); don't redefine
  theme colors in `globals.css`.
- Cache Components is on: navigation hooks (`useParams`, `useSearchParams`…) and request data
  need a `<Suspense>` boundary. Check `node_modules/next/dist/docs/` before using Next APIs.
