# Product opportunities

[Audit index](EXECUTIVE_SUMMARY.md) · [Training evidence](TRAINING_REVIEW.md) · [Delivery order](IMPLEMENTATION_ROADMAP.md)

**Product thesis.** A useful differentiator would be a credible answer to three questions on every visit. What should I do now? What did I do last time? What evidence supports my next step? CalisTrack already has most of the inputs for this. Its first investment should protect the training record. The ideas below are ranked by likely user value and feasibility *after their safety dependencies*. They are proposals, with no claims of measured demand or retention.

The heading identifies the opportunity and category. Severity reflects the underlying user problem. Confidence describes the evidence for the problem. Implementation effort, regression risk and ongoing costs are qualitative estimates. Each proposal includes a smaller alternative and a testable acceptance condition.

<a id="opp-01"></a>

### OPP-01 · Recovery and portability

**Product opportunity · Critical need · High confidence · Medium effort · High risk**

A second tab can remove a workout and import replaces the current record (`src/services/storage.ts:24–55`, `src/pages/SettingsPage.tsx:77–110,398–439`, DAT-01–05/13). Athletes lack a reliable way to establish the state of their only copy. Offer local save status, recoverable copies, export date, versioned JSON with portable labels, a preview of counts/conflicts and explicit restore. A CSV of sets can complement the lossless backup. Smaller alternative — tested JSON round-trip and a visible device-only explanation.

Depends on durable writes, validation and identity. Keep backup on device with a warning about notes and shared files. Low server cost, medium format maintenance. Accept when fresh-origin restore offline preserves all IDs, typed values, PR evidence, enrollments and names. A failed restore leaves original bytes intact and no account or device credentials are exported.

<a id="opp-02"></a>

### OPP-02 · A runner designed around one set

**Product opportunity · High need · High confidence · Medium effort · High risk**

At 390 × 844 the input starts at y=847 and rest controls scroll out of view (`src/pages/WorkoutPage.tsx:348–537,604–887`, UX-01/02). Combine target, prior comparable result, effort cue, logging and rest into one reachable region. A change of state should replace the primary action without moving focus to another part of the page. Smaller alternative — collapse unavailable history and pin existing rest actions.

Depends on ENG-02/03/05 and durable commits. Local only, low infrastructure, medium device testing. Accept when a user can repeat the previous result in two deliberate actions, interrupt and resume without losing a completed set, and see exercise identity throughout. Compare scrolls, incorrect submissions and one-handed completion with the baseline.

<a id="opp-03"></a>

### OPP-03 · Today, including missed sessions and rest

**Product opportunity · High need · High confidence · Medium effort · Medium risk**

Home picks one personal template even when a managed queue better represents intent (`src/pages/DashboardPage.tsx:34–89`, `src/pages/ManagedProgramPage.tsx:33–105`, TRN-02/03). Let the athlete choose a primary plan. Show active session first, then the next pending stage or scheduled session. Give a reason based on the plan, last completed work and any authored spacing. Offer defer, reschedule, skip with consequence or rest. Smaller alternative — show the managed queue beside a personal plan and require explicit choice.

Depends on a stable attempt model, local calendar handling and accurate history. Low privacy and server cost, medium rule maintenance. Accept across future start, missed day, simultaneous enrollments, repeat week, completed day and timezone transition. Never infer fatigue or penalize a deliberately rescheduled workout.

<a id="opp-04"></a>

### OPP-04 · Explain the workout result

**Product opportunity · High need · High confidence · Medium effort · Medium risk**

Completion supplies uniform encouragement with default ratings (`src/pages/WorkoutPage.tsx:68–72,1047–1135`, UX-08). Show completion, compliance and evidence of improvement separately. Start with “2 of 3 target sets recorded” and one next action such as reviewing an omitted set. After save, offer a link to the strongest comparable improvement, next pending workout or an explanation of insufficient data. Smaller alternative — summary plus a deep link to the relevant history.

Requires DAT-04/08/10 and TRN-01/15. Compute locally, low ongoing infrastructure, medium copy/translation maintenance. Accept when zero, partial, complete, modified, extra and skipped cases produce distinct accurate feedback and no invented rating.

<a id="opp-05"></a>

### OPP-05 · First session and program fit

**Product opportunity · High need · High confidence · Medium effort · Low risk**

The tour ends at an empty builder while two beginner plans imply quite different capacities (`src/features/onboarding/OnboardingExperience.tsx:379–403`, `src/pages/ProgramsPage.tsx:74–127`, TRN-02). Compare sample first sessions, actual equipment, mandatory frequency and upcoming changes. Ask optional days, equipment and preferred skills. Allow preview without enrollment and keep the guided tour optional. Smaller alternative — two annotated sample cards plus a personal template.

Requires verified plan metadata, UX-03 and ENG-02. Store preferences locally. Low server cost and medium editorial maintenance. Accept when a first-time athlete can explain the selected plan, reach a valid session without building a template and switch plans without deleting prior work. Evaluate time to first intentional set in usability tests.

<a id="opp-06"></a>

### OPP-06 · Reviewed regressions and equipment-aware alternatives

**Product opportunity · High need · High confidence · Large effort · High risk**

No built-in equipment tags were found and strength suggestions included mobility work (`src/utils/workoutExperience.ts:124–162`, `src/components/ExerciseReplacementSheet.tsx:39–80`, TRN-07/08/13). Curate movement role, contact position, apparatus, assistance, measurement and reviewed easier/harder links. Offer unavailable equipment as a reason. Distinguish a one-session swap from an editable personal copy. Show qualification impact before changing a required movement. Smaller alternative — hand-pick alternatives for the most used starter sessions and show “no reviewed alternative” elsewhere.

Depends on canonical IDs, immutable prescriptions and TRN-01. Low computation, significant bilingual editorial maintenance, no sensor data. Accept when no-bar and no-floor fixtures respect constraints, no incompatible drill earns assessment credit and the actual logged target matches the confirmed one. Avoid claiming equivalent training effects without review.

<a id="opp-07"></a>

### OPP-07 · Visible skill prerequisites

**Product opportunity · High need · High confidence · Medium effort · Medium risk**

The current paths are linear, with completion logic split across skill and training history (`src/pages/SkillLevelPage.tsx:23–91,149–280`, `src/features/skills/skillEngine.ts:362–380`, TRN-01/12). Show the next unlock as practice → assessment → earned level, with a link to each qualifying attempt. Use a list that also reads correctly to a screen reader. Add a tree only when real relationships branch. Smaller alternative — one checklist for the active level.

Requires ENG-01 and a shared qualification contract. No backend required, medium content support. Accept when passed, attempted, manual-confirmation, modified and locked states cite the correct evidence and disagreeing results expose both best and latest. Keep historical awards during policy changes.

<a id="opp-08"></a>

### OPP-08 · Personal progression with evidence

**Product opportunity · High need · High confidence · Large effort · High risk**

Foundation encodes progression rules but the runner drops them (`src/features/programs/managedProgram.ts:365–397`, `src/features/programs/managedProgression.ts:9–43`, TRN-04–06/14). Use an authored rule snapshot and comparable planned sets. Repeating comparable performance can test consistency before proposing a harder variation. The number of exposures belongs to the authored program. Missing effort, changed movement, different load and interrupted holds should yield uncertainty. Offer one reversible next-session change with its rationale. Smaller alternative — present the authored self-check only.

Requires versions, per-side targets, comparable units and optional explicit RIR/RPE observations when required. Keep this deterministic and local. Low infrastructure, high rule and regression maintenance. Accept with a reviewed fixture corpus including below-minimum, missing and complete work. The same evidence and policy always yield the same recommendation, a user can decline it, and history remains unchanged.

<a id="opp-09"></a>

### OPP-09 · Progress and consistency worth interpreting

**Product opportunity · Medium need · High confidence · Medium effort · Medium risk**

The chart is useful for single exercises but weighted totals and streaks can mislead (`src/pages/ProgressPage.tsx:116–139,201–258`, `src/utils/stats.ts:1–140`, TRN-09–11). Add comparable bests by load, per-side context, total reps or seconds and planned versus actual sessions with skipped or rescheduled days visible. Show the date range and underlying rows. Surface stable results as a review prompt only when enough comparable history exists. A flat best alongside greater volume is ambiguous. Smaller alternative — labeled units and accessible chronological table.

Depends on DAT-07–10 and performance budgets. Local aggregates, low server cost, medium analytics maintenance. Accept when every number traces to eligible events, equivalent records agree across screens, and mixed units or stale goals cannot generate a progress claim. Validate any future plateau rule with actual labeled examples first.

<a id="opp-10"></a>

### OPP-10 · Optional continuity and reminders

**Product opportunity · Medium need · Medium confidence · Medium effort for reminders, large for sync · High risk**

A local log has no device handoff and the existing registration repair can undo opt-out (`src/services/backgroundNotifications.ts:128–167,226–271`, `src/services/storage.ts:34–55`, SEC-11/12, DAT-14). First offer explicit export/import comparison and optional calendar export. Later test interest in schedule reminders, then consider account-based recovery only if loss or multi-device demand justifies it. Use privacy-preserving notifications, timezone choice, quiet hours and immediate opt-out. Smaller alternative — on-device reminders in the next app visit.

Requires OPP-01/03, tested consent, delivery revisions and a separate privacy decision. Server notifications incur queue, monitoring and endpoint retention costs. Cloud sync adds authentication, access controls, backups, deletion, support and conflict resolution. Accept when declining leaves full local use, opt-out survives a failed unsubscribe and a replayed upload cannot duplicate or resurrect a session. A sync pilot must pass owner isolation, export and deletion before real data is eligible.

## Options to defer

These are unverified product hypotheses, not demonstrated requirements. They are excluded from the committed scope of the proposed reliability work.

| Candidate | Likely value and fit | Cost, privacy and decision gate |
|---|---|---|
| Advanced customization | Moving and swapping personal workouts already exists. A fork of a managed plan could serve experienced users. | Medium effort and long-term compatibility cost. Keep local and label the new copy as personal, retaining original keys and enrollment. Require proof that users need edits beyond a one-off swap. No fork may inherit official assessment credit. |
| Apple Health | Optional workout summaries could reduce duplicate entry. The PWA has no native integration. [Apple's HealthKit setup](https://developer.apple.com/documentation/xcode/configuring-healthkit-access) requires an app target with capability and purpose descriptions. | High implementation and recurring OS, release and privacy work. Prototype a narrowly scoped, consented native write only after demand. No implied energy or heart-rate data. Test duplicate prevention, correction, denial and revocation. Local-only technical scope initially. |
| Apple Watch | Convenient rest and set controls may reduce phone handling. [Apple's workout sessions](https://developer.apple.com/documentation/healthkit/running-workout-sessions) require explicit lifecycle and permissions. Test existing notification behavior first. | Very high device and synchronization support. Validate independent suspension, one authoritative clock, offline deduplication and battery life with a native proof of concept. Never assume sensor accuracy or collect unrelated health records. |
| Hybrid shell or native app | A bridge could expose specific native APIs. It would introduce another origin, data container, update path and release channel. | High ongoing testing, signing and store costs. Require measured PWA failures or demand for a native-only capability, plus reversible transfer of legacy local histories. Keep the web domain logic portable. |
| AI coach | Possible value in optional plain-language explanation of computed facts. No need for a model to calculate credit, PRs, timers or plan eligibility. | High evaluation, consent, inference and support burden. Compare with fixed bilingual explanations before investing. Require user-selected minimal input, retention controls, opt-out, factual traceability and no automatic log edits or invented readiness. |

**Evaluation method.** Compare first-session comprehension, ability to find a missed workout, scrolls and errors per set, successful recovery after interruption, and the share of recommendations a user can verify. Start with consented usability tests and synthetic histories. Avoid collecting free-text notes or movement-level telemetry by default. No production baseline for these product measures is available.
