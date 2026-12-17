# CalisTrack today

[Audit index](EXECUTIVE_SUMMARY.md) · Phase 0 · 17 December 2026 · main at `3cd06a9f256a1befd33bd2d1f628a217d1b6a69f`

## Baseline and authority

The repository contains a browser application and a Supabase content and notification backend. **For athletes the only live record of training is the current browser origin's local data.** The backend has enrollment tables but this client never writes an athlete's program enrollment or workout there. An administrator account governs editorial access only. Device registration for Push is a third, separate identity. Clearing one of these does not clear the others.

I used the clean checkout and a tracked-file archive of HEAD. The initial status was `main...origin/main` with no pending edits. This describes local refs, without a remote fetch. No project AGENTS.md, tracked skills or CI workflows were present. A dependency's AGENTS.md belongs only to Recharts. The available project guidance was `README.md`, `docs/EXERCISE_VISUAL_ART_SPEC.md` and build/test configuration. The README's large unsplit bundle claim, limited route list and first-migration setup are stale (`README.md:57–97,127–131`). `tatus --short` is a tracked log fragment, not an entry point.

The last changes explain the seams worth testing together. `9bc398a` introduced merges, `faaebd1` adjusted iOS navigation, `175b6bd` and `2cf0eb3` changed managed progression and repeat stages, and `3cd06a9` revised admin coverage and effort cues. The review checked the resulting code, including branches these commits did not change.

| Tracked surface | What runs |
|---|---|
| 283 tracked files at HEAD, 215 under `src/` | 209 TS/TSX including tests, stubs and declarations, five pilot SVGs and global CSS. 113 non-test TS/TSX modules excluding declarations and test setup, 20,404 lines including types. |
| `index.html:1–33`, `src/main.tsx:1–18`, `src/App.tsx:1–269` | Vite entry, React StrictMode, error boundary, BrowserRouter, i18n context, store hydrate, effects, lazy routes in Suspense, toast and PWA prompt. |
| `src/layouts/AppLayout.tsx:15–176`, `src/pages/admin/AdminLayout.tsx:16–69` | Athlete sidebar or portaled mobile navigation, resume banner, onboarding. Separate guarded admin shell, expiry monitor, breadcrumbs and nested editors. See the [full route map](PRODUCT_AND_UX_AUDIT.md). |
| `src/components/`, `src/index.css:1–414`, `tailwind.config.js:1–23` | Tailwind classes, CSS component recipes, Lucide, custom selects, taxonomy inputs, dialogs and media. Dark class, root lang/dir and a translation dictionary coexist with inline bilingual and English-only strings. |
| `src/data/`, `src/features/`, `src/utils/` | 166 seeded movements, optional personal beginner plan, two built-in 12-stage programs, three skill paths with 16 levels, prescription compilers, performance, identity, recommendations, statistics, search and localization. |
| `src/types/index.ts`, `src/store/useAppStore.ts`, `src/services/` | TypeScript interfaces, one Zustand store, manual serialization, independent registries, auth and raw HTTP adapters. No athlete API server in the repo. |
| `public/` (28 files), `scripts/generate-brand-assets.mjs` and `scripts/generate-rest-sounds.mjs` | Icons, splash, brand, seven WAV effects and the Push worker. Maintenance scripts generate assets and are outside the normal build. |
| `supabase/` (21 files) | 16 ordered SQL files, three Edge entry points, shared diagnostics and a test. See [schema chronology and authorization](BACKEND_REVIEW.md). |
| `vite.config.ts:6–73`, `vercel.json:1–13` | Vite PWA generateSW, static SPA, Vercel npm install/build and dist fallback rewrite. No tracked dispatch scheduler or single command for provisioning the server. |

### Installed versions

`package.json:1–46` uses many `latest` specifications. `package-lock.json` and `npm ls --depth 0` give the effective snapshot. Local tools were Node 24.11.1 and npm 11.6.2. No packages were installed. The app TypeScript project includes `src` with strict checking and no emit. The node project includes Vite and ESLint config. The build does not type-check the Deno entry points (`tsconfig*.json`).

| Layer | Versions |
|---|---|
| Browser | React and React DOM 19.2.7, react-router-dom 7.18.1, Zustand 5.0.14, Recharts 3.9.2, lucide-react 1.24.0 |
| Compiler and assets | TypeScript 6.0.3, Vite 8.1.5, React plugin 6.0.3, Tailwind 3.4.19, PostCSS 8.5.19, Autoprefixer 10.5.4, vite-plugin-pwa 1.3.0, workbox-build 7.4.1 |
| Validation | ESLint 10.7.0, typescript-eslint 8.64.0, Vitest 4.1.10, jsdom 29.1.1, Testing Library React 16.3.2 and user-event 14.6.1, Prettier 3.9.5 |
| Server tooling | Supabase CLI 2.109.1 in dev dependencies. The browser uses fetch. Edge imports are separate from the npm lock. |

## Execution and trust boundaries

```mermaid
flowchart LR
  subgraph Origin["Browser origin · local device"]
    Router["Router / i18n / shells"] --> UI["Athlete screens"]
    UI <--> Store["Zustand actions"]
    Store <--> Data[("AppData JSON")]
    Data <--> Backup["User export / restore"]
    Content["Public content registries"] --> Store
    Content --> UI
    UI --> Draft[("Tab drafts")]
    Router --> Guard["Admin guard and editors"]
    Guard <--> Session[("Tab auth session")]
    Worker["Workbox + push-sw.js"] <--> Cache[("Shell cache")]
    Store --> Alerts["Rest scheduler client"]
  end
  Static["Vercel static build"] --> Router
  Static --> Worker
  subgraph Backend["Supabase project · separate trust boundary"]
    Auth["Auth"]
    DB["PostgREST / RLS / RPC"]
    Objects["Storage buckets"]
    Jobs["Edge scheduler and dispatch"]
    Videos["YouTube suggestions function"]
  end
  Guard <--> Auth
  Guard <--> DB
  Guard --> Objects
  Guard --> Videos
  DB --> Content
  Objects --> UI
  Alerts --> Jobs
  Jobs <--> DB
  Jobs --> Provider["Push provider"] --> Worker
  Videos --> YT["YouTube API"]
```

The browser can be offline, stale, storage-constrained or edited by its user. AdminGuard is a display decision. Auth, grants, policies, functions and Storage must independently authorize operations. Public exercise and visual assets have different access rules from their metadata. See SEC-01–15. The audit did not access a deployed database, credentials, private media, existing browser profile or hosting control plane.

## Lifecycle of an athlete record

```mermaid
sequenceDiagram
  participant V as Shell / page
  participant S as Zustand
  participant L as Local storage
  participant C as Content services
  V->>S: hydrate
  S->>L: Read single AppData value
  L-->>S: Migrate or return seed
  V->>C: Start independent registry loads
  C-->>S: Install redirects and persist remapping
  C-->>S: Replace shared exercise list
  V->>S: Start compiled workout or personal template
  S->>L: Persist active session, target snapshots and timer
  V->>S: Complete set, move cursor or begin rest
  S->>L: Serialize whole object
  V->>S: Finish with ratings and notes
  S->>S: Update history, skill or stage state
  S->>L: Serialize whole object
  V->>V: Route to history
```

The sequence shows the usual dependency order. A user can interact while content loads. There is no transaction spanning a UI update, local commit and a server job.

1. `src/data/seed.ts:59–97` initializes a first installation with no active personal program, English, dark mode, a three-workout target and 75-second default rest. Setup can clone Beginner Full Body. Personal templates, managed enrollments and skill progress are distinct, simultaneous paths.
2. `src/services/storage.ts:11–55,80–235` checks the envelope, migrates old measurements, names, settings, Front Lever templates and stage attempts. The current constant is 15. Redirect application can then persist 14. Missing, unreadable and incompatible input currently share a fallback. See DAT-01/02.
3. `src/App.tsx:190–215` starts skills, managed programs plus availability, redirects then global exercises, and visual metadata. The global projection overlays stable keys onto built-ins and appends custom records. See `src/services/globalContent.ts:56–119`. A database UUID, a stable key and a runtime `builtin-…` ID have distinct uses. Redirect lookup and exact string comparisons coexist. New custom IDs belong to this device. A historical set must retain both its recorded identity and a present-day grouping key.
4. `src/features/programs/managedProgram.ts` and `src/features/skills/skillEngine.ts` turn documents into workout templates. `src/store/useAppStore.ts:258–356,439–590` makes a session, snapshots targets, validates inputs, replaces items, records sets, updates progress and clears timers. QA uses the same active slot and suppresses completed history. `src/pages/ManagedProgramPage.tsx:33–51` also writes normalized attempt state when viewed.
5. Rest expiry is owned by `src/App.tsx:70–167`. Exercise countdown completion is owned by `src/pages/WorkoutPage.tsx:80–137`. Both use absolute time. A stopped count-up and an automatically completed target have different semantics. Session notes and recorded sets are persisted, while some UI inputs stay in the tab.
6. `src/utils/stats.ts`, `src/utils/progressExercises.ts`, `src/utils/workoutExperience.ts` and the program/skill engines read overlapping evidence using different selection rules. Edits to history are separate from materialized advancement decisions. See [data invariants](DATA_INTEGRITY.md) and [training review](TRAINING_REVIEW.md).

### What survives

| State | Actual ownership and recovery |
|---|---|
| `calistrack.app.v1` | Whole localStorage JSON. Programs, exercises, goals, settings, history, active workout, rest/stopwatch, skill progress, enrollments. Manual JSON export and replace-all import at `src/pages/SettingsPage.tsx:77–111,398–439`. No automatic backup, change journal, server hydration, conflict policy or cross-device sync. |
| `calistrack.global-content.v1` and `calistrack.exercise-merge-redirects.v1` | Separate last successful content caches. Runtime metadata and online definitions have uneven offline coverage. The combined AppData exercise list is also serialized, then built-ins plus personal records are rebuilt on load. |
| Programs, skills, visuals and media | Module registries. Programs and visuals publish revisions. Skills mutate an array. Media resolution has a 30-second memory cache (`src/services/exerciseMedia.ts:4,72–136`). Images, uploads and external videos need independent network access unless locally bundled. |
| `calistrack.active-workout-drafts.<session>` | sessionStorage numeric drafts survive reload within a tab. A fresh tab has no guarantee. Finish ratings are component state. Onboarding step state is separately kept in localStorage (`src/features/onboarding/OnboardingExperience.tsx:19–32`). |
| `calistrack.admin.session` | Tab sessionStorage access/refresh credentials, expiry and user ID. Refresh listeners, sign-out and aborters in `src/services/supabase.ts:25–216`. No athlete sign-in, account deletion or cloud workout export flow. |
| `calistrack.push.device-token` | Persistent random device identity, separate PushManager subscription and server jobs. Workout ID, deadline, language and delivery metadata can leave the device. User JSON omits those registrations. |
| Workbox Cache Storage | Hashed resources, SPA fallback, prompt activation and imported `public/push-sw.js`. No API cache strategy. The observed offline result covers a primed shell and seeded data only. |

### Architecture decision

Keep the renderer, routing, store facade, existing visual vocabulary and local-first operation. Introduce a recoverable commit boundary, a typed publication and identity projection, and one reproducible interpretation of logged work. Separate QA state and timer events from views. These are narrower than a platform rewrite and directly address the observed failures. Scope and release gates are in the [roadmap](IMPLEMENTATION_ROADMAP.md).
