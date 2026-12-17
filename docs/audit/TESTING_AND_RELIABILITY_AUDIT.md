# Testing and reliability

[Audit index](EXECUTIVE_SUMMARY.md) · [Engineering](ENGINEERING_AUDIT.md) · [UX](PRODUCT_AND_UX_AUDIT.md)

## What actually ran

17 December 2026, Windows, Node 24.11.1, npm 11.6.2. The tracked files of `3cd06a9` were archived into an empty local test directory under the workspace. npm scripts used the existing ancestor node_modules. No installation, migration, dependency change, credential loading, existing dist replacement or production request was necessary. This tests the checked-in sources against installed packages. A fresh dependency installation remains a separate test. These results reuse the original captures.

| Operation | Observed result | Evidence |
|---|---|---|
| `npm ls --depth 0` | Resolved tree, no reported top-level mismatch | [Version inventory](CURRENT_ARCHITECTURE.md) |
| `npm run lint` | Exit 0, no diagnostics | [Log](evidence/lint.log.txt) |
| `npm run build` | Exit 0, tsc project build, Vite production transform of 2,463 modules and PWA generation | [Output including bundle sizes](evidence/build.log.txt) |
| `npm test` with no Supabase settings | Exit 1. 87/91 files, **590/597 tests passed**, 22.58 s | [Failure extract](evidence/tests.log.txt) |
| `npm test` with process-only dummy settings | Exit 0. 91/91 files, **597/597 passed**, 20.24 s | [Log](evidence/fixture.log.txt) |
| `npm audit --json` | Registry succeeded after the sandboxed attempt could not connect. 2 critical, 9 high, 19 moderate, 1 low package flags. No fixes run. | [Inventory](evidence/npm-audit.txt) and [browser exposure](evidence/DEPENDENCY_EXPOSURE.md) |
| Synthetic module and component probes | Observed persistence, scoring, timer, render, logout, consent and publication failures. These observations are separate from the 597. | [Data](evidence/data-probes.out.txt) · [Training](evidence/training-probes.out.txt) · [Backend](evidence/backend-probes.out.txt) |
| Local production browser | Chrome 159.0.8154.107, Playwright, isolated contexts on ephemeral loopback origins with touch emulation and Jerusalem timezone. No configured online backend. 45 screenshots, 196 route/viewport/theme/language records. | [Geometry](evidence/viewport-matrix.csv) · [Screens](screens/) · [Probe source](evidence/browser-probes.cjs.txt) |

<a id="qa-01"></a>

### QA-01 · Test suite depends on ambient application configuration

**Confirmed bug in test setup · Medium severity · High confidence · Small complexity · Low regression risk**

Evidence and cause — `src/services/supabase.ts:1–4,78,225` checks configuration before mocked fetch. Six failures are distributed across `src/services/supabase.test.ts:19,33,48`, `src/services/exerciseMerges.test.ts:98` and `src/pages/admin/AdminSessionExperience.test.tsx:80,114`. The seventh, `src/pages/admin/AdminExercisesVisualFilter.test.tsx:111`, expects two calls while the no-backend redirect path makes only one (`src/pages/admin/AdminExercisesPage.tsx:42–54`, `src/services/exerciseMerges.ts:133–151`). The only change in the passing run was setting VITE_SUPABASE_URL to `http://127.0.0.1:9` and VITE_SUPABASE_ANON_KEY to `audit-fixture` in the test process. No valid login was involved.

Impact — A clean checkout fails and an ambient configured checkout can hide the missing-mode branch. Developers may unnecessarily supply real keys.

Proposal — Give provider-dependent tests deterministic fake configuration before module evaluation, block unexpected traffic and test the explicitly disabled mode separately. Alternative is two explicit test projects. Depends on the import-time configuration boundary and test mocks. Accept when a clean checkout without an env file passes both modes, the visual filter asserts no new request during filtering and network access is never needed.

<a id="qa-02"></a>

### QA-02 · Passing contracts miss browser and database behavior

**Confirmed architectural weakness · High severity · High confidence · Large complexity · Medium regression risk**

`vite.config.ts:63–73` selects jsdom and a stub PWA registration. `src/test/setup.ts:4–20` replaces Audio. `src/mobileNavigation.contract.test.ts:1–35` asserts CSS and code text, `src/adminSafeArea.contract.test.ts` checks shell structure and `src/services/exerciseMergeMigration.test.ts:1–35` checks SQL strings. `src/services/storage.test.ts:37–42` accepts a seed after malformed input without checking the original bytes after full startup. `src/services/exerciseMerges.test.ts:69` asserts 14 even though the app schema is 15. No checked-in production-browser, installed-device or running PostgreSQL suite was found.

Impact — A harmless refactor can fail a source assertion while a real broken route, lost record, clipping or permission drift passes.

Proposal — Retain fast contracts as smoke tests. Add production browser journeys with persisted-state assertions, and a disposable final-schema/upgrade role suite. Alternative is a release-blocking scripted manual checklist until automation lands. Depends on test-only identities, reproducible build and fixtures, plus isolation from production (SEC-15). Accept when the critical scenarios below fail against the recorded regressions and pass after repairs. Require role-level checks for backend changes and real-device sign-off for iOS lifecycle releases.

## Coverage to keep and extend

| Area | Existing value | Highest-value behavior still missing |
|---|---|---|
| Startup, store, import | `src/App.test.tsx:12–54`, `src/store/useAppStore.test.ts`, `src/services/storage.test.ts:8–153` cover hydration, settings and legacy shapes | Old tab against future version, corrupt child, quota, interrupted write, stale restore, two-tab ordering and byte-preserving recovery. |
| Workout | `src/pages/WorkoutPage.test.tsx:136–297` checks prior values, half reps, accidental skip, leave, timers and Hebrew | Finish → destination → reload, empty plan, swap during countdown, failed submit, delayed notification and update during draft. |
| Program and skill engines | `src/features/programs/managedProgramRuntime.test.ts`, `src/features/skills/handstand.test.ts` and `src/pages/ManagedProgramPage.test.tsx` | All authored prescriptions through compile, edit, replace, complete and replay. Cover partial, skipped, extra, unavailable, changed version and missing definition. |
| Admin and publication | Session, guard and editor mocks, migration contracts and `supabase/functions/_shared/restPushDiagnostics.test.ts` | Authenticated browser, final grant checks, actual policies and Storage, competing admin edits, worker claims and rollback. |
| Accessibility, localization and mobile | `src/features/onboarding/OnboardingExperience.test.tsx`, `src/components/SelectMenu.test.tsx`, layout contracts | Focus order, announcement, accessible names, mixed direction, browser Back, keyboard occlusion, large text, pinch zoom, safe area and device display. |
| Performance | Build output and this audit's three cold loads | Field percentiles, low-end phone CPU, long history render cost, remote counts, video startup and query plans. See [measurements](ENGINEERING_AUDIT.md). |

## Browser record and regression cases

The UI cases used test records generated through normal controls. Only the future-version challenge intentionally changed the synthetic local document. The root, Program, Exercises, Skills, Foundation detail, Settings and the live personal runner were measured at 390×844, 393×852, 430×932, 440×956, 768×1024, 1440×900 and 1920×1080, in English and Hebrew, light and dark. This is 7 × 7 × 2 × 2. Other route states were spot-checked as listed in the [route map](PRODUCT_AND_UX_AUDIT.md). The CSV counts off-viewport controls including items intentionally inside the horizontal workout queue. **Only four records had document width greater than viewport width**, all runner cases at 768. No overflow in the other six measured screens establishes only the geometry checked.

| Probe | Actions and observed result | Required regression assertion |
|---|---|---|
| `tabs` · DAT-03 | Log a duration and reps in A, pause rest and open Settings in B. Save A, switch B to Hebrew, reload A. Completed count changed 1 → 0 and paused activity returned. | One durable completion, no resurrected active session. Preserve the language intent or surface the stale write before it can overwrite. Also test a delayed automatic reconciliation, reset and import epoch. |
| `tabs` · DAT-01/02 | Disk read 14. Mark the synthetic record v16 and reload. Disk returned to 14, zero personal programs and no active workout. Data module probe independently lost a completed session. | Preserve unrecognized bytes and allow safe raw export, no save through startup or focus. A current record stays v15. |
| `skill3` · ENG-01 | Front Lever → warm-up → six Done/Skip choices → Finish → Save. React 185. One session remained in History. Empty direct Skill History also crashed. | Valid history destination, correctly labeled zero-work state, no second save. Test with a valid full session too. |
| `empty` · ENG-02 | Create a named program with one empty day, save and play. Error on exerciseId. Zero exercise active object remained and Home offered Resume. | Prevent invalid launch. An existing bad record can be repaired or safely set aside. |
| `swap` · ENG-03 | Start 30 s Wrist Warm-Up target, replace with Plank, leave, offline reload, wait until expiry and resume. Zero sets before mounting and one 30 s Plank after. | No completion of the replacement. Repeat with another unit, a paused clock, expiry during the sheet and two rapid callbacks. |
| `complete` | Workout A with 26 s and 9.5 rep inputs. Skipped inter-set rests, reloaded offline after set four, finished all 16 and saved. History counts were 1,3,3,3,3,3. Progress showed a first result. Export held one session. | Keep one ID through rest, refresh, offline finish and restore. Confirm fractional values and queued exercise order. |
| `sets`, `weight` | Pause/resume/skip, copy 9, leave and reload retained the draft in-tab. Weighted Pull-Up recorded 7.5 reps + 10 kg. Closing and opening a fresh offline tab kept the set but lost the unsubmitted 8. Export and confirmed reimport retained one workout and one goal. | Keep submitted data and distinguish lost draft from recorded work. Validate restore by IDs, values, units, versions and PRs in addition to counts. |
| `edge`, `tablet` | Browser Back discarded a new program name. Unsaved Light reverted on reload. A stale link showed the active runner. A custom exercise was saved. At 768 Finish was outside the page. | Guard drafts and IDs. Test actual element bounds and pointer reachability, independently of class names. |
| `tour`, `managed`, `skill` | Tour advanced 11 steps. Foundation enrollment, preview and start worked. Home still offered setup. Tuck details and skill path opened. Assessment alias repeated path. | A single next action after enrollment, correct deep link and practice prerequisites. |
| `perf`, `matrix`, `runscreen` | Cold load, bilingual search, warmed offline Skills, body widths and targeted screenshots. | Use reproducible distributions and inspect primary controls, not a single performance score. |

### Reproduction notes

The [browser fixture](evidence/browser-probes.cjs.txt) consolidates the originally separate scenarios with portable paths. It expects Node 24, Playwright available to the test harness and installed Chrome. In an **isolated archive** with a no-backend production build in dist, save the text as a temporary .cjs file outside normal test discovery. Run `node browser-probes.cjs tabs` or replace tabs with one case name above. Each run creates a new origin and temporary screenshot directory. The fixture uses local HTTP and stub-free service worker registration. It is an observation script and intentionally prints reproduced failures. Do not point it at a production build containing credentials. The consolidated file was syntax checked. The scenarios were run in their original local harness. [Module inventory and color arithmetic](evidence/module-inventory.cjs.txt) are also archived.

The [data](DATA_INTEGRITY.md), [training](TRAINING_REVIEW.md) and [backend](BACKEND_REVIEW.md) annexes include the corresponding sources, outputs and reproduction methods. They isolate synthetic service inputs and DOM components. Backend service probes use fake responses and cannot prove live policy effects. No screenshots of a protected page are included.

## Required manual and integration gates

| Test environment | Procedure | Pass condition |
|---|---|---|
| Two physical iPhones, supported older and current iOS, Safari and installed PWA | Fresh install, cold launch, theme, RTL, portrait/landscape if supported, bottom bar expand/collapse, large text and scroll bounce. Repeat with cutout and home indicator. | Navigation and sticky controls stay anchored, content and touch areas clear all insets. No inaccessible confirmation or accidental gesture loss. |
| Physical keyboard and focus | Change language, enter fractional reps and kg, open sheets, rotate, hide keyboard, swipe back, use VoiceOver, switch apps and return. | Active field and action reachable, correct focus and spoken direction, no trapped page, one pending draft. |
| Foreground, lock, suspend and terminate | Start count-up and countdown with preparation, pause rest, lock before deadline, return before and after, force-close, reopen online/offline and change wall clock in a test environment. | Correct timer ID, no fabricated result, visible elapsed/uncertain state, no duplicate set, no retroactive foreground alert. Verify audio route, silent mode, vibration fallback and low power. |
| Isolated Push service and device | Grant by tap, deny, revoke, toggle offline, rotate key, delay schedule/cancel/ack, overlap focus events, restart worker, double-click a late notification and test multiple clients. | No renewed opt-out, explicit uncertain state, intended session or neutral destination, deduplicated visible alerts where possible. Record timestamps for schedule, provider acceptance, display and open separately. |
| Versioned PWA staging origin | Prime all routes online, enable offline, open unseen route, interrupt update with active draft, leave two versions open, reconnect and test rollback. Inspect MIME for sw.js, push-sw.js, manifest, audio and deep links. | Compatible readers preserve old and future data, no forced update during unsaved work and no broken cached route. Uncached media falls back clearly. |
| Browser storage stress | Test read-denied, low quota, invalid and future versions, browser eviction, two writers, duplicated import IDs, partial migrations, stale content fetch and repeat restore. | No false success, raw recovery before overwrite and explicit recovery limits if OS eviction deletes every copy. |
| Disposable database after approval | Clean and upgrade fixtures for all 16 migrations. Compare final policies, grants and search paths. Exercise anonymous, owner, other user, admin, demoted admin and service operations, private objects, drafts, merge reversal, concurrent publication and orphan cleanup. | Expected access matrix holds at SQL, HTTP and object layers. Old releases remain readable only as intended. No partial publication or shared-asset breakage. |
| Dispatcher staging harness | Simulate two workers, failed sends, stale claims, provider rejection, delayed acknowledgement and retries using a fake provider. | Jobs terminate or report uncertainty. Credentials stay isolated. Revisions cannot reorder. No unsafe retries after expiry. |

## Verification limits

No physical iOS/Android, standalone Safari, OS keyboard or assistive technology was available. No field Core Web Vitals, Lighthouse installation, production traces, live query plans, deployed security headers or actual offline eviction were observed. No existing credentials, accounts or site storage were used. There was no authenticated protected-route walkthrough, deployed Supabase access, Deno execution, applied migration, live RLS/Storage check, push registration or notification delivery, real video upload, remote content QA, production environment audit or adversarial testing. No actual older client binary, multi-device synchronization service, production backups or representative user histories were available. Athlete retention, training outcomes and the usefulness of proposed features require user research. These constraints are release checks, not evidence of failure.
