# Target architecture and implementation roadmap

[Audit index](EXECUTIVE_SUMMARY.md) · [Prioritized register](FINDINGS.md) · [Release tests](TESTING_AND_RELIABILITY_AUDIT.md)

**Planning only.** No phase is authorized for implementation. The sequence protects the only copy of each log first. Small independent repairs can ship separately after approval. Do not hold an urgent save, session or authorization fix for a larger redesign. Effort estimates indicate localized work (S), coordinated changes across modules (M) and multiple releases with compatibility testing (L). They exclude waiting for device access and product validation.

## Recommended target architecture

```mermaid
flowchart TB
  Screen["Athlete screens and accessible controls"] --> Command["Session and plan actions"]
  Screen --> Query["Typed read models"]
  Admin["Guarded editor and isolated QA"] --> Publish["Version-checked publish and merge"]
  Publish --> Catalog["Validated published catalogue and redirects"]
  Catalog --> Compile["Compile immutable prescription snapshot"]
  Compile --> Command
  Command --> Commit["Validate expected revision and commit"]
  Commit --> Local[("Device record store and recovery copy")]
  Local --> Query
  Query --> Evidence["Records, goals, skill evidence and stage readiness"]
  Evidence --> Screen
  Commit --> Effects["After commit · UI feedback and timer jobs"]
  Effects --> Alert["Device consent and versioned delivery"]
  Local --> Backup["Validated local export and restore staging"]
  Backup --> Commit
```

### Decisions to reconsider

1. **Persisted truth.** Keep Zustand as the view and action facade. Move all mutations through a single writer that owns decode state, expected revision, reset/import generation, recoverable failure and commit acknowledgement. Never label memory-only work saved. Use distinct states for absent, compatible, migration-needed, corrupt, future and inaccessible data. Provide raw export for every readable failure. Guard startup, normalization effects and focus handlers as strictly as set completion.
2. **Storage change only with a measured benefit.** Initially retain the existing key and compatible reader. Serialize writers and check the latest revision *inside* the protected write. Notify other views after commit. A storage event or a read followed by an unlocked write is insufficient. If a browser lacks a proven coordination mechanism, block ambiguous writes or retain an independent recovery branch. Evaluate IndexedDB transactions for a per-session store when browser profiling or concurrency requirements justify the conversion. It adds migration, async startup, quota, index and rollback costs. Do not maintain two independent live stores.
3. **Older clients.** An already-loaded unpatched tab cannot be made to honor a new lock. Ship the guard reader first, keep schema readable, ask for old windows to close at a safe point, and keep a protected recovery snapshot out of reach of old writers. Before a new format, copy and verify records in a separate namespace. Detect legacy writes since cutover and offer comparison. Never reopen a newer document with an old seed-on-error writer.
4. **Recorded facts and current interpretation.** Preserve immutable session, set and row IDs, as-recorded exercise identifier, unit, display label, original target, version/attempt and replacement provenance. Maintain a canonical read index that resolves stable keys, IDs and UUIDs once, detects cycles and retains unresolved labels. A correction should record intent and recalculate attributable views. Keep established awards and explain reviewed discrepancies. A changed display name must never convert old reps into seconds.
5. **Publication and evaluation.** Separate editable drafts, disposable QA and released snapshots. Pin the plan and rule used at enrollment and attempts. A shared evaluator consumes typed evidence, with separate outputs for attendance, planned work, skill qualification and user-selected advancement. Preserve historical policy versions. Never infer reported effort from a default or skipped movement.
6. **Lifecycle.** Views display absolute timers. A session owner validates timer revision, session, row, measurement and ordinal before any commit. Remount and focus reconcile an interrupted result. Separate user opt-in from capability and remote status. Send alerts after commit with cancellation, deadline checks and bounded deduplication.
7. **Trust boundaries.** Keep optional Supabase content, server-authorized versioned publishing and isolated device registration. Validate inputs again at the server, scope privileged routines, privatize drafts and model shared files explicitly. An athlete cloud service would be a separate opt-in boundary with accounts, revisions, deletion and ownership. It is unnecessary for the first seven phases.

## Parallel quick wins after approval

| Small deliverable | Guardrail and reason |
|---|---|
| QA-01 and a reproducible test fixture | Keep a disabled-provider test. Never add real credentials to make CI green. |
| DAT-02 and the DAT-01 write stop | Separate document and RPC versions only after failed reads are write-protected. Test two launches before shipping. |
| ENG-01 and ENG-02 | Stabilize the history selector, reject empty launches and expose safe recovery. Test a previously stuck record, not only new programs. |
| ENG-03 and TRN-01 containment | Stop an old timer before swapping. Until eligibility is precise, make unsupported substitutions practice-only with explicit consent. Avoid revoking existing awards. |
| SEC-05/11 and ENG-10 containment | Ignore late auth responses, respect persisted opt-out and restrict development exposure. Review paired Router updates separately from Vite and other tools. |
| UX-02/05, TRN-09 | Constrain the tablet runner, correct high-use contrast, require a valid weekly target. Preserve existing preferences pending user review. |
| TRN-05/06, UX-10 | Remove unsupported coaching or version promises while full evidence and revision views are being built. Keep manual continue and original content available. |

## Delivery sequence

### Phase 1 · Preserve data and close trust gaps

**L overall · High regression risk · two independently releasable tracks.** Goal — no routine action can erase a saved workout, restore an old session, expose a private draft or undo logout.

**1A. Local write safety.** DAT-01–06/13, QA-01/02, OPP-01. Start with the regression fixtures and fail-closed hydration. Introduce validated commits, stale-writer detection and a staged restore with raw backup. Include late catalogue installation, import and reset epochs. Files — `src/services/storage.ts`, `src/services/appSchema.ts`, `src/services/exerciseMerges.ts`, `src/store/useAppStore.ts`, `src/App.tsx` and `src/pages/SettingsPage.tsx`.

- Dependencies and migration — Capture representative v1–15, synthetic v16 and broken records. Keep the current format readable first. Preserve all timestamps, IDs, PR inputs, links, custom rows, attempts and unresolved references. Never auto-restore over a current writer.
- Test and deploy — Run failure injection, two actual browser tabs, delayed hydration, quota, concurrent preference changes, interrupted import and two-boot comparisons. Release the guard independently. Require tested last-known-good export before enabling new-format writes.
- Rollback and done — Disable the new writer or revert to a compatible guard build with read-only export. Retain newer revisions and any competing legacy copy. Done when both critical browser cases preserve recoverable data, a rejected write displays retry and every successful save survives reload exactly once.

**1B. Security and operational containment.** SEC-01/03–06/08/10–13/15, DAT-14 and ENG-10. Start with logout generation checks, consent, advisory patches and restricted destructive media operations. Verify live-equivalent grants in staging. Prevent writes to unresolved merge targets, direct deletion of shared files and accidental publication of incomplete metadata. Defer any merge dependent on unresolved identity to Phase 3. Files — `src/services/supabase.ts`, `src/services/backgroundNotifications.ts`, `src/pages/admin/`, `supabase/functions/`, future additive `supabase/migrations/`, package manifests and deployment runbook.

- Dependencies and migration — Independent of 1A except local reset coordination. Inventory grants, provider scope, retained objects and duplicate paths. Copy and verify private assets before switching reads. Restrict unused enrollment operations without deleting rows. Use additive authenticated endpoints, explicit privileges and revocable device credentials.
- Test and deploy — Separate build-tool and browser dependency patches. Exercise stale refresh/logout, owner matrix, denied draft reads, stale edit conflicts, failed uploads, bounds and opt-out. Deploy server compatibility before clients. Keep public previews isolated from live writes.
- Rollback and done — Restrict unsafe actions while reverting to a secure compatible client or policy. Never roll back to public draft exposure. Keep originals for reference reconciliation. Done when the permission matrix passes, no late session restoration or automatic opt-in occurs, uncontrolled merge/delete operations are unavailable and high advisories have documented resolution.

### Phase 2 · Make the active workout reliable

**M to L · High risk.** ENG-01–05/08/09, UX-02, SEC-07, DAT-12, TRN-01/08/15. Restore the actual exercise after interruption, remove crash loops and prevent false credit. Permit completion of valid logged work even when the original skill definition is unavailable, with evaluation explicitly pending.

- Dependencies and scope — Start independent route, tablet and template fixes once regression cases exist. Commit changes depend on 1A. Device delivery depends on 1B. Touch `src/pages/WorkoutPage.tsx`, `src/pages/SkillHistoryPage.tsx`, `src/pages/ProgramEditorPage.tsx`, `src/layouts/AppLayout.tsx`, `src/App.tsx`, `src/store/useAppStore.ts`, `src/components/PwaUpdatePrompt.tsx`, `public/push-sw.js` and the two rest functions.
- Migration and deployment — Treat legacy timer identity as uncertain on mismatch. Keep recoverable active sessions. Add optional timer revisions and terminal handling to jobs before enabling the new sender. Roll out route fixes, session changes and dispatch changes separately. Keep visual timers functional without network.
- Testing — Empty/invalid template, offline skill completion, stale link, countdown swap, pause/reset/skip, double tap, actual Back, closed tab, updated app and physical foreground/lock. Verify signed-out QA suppression, failed subscription cleanup and the four tablet cases.
- Rollback and done — Disable automatic countdown commits or new delivery while keeping manual logging and current snapshots. Do not replay expired jobs. Done when a session survives interruptions, every credited result belongs to the intended movement, no unsupported assessment earns credit, history loads after save, and foreground-only mode remains usable.

### Phase 3 · Stabilize identity, history and publication

**L · High risk.** DAT-07–12, SEC-02–04/09/10/13/14, ENG-06/07 and UX-10/11. Give each historical fact a stable meaning across content edits and versions. This is the permanent resolution of Phase 1 containment.

- Dependencies and scope — Protected writer and release gates first. Introduce a shared resolver and typed projection, then version/attempt snapshots and distinct QA/draft/public registries. Change `src/services/globalContent.ts`, `src/services/exerciseMerges.ts`, `src/services/managedPrograms.ts`, `src/services/skillDefinitions.ts`, `src/features/skills/registry.ts`, `src/utils/`, admin builders and additive SQL. Split admin and published projections before changing skill draft lifecycle.
- Migration and deployment — Build shadow projections for historical keys and releases. Preserve original IDs and labels, mark missing source versions unknown and compare old/new results. Keep reviewable before-images and asset references. Backfill only verified mappings. Release client readers, server contracts, then editors and finally enable reversible merges.
- Testing — Multi-hop, rollback, ambiguous alias, custom collision, repeated row, unit change, renamed movement, changed day key, old grant, v1 enrollment/v2 release, edit and delete, stale preview and failed second writes. Compare PRs, attempt membership and skill evidence before cutover.
- Rollback and done — Disable new projections and mutating endpoints independently. Restore previous validated projection without replacing later workouts. Reverse a merge only after revision checks, retaining audit records. Done when all screens agree on grouped IDs and units, missing records stay visible, enrollment replay is deterministic and published readers never receive an admin draft.

### Phase 4 · Redesign training and program flows

**M to L · Medium to high risk.** UX-01/03/04/08, TRN-02/03/04/07/08, OPP-02–05. Make the next workout, expected effort and actual result clear.

- Dependencies and scope — Use stable sessions, current attempts and typed targets from Phases 2–3. Redesign `src/pages/DashboardPage.tsx`, `src/pages/ProgramsPage.tsx`, `src/pages/ManagedProgramPage.tsx`, `src/pages/WorkoutPage.tsx`, `src/features/onboarding/` and replacement/preview sheets. Ship Home, runner and summary as three changes. Hold advanced recommendations for Phase 7.
- Migration and deployment — Optional primary plan preference only, without auto-enrollment. Add per-side and replacement metadata to new snapshots. Treat missing older observations as unknown. Offer the redesigned runner to new sessions first and checkpoint before any UI switch.
- Testing — Managed-only, personal-only, skills-only and overlapping plans. Complete the 16-set fixture, repeated stage Skip, partial day, missed day, copied weighted set and skill assessment. Compare touches, vertical scroll and errors in both locales and with the keyboard.
- Rollback and done — Keep prior presentation on the same validated action contracts. Do not revert outcome checks. Done when an athlete can start the intended plan, repeat a result in two deliberate actions, identify rest controls and explain exactly what qualified after save.

### Phase 5 · Standardize accessible design and editorial feedback

**M · Medium risk.** UX-05–10 and TRN-13. Reachable controls, predictable settings, complete localization and consistent admin status.

- Dependencies and scope — Apply urgent contrast and focus corrections earlier. Consolidate shared roles after Phase 4 layouts stabilize. Work in `src/index.css`, `tailwind.config.js`, `src/components/`, `src/locales/translations.ts`, Settings, Goals, Library, editors and `src/data/exercises.ts`. Prioritize starter movements for reviewed coaching content.
- Migration and deployment — No required athlete data migration. Keep names entered by users, avoid changing stable keys during translation, version content updates. Release component by component with paired locale snapshots.
- Testing — Geometry, visual comparison, mixed numbers/units, theme persistence, focus and Escape, VoiceOver, large text, reduced motion, keyboard and authenticated admin review. Verify clips and media failures.
- Rollback and done — Revert individual styles or content revisions without undoing save safety. Done when high-use screens pass contrast and reachability criteria, settings match after reload and bilingual reviewers approve all critical paths.

### Phase 6 · Improve performance where measured

**M · Medium risk.** ENG-11, with ENG-06/07 and QA-02. Keep large histories responsive without sacrificing offline availability.

- Dependencies and scope — Use Phase 3's stable identities and the [baseline](ENGINEERING_AUDIT.md). Profile clock ticks, history queries, Exercise results and chart loading on reference phones. Narrow selectors, isolate clocks, index comparable sessions, limit initial results and trim remote projections. Files — `src/pages/WorkoutPage.tsx`, `src/pages/ExercisesPage.tsx`, `src/pages/HistoryPage.tsx`, `src/pages/ProgressPage.tsx`, `src/services/globalContent.ts` and `vite.config.ts`.
- Migration and deployment — No format change for view optimizations. Rebuild derived indexes from source. Require separate staged copy, dual-read checks and quota headroom before considering transactional storage migration. Preserve offline assets across worker upgrade.
- Testing — Compare same build mode, device and dataset at 0/100/500/1,000 sessions. Collect render counts, interaction and commit latency, search shifts, worker install bytes, cold/warm loads, heap after repeated navigation and database plans. Set budgets from reference devices before changing cache strategy.
- Rollback and done — Switch back to verified selectors or prior cache manifest while retaining corrected identities. Done when ticks avoid history scans, measured target interactions improve, the typed output matches and core offline flows stay green.

### Phase 7 · Make recommendations defensible

**L · High risk.** TRN-01–15, DAT-08–11, OPP-06–09. Explain decisions and keep progression within the evidence.

- Dependencies and scope — Stable, replayable facts and reviewed program intent. Implement the evaluator in `src/features/programs/managedProgramProgress.ts`, `src/features/programs/managedProgression.ts`, `src/features/skills/skillEngine.ts` and `src/utils/` with linked results in Home, Progress, Goals and Skill levels. Keep immediate safeguards from Phase 2. Curate equipment and substitutions before ranking them.
- Migration and deployment — Store a version for new decisions. Preserve older awards, flag discrepancies and offer review. Never manufacture RIR, technique, per-side counts or missing loads. Compare a shadow evaluator before enabling suggestions by program. First show counts and explanations, then optional next-session suggestions.
- Testing — All 84 authored days, 16 skill levels, 144 per-side rows, invalid/missing observations, all-skipped, modified and mixed-unit fixtures. Check weighted records, repeated attempts and manual overrides. Review with a calisthenics specialist and bilingual athletes.
- Rollback and done — Turn off suggestions and retain raw evidence and prior decisions. Done when every award and recommendation cites qualifying work or explains uncertainty, a user can decline changes, and training logic and charts agree on comparable sets.

### Phase 8 · Optional capabilities, each with its own decision

**S to L · Low to high risk by option.** OPP-10 and deferred candidates. Reduce friction across visits only where users demonstrate a need.

- Dependencies and scope — Require demand, measured value and a named support owner. Start with calendar export or a backup comparison in Settings. Evaluate reminders after consent/delivery tests. Consider athlete sync, native HealthKit, Watch or AI separately using the [opportunity gates](PRODUCT_OPPORTUNITIES.md). No platform change is presumed.
- Migration and deployment — Calendar export requires none. For any cloud pilot, add isolated owner-scoped data, explicit export/delete, idempotent writes, revision conflicts and deletion records. Import only by consent. Keep local use available. Ship separately with a limited opt-in cohort.
- Testing — Duplicate uploads, two devices editing the same set, stale deletion, withdrawn permission, offline queues, export, disconnect, deletion and rollback. Require physical platform and privacy checks for any native feature. Verify model output against deterministic evidence if ever used.
- Rollback and done — Disable optional connections independently, stop jobs, give a local copy and honor deletion. Done when a pilot demonstrably improves a chosen user task with no data divergence, hidden collection or dependency on continued subscription. Otherwise stop the pilot.

## Release rule for every phase

Record the exact client, worker, document and backend revisions. Test both an empty installation and an upgrade from existing data. Compare identities, repetitions including halves, durations, weights, timestamps, notes, PR evidence, enrolled release keys and attempt counts. Block promotion on any unexplained mismatch, silent write failure, privilege regression or inability to recover from the preceding version. Deployment and migration actions require later authorization.

