# Screen and workout experience

[Audit index](EXECUTIVE_SUMMARY.md) · [Training decisions and eight athlete questions](TRAINING_REVIEW.md) · [Viewport evidence](evidence/viewport-matrix.csv)

**Design judgment.** Keep the CalisTrack mark, lime primary action on ink, large readable numbers, rounded surfaces, bilingual shell and explicit active-session return. The most important screen currently puts training context above the viewport and the set controls below it. Designing around the next physical action will do more for the product than replacing its visual language.

## Screen map

The map follows `src/App.tsx:218–262`. All 18 athlete route patterns were opened in a clean local Chrome profile with the production build. Examples below refer to observed states, not every branch of a route. Pages without a configured backend show built-in content. A direct visit and a normal click path answer different questions. “Redesign” refers to the task flow, “repair” to a defect, and “refine” to local changes. IDs refer to the detailed registers.

| Athlete screen | Observed experience, decision and evidence |
|---|---|
| First launch and replay | **Refine.** [Welcome](screens/01-welcome.png) is focused, offers Skip and a time estimate. All 11 steps worked through [final action](screens/24-tour-end.png). It sends a new user to an empty builder. Prefer a sample day with the tour available later. UX-03, `src/features/onboarding/OnboardingExperience.tsx:378–404`. |
| `/` | **Redesign.** [After enrolling](screens/14-home-managed.png), Home still offers setup. The CTA silently adopts the personal beginner plan. A returning personal user gets useful stats but two simultaneous resume prompts. TRN-02, UX-03/04. `src/pages/DashboardPage.tsx:34–125`. |
| `/program` | **Redesign.** Two managed beginner cards, another recommended start and a personal builder compete. [Mobile](screens/grid-program-390-en-dark.png) and [desktop](screens/grid-program-1440-en-dark.png). Keep edit and play distinct. Surface active work before discovery. UX-03/04, `src/pages/ProgramsPage.tsx:24–127,218–239`. |
| `/program/new` | **Repair.** [Clear empty state](screens/route-program-new.png), then an empty day can be saved and launched. Add a next step linking the empty day to the picker. ENG-02/04. `src/pages/ProgramEditorPage.tsx:201–275`. |
| `/program/:id` | **Refine.** Existing Workout A expands with schedule, estimated minutes, reorder and targets. Preserve direct day links and collapse. Show a compact read-only summary before editing and retain numeric drafts on Back. ENG-04. `src/pages/ProgramEditorPage.tsx:60–75,300–446,548–610`. |
| `/programs/managed/:programKey` | **Redesign.** Foundation's equipment and flexible-stage explanation are useful. [Enrolled](screens/12-enrolled.png) and [preview](screens/13-preview.png). Next action below the first viewport, long repeated weeks and no visible tab selection. Put current attempt and session goal first. TRN-02/03/05/06, DAT-11, UX-03/04. `src/pages/ManagedProgramPage.tsx:33–54,99–160`. |
| `/exercises` | **Redesign discovery.** Search in Hebrew found results in English. Custom creation persisted one local row. [Library](screens/route-exercises.png) is extremely long, filters take up most of the first screen and switch languages mid-form. Use compact result rows, explicit source, movement and equipment filters. UX-04/06, TRN-07/13, ENG-11. `src/pages/ExercisesPage.tsx:35–161,211–310`. |
| `/exercises/:id` | **Refine.** Push-Up detail offered numbered cues, mistakes, demonstration and library return. Improve specificity and distinguish identity silhouette, written fallback and playable demo. TRN-13, DAT-07. `src/pages/ExerciseDetailPage.tsx:12–91`. |
| `/workout/:id` | **Redesign and repair first.** Active, no-session, preparation, timing, replacement, rest, completion, reload and offline states were exercised. ENG-02/03/05, UX-01/02/07/08. See the full journey below. |
| `/history` | **Refine.** Empty state offers a workout. Completed list clearly shows date, sets and effort, even when effort was never chosen. Add source, partial status and correction entry. TRN-15, UX-08. `src/pages/HistoryPage.tsx:8–68`. |
| `/history/:id` | **Refine after integrity repair.** [All sets are immediately editable](screens/20-details.png). Use summary-first viewing and an explicit Edit action. Show consequences before correction or deletion. DAT-08/10, ENG-04. `src/pages/HistoryDetailPage.tsx:17–175`. |
| `/progress` | **Refine.** [Empty](screens/route-progress.png) and [one workout](screens/21-progress.png) give a sensible next step. Keep scope, best/total and range controls, label lifetime versus chart window, expose comparable source sets and an accessible table. DAT-08, TRN-10/11. `src/pages/ProgressPage.tsx:39–137,201–258`. |
| `/goals` | **Repair and streamline.** Created a weekly goal, correctly saw 1/3 in that fixture. [Type choices](screens/23-goal.png) are small. Require compatible units, distinguish skill unlock from a movement target, link weekly settings. DAT-09, UX-06/07. `src/pages/GoalsPage.tsx:20–58,145–257`. |
| `/settings` | **Restructure.** [Preferences](screens/route-settings.png) measured 2,829 px tall at 390. Group training, appearance, notifications, help and data controls, move admin to a quiet separate entry. Explicitly separate reset and opt-out. UX-09, DAT-14, SEC-11. `src/pages/SettingsPage.tsx:40–110,140–167,345–439`. |
| `/skills` | **Refine.** Three clear structured paths, level counts and direction-aware arrows. Add prerequisite and next-action summaries. [Hebrew view](screens/grid-skills-430-he-dark.png). ENG-06, `src/pages/SkillsPage.tsx:2`. |
| `/skills/:skillKey` | **Refine.** Front Lever shows the current level, practice and locked previews. Surface History and next qualification beside the action instead of requiring an overflow menu. Explain invalid content rather than returning silently. TRN-12, ENG-01/06. `src/pages/SkillPage.tsx:8–15`. |
| `/skills/:skillKey/levels/:levelKey` | **Refine.** [Tuck level](screens/05-level.png) has performance, prescription, demonstrations and optional preparation. Bring the outstanding criterion and assessment action above long exercise details. TRN-01/12. `src/pages/SkillLevelPage.tsx:23–91,149–280`. |
| `/skills/:skillKey/assessment` | **Repair navigation.** Front Lever opened its ordinary path with Start current level. The real assessment is gated in the level page. Link to the eligible level or show the exact prerequisite. UX-04. `src/App.tsx:259`, `src/pages/SkillPage.tsx:8–15`. |
| `/skills/:skillKey/history` | **Repair immediately.** [Error boundary](screens/03-skill-history.png) on empty and post-save routes. Preserve a general History escape and correct the selector. ENG-01, `src/pages/SkillHistoryPage.tsx:5`. |
| Unknown athlete URL | Router falls back to Home (`src/App.tsx:261`). A missing workout with no active session showed Choose workout. A stale ID with another session rendered the wrong workout. ENG-05. |

### Admin route map

**Only the [unconfigured login](screens/route-admin.png) and redirect to it were seen in Chrome.** Protected descriptions below are source and existing isolated test observations. There was no attempt to sign in, inject a browser session or bypass authorization. No claims of rendered admin quality are made. Route prefixes are literal, with parameters as defined in `src/App.tsx:219–239`.

| Destination | Assessment and proposed direction |
|---|---|
| `/admin/login` | **Refine.** Clear missing-config alert, disabled sign-in, autocomplete and LTR credentials. Preserve safe errors and restore the intended destination after authorized login. `src/pages/admin/AdminLoginPage.tsx:17–51` currently goes to Exercises. |
| `/admin` and shared shell | **Refine.** Four task cards, consistent return and logout actions. Intentional logout and timeout share expiry treatment. Separate feedback, preserve current draft and avoid stale refresh. `src/pages/admin/AdminDashboardPage.tsx:5–28`, `src/pages/admin/AdminLayout.tsx:16–69`, SEC-05, ENG-04. |
| `/admin/exercises` | **Refine.** Coverage counts, lifecycle, query, category, difficulty and visual filters are valuable. Label catalogue totals versus filtered results. Verify missing video separately from any asset. `src/pages/admin/AdminExercisesPage.tsx:42–130`, UX-10. |
| `/admin/exercises/new` | **Repair.** Reject duplicate stable keys explicitly, separate create from update, disclose draft visibility and localization completeness. `src/pages/admin/AdminExerciseEditorPage.tsx:138–172,213–264`, SEC-01/10. |
| `/admin/exercises/:exerciseId/edit` | **Restructure.** Separate translations, movement taxonomy, visual, media and publication with visible dirty status. Preserve locale-specific fields and protect merged sources across all actions. `src/pages/admin/AdminExerciseEditorPage.tsx:285–362,448–610`, SEC-04/10/14. |
| `/admin/exercises/merge` | **Repair before wider use.** Keep bilingual search, side-by-side review, blockers and typed target. Lock both choices while previewing and require a current server-checked revision. `src/pages/admin/AdminExerciseMergePage.tsx:77–159`, SEC-03/04, UX-11. |
| `/admin/media` | **Repair labeling.** A dashboard card redirects to Exercises. Deep-link to filtered coverage or name the card Manage demonstrations in Exercises. `src/App.tsx:227`, `src/pages/admin/SuggestedVideosPanel.tsx:1–181`, UX-10. |
| `/admin/skills` | **Refine.** Distinguish original, override, draft, QA and released version. Avoid replacing the athlete registry. `src/pages/admin/AdminSkillBuilderPage.tsx:63–172`, SEC-02/09. |
| `/admin/skills/new` and `/admin/skills/:skillKey/edit` | **Restructure.** Metadata, levels, warm-ups, assessment and publishing share one large form. Provide linked validation errors, stable-key change review, revision summary and draft recovery. `src/pages/admin/AdminSkillBuilderPage.tsx:174–222,303–398,590–725`, SEC-13. |
| `/admin/skills/:skillKey/preview` | **Refine.** Preserve preview per level, show version and content source plus loading, rejected and missing states. `src/pages/admin/AdminSkillQaPage.tsx:19–85,134–153`, ENG-06. |
| `/admin/skills/:skillKey/test/:levelKey` | **Repair isolation.** Keep QA indicator throughout preparation, timing and finish. Test exit after session expiry. `src/pages/WorkoutPage.tsx:151–207,366–371`, ENG-05. |
| `/admin/programs` | **Repair.** Keep publication controls and distinguish public availability from editor lifecycle. Show release and newer drafts independently. `src/pages/admin/AdminProgramBuilderPage.tsx:93–123,177–293`, SEC-09. |
| `/admin/programs/new` and `/admin/programs/:programKey/edit` | **Restructure.** Use collapsible phase/week/day structure with a persistent validation summary. Keep canonical keys protected and preview changes before publication. `src/pages/admin/AdminProgramBuilderPage.tsx:307–385,450–469,700–729`, SEC-13. |
| `/admin/programs/:programKey/preview` and `/admin/programs/:programKey/preview/:weekKey/:workoutKey` | **Repair deep links.** Search, warnings, media filters and mobile rows are useful. Active component reads programKey only. Expand and focus the requested day and terminate missing-content loading. `src/pages/admin/AdminProgramBuilderPage.tsx:871–945`, UX-10. |
| `/admin/programs/:programKey/versions` | **Repair.** Shows the program key and a statement about immutability without listing versions. Provide actual release records, effective dates and comparison, or hide the promise. `src/pages/admin/AdminProgramBuilderPage.tsx:948–966`, DAT-11, SEC-08, UX-10. |
| `/admin/programs/:programKey/test/:weekKey/:workoutKey` | **Repair isolation.** QA uses the shared active slot and misses skill-specific test badging and return logic. `src/pages/admin/AdminProgramBuilderPage.tsx:899–904`, `src/pages/WorkoutPage.tsx:151–206,366–371`, ENG-05. |

## Workout walkthrough

| Moment | Keep | Change and validation target |
|---|---|---|
| Choose and start | Personal play button, previewable managed day and resume banner | Start the named session or explain the existing one. Single next action with session goal and equipment. Never discard active work to start something else. UX-03/04. |
| Prepare | [Optional phase](screens/15-managed.png), [Done or Skip](screens/16-warmup.png) and no forced record for skill warm-up | Clarify why Workout A scores a wrist warm-up while managed preparation is unscored. Keep historical labels intact. Add per-side cues and avoid generic coaching. TRN-04/13. |
| Understand | [Demonstration fallback](screens/18-demo.png), target and historical scope | Show the exercise, set number, target range, unit and effort together. Explain RIR as repetitions left and RPE as perceived effort. Keep optional guidance distinct from observed technique and post-workout difficulty. `src/components/WorkoutEffortCue.tsx:6–22`. |
| Enter and repeat | Half reps, [separate added kg](screens/22-weighted.png), Copy previous set and previous workout | A typed result plus Complete, or Copy plus Complete, is reasonable. Keep explicit confirmation. Make the most recent comparable value a single visible shortcut. Collapse empty history and show disabled reasons. UX-01. |
| Hold | Manual seconds, stopwatch and countdown, adjustable setup delay | Show measured versus adjusted time and allow correction. Give an explicit interrupted result review. Tie each running timer to a specific attempt. ENG-03. |
| Rest and advance | Pause, resume, reset, skip and input lock during rest | Show remaining time and controls where the completed set was. Do not jump past the next exercise name. Offer an optional transition rest after the last set. UX-01. |
| Replace | [Candidate reasons](screens/10-replace.png) and the choice to keep completed work | First show compatible substitutions, equipment and implications for assessment, next target and existing sets. Hide program edits when they cannot be applied. Preserve the original on cancel. TRN-01/07/08, UX-07. |
| Interrupt | Same-tab drafts, saved session and active banner | Clearly label saved versus pending values. Protect active drafts, elapsed timers, selected feedback and pending updates. DAT-03/04/12, ENG-03/09. |
| Finish and decide | [Counts and notes](screens/19-complete.png), [history detail](screens/20-details.png) | Show completed, skipped and unknown work before Save. Confirm durable storage before celebration. Then explain one result and next step with a link to the evidence. UX-08, TRN-06/12/15. |

## UX finding register

Each heading identifies a category. The next line gives classification, severity, confidence, complexity and regression risk. Measurements came from desktop Chrome. Task completion rates and athlete preferences have not been measured.

<a id="ux-01"></a>

### UX-01 · One-handed set entry and rest

**UX improvement · High · High · Medium · High**

Evidence and cause — `src/pages/WorkoutPage.tsx:348–462,469–538,604–666,817–887` places a long header, two unpopulated history rows and disabled copy buttons before entry. At 390 × 844, Wrist Warm-Up was 1,917 px tall, input y=847, Complete y=1,023. Autofocus [scrolled past the exercise](screens/04-workout.png). Weighted Complete was at y=1,201. After a squat, [the view](screens/09-rest-after-reps.png) showed a disabled countdown while pause/reset/skip were at y=451 above the current scroll position. `src/components/Toast.tsx:9–23` can cover controls for 2.6 seconds.

Impact and proposal — Repeated trips between the target, entry and rest invite missed actions. Keep a compact movement and target header, input, previous result and reachable action together. Replace that action region with rest controls, move the cue above entry, and reserve space for feedback. Alternative is an anchored jump between context and controls. Depends on ENG-03, UX-02 and keyboard tests. Accept when each state shows its movement, target, value and next action without manual vertical scrolling at 390 × 844 with keyboard closed. With keyboard open keep the active field and confirmation reachable. Copy never commits and a second tap cannot duplicate.

<a id="ux-02"></a>

### UX-02 · Tablet runner overflow

**Confirmed bug · High · High · Small · Medium**

Evidence and cause — [768 capture](screens/25-tablet.png) and [geometry](evidence/viewport-matrix.csv) show 1,040 px document width at 768 × 1,024 in all four language/theme combinations. English main starts at x=272 and ends at 1,040. Finish spans x=933–1,000. The 17rem sidebar starts at md, while the flex item has a full width plus margin and intrinsic minimums with a wide queue. `src/layouts/AppLayout.tsx:39–84`, `src/pages/WorkoutPage.tsx:348–385,854–887`, `src/index.css:28–33`. The exact minimal CSS change needs testing.

Impact and proposal — Main controls leave the viewport. Constrain the flex child and nested grid minimum widths and keep scrolling local to the queue. Alternative is retaining mobile navigation until the runner fits. Depends on shell regression checks. Accept when 767/768/769 px and all requested sizes in RTL/LTR fit the viewport, Finish and rest controls remain visible, and the queue remains independently scrollable at zoom.

<a id="ux-03"></a>

### UX-03 · First plan and program hierarchy

**UX improvement · High · High · Medium · Medium**

Evidence and cause — `src/features/onboarding/OnboardingExperience.tsx:379–403` routes new users to create, `src/pages/DashboardPage.tsx:77–91` silently adopts, and `src/pages/ProgramsPage.tsx:75–126` recommends multiple choices. `src/pages/ManagedProgramPage.tsx:111–159` expands all stages. Foundation at 393 × 852 measured 10,849 px before and 12,489 px after enrollment with Start at y=898. Active personal play appeared at y=819 at 390.

Impact and proposal — A returning user must rediscover the plan. Give a single explicit choice between sample, enrollment and build. Show requirements, first-week frequency, later changes and examples. Expand the current week only. Alternative is a sticky current-stage shortcut above the existing timeline. Depends on TRN-02/03 and DAT-11. Accept when enrollment alone populates Home, no setup action creates an unexpected second plan, a current session can start directly and all future previews remain reachable.

<a id="ux-04"></a>

### UX-04 · Discoverability and route meaning

**Confirmed architectural weakness · Medium · High · Small to medium · Medium**

Evidence and cause — `src/layouts/AppLayout.tsx:19–54,89–123` omits the standalone Library, Goals and History. The latter two depend heavily on the personal-program branch of `src/pages/DashboardPage.tsx:77–158`. Library is reached via tour or detail return, with a separate embedded picker (`src/pages/ProgramEditorPage.tsx:555–581`). `src/utils/navigation.ts:1–6` misses plural managed URLs. The assessment alias renders the normal path. `src/pages/ProgramsPage.tsx:42–50,224–237` labels a different template Start while navigating to the current one if creation fails.

Impact and proposal — Add Library under Program and History and Goals under Progress, available even for skill-only users. Resolve aliases to a meaningful destination and present Resume explicitly. Alternative is a concise More menu with contextual links. Depends on ENG-05 and stable routes. Accept when every destination is reachable from a fresh installation without replaying the tour, current tab is announced correctly and a labeled action cannot silently open another workout.

<a id="ux-05"></a>

### UX-05 · Contrast and hierarchy

**Confirmed accessibility defect · High · High · Small to medium · Medium**

Evidence and cause — [Light program](screens/grid-program-390-en-light.png) and [dark catalogue](screens/grid-program-1440-en-dark.png). Token contrast computed from `tailwind.config.js:7–13` and `src/index.css:24–33,71–115`. Lime #b7f36b on #f8fafc is 1.25:1, slate #94a3b8 on that background is 2.45:1, and #64748b on #111619 is 3.83:1. Lime on ink is 15.08:1. Small active labels reuse accent or decorative values, including `src/pages/ProgramsPage.tsx:60–90`. These token examples are below [W3C's normal-text minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) on the stated surfaces. Composited overlays need separate checks.

Impact and proposal — In bright conditions athletes may miss labels or targets. Define foreground roles for each surface, keep lime for action fill and pair it with ink. Alternate is scoped class replacements before token consolidation. Depends on both themes and attention to badges over lime. Accept when rendered normal text reaches 4.5:1 and large text 3:1, with visible focus, disabled reasons and no meaning conveyed by color alone.

<a id="ux-06"></a>

### UX-06 · Incomplete Hebrew and mixed-direction values

**Confirmed bug · Medium · High · Medium · Medium**

Evidence and cause — [Library](screens/grid-exercises-440-he-light.png), [Goals](screens/26-he-goal.png) and [runner](screens/runner-393-he-light.png). Hebrew settings correctly flip navigation, but filter labels, result count, empty goals and controls remain English. `src/pages/ExercisesPage.tsx:14–27,85–105,287–299`, `src/pages/GoalsPage.tsx:148–185`, `src/pages/WorkoutPage.tsx:374–390,589–606` and `src/utils/recommendations.ts:26–46` mix literals and translations. Individual numeric isolates do not keep the whole fraction together. See TRN-13 for content coverage.

Impact and proposal — A user may misread counts, mixed names or actions. Centralize locale keys, format entire count/unit groups, preserve proper names with auto direction, audit plurals and sign-off with a Hebrew reader. Alternative is prioritizing workout and goals first. Depends on content authors, historical names and unit semantics. Accept when all system strings including errors and accessible names pass an EN/HE journey, set 1 of 6 and 9.5 reps + 10 kg are unambiguous and persisted custom names stay unchanged.

<a id="ux-07"></a>

### UX-07 · Modal accessibility and touch targets

**Confirmed bug · Medium · High · Medium · Medium**

Evidence and cause — Replacement opened with focus outside the dialog and Escape left it open. `src/components/ExerciseReplacementSheet.tsx:55–99` sets modal semantics without focus ownership. `src/components/ManagedWorkoutPreviewDialog.tsx:22–32` handles Escape only. `src/components/ConfirmDialog.tsx:21–45` reuses the same title ID across instances such as `src/pages/SettingsPage.tsx:424–439`. `src/pages/GoalsPage.tsx:155–206` uses min-h-13 outside the configured scale. Goal type rows measured 20 or 40 px, [Already warmed up](screens/15-managed.png) 20 px, Finish 32 px and Delete set 35 px.

Impact and proposal — Keyboard users can reach background actions and smaller controls demand accuracy while training. Standardize focus entry, containment, Escape, restoration and unique labeling with a native dialog wrapper where practical. Use 44 px as a product target for frequent actions and verify hit area separately from icon size. Alternative is a shared tested focus hook for portal-heavy flows. Depends on dropdown stacking and physical keyboard checks. Accept with keyboard-only and VoiceOver journeys, no background activation, clear confirm versus dismiss focus, and reachable actions at larger text sizes. See [WAI modal interaction guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

<a id="ux-08"></a>

### UX-08 · Completion and feedback honesty

**Confirmed UX weakness · High · High · Medium · High**

Evidence and cause — [Zero sets](screens/11-skill-finish.png) and [16 sets](screens/19-complete.png) both received Strong work. `src/pages/WorkoutPage.tsx:68–72,174–206,1047–1135` defaults technique to good and both ratings to 3 before input, then routes away. In Chrome the untouched zero-set session displayed Effort 3/5.

Impact and proposal — Missing observations become facts. Use unset ratings, label partial sessions, prompt explicitly for assessment evidence and summarize target versus actual, changes, records and one next step after durable Save. Alternative is retaining the current page with an optional rating control and a single linked result card. Depends on DAT-04/08/10 and TRN-01/15. Accept when unanswered values remain unknown, zero sets cannot unlock or inflate attendance, partial work survives and older ratings are never silently reclassified.

<a id="ux-09"></a>

### UX-09 · Settings save model

**Confirmed bug · Medium · High · Small · Low**

Evidence and cause — `src/pages/SettingsPage.tsx:19–65,125–166,345–358` commits language immediately but previews theme on the document while retaining it locally. Selecting Light, navigating to Program without Save and reloading showed Light then Dark. The root effect (`src/App.tsx:62–69`) shares the same document class.

Impact and proposal — Users cannot tell what was retained. Use one persisted settings owner with immediate save for discrete choices and validated drafts for numbers. Alternative is one visible Save and Cancel bar that reverts previews on departure. Depends on DAT-03/04 and TRN-09. Accept when visible and stored preferences agree across navigation and reload, invalid values are explained, and an async notification refresh cannot undo unrelated edits.

<a id="ux-10"></a>

### UX-10 · Editorial destinations and status

**Confirmed architectural weakness by source · Medium · High · Medium · Medium**

Evidence and cause — `src/pages/admin/AdminDashboardPage.tsx:8–14` advertises Media while `src/App.tsx:227` redirects. `src/pages/admin/AdminExercisesPage.tsx:81–95` treats any media row as video, including a draft or image. `src/pages/admin/AdminProgramBuilderPage.tsx:871–891,948–966` ignores the preview day parameters and has a static version page.

Impact and proposal — Editors can mistake asset presence for public video coverage or a placeholder for auditable history. Link directly to the intended filter/day, define image/video and draft/public dimensions and list actual versions. Alternative is relabeling or removing unsupported affordances until data access is ready. Depends on SEC-01/08/09/14. Accept with isolated admin tests for draft-only, image-only, published video, unknown day and two release versions.

<a id="ux-11"></a>

### UX-11 · Stale merge preview

**Potential risk · High · Medium · Small to medium · High**

Evidence and cause — `src/pages/admin/AdminExerciseMergePage.tsx:113–145,149–157` clears preview on selection, but the earlier async response can install an old impact report. Selects stay enabled during preview. Execution uses the current pair and typed target. `src/services/exerciseMerges.ts:163–175` sends no preview revision. The server rechecks eligibility. This does not prove a forbidden merge can execute.

Impact and proposal — A valid merge could be approved using counts from another pair. Freeze selection or reject old responses by pair and sequence, then bind confirmation to current revisions. Alternative is a server-generated expiring review token. Depends on SEC-03/04. Accept when slow A→B followed by C→B never enables an action against the old report and any intervening edit requires fresh review.

## Design system decision

Keep Tailwind and the existing components. Reuse the native dialog, localized action patterns, visible focus styles, logical spacing, reduced-motion rule and the custom select's keyboard work. Consolidate one modal contract, one source of theme state, one inline error pattern and common button sizes before evaluating another library. A focused accessible primitive is worth comparing only if nested select, keyboard and focus tests still fail. Its benefit would be maintained interaction handling, weighed against style integration, RTL, portal, bundle and regression costs. Larger typography remains useful for live values. Reserve it for those values and keep instructions, movement names and effort visible together.

The least disruptive work is correcting labels, contrast, touch sizes, route aliases and focus. Home, the active runner, program navigation and post-workout decisions need substantive redesign. Admin publication and merge require safer workflow contracts before visual changes.
