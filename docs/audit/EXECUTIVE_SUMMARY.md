# CalisTrack · Product and engineering audit

**Phase 0 · 17 December 2026 · main at 3cd06a9**  
[Consolidated report](CALISTRACK_AUDIT.html) · [Prioritized register](FINDINGS.md) · [Roadmap and target architecture](IMPLEMENTATION_ROADMAP.md) · [Verification limits](TESTING_AND_RELIABILITY_AUDIT.md)

## Decision

**Prioritize preservation of the training record and a dependable workout before expanding features.** CalisTrack is a functional, feature-rich MVP. It can carry a complete workout through an offline reload. A second tab can also remove a completed workout by changing a language preference. This is the strongest reason to withhold a premium reliability claim.

The application is a Vite/React/TypeScript PWA with Zustand, Tailwind and lazy routes. Athlete data lives in a single browser-origin JSON record. Supabase supports shared content, admin authentication, files and notifications. It does not provide a backup of this athlete log. Two independent devices have separate histories.

## Ten confirmed findings to act on first

| Priority | Observation and evidence | First action |
|---|---|---|
| 1 · [DAT-03](DATA_INTEGRITY.md#dat-03) · Critical | Chrome tabs A and B shared a workout. A saved, B switched language. A reloaded with zero sessions and the paused workout active again. | Coordinate writers, reject stale revisions and retain a recovery copy. |
| 2 · [DAT-01](DATA_INTEGRITY.md#dat-01) · Critical | An unsupported synthetic v16 record was replaced with seed data at boot. Malformed or failed migrations can take the same path. | Distinguish missing from unreadable. Block writes and provide raw recovery. |
| 3 · [DAT-04](DATA_INTEGRITY.md#dat-04) · High | With a simulated write failure the store held a completion and success message while disk still had the active session. | Acknowledge success only after durable commit, with retry and export on failure. |
| 4 · [SEC-05](BACKEND_REVIEW.md#sec-05) · High | A delayed mocked token exchange restored a logged-out admin session. | Invalidate outstanding refresh operations, check session generation and revoke appropriately. |
| 5 · [SEC-01](BACKEND_REVIEW.md#sec-01) · High | The repository stores unpublished demonstration files in a public bucket. Publication checks on metadata do not make file bytes private. No live exposure was tested. | Privatize drafts and audit references before changing access. |
| 6 · [ENG-03](ENGINEERING_AUDIT.md#eng-03) · High | A Wrist Warm-Up countdown gave a replacement Plank 30 seconds after offline resume. | Bind timer to exercise revision and require review after interruption. |
| 7 · [TRN-01](TRAINING_REVIEW.md#trn-01) · High | After qualifying practice, a substituted assessment with zero sets unlocked Advanced Tuck in a local component fixture. | Preserve the original requirement and demand qualifying evidence. |
| 8 · [ENG-02](ENGINEERING_AUDIT.md#eng-02) · High | Creating a workout day without exercises, saving and playing left a crashing active session. | Validate at start and recover old invalid records without reset. |
| 9 · [ENG-01](ENGINEERING_AUDIT.md#eng-01) · High | Skill History crashed after save and on an empty direct visit. General History retained the tested session. | Stabilize the selector and test the complete save-to-history route. |
| 10 · [UX-02](PRODUCT_AND_UX_AUDIT.md#ux-02) · High | At 768 × 1,024 the workout document was 1,040 px wide in both languages and themes. Finish was outside the viewport. | Constrain the runner and test actual element bounds. |

The [full register](FINDINGS.md) has 68 findings across product, QA, engineering, data, training and backend, including 2 Critical and 44 High. Severity reflects consequences under specified conditions. The register separates source-confirmed issues from reproduced cases, design recommendations and risks. None is evidence of a known incident affecting real customers.

## Validation and quality

- Lint and production build passed. The clean no-backend run passed 590/597 tests. All 597 passed with dummy loopback settings. [QA-01](TESTING_AND_RELIABILITY_AUDIT.md#qa-01) explains the seven configuration-sensitive failures.
- A real local Chrome workflow finished all 16 sets across six exercises after an offline reload. A separate weighted set retained 7.5 reps and 10 kg. All 18 athlete route patterns, the unconfigured admin login and its redirect were opened. Seven core screens were measured in 196 combinations with 45 screenshots saved.
- The main JS chunk was 430.33 kB raw and 132.25 kB gzip. Three unthrottled local loads had median LCP 760 ms. These results do not estimate user-device speed. A synthetic 1,000-session document reached 4.98 MB in UTF-8 before browser overhead.
- npm flagged 31 package names. Both critical entries concern tooling. Two browser-linked entries are the Router pair, with one applicable [path-matching advisory](https://github.com/advisories/GHSA-x8j4-g9rr-8j87). [Exposure review](evidence/DEPENDENCY_EXPOSURE.md) distinguishes deployed code paths from development and build contexts.
- The 166 bundled exercises, 84 authored program days and 16 skill levels support meaningful practice. All 144 per-side prescriptions lost that qualifier during compilation and none of Foundation's 240 working progression rules reached the compiled targets. Treat automated advancement as unproven until the evidence chain is repaired.

**Maturity by capability.** The local happy path and visual identity are strong enough for a working MVP. Recovery and concurrent writes are release blockers. Content operations need authorization and publication tests. Training intelligence is partially connected. Mobile layout is promising but uneven, and installed iPhone behavior remains unverified. Evidence supports keeping the stack and changing state ownership, identity resolution, publication isolation and evaluation rules.

## Ten improvements in value order

[Product rationale, feasibility and acceptance gates](PRODUCT_OPPORTUNITIES.md) cover recovery and portable backups, one-handed logging, Today with missed-day choices, evidence-based summaries, first-program fit, equipment-aware alternatives, visible skill prerequisites, personalized progression, comparable analytics and optional continuity/reminders. Native HealthKit, Watch, hybrid and AI ideas remain conditional on demonstrated user value and privacy readiness.

## Delivery recommendation

1. Ship safe readers and serialized writes alongside independent security containment. Reproduce every failure as a regression case before repairing it.
2. Repair timers, empty sessions, history, false awards and tablet reachability. Preserve local manual operation.
3. Establish stable exercise identity, release snapshots, derived records and isolated QA. Then redesign Today, the runner and completion.
4. Standardize accessibility and Hebrew, optimize measured costs, then enable explainable training advice. Evaluate new capabilities individually.

## Reading guide

| Decision | Detailed audit |
|---|---|
| What runs and what gets stored? | [Current architecture and diagrams](CURRENT_ARCHITECTURE.md) |
| What should change on each screen? | [Product and UX](PRODUCT_AND_UX_AUDIT.md) |
| Which fixes protect the app? | [Engineering, performance and PWA](ENGINEERING_AUDIT.md), [data integrity](DATA_INTEGRITY.md), [backend and privacy](BACKEND_REVIEW.md) |
| How should training decisions work? | [Training review and eight athlete questions](TRAINING_REVIEW.md) |
| How do we prove a release is safe? | [Testing and reliability](TESTING_AND_RELIABILITY_AUDIT.md) and [viewport matrix](evidence/viewport-matrix.csv) |
| What comes next? | [Product opportunities](PRODUCT_OPPORTUNITIES.md), [implementation phases](IMPLEMENTATION_ROADMAP.md) |

**Limits and status.** The browser used an isolated production build without live Supabase credentials. Protected admin routes were source-reviewed only. No authentication bypass, live permissions or storage checks, database execution, hosted performance, real push delivery, physical iPhone tests or athlete studies were performed. Only audit documents and local fixtures were created. No application, dependency, schema, production data or infrastructure change, commit, push, deployment or migration was made. Implementation awaits review and explicit approval.

