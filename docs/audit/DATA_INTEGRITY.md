# Workout data, identity and synchronization

Engineering annex to [the engineering audit](ENGINEERING_AUDIT.md) · Phase 0 · `3cd06a9`

**Release priority** — prevent startup from overwriting unreadable data, guard stale writes, and make save failures visible. A failed load or a second tab can affect the athlete's only copy. Preserve the ability to train locally without an account.

## What is actually stored

| Boundary | Data and control | Evidence |
| --- | --- | --- |
| Athlete | Zustand copies the full AppData document to one origin-local key, `calistrack.app.v1`. There is no athlete identity or account namespace. Another person using the same profile and origin can see, export or reset it. | `src/types/index.ts:251–264`, `src/services/storage.ts:10–56`, `src/store/useAppStore.ts:101–127` |
| Workout | A start snapshots targets, measurement type, template, program, skill and enrollment links. It rejects a second active session in the same store. Set IDs, timestamps, rest deadlines, owner IDs, warm-up and stopwatch state survive successful writes. Preview sessions bypass the ordinary finish history path. | `src/store/useAppStore.ts:258–357,512–590,654–790` |
| Unsaved input | Numeric drafts use sessionStorage by session ID. Difficulty, feeling and technique start as component state. Workout notes go to AppData. A saved set, a draft number and an unsaved rating have different recovery guarantees. | `src/pages/WorkoutPage.tsx:48–79,174–199,289–323` |
| Public content | Bundled exercises load with custom entries. A downloaded redirect map precedes the catalogue refresh. Public exercise and redirect caches are separate origin keys. Programs, availability states and skills load independently into memory. | `src/App.tsx:190–212`, `src/services/exerciseMerges.ts:133–150`, `src/services/globalContent.ts:92–120`, `src/services/managedPrograms.ts:73–82,143–200`, `src/services/skillDefinitions.ts:61–71`, `src/features/skills/registry.ts:9–42` |
| Accounts and cloud | Admin session tokens use sessionStorage. The SQL owner-scoped enrollment table exists, but no athlete client call to it was found. The managed program page writes Zustand directly. No workout upload, pull, merge, remote backup or athlete deletion flow was found. Admin sign-out leaves athlete data in place. | `src/services/supabase.ts:25–26,58–71,116–146`, `supabase/migrations/202608040001_managed_program_builder.sql:21–28,36–47`, `src/pages/ManagedProgramPage.tsx:65–106` |
| Push | With push enabled, the scheduling path sends a device token, completion ID, optional workout ID, time and language. Registration has separate subscription details. This is a distinct remote data lifecycle. | `src/services/backgroundNotifications.ts:42–52,70–89,116–133,254–266` |
| Portability | Settings explicitly selects AppData fields into readable JSON. This includes private notes and active timers, excluding admin tokens and the device token. Import asks to replace current data. File copies remain outside the app's control. | `src/pages/SettingsPage.tsx:77–110,398–437`, `src/locales/translations.ts:297–308` |

### Synchronization decision

Today two devices can each accumulate valid, independent histories. Restoring device A's file on B replaces B's local records after confirmation. There is no remote reconciliation, user-scoped conflict log or automatic recovery after site-data deletion. The local design has a strong privacy and offline benefit. It also makes backup clarity and same-origin write protection essential. State the storage location and last successful export in the product. Do not imply that an administrator login restores a personal account.

If cross-device continuity becomes a priority, begin with a dry-run backup comparison, stable session/set IDs and explicit conflict choices. For a future opt-in service, bind records to an authenticated athlete, use idempotent session writes and explicit revisions for edits/deletions, preserve both conflicting versions for review, and test owner isolation plus export and deletion. Replaying an identical upload must leave one workout. A reopened stale device must never silently resurrect a deleted one. Keep device-specific push registration outside portable preferences. This is an option, with new privacy, retention and operating costs.

## Evidence and confidence

The [replay harness](evidence/data-probes.cjs.txt) imports the repository's TypeScript modules in memory using the installed compiler, without Vite credentials. It substitutes a fresh Map for localStorage, disables fetch and calls store actions and selectors directly. [Captured output](evidence/data-probes.out.txt) is keyed to each finding. Each probe reproduces a transition, or a specific component of a finding, separately from the end-to-end browser audit. The exercise swap probe also supports ENG-03. No production histories, deployed schema, device quotas, network timings or failure frequencies were measured.

Run in PowerShell from the repository root with Node 24 and the existing dependencies.

```powershell
Get-Content -Raw docs/audit/evidence/data-probes.cjs.txt | node --input-type=commonjs
```

### Local storage scale

These are medians in Node 24.11.1 on this machine, seven samples per operation after two warm-ups. Each generated session has six exercises based on the starter templates, three sets per exercise and no free-text notes. Sizes are UTF-8 bytes of compact JSON. Save includes serialization and a Map assignment. Load includes parsing, normalization and migration. Browser disk I/O, quota accounting, React rendering, network caches and the second startup redirect pass are outside these timings.

| Synthetic sessions | Bytes | Save in ms | Load in ms |
| ---: | ---: | ---: | ---: |
| 0 | 234,842 | 0.31 | 0.35 |
| 100 | 709,329 | 1.30 | 7.29 |
| 500 | 2,607,133 | 5.21 | 34.58 |
| 1,000 | 4,979,529 | 10.68 | 67.18 |

The whole document is serialized on a note edit, rest transition and completed set (`src/store/useAppStore.ts:108–122,346–356,424–437,654–687`). Public exercises also enter the document after a subsequent save despite being discarded on hydration. Measure input latency and persistence failures on representative devices. Separate replaceable public cache data first. A transactional local store for sessions becomes worthwhile if real-device measurements or concurrent writes justify the migration cost.

## Findings

Complexity estimates use **S** for a localized change, **M** for a cross-module change or a new migration and **L** for a compatibility-sensitive change across multiple subsystems. Severity reflects user impact under the stated conditions. Confidence describes the evidence for the mechanism.

<a id="dat-01"></a>

### DAT-01 · A failed load can erase the only copy

**Persistence · Confirmed bug · Critical severity · High confidence**

- **Evidence and cause.** `src/services/storage.ts:11–32` returns the same seed for missing, unparseable, unsupported and migration-failed data. `src/App.tsx:59–61,197–200` then calls `src/store/useAppStore.ts:125–127`, which saves even an empty redirect pass. The probe loaded a synthetic future v16 document holding one session. The next saved document had zero. The malformed-data test at `src/services/storage.test.ts:37–41` checks a returned version alone.
- **Impact.** A stale build opening newer data, or a migration exception affecting one record, can replace history, goals, active work and enrollments without a user action if writes still work. The v16 case is a forward-compatibility simulation.
- **Remedy.** Return separate missing, ready, incompatible and recovery-required states. Allow seed initialization only on a genuinely absent key. Block every writer until a successful decode or an explicit reset. Offer raw export and a validated last-known-good copy. **Alternative** — release a smaller guard immediately that opens a recovery screen on any failed read.
- **Complexity M · Regression risk high.** Depends on a single hydration gate for startup effects and all mutation paths. **Accept when** invalid JSON, denied reads, failing migrations and newer versions leave original bytes unchanged after boot, redirects, focus and settings reconciliation. A clean installation must still initialize.

<a id="dat-02"></a>

### DAT-02 · Startup rewrites the AppData version to 14

**Migration contract · Confirmed bug · Medium severity · High confidence**

- **Evidence and cause.** `src/services/appSchema.ts:1` declares 15. `src/services/storage.ts:211–236` restores 15 after migration. `src/services/exerciseMerges.ts:4,163–175,204–207` assigns the merge RPC's client version 14 to the whole document. The startup store action persists it. The probe observed 15 then 14 with no redirects. `src/services/exerciseMerges.test.ts:69` expects 14 in isolation.
- **Impact.** Backups and disk claim an older format despite carrying v15 fields. Current attempts can survive this cycle. The evidence does not establish that the version change alone loses sessions.
- **Remedy.** Preserve the incoming document version on redirects and assign the current version only inside migration. Keep the RPC compatibility number independent. **Alternative** — return a patch for identity-bearing fields only.
- **Complexity S · Regression risk low.** Depends on separating RPC and document tests. **Accept when** v14 and v15 fixtures converge on v15 through two boots and export/import with empty and active redirect maps. Stage attempt IDs and the RPC payload remain stable.

<a id="dat-03"></a>

### DAT-03 · A stale tab can replace newer workouts

**Concurrent writes · Confirmed bug · Critical severity · High confidence**

- **Evidence and cause.** The one-time load in `src/App.tsx:59–61` and full writes in `src/store/useAppStore.ts:107–122,536–590,620–623` and `src/services/storage.ts:24–39` contain no revision check, writer coordination or conflict handling. Two simulated snapshots shared one key. After A finished a session, a theme change from B reduced saved history from one to zero.
- **Impact.** Another tab, including a backgrounded one resuming with stale state, can remove a completed session, restore an obsolete active workout or undo an import/reset. A [two-tab Chrome fixture](evidence/browser-probes.cjs.txt) also reproduced both effects. With rest paused in tab A, open Settings in B. Finish and save in A, then change language in B. History fell from one to zero and the active workout with paused rest returned after reloading A. This warrants Critical priority because the action can destroy the sole completed record without a conflict warning. Installed-device process scheduling remains unverified.
- **Remedy.** Serialize writers, re-read the latest revision inside the lock, and reject stale changes with reload or conflict recovery. Explicitly bind active-workout ownership and propagate reset/import epochs. A storage event alone cannot prevent a simultaneous write. **Alternative** — use transactional per-session persistence with a revision check and keep preferences independent.
- **Complexity L · Regression risk high.** Depends on DAT-01 and the common save boundary in DAT-04. **Accept when** two real tabs finishing, editing settings and resuming in either order retain exactly one completed session, with a visible conflict on competing edits. Verify that reset is respected by the older writer.

<a id="dat-04"></a>

### DAT-04 · The store announces completion before saving succeeds

**Write integrity · Confirmed bug · High severity · High confidence**

- **Evidence and cause.** `src/store/useAppStore.ts:346–357,536–590,641–644` publishes in-memory changes and success toasts before calling persist. `src/services/storage.ts:34–39` throws on failure. `src/pages/WorkoutPage.tsx:193–206` has no save-result branch. A simulated storage exception left one completed session and a success toast in memory, zero completed sessions and the active session on disk.
- **Impact.** A refresh can restore the previous checkpoint. Further unsaved sets or notes can disappear. The probe establishes the contradictory state, without asserting that the toast painted before the exception.
- **Remedy.** Stage a candidate document, commit once, then publish success. On failure keep recoverable input, visibly flag unsaved work, and offer retry plus export. Make finish idempotent by session ID. **Alternative** — journal pending changes separately with a durable commit marker.
- **Complexity M · Regression risk high.** Depends on DAT-01, consistent handling for page-level writes in `src/pages/ManagedProgramPage.tsx:44–50,76–77,90–106` and retry semantics. **Accept when** injected errors on set, finish and restore never produce a success state. Retrying twice creates one saved session and one progression credit.

<a id="dat-05"></a>

### DAT-05 · Backup validation permits duplicate sessions and incomplete state

**Import · Confirmed bug · High severity · High confidence**

- **Evidence and cause.** `src/services/storage.ts:11–22,44–52,145–150,202–215` checks the version, a few arrays and truthiness of settings before migrating a spread of the original data. `src/store/useAppStore.ts:609–618,641–644` merges imported fields and mutates sessions by ID. Two supplied sessions with the same ID passed the decoder. Deleting one removed both.
- **Impact.** A duplicated or manually combined backup can inflate counts, alias edits or leave a restored active workout pointing outside its exercises. Functions and UI state should never be populated from the file.
- **Remedy.** Decode into an allowlisted data shape. Check bounded sizes, ID uniqueness, statuses, numeric units, dates and references after version-specific normalization. Preserve missing historical references as explicitly unresolved. Stage a diff, create a recoverable pre-import snapshot and commit as one operation. **Alternative** — reject ambiguous backups with a path-specific error and offer a separate repair preview.
- **Complexity M · Regression risk high.** Depends on DAT-01, DAT-04 and historical fixtures. **Accept when** duplicate and colliding active/completed IDs, invalid indices, impossible units and reserved keys leave current data intact. Legitimate legacy logs, fractional reps, repeated attempts and notes survive a round trip.

<a id="dat-06"></a>

### DAT-06 · A late catalogue response can undo a personal edit

**Asynchronous state · Confirmed bug · High severity · High confidence**

- **Evidence and cause.** `src/App.tsx:190–212` passes the then-current exercises to `src/services/globalContent.ts:92–119` and installs its entire result via `src/store/useAppStore.ts:124–136`. Those functions merge a captured personal list. The probe started a load, added a custom exercise, then installed the older result. The exercise was present on disk until the next settings write, when it disappeared.
- **Impact.** Slow startup or a language switch during creation, editing, deletion, reset or restore can silently undo personal changes. An existing program can then reference missing data.
- **Remedy.** Store personal exercises independently. Fetch only shared records and derive the rendered catalogue from the latest personal state and the latest valid public generation. **Alternative** — rebase each successful response against current personal records inside the setter and ignore out-of-order responses.
- **Complexity M · Regression risk medium.** Depends on the identity contract in DAT-07 for collision handling. **Accept when** delayed responses delivered in reverse order across edit, delete, import, reset and locale changes preserve the final intended personal list after reload.

<a id="dat-07"></a>

### DAT-07 · Redirected identities do not agree across screens

**Exercise identity · Confirmed bug · High severity · High confidence**

- **Evidence and cause.** `src/services/exerciseMerges.ts:80–87,111–130,181–219` maps retired UUIDs, runtime IDs and stable keys to a target **stable key**. `src/data/exercises.ts:366,399` and `src/services/globalContent.ts:56–63,92–98` use runtime IDs of the form `builtin-<key>`. The latter rebuilds the complete built-in base after filtering redirected records elsewhere. A synthetic redirect between two real same-family keys returned `handstand-push-up-negative` in history, no exact runtime match, and a retired built-in reappeared after catalogue merge. The PR selector attributed the result to the retired row in that fixture.
- **Impact.** `src/pages/WorkoutPage.tsx:211–215,430–445` and `src/pages/HistoryDetailPage.tsx:55–66` can show an unavailable exercise. `src/pages/ProgramEditorPage.tsx:422`, `src/pages/ManagedProgramPage.tsx:55–60`, `src/pages/GoalsPage.tsx:79–103` and `src/utils/workoutExperience.ts:30–87` can disagree about the same movement. Exact-key compilation in `src/features/programs/managedProgram.ts:365–425` and validation in `src/features/skills/skillEngine.ts:230–252` also need redirect handling. Sets themselves survived this probe.
- **Remedy.** Build a single index from the complete effective catalogue. Normalize all public aliases to one canonical identity and keep private IDs separate. Resolve against the target first, exclude retired rows from selection and preserve original performance IDs, measurement and labels. Restrict name/alias matching in `src/utils/exerciseLocalization.ts:13–38` to unambiguous legacy recovery. Record reversible mappings for templates and goals as well as sessions. **Alternative** — preserve all original IDs and resolve on read, including historical redirects no longer returned by the server.
- **Complexity L · Regression risk high.** Depends on DAT-01, DAT-02, catalogue publication semantics and a tested rollback map. **Accept when** source UUID, bare key, runtime ID and target ID agree in history, active exercise, replacement options, skills, enrollment, goals and PRs across two reloads, chained redirects, rollback and cached offline use. Distinct private exercises with equal labels stay distinct.

<a id="dat-08"></a>

### DAT-08 · Personal records omit repeated rows and can change units

**Analytics · Confirmed bug · High severity · High confidence**

- **Evidence and cause.** `src/utils/stats.ts:20–77` selects the first matching exercise per session, aggregates using each recorded type and labels results with the current exercise type. `src/utils/progressExercises.ts:68–106` visits all rows but groups solely by canonical key. The harness gave one session two rows of five and twelve reps. The first path returned best 5 and total 5, the second a best of 12. A second case labeled a historical 30-rep result as duration after a unit change. The custom editor preserves the ID when changing type in `src/pages/ExercisesPage.tsx:216–225,259–266,286–310`.
- **Impact.** Dashboard records and Progress can understate or mislabel performance (`src/pages/DashboardPage.tsx:50,197–209`, `src/pages/ProgressPage.tsx:116–142`). Duplicates are supported as a warning in `src/features/programs/managedProgram.ts:324–326`. A merge can also create repeated identities.
- **Remedy.** Collect every eligible completed set once per session, canonical identity and recorded unit. Define how partial and skipped exercises count. Derive previous, best and chart points from the same series. Keep reps, seconds, and added kilograms separate, including the rep count for weighted bests. **Alternative** — prevent in-place unit changes on referenced exercises and fork the exercise, while grouping existing history by recorded type.
- **Complexity M · Regression risk high.** Depends on DAT-07 and agreed metric definitions. **Accept when** the fixture returns 12 best and 17 total across all relevant views, reversing row order has no effect, and changing an exercise to duration never produces a duration record from reps. Check half reps and equal weights with different reps.

<a id="dat-09"></a>

### DAT-09 · Goals accept incompatible evidence

**Goal integrity · Confirmed bug · Medium severity · High confidence**

- **Evidence and cause.** `src/pages/GoalsPage.tsx:25–55,79–106,188–218,238–252` presents all exercises for all nonweekly types. Generic `best` becomes the value of a reps, duration or first-skill goal. There is no skill or assessment key in `src/types/index.ts:238–250`. Zero added weight is allowed but the percentage is always zero for a zero target. The deletion guard in `src/store/useAppStore.ts:137–153` omits goals. The probe retained a goal after deleting its sole exercise.
- **Impact.** Five reps can satisfy a five-second time goal, a first-skill goal can complete without a skill assessment, and eligible zero-load work can never complete a weighted goal. Orphan goals have no evidence source.
- **Remedy.** Match the picker and evaluator to the goal's unit. Use an actual skill/level event for mastery. Require reps and weight from the same completed set and handle zero load explicitly. Block deletion of a referenced exercise or offer reassignment. **Alternative** — temporarily limit new goals to supported types and flag existing ambiguous ones for review.
- **Complexity M · Regression risk medium.** Depends on DAT-07, DAT-08 and a legacy goal policy. **Accept when** incompatible exercises cannot be chosen, no weight/reps pair is assembled from separate sets, zero load has a defined outcome, the configured assessment unlocks the matching goal, and no deletion silently breaks a goal.

<a id="dat-10"></a>

### DAT-10 · Editing or deleting history leaves credited progress behind

**History and derived state · Confirmed architectural weakness · High severity · High confidence**

- **Evidence and cause.** Finish writes session history, skill assessments and enrollment aggregates in `src/store/useAppStore.ts:536–590,883–931`. The edit and delete paths at lines 609–619 change only the session list. `src/pages/HistoryDetailPage.tsx:73–99,144–165` exposes both actions. `src/features/programs/managedProgramProgress.ts:112–125` unions stored keys with session evidence. A fully successful starter workout was still marked `met` after deletion left zero sessions.
- **Impact.** Readiness, unlocks, stored technique assessments and live performance can contradict one another. `src/features/skills/performance.ts:45–81` reads two sources. Deleting a session can leave its measured assessment and session ID in the backup. Retaining an earned unlock may be intentional. Retaining outdated evidence without explanation is the defect.
- **Remedy.** Recompute affected performance evidence on corrections and deletions from saved prescriptions and session IDs. Keep explicit user decisions and earned unlocks separate where policy requires permanence. Explain the effect before deletion and preserve opaque legacy credits without fabricating sets. **Alternative** — mark previously credited evidence as withdrawn and offer recalculation before changing progression.
- **Complexity L · Regression risk high.** Depends on DAT-07, DAT-11, versioned scoring and a retention decision. **Accept when** editing below target and deleting the sole supporting session updates or explicitly qualifies every affected view. Other valid attempts, independent skill credits and user decisions survive. A deleted measurement cannot silently return on import of the new export.

<a id="dat-11"></a>

### DAT-11 · An enrollment can silently follow a different definition

**Program versioning · Confirmed architectural weakness · High severity · High confidence**

- **Evidence and cause.** `src/services/managedPrograms.ts:49–82,94–117,163–199,216–223` resolves current public records by stable key. The database draft version advances independently of the JSON definition in `supabase/migrations/202608040002_builtin_content_overrides.sql:73–75`. The builder loads and saves that definition and checks removed built-in week keys only in `src/pages/admin/AdminProgramBuilderPage.tsx:331–367`. `src/pages/ManagedProgramPage.tsx:33–56,65–85` looks up an enrollment by key, normalizes and persists progress and compiles from the selected definition. The session version comes from the JSON at `src/features/programs/managedProgram.ts:431–440`.
- **Impact.** In the probe a v2 session credited a v1 enrollment through `src/store/useAppStore.ts:545–586`. Replaying the session from the original enrollment rejected that credit in `src/features/programs/managedProgramProgress.ts:86–95`. Lines 112–116 and 169–172 can normalize a missing current week to the first week. A server-only program can be unavailable offline, while a built-in override can fall back to the bundled version. No live publication was performed.
- **Remedy.** Pin the authoritative published version, source and content fingerprint at enrollment, using an immutable local prescription snapshot when availability permits. Compare the session's version, enrollment and attempt before credit. Keep prior history readable, and pause changed definitions until an explicit mapping or opt-in upgrade. **Alternative** — stop new launches on version uncertainty while recording completed work with original provenance.
- **Complexity L · Regression risk high.** Depends on DAT-01, compatibility fixtures, server publication semantics, and distinguishing failed fetch from removal. **Accept when** changing a workout key, removing a stage, changing targets under a reused JSON version, withdrawing a program, repeating a stage and resuming offline cannot move the current attempt implicitly. Finish and replay produce identical evidence. Existing users retain historical links. See TRN-03 for the repeat-stage skip action.

<a id="dat-12"></a>

### DAT-12 · The first workout for a missing managed skill cannot finish

**Offline recovery · Confirmed bug · High severity · High confidence**

- **Evidence and cause.** `src/pages/SkillLevelPage.tsx:29,59–61` can start before skill progress has been persisted. On a failed skill fetch, `src/services/skillDefinitions.ts:61–71` returns an empty list, installed by `src/App.tsx:190–192`. `src/features/skills/registry.ts:23–46` rebuilds a built-in-only registry and throws for an unknown skill. `src/store/useAppStore.ts:536–544,883–891` requests defaults inside the same state update as history insertion. The probe started a first synthetic managed assessment, logged a set, removed the managed records, rehydrated and finished. The action threw `Unknown skill`, left an active session and recorded no history.
- **Impact.** An interrupted workout can become impossible to save offline or after withdrawal of the definition. Existing progress can take a different branch. The failed probe retained the active work.
- **Remedy.** Persist performance independently from optional scoring. Snapshot the compatible skill version and evidence rules at start. Defer unresolved credit with a visible state, then reconcile once by session ID when the matching definition is available. **Alternative** — create initial progress at start and use a recovery finish path for already-active legacy workouts.
- **Complexity M · Regression risk high.** Depends on DAT-04, DAT-10 and a version check for skill definitions. **Accept when** removing, delaying or replacing a managed skill during a first workout or assessment still saves exactly one session offline. Reload and later reconnection cannot double-credit or unlock a different level.

<a id="dat-13"></a>

### DAT-13 · A backup can lose exercise labels while retaining sets

**Portability · Confirmed bug · Medium severity · High confidence**

- **Evidence and cause.** `src/pages/SettingsPage.tsx:77–102` exports the current exercise catalogue. `src/services/storage.ts:87–94,107–130,178–184` rebuilds from built-ins and custom entries only. `src/types/index.ts:150–164` does not store a historical display name in each exercise session. `src/utils/progressExercises.ts:68–74` omits unresolved items. A round trip of one global-only exercise on a clean fixture kept its set but no catalogue row or Progress summary.
- **Impact.** Restoring offline, after unpublication, or after an ordinary same-language import without a new catalogue load can leave an exercise unrecognizable. Local enrollments likewise do not contain full remote definitions. Existing data may become recognizable again when the corresponding public catalogue is available.
- **Remedy.** Include a minimal historical identity record for each referenced exercise, containing source, aliases, original unit and a display label. Resolve it as historical information only and preserve inactive status. Report unresolved references before import and let unknown exercises appear in history and typed summaries. **Alternative** — supply a read-only fallback list with the export and a guided remapping step. Never republish stale media from an imported backup.
- **Complexity M · Regression risk medium.** Depends on DAT-05, DAT-07 and historical display policy. **Accept when** restoring to a clean offline origin shows the same readable sessions, units, names, set counts and PRs without server access. Reconnection must enrich existing identities without duplicating a PR.

<a id="dat-14"></a>

### DAT-14 · Reset leaves device notification registration separate

**Privacy and lifecycle · Confirmed architectural weakness · Medium severity · High confidence for local state**

- **Evidence and cause.** The reset confirmation in `src/locales/translations.ts:302–307` names local training data. `src/pages/SettingsPage.tsx:431–437` calls `src/store/useAppStore.ts:645–653` and `src/services/storage.ts:54–56`. Only AppData is removed. The synthetic push key remained after reset. Reset does not call the distinct unsubscribe/disable path in `src/services/backgroundNotifications.ts:226–251`. Reconciliation in `src/App.tsx:169–189` can copy an enabled registration back into preferences.
- **Impact.** A shared-device user may expect a complete disconnection. Reset can leave registration and outstanding reminders outside the cleared data. Actual delivery after reset and backend retention were not tested. Admin account deletion is also outside this local control.
- **Remedy.** Distinguish local workout reset, disconnecting this device, and an administrator account request. Offer explicit notification cancellation, server disable and browser unsubscribe with a visible retry on failure. Keep the identifier until the pending cleanup can complete. **Alternative** — narrow the reset label and show a separate disconnect control with concrete state.
- **Complexity M · Regression risk medium.** Depends on the push cleanup protocol in [the backend review](BACKEND_REVIEW.md), SEC-11 and SEC-12. **Accept when** users can see what remains, a completed disconnect stays off after resume, and an offline attempt reports pending cleanup. Export must continue to exclude tokens, and a local reset must never mutate public content.

## Compatibility and rollout checks

1. **Preserve current safeguards.** `src/services/storage.test.ts:10–36,43–107` protects half reps, legacy custom IDs, first-attempt migration, linked front-lever repair and detached templates. `src/store/useAppStore.test.ts:35–63,145–163,251–266,393–435` exercises active recovery, timer ownership and replacement history. Keep these while testing the combined startup path.
2. **Before any schema increase**, test fixtures from versions 1 through 15, a simulated newer document, corrupt nested data, duplicate IDs, and a store read failure. Compare IDs, per-unit sets, timestamps, notes, previously earned unlocks, enrollments and attempt membership before and after two migrations. A migration error must leave an exportable original.
3. **Before cutover**, compare old and proposed projections locally on identical synthetic histories. Explain every changed PR or readiness result. Test B editing after A finishes, a service worker replacing the app while an older tab is open, and two independent devices with conflicting exports. Do not automatically combine ambiguous records.
4. **Rollback must preserve new writes.** Keep the last readable document and an explicit revision marker until the candidate passes verification. A rollback client must refuse to write a newer format. Allow read-only export if there is no tested backwards projection. A previous binary with the DAT-01 behavior is unsafe as a fallback for a new-format document.
