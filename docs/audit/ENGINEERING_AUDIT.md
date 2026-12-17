# Engineering audit

[Audit index](EXECUTIVE_SUMMARY.md) · [Architecture](CURRENT_ARCHITECTURE.md) · [Tests and device checklist](TESTING_AND_RELIABILITY_AUDIT.md)

**Release position.** Guard existing data before changing progression, replacing storage or adding more ways to write it. The most dangerous interactions occur across modules that work in isolation. Application startup can discard an unreadable record, a second writer can undo a save, and a new prescription can inherit an old timer. Browser reproductions used only isolated records.

## The finding register

The following two annexes are part of this register. Each includes impact, evidence, alternatives, dependencies, acceptance and regression risks. The [training register](TRAINING_REVIEW.md) covers outcome semantics and the [screen register](PRODUCT_AND_UX_AUDIT.md) covers interaction defects.

| Area | Findings and decision |
|---|---|
| [Data durability, backup and conflict resolution](DATA_INTEGRITY.md) | DAT-01–06. Quarantine incompatible data, stop initialization writes, separate version domains, commit before success, detect concurrent edits and validate a staged restore. No athlete cloud merge currently exists. |
| [Identity, historical attribution and enrollment](DATA_INTEGRITY.md) | DAT-07–14. Preserve recorded identity and units, resolve aliases at read time, consider every occurrence, retain release snapshots, reconcile derived state and explain reset scope. |
| [Policies, authentication and privacy](BACKEND_REVIEW.md) | SEC-01, 05–08, 11–12. Private drafts, correct logout, defensible device ownership and opt-out, explicit grants, bounded retention. RLS declarations alone cannot establish deployed access. |
| [Content safety and release operations](BACKEND_REVIEW.md) | SEC-02–04, 09–10, 13–15. Separate preview from release, prevent irreversible merges and shared file deletion, preserve translations, validate atomic publication, make releases reproducible. |

Headings below give ID and category. The line under each heading gives classification, severity, confidence, implementation complexity and regression risk in order. “Confirmed” covers a deterministic code path or reproduced behavior. It makes no claim about incidence in production.

<a id="eng-01"></a>

### ENG-01 · Skill History render loop

**Confirmed bug · High · High · Small · Low**

Evidence and cause — `src/pages/SkillHistoryPage.tsx:5` filters inside a Zustand selector. Each snapshot has a new array reference even if the backing sessions have not changed. Both direct navigation and a saved Front Lever workout hit [React error 185](https://react.dev/errors/185) in Chrome. The mounted test reported an uncached snapshot and update depth error ([probe lines 35–36](evidence/training-probes.out.txt)). `src/pages/WorkoutPage.tsx:193–206` routes there on save. [Crash screen](screens/03-skill-history.png).

Impact — The athlete gets a refresh loop immediately after finishing. The tested session remained in general History. `src/components/ErrorBoundary.tsx:5–23` offers only reload and cannot itself verify that a write succeeded.

Repair — Subscribe to the stable source array, derive filtered rows outside the selector as in `src/pages/HistoryPage.tsx:8–12`, and give the boundary a safe exit and conditional save status. Alternatively memoize per skill and session revision. Depends on no migration. Accept when empty, populated and unknown routes, saving, switching skills and reload render without errors and the saved session appears once.

<a id="eng-02"></a>

### ENG-02 · Invalid workout can block the active slot

**Confirmed bug · High · High · Small to medium · Medium**

Evidence and cause — New program → name → Add workout day → Save → Start. Chrome saved an empty active session, then failed reading exerciseId. [Capture](screens/17-empty.png). `src/pages/ProgramEditorPage.tsx:201–257,273` checks existing rows, `src/store/useAppStore.ts:258–298` accepts zero, `src/pages/WorkoutPage.tsx:211–216` dereferences the cursor. `src/layouts/AppLayout.tsx:126–140` suppresses the banner but `src/pages/DashboardPage.tsx:53–59` resumes it. No new session starts while one is active.

Repair — Enforce a runnable template and valid cursor at the action boundary. Mark empty days as drafts or reject with a field link. Provide a recoverable invalid-session state with export, repair and explicit discard. Alternative is a separate rest-day type with no play action. Depends on DAT-01/05 for imported and legacy failures. Accept when empty, broken-reference and out-of-range cases cannot crash, unrelated history remains intact and a previously broken session can be recovered without resetting the app.

<a id="eng-03"></a>

### ENG-03 · Countdown is attributed to the wrong movement

**Confirmed bug · High · High · Medium · High**

Evidence and cause — In Workout A, start the Wrist Warm-Up target, replace it with Plank, leave, reload Home offline, wait past the original deadline and resume. Chrome showed zero sets before returning and a completed 30-second Plank immediately after. No Plank timer was started. Two independent synthetic substitutions also reproduced this ([data](evidence/data-probes.out.txt), [training](evidence/training-probes.out.txt)). `src/store/useAppStore.ts:439–510,708–786` keeps the row ID and stopwatch on full replacement. `src/pages/WorkoutPage.tsx:84–137,759–778,887–900` commits the expired target on mount against that ID.

Impact — A false hold can affect volume, bests and readiness. An elapsed deadline after suspension proves elapsed time only.

Repair — Invalidate the timer in the same transition as a replacement. Bind completion to session, row revision, movement, unit and set ordinal. Treat interrupted or ambiguous time as a proposed result requiring confirmation. Alternatively block replacement while timing and offer a clear Stop and replace action. Depends on DAT-04, TRN-01/08. Accept when replacement, reset, manual completion, late callbacks and remount races produce at most one set for the correct exercise. Uncertain time never silently earns a record.

<a id="eng-04"></a>

### ENG-04 · Browser Back can discard an edit

**Confirmed bug · High · High · Medium · Medium**

Evidence and cause — Follow the new program link, enter a name and use browser Back. Chrome returned to the catalogue without a dialog. `src/hooks/useUnsavedChangesGuard.tsx:11–38` intercepts anchors and document unload. A same-document history traversal or other imperative navigation need not pass through either. Users of this pattern include `src/pages/ProgramEditorPage.tsx:73–74,261–269`, `src/pages/HistoryDetailPage.tsx:23–26` and `src/pages/admin/AdminProgramBuilderPage.tsx:315–344`. Only the personal editor was reproduced.

Repair — Preserve versioned, scoped drafts, compare on return and explicitly discard only on intent. Alternatively use a router-supported navigation blocker after testing compatibility with the current BrowserRouter and browser gestures. Depends on per-user draft isolation, expiration and DAT-05. Accept when Back, swipe-back, logo, links, reload and session expiry either retain work or provide a clear decision. An admin draft cannot reopen under another identity.

<a id="eng-05"></a>

### ENG-05 · Runner ignores URL identity and mixes QA with personal sessions

**Confirmed architectural weakness · High · High · Medium · High**

Evidence and cause — Opening `/workout/unrelated` while Workout A was active showed Workout A. `src/App.tsx:232,239,250` maps three routes to `src/pages/WorkoutPage.tsx:59–79,151–207,366–371,905–915`, which reads the current store slot without matching parameters. `src/pages/admin/AdminProgramBuilderPage.tsx:899–904` marks program QA as preview. Only skill previews get the test badge and specific finish destination. Program QA falls through to History despite preview saves being excluded by `src/store/useAppStore.ts:526–535`. Warm-up cancellation assumes a skill key and may build `/skills/undefined`. The admin consequences are source observations.

Impact — Old links and notifications can open a different session. QA can occupy the athlete's only slot and resemble a personal workout.

Repair — Validate route and intent before mounting a runner, isolate disposable QA from athlete state and return to the originating preview. Alternative is a typed shared session discriminant with launch context and safe mismatched-link screen. Depends on ENG-02/03 and SEC-09. Accept when unrelated IDs offer a deliberate Resume choice, QA cannot mutate real history or expose a draft after sign-out, and finish, cancel, close and expiry return to valid destinations.

<a id="eng-06"></a>

### ENG-06 · Publication loading is not observable consistently

**Confirmed architectural weakness · Medium · High · Medium · Medium**

Evidence and cause — `src/features/skills/registry.ts:9–42` mutates a shared array in place. `src/pages/SkillsPage.tsx:2` subscribes to progress, not registry changes. `src/pages/SkillPage.tsx:9–12` redirects an unknown key immediately. `src/App.tsx:190–212` runs loads on hydration and language changes without generation checks. `src/services/skillDefinitions.ts:61–71` returns an empty result on failure. In contrast, `src/hooks/useManagedProgramRegistry.ts:1–12` subscribes to revisions.

Impact — A slow published skill can be absent until another render, and an unavailable key can be confused with a still-loading one. The relative timing on live networks remains unknown.

Repair — Use the existing revision subscription pattern with loading, ready, stale and unavailable states. Install a typed published snapshot atomically, ignore superseded requests and preserve personally owned rows. Alternative is one scoped catalogue store slice. Depends on DAT-06/11/12 and SEC-09. Accept with a delayed deep link, failed refresh, publication withdrawal, language toggle and newer response arriving first.

<a id="eng-07"></a>

### ENG-07 · Mixed responsibilities make regressions expensive

**Confirmed architectural weakness · Medium · High · Large if combined · High**

Evidence and cause — `src/pages/WorkoutPage.tsx:59–137,210–358,913–1218` owns clocks, storage, derivations, controls, warm-up and finish. `src/store/useAppStore.ts:102–127,258–590,654–932` coordinates data, timers, publication-dependent progression and serialization. Program and skill builders span 966 and 789 lines. `src/pages/ProgramEditorPage.tsx:73–74,201–257` compares a serialized draft and maintains separate numeric strings. The store and page independently validate actions. `src/pages/ManagedProgramPage.tsx:43–50` repairs persisted enrollment on render-driven effects. State ownership, rather than file length alone, explains the risk.

Repair — Extract pure transitions by action with one validated result, then adapt persistence and UI. Begin with replacement and finish. Keep the Zustand interface during migration. Alternative is organizing selectors and domain actions inside the existing module first. Depends on behavior fixtures for each transition. Accept when a deterministic replay produces identical IDs, histories, typed metrics and attempts for unchanged cases, writes occur once per accepted operation and a failed operation leaves the prior durable state available.

**Code inventory.** A TypeScript AST pass followed relative imports, re-exports and dynamic entry points. Of 113 source modules, 109 were reachable from main. No eager relative module cycle was detected, excluding explicit type-only edges and tests. `src/types/index.ts` is type-only. The one-line `src/pages/FrontLeverHistoryPage.tsx`, `src/pages/FrontLeverLevelPage.tsx` and `src/pages/FrontLeverSkillPage.tsx` are unreferenced compatibility exports. `src/pages/admin/AdminProgramBuilderPage.tsx:768–870` retains a legacy preview next to its successor. Check external import consumers before deletion. Keep migration readers for existing Front Lever links. Of 119 `as` expressions, many are benign literal narrowing. Prioritize runtime decoding of `src/services/supabase.ts:59–68,107–114`, `src/services/globalContent.ts:36–80,114–119` and the editor's payloads over blanket cast removal.

<a id="eng-08"></a>

### ENG-08 · Delivery and consent are conflated on resume

**Confirmed architectural weakness · High · High · Medium · High**

Evidence and cause — `src/App.tsx:111–188` and `src/pages/SettingsPage.tsx:45–76` both reconcile on focus and visibility. A registration error becomes a persisted false setting. `src/services/backgroundNotifications.ts:128–167,254–271` can return transient failure, while schedule calls are launched without a rejection handler. A pending server job can outlive this local switch. SEC-07/11 cover job ordering and actual opt-out reversal separately.

Impact — The athlete cannot tell whether an alert was requested, delivered, disabled or merely unconfirmed. A reconnect can change displayed state again.

Repair — Separate user intent, capability, subscription, backend acknowledgement and last timer revision. Reconcile once per resume with bounded retry, visible uncertainty and local fallback. Alternative is foreground-only rest until background support is confirmed. Depends on SEC-06/07/11/12 and DAT-14. Accept when offline, denied, stale key, timeout and duplicate focus never alter intent, produce unhandled promises or resurrect opted-out jobs.

<a id="eng-09"></a>

### ENG-09 · Updates and notification clicks can displace in-progress work

**Potential risk · Medium · Medium · Medium · High**

Evidence and cause — `src/components/PwaUpdatePrompt.tsx:10–54` registers immediately and offers reload without consulting active edits. `public/push-sw.js:31–44` chooses the first same-origin window and requests navigation without awaiting its result. `src/pages/WorkoutPage.tsx:48–80,174–205` persists numeric strings per tab but leaves finish ratings and mode partly in React. In Chrome, reload preserved a copied draft in the same tab. A new tab after closing lost unsubmitted 8 reps while the prior weighted set survived. No actual update or push was triggered.

Repair — Offer deferred activation, checkpoint pending input separately from committed sets and identify the intended client. Await navigation and handle expired destinations explicitly. Alternative is a notification inbox or neutral launch that asks which session to resume. Depends on ENG-04/05 and safe readers for future schemas. Accept when a waiting worker, killed tab, two open windows and a stale click preserve edits or explain recovery, without a duplicate set or unrequested navigation away from an editor.

<a id="eng-10"></a>

### ENG-10 · Dependency and build reproducibility

**Confirmed architectural weakness · High · High for inventory, deployed reachability unknown · Medium · Medium**

Evidence and cause — `package.json:13–44` mixes tools with browser dependencies and uses floating tags. `vercel.json:3–6` uses npm install. Read-only npm audit on the tracked lock returned **31 flagged package entries** including 2 critical, 9 high, 19 moderate and 1 low. [Sanitized advisory mapping](evidence/npm-audit.txt). The critical entries are Vite 8.1.5 and cross-spawn 7.0.6 (`package-lock.json:9160,4357`). The latter comes through ESLint and Workbox tooling. See the [Vite development server advisory](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) and [Windows command-spawning advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m). React Router is in the browser graph (`package-lock.json:7611–7636`), but the [RSC-specific advisory](https://github.com/advisories/GHSA-qwww-vcr4-c8h2) describes a mode absent from this static SPA.

Impact — [All 31 package paths and the seven Router contexts](evidence/DEPENDENCY_EXPOSURE.md) were checked. 29 entries concern tools. The two browser entries are React Router and its DOM wrapper. The [path matching advisory](https://github.com/advisories/GHSA-x8j4-g9rr-8j87) applies to declarative routing and can affect browser responsiveness. No exploit or live impact was tested. Development and CI exposure warrants prompt triage. Counts include inherited advisories and do not establish 31 exploitable paths in the site.

Repair — Classify each advisory by executable path, isolate development servers, use a reviewed lockfile and clean reproducible installs, and group compatible patch updates separately from application work. Alternative is a documented short-term tool restriction with expiry for a blocked upgrade. Depends on a supported Node matrix and PWA regression checks. Accept when critical and high entries are fixed or have evidence-backed, time-limited exceptions, a clean build reproduces the lock, and service-worker and offline tests pass. Edge imports require separate review (SEC-15). No audit fix was run.

<a id="eng-11"></a>

### ENG-11 · Rendering and storage costs scale with the log

**Confirmed architectural weakness · Medium · High for code, device latency unverified · Medium · Medium**

Evidence and cause — The 500 ms clock updates the entire runner even when no timer is active. Whole-store reads occur in 12 source call sites. `src/pages/WorkoutPage.tsx:60–83,222–265,817–829` reruns prior/best queries and writes notes as typed. `src/utils/workoutExperience.ts:30–95` repeatedly filters and orders history. `src/pages/HistoryPage.tsx:8–34` renders all sessions. `src/pages/ExercisesPage.tsx:45–60,105–161` renders all groups. `src/store/useAppStore.ts:108–122,425–438` persists the whole log. Measured size and latency appear below.

Impact — Large histories increase main-thread, memory and quota pressure. No sustained memory leak or user-visible device stall was measured.

Repair — Isolate ticking output, use narrow subscriptions, memoize by data revision and typed scope, page history, cap initial results and retain a durable set-level commit. Alternative is indexed per-session storage after measuring slower phones. Depends on DAT-01–05 and stable identity. Accept when profiles show no history recomputation on idle ticks, matching results at 0/100/500/1,000 sessions, no additional lost writes and a measured improvement on a recorded reference phone.

## Measured performance versus hypotheses

| Production build, no remote configuration | Raw kB | Gzip kB |
|---|---:|---:|
| Main index JS | 430.33 | 132.25 |
| Shared jsx-runtime chunk | 77.53 | 25.06 |
| Dashboard | 8.05 | 2.69 |
| Workout | 42.43 | 12.05 |
| Progress including chart dependencies | 358.24 | 104.51 |
| Admin program builder | 40.44 | 10.82 |
| Admin exercise editor | 39.46 | 11.75 |

Vite build output uses decimal kB. `src/App.tsx:20–50` already splits screens. Several admin routes share one builder chunk. Workbox reported 116 precache entries and 1,598.80 KiB. The activated local Cache Storage held 98 distinct requests and 1,637,791 body bytes. These are different counting methods. Route splitting delays evaluation, but shell installation also fetches future routes including charts and admin tools.

Three cold, isolated Chrome runs on local loopback at 390 × 844, uncompressed, no CPU throttling or Supabase, measured via PerformanceObserver. FCP was 420 / 392 / 388 ms and LCP was 788 / 760 / 740 ms, medians 392 and 760 ms. Initial observed layout shifts summed to zero. The document exposed 18 resource entries, 528,550 decoded JS bytes and 603,582 transfer bytes including navigation. Worker traffic is separate. Heap readings were roughly 6.1 MB initially and 11.4 MB on the library, a coarse browser diagnostic. At 166 items the library had 3,350 DOM elements and 54,126 CSS px of document height. The Hebrew query in English reduced the list to 20. The raw unexpected shift sum after filtering was 0.243 in this automation, with maximum reported Event Timing durations of 16–24 ms. This diagnostic is neither a field CLS nor an INP percentile. No Lighthouse executable, field telemetry, React commit profile or live query plan was available.

[Node fixture results](evidence/data-probes.out.txt) measured 234,842 UTF-8 bytes without history and 4,979,529 with 1,000 six-exercise sessions. Save and hydrate medians rose from 0.31 / 0.35 ms to 10.68 / 67.18 ms in an in-memory adapter. Browser storage policy and synchronous disk overhead vary. No universal quota is implied.

### Network and offline trade-offs

`src/App.tsx:190–212` starts six logical catalogue reads when configured, including the serial redirect → global load. `src/services/globalContent.ts:101–117` asks for all exercise rows with translations and media. `src/services/exerciseMedia.ts:72–136` may re-resolve identity and load media on demand. Editor listings also fetch nested objects (`src/pages/admin/AdminExercisesPage.tsx:42–55`). These are source-based request paths, not measured production counts. Test a summary projection, stable ordering and paging on a large fixture. Compare payloads, request count, query plans and coverage before splitting related queries. Preserve stale-safe fallback and warm offline startup. Avoid removing workout chunks from the precache based on raw size alone.

`src/components/ExerciseVisual.tsx:24–45` lazy-loads compact visuals and eagerly loads key workout images. `src/services/exerciseVisuals.ts:6–11` limits SVG/WebP/PNG. The pilot has five silhouettes, with neutral fallback. Distinguish these identity assets from demonstrations. Check video posters, size, codec fallback and failed third-party frames on physical devices before expanding media.

### iPhone and PWA compatibility disposition

| Retain or investigate | Evidence and next decision |
|---|---|
| Retain safe-area variables, viewport-fit, body portal, bottom clearance and dvh fallback | `index.html:5–20`, `src/index.css:6–14,190–208,362–414`, `src/layouts/AppLayout.tsx:79–123`. A fixed portal avoids animated ancestors. Test keyboard, installed orientation, rubber-band scrolling, zoom and cutouts before removing compatibility CSS. No assertion about current Safari regressions. |
| Retain direct gesture opt-in and fallbacks | [WebKit guidance](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) describes Home Screen installation and user-initiated permission. `src/services/backgroundNotifications.ts:52–62,178–219` checks APIs and keys. Capability alone cannot prove delivery. Distinguish unsupported, not installed, denied and missing server settings. |
| Keep absolute deadlines, revisit ownership | `src/App.tsx:70–143` records focus/visibility at expiry. `src/services/foregroundCompletion.ts` gates foreground alerts. Worker tags and in-memory handled IDs help until restart. The root set also collects natural completions when background alerts are off. Bound this bookkeeping. Never depend on JS running while suspended. |
| Keep visual feedback independent of audio | `src/services/restAlert.ts:32–99` uses optional vibration and audio repeats. `src/services/timerCue.ts` primes a separate AudioContext. Cleared repeat timeouts can leave pending promises, though retained memory was not proven. No Wake Lock request was found. Consider an explicitly enabled, supported-only screen-awake option after battery and resume testing. |
| Retain prompt activation, test rollback | `vite.config.ts:44–70` avoids forced activation and runtime API caching. Test offline upgrade across two open clients, worker import, old chunk availability, stale cache and rollback. `vercel.json:7–12` alone cannot prove hosted MIME types or fallback handling. |

The [verification plan](TESTING_AND_RELIABILITY_AUDIT.md) separates physical checks from browser and service observations.
