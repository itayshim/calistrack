# Training logic and content

Phase 0 annex at `3cd06a9`. The workout log is useful for recording sets and the product has a meaningful distinction between practice, assessment, a finished session and a successful session. **A user can still earn the next skill level after replacing the assessment and submitting zero sets.** Resolve what counts as evidence before extending any readiness or coaching feature.

## What the athlete can answer today

| Question | Current answer | Improve first |
|---|---|---|
| What should I train today? | Home chooses a scheduled personal template or the first one. A managed enrollment has its own queue. | Resume an active session first. Show a single explained choice for the user’s selected plan, including rest or unscheduled days. TRN-02 |
| Why this workout? | Foundation previews explain the day and sections. The personal Home card says full body and roughly 35 minutes irrespective of template. | Carry the day goal and first working target through to the runner. Hide estimates without a basis. TRN-02, TRN-04 |
| When should I rest? | Within an exercise, a timer starts between sets. Between sessions, generic guidance replaces authored spacing. | Show the last comparable session and the plan’s stated spacing as guidance with override. Avoid inferring recovery. TRN-02 |
| What if I miss one? | Managed stages wait for completion or explicit Skip. Personal days have no rescheduling decision. Skip on repeat can silently fail. | Offer move, keep pending or skip. Show the consequence and preserve previous attempts. TRN-02, TRN-03 |
| What if I miss the prescribed reps? | Lower results can be logged. Replacement exists, and Progress has a reps-only heuristic. | Separate a genuine shortfall from a skip. Suggest an authored alternative with the right units, equipment and target. TRN-07, TRN-08, TRN-10 |
| Am I ready to advance? | Stage decisions are advisory. Finishing all required rows or skipping them opens an explicit choice. Assessment quality is weak in several cases. | Show which required sets qualified and what is unknown, independently of the decision to continue. TRN-01, TRN-05, TRN-06 |
| Am I improving? | Single-exercise trends show best and total, with time filters. Goals and weekly counters exist. | Explain units, scope and dates, then show comparable changes with links to the underlying sets. TRN-09 to TRN-11, TRN-14, TRN-15 and [data integrity](DATA_INTEGRITY.md) |
| How do I unlock my next skill? | The level page explains the official practice prerequisite, formal assessment and technique check. A passed assessment unlocks the next level without activating it. | Preserve that choice, enforce official criteria, show successful and latest attempts separately, then offer activation. TRN-01, TRN-12 |

## Scope and reproducibility

[Local probe source](evidence/training-probes.mjs.txt) and [captured results](evidence/training-probes.out.txt) supplement the repository tests. Run from the checkout root with installed dependencies in PowerShell 7 and Node 24.11.1.

```powershell
Get-Content -Raw -Encoding utf8 -LiteralPath docs/audit/evidence/training-probes.mjs.txt | node --input-type=module
```

The harness transpiles repository modules in memory with the installed TypeScript, disables fetch, supplies an empty Vite test environment, stubs SVG URLs and discards local storage writes. It exercises store actions, pure functions and selected mounted React components in jsdom. The assessment flow uses the real level and workout components with a destination placeholder. The actual skill history component is mounted separately. Captured exceptions are intentional observations, so a successful process exit does not establish application correctness. No live content, accounts, device sensors or athlete records were accessed. Output line references below point to the captured results. These are software observations and product recommendations. Training outcomes, physiological thresholds and effects on retention remain unverified.

| Shipped content | Direct inventory and code | Product assessment |
|---|---|---|
| Personal Beginner Full Body | Three templates, six rows each, Monday, Wednesday and Friday. Mobility is one recorded set and other rows use three sets. `src/data/seed.ts:5–60` | A quick editable start. Distinguish preparation from scored work. Managed and standalone skill warm-ups already use a separate path. |
| 12-Week Beginner Calisthenics | 44 required and four optional days, 288 scored or recordable rows including optional practice. Required sets per stage go from 54 to 78 to 76 across the three phases. `src/features/programs/beginnerCalisthenics12Week.ts:86–113,127–162,172–239` | The initial full-body stage gives way to upper/lower days. Show this change in time and frequency before enrollment. The catalogue’s fixed four sessions obscures three required in the first phase. The increase is 24 required sets. It does not estimate physiological load. |
| 12-Week Beginner Foundation | 36 required days, 240 working rows, 60 required sets per stage increasing to 61, ten milestones. First main block includes three sets each of 15–20 push-ups, 7–10 pull-ups and 8–12 dips. `src/features/programs/beginnerFoundation12Week.ts:127–183,208–271` | Targets an already strong beginner. Show a sample day and equipment before selecting it. Contrast with the other plan’s first day of 6–8 push-ups and rows. Both currently receive the same difficulty label. |
| Skill paths | Six Front Lever levels, five Handstand Push-Up levels, five Handstand levels. All 16 workouts and assessments compiled. Validation returned zero blocking errors and four manual-confirmation warnings for Handstand. `src/features/skills/frontLever.ts:11–22`, `src/features/skills/handstandPushUp.ts:11–31`, `src/features/skills/handstand.ts:81–251` | Linear prerequisites within each path are understandable. There is no evidence-based reason here to introduce automatic gates across different skills. Show related preparation as optional context. |
| Goals, history and analytics | Five goal types, separate weekly setting, single-exercise trends and formal skill records. `src/types/index.ts:203–249`, `src/pages/GoalsPage.tsx:34–55,78–139,189–220`, `src/pages/ProgressPage.tsx:35–82,116–142,201–258` | Retain personal records by measurement and link results to sessions. See DAT-07 through DAT-11 for identity, goal type, history edits and enrollment version risks. A first-skill target needs an explicit skill event or a clearly labelled exercise milestone. |

Inventory counts come from results 1–6. Required set counts sum required prescriptions in required sections, excluding optional preparation, recovery and unscored practice. There is no conversion between holds, reps and load. Managed skill practice remains separate from formal unlocks. Guards worth keeping include preview exclusion in `src/store/useAppStore.ts:526–535`, legacy completion with unknown performance and explicit continue/repeat decisions in `src/features/programs/managedProgramProgress.ts:86–109,183–201`, and scoped previous/best sets in `src/pages/WorkoutPage.tsx:232–262,510–535`.

## Finding register

Each heading gives a stable ID. The first line gives category, classification, severity, confidence, implementation complexity and regression risk in order. Small means a localized change, medium spans a flow and its tests, and large spans multiple consumers or persisted semantics. Estimates exclude staged content production unless specified.

<a id="trn-01"></a>

### TRN-01 · Replacing a required exercise can satisfy it without a result

**Skill and program integrity · Confirmed bug · High severity · High confidence · Large complexity · High regression risk**

- **Evidence.** Results 7–9 and 34. After a successful Tuck Front Lever workout, the assessment was opened, changed to Plank, finished and saved with zero sets. Advanced Tuck unlocked. A separate managed fixture replaced then skipped Australian Row, met the other minimums and received “met.” See `src/pages/WorkoutPage.tsx:70–72,377–381,439–444,1071–1132`, `src/store/useAppStore.ts:439–483,523–575,814–835,883–931` and `src/features/skills/skillEngine.ts:362–380`.
- **Impact and cause.** Full replacement keeps the session link but overwrites the exercise identity, clears the replacement marker and drops required flags, allowed alternatives and scoring policy. Both evaluators silently accept rows missing those flags. Keeping earlier sets also shrinks the original requirement. Skill technique defaults to good. A logged substitution can become evidence of mastery of a different exercise.
- **Proposed solution.** Freeze the original requirements separately from performed rows. Keep both exercise identities, compare against an explicit replacement policy, and require all mandatory evidence for a pass. Let users retain alternate work as practice. Treat ambiguous historical awards as legacy evidence and preserve existing unlocks.
- **Alternative.** Immediately disable substitution in formal assessments and route any modified mandatory slot to review until equivalent scoring exists.
- **Dependencies and acceptance.** Versioned exercise and skill references, attempt IDs, TRN-12. Test full swap, split swap, skipped alternative, second replacement and missing evidence. None may auto-pass. A genuine authorized substitute must meet its own target. An unchanged qualifying assessment must still unlock once.

<a id="trn-02"></a>

### TRN-02 · Home cannot reconcile personal, managed and skill training

**Scheduling and recovery · Confirmed architectural weakness · High severity · High confidence · Medium complexity · Medium regression risk**

- **Evidence.** `src/pages/DashboardPage.tsx:36–60,77–118` branches on personal programs, then selects today’s first match or template zero without checking completion. With only a managed enrollment, even an active session does not produce the Home resume card. `src/pages/ProgramsPage.tsx:75–106,196–213` displays static frequency and a zero-valued personal progress bar. `src/locales/translations.ts:498–502,1241–1245` hardcodes the duration and focus. `src/pages/ManagedProgramPage.tsx:31–41,65–85,116–126` records a start date and empty weekday preferences. `src/features/programs/managedProgramProgress.ts:112–163` sequences by order independently of time. The two plans supply 24 and 36 hours respectively at `src/features/programs/beginnerCalisthenics12Week.ts:81–84` and `src/features/programs/beginnerFoundation12Week.ts:127–147`.
- **Impact and cause.** A Tuesday after completing Monday’s beginner workout can suggest Monday’s A again. The user has to remember which plan to open, when it starts and whether to rest. Scheduling, activity and catalogues are independent.
- **Proposed solution.** Resume any active session first. Let the athlete select a primary plan and show the next pending requirement, last completion, authored spacing, current stage frequency, missed-day options and reason. Distinguish a suggested rest day from a blocked start. Preserve flexible stages and deliberate overrides. Use local calendar dates for day decisions.
- **Alternative.** Add active and enrolled shortcuts, remove fabricated progress and unsupported time estimates, and label fallback choices as unscheduled.
- **Dependencies and acceptance.** Stable enrollment references, TRN-03 and TRN-15. Test only-managed, only-skill, overlapping plans, future start, same-day completion, a missed day, local midnight and an explicitly chosen extra workout. No implicit skip, forced catch-up, advancement or health claim.

<a id="trn-03"></a>

### TRN-03 · Attempt and enrollment states disagree about available actions

**Stage lifecycle · Confirmed bug · High severity · High confidence · Medium complexity · High regression risk**

- **Evidence.** Results 10, 26–27. In a mounted managed page, repeat after finishing Week 1, then tap Skip on the first session. The row stays up next. After Finish Program the stored status is completed and the same button remains available. `src/features/programs/managedProgramProgress.ts:153–188,191–201` aggregates past keys after creating an empty attempt. `src/pages/ManagedProgramPage.tsx:33–49,87–106,124–141,184–197` checks those lifetime keys, updates only the current attempt and enables mutations based on publication. This also offers restore for a prior stage while targeting the current attempt.
- **Impact and cause.** A valid skip silently does nothing. A finished enrollment can be acted on again. The renderer and mutation guards read different scopes.
- **Proposed solution.** Centralize allowed actions by enrollment status, current attempt ID, week and workout key. Separate cumulative coverage from the current attempt. Previous stages and completed programs should expose history and explicit new-attempt actions.
- **Alternative.** Restrict controls to the current active stage and use only its completed keys in the guard.
- **Dependencies and acceptance.** Preserve legacy and repeated attempts. Extend `src/pages/ManagedProgramPage.test.tsx:52–62,80–103` through repeat, skip, reload, restore, advance and finalization. Prior decisions stay unchanged. A second finish cannot alter them.

<a id="trn-04"></a>

### TRN-04 · The runner loses the meaning of per-side work

**Prescription fidelity · Confirmed bug · High severity · High confidence · Medium complexity · Medium regression risk**

- **Evidence.** Results 2–3. Of 528 compiled work rows, 144 had an authored per-side flag and none retained it. Reverse Lunge is prescribed per leg in `src/features/programs/beginnerCalisthenics12Week.ts:93–102`. Preview shows it in `src/components/ManagedWorkoutPreviewDialog.tsx:39–48`. The output contract in `src/types/index.ts:45–68`, compilation in `src/features/programs/managedProgram.ts:365–397` and display in `src/pages/WorkoutPage.tsx:447–466` lose this distinction. Main-work notes also read `prescription.notes` regardless of locale.
- **Impact and cause.** A user can enter eight total or eight per leg into the same field. The saved result and readiness calculation cannot distinguish them. Tempo and equipment notes also disappear at compilation.
- **Proposed solution.** Carry counting convention and localized cue into the immutable target and history. State whether the entry represents a matched pair or each side. Provide separate side inputs only for independently measured work. Keep legacy rows explicitly unspecified.
- **Alternative.** Include a localized per-side cue in the existing notes and avoid comparisons with ambiguous historical sets.
- **Dependencies and acceptance.** Shared preview/runner formatter and versioned optional fields. Check all 144 rows in both languages including reload, copy previous and history. Never multiply past entries automatically.

<a id="trn-05"></a>

### TRN-05 · Foundation’s advertised adaptive progression is disconnected

**Progressive overload · Confirmed architectural weakness · High severity · High confidence · Large complexity · High regression risk**

- **Evidence.** Results 2 and 23. `src/features/programs/beginnerFoundation12Week.ts:32–60,150–180,248–262` describes performance-led changes and supplies 240 working progression rules. `src/features/programs/managedProgram.ts:365–397` forwards effort targets and omits rules. The admin builder edits them in `src/pages/admin/AdminProgramBuilderPage.tsx:663–665`. `evaluateManagedProgression` in `src/features/programs/managedProgression.ts:9–43` has test callers in `src/features/programs/beginnerFoundation12Week.test.ts:65–83` and no application caller. Two single-set exposures at 20 with technique marked good and no recorded RIR returned ready for a 3 × 15–20 prescription. This last defect is latent. The helper lacks the intended set count.
- **Impact and cause.** Authored week changes and stage minimums determine what appears next. The product cannot establish that clean top-range sets were repeated. `src/components/WorkoutEffortCue.tsx:6–22` shows RIR guidance or an RPE label. `src/types/index.ts:138–149,165–186` has no matching observed effort on a set. A difficulty score for the entire session cannot supply that observation.
- **Proposed solution.** Correct the copy now. Later evaluate comparable exposures against a versioned rule using actual prescribed set count, consistent units and explicitly reported quality where required. Keep missing effort unknown. Explain the existing two-exposure rule as a check for repeatability before changing a variable, with user choice. Distinguish session minimums, readiness to try a variation and stage completion.
- **Alternative.** Present the authored progression guidance as a self-check with no automated claim.
- **Dependencies and acceptance.** TRN-01, TRN-04, TRN-06 and historical version resolution. End-to-end tests must exercise the real finish-to-recommendation path. Partial sets, missing required quality or incomparable substitutions cannot establish readiness. A qualifying pair yields an explanation and optional action, without modifying prior logs.

<a id="trn-06"></a>

### TRN-06 · A zero-success stage can be called ready

**Readiness · Confirmed bug · High severity · High confidence · Medium complexity · High regression risk**

- **Evidence.** Results 11–13 and 25. A validated single-required-session fixture with one partial and zero met returns `advance / mostly_met`. This is an authorable shape, distinct from the two bundled plans. A built-in Week 1 session changed from met to partial by adding one low extra set after meeting every prescribed minimum. `src/features/programs/managedProgramProgress.ts:97–109` defaults to advance unless the other branches match. `src/store/useAppStore.ts:552–560` evaluates every set, including extras, and compares weighted work only by reps. `src/pages/ManagedProgramPage.tsx:163–186` uses that result for its primary action.
- **Impact and cause.** A small stage can be praised despite no success. Optional extra effort can reverse an already met prescription. Count-based fallbacks obscure what was actually evaluated.
- **Proposed solution.** Make the recommendation policy explicit. Require positive supporting evidence for advancement, disclose ties and skipped requirements, assess planned sets separately from extras and specify whether added load is required. Preserve the user’s option to continue despite advice.
- **Alternative.** Show observed counts and a neutral review action until the plan supplies an applicable decision rule.
- **Dependencies and acceptance.** Stable attempt and target snapshots. Enumerate all combinations for one to five required sessions, including all skipped, missing assessments, replacements and optional sessions. Zero met must never produce “mostly met.” Additional sets leave the planned result intact unless an authored rule explicitly includes them.

<a id="trn-07"></a>

### TRN-07 · Strength substitutions can rank mobility drills first

**Exercise discovery and equipment · Confirmed bug · High severity · High confidence · Medium complexity · Medium regression risk**

- **Evidence.** Results 18–20. The first five suggestions for the first Handstand Push-Up level’s Pike Push-Up are Arm Circles, Cat-Cow, Shoulder Circles, Jumping Jacks and Wall Wrist Lean. `src/features/skills/handstandPushUp.ts:25–27` supplies `primary-progression-strength`. `src/utils/workoutExperience.ts:124–160` treats any unrecognized role as mobility and awards 20,000 points. `src/components/ExerciseReplacementSheet.tsx:44–52,109–140` ranks the whole library absent an allowlist. Handstand’s authored alternatives in `src/features/skills/handstand.ts:48–62` are validated but `src/features/skills/skillEngine.ts:106–124,334–358` omits them from targets.
- **Impact and cause.** A suitable warm-up is presented as a pressing substitute. Difficulty and harder/easier links also derive from family order in `src/data/exercises.ts:25–37,358–397`. Push-Up points to Scapular Push-Up without a reviewed rationale. Zero of 166 built-ins has equipment tags. `src/services/globalContent.ts:56–89` does not map an equipment field.
- **Proposed solution.** Use an explicit role vocabulary, neutral fallback, authored alternatives with target conversions and reviewed progression links. Prefer known available equipment after checking movement intent and measurement compatibility. Allow unknown equipment with clear labelling. Separate unrestricted search from compatible suggestions.
- **Alternative.** Remove the unknown-role bonus and present search only when no curated alternative exists.
- **Dependencies and acceptance.** TRN-01 and bilingual content QA. Run a ranking fixture for every bundled role. Unrelated mobility entries cannot outrank compatible strength alternatives. Verify Handstand’s customized Pike Hold target, missing equipment and no valid candidate. Never claim a substitution is equivalent merely because units match.

<a id="trn-08"></a>

### TRN-08 · Workout-only substitutions silently ignore edited targets

**Workout replacement · Confirmed bug · High severity · High confidence · Small complexity · Medium regression risk**

- **Evidence.** Results 31–32. In the mounted sheet, switch Bodyweight Squat to Plank, enter 4 × 13–17 and choose “Replace only this workout.” Applied result was 3 × 20–30. `src/components/ExerciseReplacementSheet.tsx:55–79,151–163` forwards edited configuration and checks validity only for the program-update branch. `src/store/useAppStore.ts:449–452,486–509,814–835` otherwise applies defaults. “Replace in the program too” can also appear for a standalone skill or managed template without a matching personal workout.
- **Impact and cause.** The athlete follows a different prescription from the one they just confirmed. Target values and persistence scope are bound to the same button.
- **Proposed solution.** Validate and apply the same edited target in all applicable replacement actions. Offer a permanent edit only for an editable personal template. State the remaining sets when keeping previous work.
- **Alternative.** Hide unsupported target controls and explicitly preview the defaults before confirming.
- **Dependencies and acceptance.** TRN-01 and timer ownership. Test workout-only, keep, discard, update and cancel across all unit changes. Applied values equal the preview, and only a confirmed personal update changes the template.

<a id="trn-09"></a>

### TRN-09 · A blank weekly target creates a 260-week streak

**Adherence · Confirmed bug · Medium severity · High confidence · Small complexity · Low regression risk**

- **Evidence.** Results 21 and 28. Clearing the weekly input and saving stored zero in the mounted Settings page. `consistencyStreak([], 0)` returned 260. `src/pages/SettingsPage.tsx:139–148,349–359` uses numeric coercion and a button without native form submission. `src/store/useAppStore.ts:620–623` persists the value. `src/utils/stats.ts:112–139` treats zero as satisfied in every iteration up to its cap. `src/pages/DashboardPage.tsx:41–52,127–141` separately protects the percentage.
- **Impact and cause.** A missing preference becomes fabricated adherence. Valid users also see the streak drop to zero before reaching this week’s goal, even when the previous week qualified. This second behavior is a policy choice that needs a label.
- **Proposed solution.** Keep draft text separate, enforce the existing 1–14 integer range on save and import, and return unavailable for invalid historic goals. Define whether an open week is pending or included. Make the Sunday boundary explicit.
- **Alternative.** Retain the previous valid setting on blank input and display completed-week history without a streak.
- **Dependencies and acceptance.** Settings/import validation and local calendar tests. Blank, zero, negative, fractional and over-limit targets must never yield false streaks. Test an empty history, a Sunday rollover and an unfinished current week.

<a id="trn-10"></a>

### TRN-10 · Skipping is interpreted as declining performance

**Coaching recommendations · Confirmed bug · Medium severity · High confidence · Medium complexity · Medium regression risk**

- **Evidence.** Result 15. Three completed sessions with the exercise skipped returned `regress`. `src/utils/recommendations.ts:16–44` retains skips and treats short arrays as failures. `src/pages/ProgressPage.tsx:43–80,129–136,312–334` needs an earlier valid history entry to display the card, then uses one target for all sessions. The heading uses `readyForNext` for both advice directions and the message is English. The test cases in `src/utils/recommendations.test.ts:20–35` cover straightforward high and low results only.
- **Impact and cause.** Missing equipment, an interruption or a changed prescription may be framed as inability. The simple heuristic applies only to reps and cannot establish a plateau.
- **Proposed solution.** Filter for a comparable movement, metric, training context, prescription and actual attempts. Separate missing or interrupted work from misses. Localize evidence and heading by decision. Link the qualifying sessions and the suggested variation.
- **Alternative.** Show the last comparable values with no recommendation where the reason is ambiguous.
- **Dependencies and acceptance.** TRN-01 and TRN-05. Test a prior successful exposure followed by three skips, a harder target, a repeated exercise, an interrupted session, true repeated misses and genuine top-of-range work in both languages. Skips alone must never trigger regression.

<a id="trn-11"></a>

### TRN-11 · Weighted totals and records can misstate performance

**Progress and personal records · Confirmed bug · High severity · High confidence · Medium complexity · High regression risk**

- **Evidence.** Results 16 and 22. Two sets with +10 kg produce the same total of 20 whether each contains one or eight reps. A zero-rep attempt at +10 kg can yield a +10 kg record. `src/utils/performance.ts:17–18,51–62` and `src/pages/WorkoutPage.tsx:301–318,608–620` accept zero. `src/utils/stats.ts:40–75` sums load values and extracts maximum weight regardless of successful reps. `src/pages/ProgressPage.tsx:127–142,201–242` formats the total as added weight. `src/pages/DashboardPage.tsx:49–52,192–209` ranks raw numbers across seconds, reps and kilograms.
- **Impact and cause.** A failed attempt may become a PR. A sum of distinct set loads is neither the heaviest set nor a measure of repetitions completed. Comparing unlike units favors whichever number is largest.
- **Proposed solution.** Preserve attempts but require positive valid reps for load records. Show best load with its repetitions, and optionally reps at the same load. For explicit external-load volume, sum added kg × completed reps and label the unit and exclusion of body mass. Use most recent genuine improvement for the dashboard.
- **Alternative.** Remove Total for weighted work and show the best successful load per session with a drill-down.
- **Dependencies and acceptance.** DAT-07 and DAT-08 for canonical identities and aggregation. Test +10 kg for 0, 1, 8 and half-step reps, old value fields and changed units. Two sets of 1 versus 8 reps show distinct work, 20 versus 160 kg·reps if that metric is offered. Preserve original logs and explain corrected derived records.

<a id="trn-12"></a>

### TRN-12 · Skill status can contradict the evidence

**Skill prerequisites and assessment · Confirmed bug · High severity · High confidence · Medium complexity · High regression risk**

- **Evidence.** Results 17 and 24. An edited Tuck workout reduced to a single one-second hold was detached and still marked successful. `src/store/useAppStore.ts:155–164,523–544` marks detachment but `src/features/skills/skillEngine.ts:362–380` and the official prerequisite in `src/pages/SkillLevelPage.tsx:45–61` ignore it. Separately, a passed 20-second assessment followed by a failed 25-second attempt selects the failure as best. `src/features/skills/performance.ts:70–80` ranks size, and `src/pages/SkillLevelPage.tsx:118–135,174–179` uses that record for pass status despite stored mastery.
- **Impact and cause.** Modified work can qualify as official practice. A user can be shown both Mastered and Assessment not yet passed. Four Handstand levels carry manually verified conditions. The 20-second wall-walk condition at `src/features/skills/handstand.ts:92–118` appears on the level page but is lost in the compiled target. The generic finish prompt defaults to good in `src/pages/WorkoutPage.tsx:70–72,1071–1115`.
- **Proposed solution.** Record official eligibility separately from a personal workout result. Require a compatible linked version and explicit quality response for a new official pass. Carry manual conditions into the runner and confirmation. Derive mastery, best valid pass and latest attempt separately.
- **Alternative.** Keep customized practice in the log and offer an unchanged assessment-qualifying template from the level page.
- **Dependencies and acceptance.** TRN-01 and DAT-10. Test edited official practice, missing quality, passed then failed, equal results with different technique, earlier-version mastery and an explicit retest. Never silently revoke older unlocks.

<a id="trn-13"></a>

### TRN-13 · Most bundled exercise guidance is generic

**Instructional content and localization · Confirmed architectural weakness · Medium severity · High confidence · Large complexity including authoring · Low regression risk**

- **Evidence.** Result 19. Of 166 built-ins, 141 start with the same generic English instruction, all share one Hebrew instruction sequence, and 109 Hebrew names append the English name. Authored translations exist for some movements in `src/data/exercises.ts:330–349`, but the output at `src/data/exercises.ts:358–399` always assigns generic Hebrew instructions and mistakes. `src/utils/exerciseLocalization.ts:51–69` accepts those entries as a demonstration. `src/pages/ExerciseDetailPage.tsx:44–87` renders them. Global rows can override built-ins via `src/services/globalContent.ts:92–109`. Live coverage was not measured.
- **Impact and cause.** A novice can open a movement-specific explanation and receive the same generic instructions as for an unrelated exercise. Presence checks overstate usable content.
- **Proposed solution.** Honor existing translations first. Track coverage by locale, unique movement cues, reviewed equipment and demonstration availability. Prioritize the starter templates and required assessments. Add editorial review before expanding the catalogue.
- **Alternative.** Label generic guidance and offer a reviewed source-language fallback when a local translation is unavailable.
- **Dependencies and acceptance.** Authored-content review, stable exercise keys and fallback rules. Existing authored Hebrew copy must reach the offline exercise sheet. Report coverage with and without published overrides, and distinguish text-only guidance from media.

<a id="trn-14"></a>

### TRN-14 · Milestones lack an observable evidence window

**Training milestones · Confirmed architectural weakness · Medium severity · High confidence · Medium complexity · Medium regression risk**

- **Evidence.** `src/features/programs/beginnerFoundation12Week.ts:223–240` defines criteria including three clean sets of ten pull-ups. `src/pages/ManagedProgramPage.tsx:55–61,153` flattens matching sets for the program key and version, without an attempt, phase or enrollment boundary, and displays a count. `src/features/programs/managedProgression.ts:45–53` counts qualifying sets regardless of session or technique.
- **Impact and cause.** Three separate days of one qualifying set each can satisfy the same milestone as three sets in one session. A quality condition cannot be established by the numeric log alone. Whether the author intended cumulative work is unverified.
- **Proposed solution.** Declare per-milestone scope, eligible substitution and quality requirements. Show which sessions contributed and distinguish a numeric target from a self-confirmed quality check.
- **Alternative.** Rename existing milestones to cumulative numeric achievements and list the counted sets.
- **Dependencies and acceptance.** TRN-01, TRN-04 and TRN-05. Verify one session, split sessions, repeat attempts, superseded versions, missing quality and redirected IDs. Each award must be explainable from its declared scope.

<a id="trn-15"></a>

### TRN-15 · Finishing without work still earns attendance

**Completion and adherence · Confirmed bug · Medium severity · High confidence · Medium complexity · High regression risk**

- **Evidence.** Result 14. Starting a personal workout and immediately saving produces one weekly completion with zero logged sets. `src/pages/WorkoutPage.tsx:377–382,1047–1068,1130–1135` offers finish and celebrates completion unconditionally. `src/store/useAppStore.ts:512–545,548–568` records a completed session and, where applicable, adds managed completion keys. `src/utils/stats.ts:119–138` counts completed statuses. `src/pages/GoalsPage.tsx:93–105` consumes that count. A managed below-target result is still independently marked partial.
- **Impact and cause.** A mistakenly saved attempt counts toward adherence and can consume a required slot. The status conflates ending the runner, attendance and evidence of work.
- **Proposed solution.** Offer Resume, save as an attempt or explicitly discard when no work was recorded. Preserve partial sessions with valid results. Record the reason for ending separately from performance. Define whether assessments and lightweight recovery count toward the athlete’s chosen weekly target, and display the definition.
- **Alternative.** Add a no-results confirmation and exclude empty sessions from derived adherence while keeping them in history.
- **Dependencies and acceptance.** TRN-03, TRN-09, DAT-10. Test empty, all-skipped, one valid set, intentional zero-rep attempts, optional recovery, completed assessment and preview. No silent deletion, bogus attendance or accidental advancement. Keep old records readable.

## Delivery guidance

1. Protect the log, stop false awards and preserve the original target through replacement. Keep interrupted and failed attempts as evidence. Correct repeated-stage and empty-session behavior before adjusting scheduling.
2. Share a single interpretation of comparable sets across history, goals, readiness and coaching. Separate actual work, compliance with the plan, and a user’s decision to move forward. Keep existing logs immutable when changing a recommendation policy.
3. Add a deterministic daily suggestion, reviewed substitutions and bilingual cues. Show the plan’s rationale, exact evidence, missing observations and a way to override. A small habit summary can report planned, attempted, completed and skipped sessions independently.
4. Treat plateau detection as a future experiment. First show a sequence of comparable exposures, including target changes, assistance and voluntary rest. A flat best set with more total reps is not enough evidence to declare stagnation. Collect feedback on whether these explanations help before choosing a detection threshold.
5. AI is unnecessary for eligibility, awards, scheduling or arithmetic. An optional future explanation could summarize already computed, user-approved facts. It should never infer pain, technique, motivation or readiness from a missing entry or write a plan change without confirmation.

Useful release measures include the percentage of recommendations that link to qualifying evidence, the number of contradictory awards in the regression corpus and completion of a resumed session without losing entered work. These are proposed measures. No production telemetry was collected.
