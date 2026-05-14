<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AnimeVerse - Agent Guidelines

## Build / Lint / Test Commands

```bash
npm run dev       # Start dev server (next dev)
npm run build     # Production build (next build)
npm run lint      # Run ESLint (eslint) — flat config in eslint.config.mjs
npm run start     # Start production (next start)
```

- No test framework is set up. No test files exist.
- To seed the database: POST `GET /api/seed` after running the app.
- Before committing, always run `npm run lint` to confirm no warnings/errors.
- `@next/next/no-img-element` is globally disabled in `eslint.config.mjs` (external Jikan API images). Do NOT re-enable or add per-file disable comments.
- `node start.js` shows setup instructions (no-op helper).

## Project Structure

```
src/
  app/                    # Next.js App Router pages + API routes
    api/                  # REST endpoints (admin, anime, auth, community, news, seed, status, user)
    auth/                 # Auth pages (login, signup) — no Header component
    component/            # Shared React components (Header, Footer, ImageCredit)
    dashboard/            # User dashboard + settings
    admin/                # Admin dashboard + subpages (analytics, users, moderation)
    layout.tsx            # Root layout (server component, renders Footer)
    page.tsx              # Home page
    globals.css           # Tailwind imports + CSS vars
  lib/                    # Shared utilities
    db.ts                 # SQLite database (better-sqlite3) singleton
    auth.ts               # JWT token generation/verification
    seed.ts               # Database seed data
  config/                 # Pinterest image credits
  types/                  # Shared interfaces (JikanAnime, AnimeListItem, etc.)
```

## Imports

```
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/app/component/Header";
import { getDatabase } from "@/lib/db";
import { getUserFromCookies } from "@/lib/auth";
import type { AnimeListItem } from "@/types";
```

- Groups (blank line between): react → next → project components → lib/utils → types
- Use `@/` path alias (maps to `./src/`). Exception: `seed.ts` uses `./db`.
- Use `import type` for type-only imports. `"use client"` goes before all imports (line 1).

## Client vs Server

- **Client pages**: `"use client"` at top if they use hooks, browser APIs, or event handlers. Pages with forms, state, or effects get this.
- **Server pages/API routes**: No directive. API routes use named exports (`GET`, `POST`, `PATCH`, `DELETE`) from `"next/server"`.
- **Components**: `"use client"` only if they use `useState`/`useEffect` etc. (e.g., Header has it; Footer does not).

## Formatting

- No Prettier config. 2-space indentation. Semicolons used. JSX uses double quotes for props. Template literals with backticks.
- Match existing file's quote style (single or double).

## TypeScript

- `strict: true`, target ES2017, JSX `react-jsx`, module `esnext`, moduleResolution `bundler`
- `@/` path alias: `"./src/*"`
- Interfaces: PascalCase, no `I` prefix, prefer `interface` over `type`. Define co-located in page file or in `src/types/index.ts`.
- Layout props: `Readonly<{ children: React.ReactNode }>`. Use `as any` sparingly (DB layer only, via `getDatabase()`).

## Styling (Tailwind CSS)

- Dark theme: `bg-black text-white` base. Cards: `bg-gray-900/80 backdrop-blur-sm rounded-xl border border-gray-800`. Buttons: `bg-violet-600 hover:bg-violet-700 px-4 py-2 rounded-lg transition-colors`.
- Gradients: `bg-gradient-to-r from-violet-600 to-purple-600`. Admin elements use amber-500/600/900 scheme.
- Layout: `container mx-auto px-4 py-8` on all `<main>`. Loading: `animate-spin rounded-full h-12 w-12 border-b-2 border-violet-500`.
- Inputs: `bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500`.

## File Conventions

- **Pages**: `"use client"` at top; `export default function PascalCase()`. File: `page.tsx`.
- **API routes**: Named exports; file: `route.ts` in route directory.
- **Components**: Default export; PascalCase filename matching component name.
- **Types**: Co-located in page file for page-specific types; `src/types/index.ts` for shared.

## Error Handling

- API routes: try/catch with `console.error("Descriptive Error:", error)`, return `NextResponse.json({ error: "message" }, { status: 500 })`.
- Client fetch: catch blocks use `console.error('Failed to X:', error)`. Auth guard: `.catch(() => router.push('/auth/login'))`. Input validation errors: `setError("message")`.
- Loading states: boolean `isLoading` / `[action]ing`. No custom error classes.

## Auth Patterns

- **Client guard** (every protected page): `useEffect` → `fetch('/api/auth/status')` → if `!res.ok` or `!data.authenticated` → `router.push('/auth/login')`. Admin pages additionally check `data.user.role !== "admin"` and redirect to `/dashboard`. `.finally(() => setIsLoading(false))`.
- **API guard**: `getUserFromCookies()` from `@/lib/auth`. If null → `{ error: "Unauthorized" }, { status: 401 }`.
- **Admin API guard**: Fallback chain: `getUserFromRequest(request)` → `getUserFromCookies()`. If null → 401. If role != "admin" → 403.
- **Token**: JWT stored in httpOnly `token` cookie with 7-day expiry, set via `response.cookies.set()`.
- **Demo accounts**: user@animeverse.com / user123 (user role), admin@animeverse.com / admin123 (admin role).

## Logout Pattern

```
await fetch('/api/auth/logout', { method: 'POST' });
router.push('/auth/login');
```

## Database (SQLite via better-sqlite3)

- `getDatabase()` singleton in `src/lib/db.ts` (synchronous). Prepared statements: `.prepare(sql).run()/.get()/.all()`.
- Tables: `users`, `anime_list`, `discussions`. Foreign keys: `PRAGMA foreign_keys = ON`.
- DB columns: snake_case (`mal_id`, `is_pinned`). JS: camelCase with mapping.

## Naming Conventions

- State setters: `set[StateName]` (`setIsLoading`, `setUser`). Event handlers: `handle[Action]` (`handleSubmit`, `handleLogout`).
- DB columns snake_case → JS camelCase.
- Async fetch inside useEffect: declare `function fetchData()` BEFORE the `useEffect` call (lexical ordering for ESLint `react-hooks/immutability`).

## Critical ESLint Rules

- **`react-hooks/immutability`**: Functions referenced in `useEffect` MUST be lexically declared BEFORE the `useEffect` call. Hoisting doesn't satisfy this rule — the linter checks lexical ordering.
- **`@next/next/no-img-element`**: Globally disabled. All `<img>` tags are intentional (external Jikan API URLs). Do NOT re-enable.

## Environment

`.env.local` (gitignored):
```
MAL_CLIENT_ID=your-mal-client-id
MAL_CLIENT_SECRET=your-mal-client-secret
CALLBACK_URL=http://localhost:3000/api/auth/mal/callback
JWT_SECRET=your-secret-key-change-in-production
```
- Default JWT_SECRET fallback in code: `"animeverse-secret-key-change-in-production"`.


## Packages Used

- next, react, react-dom, typescript, tailwindcss, autoprefixer, postcss
- better-sqlite3, bcrypt, jsonwebtoken, js-cookie, axios, next-auth
- eslint, eslint-config-next
