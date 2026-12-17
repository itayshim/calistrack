# Prioritized findings and action index

[Executive summary](EXECUTIVE_SUMMARY.md) · [Implementation roadmap](IMPLEMENTATION_ROADMAP.md) · [Reliability gates](TESTING_AND_RELIABILITY_AUDIT.md)

**68 findings and 10 investments.** 2 Critical, 44 High and 22 Medium findings. These include 39 confirmed bugs, 23 confirmed weaknesses, 4 potential risks and 2 UX improvements. The separate opportunity list rates the need each proposal addresses. These counts describe observations, not independent incidents. Some issues share causes.

Read groups in release order. 1A and 1B can proceed independently. Within a group, start from the top while respecting the dependencies on each card. A low-cost safeguard may precede its permanent solution. The roadmap identifies those quick wins. Open the ID to see category, evidence, paths, user impact, mechanism, remedy, alternative, complexity, regression risk, dependencies and acceptance tests.

- **Critical** means an ordinary action or plausible upgrade failure can destroy the sole durable user record without a warning. **High** covers blocked core flows, false training credit, significant integrity or authorization failures and potentially serious risks. **Medium** covers narrower or recoverable problems. **Low** would indicate minor friction. Cosmetic observations are folded into the relevant screen.
- **Confirmed bug** means a reproduced incorrect result or an unambiguous code path, including computed contrast. **Confirmed weakness** means the implementation lacks a guarantee or has a demonstrable design limitation. **Potential risk** needs timing, grants or platform conditions to produce harm. **UX improvement** is a judgment based on a measured or observed flow. Screen-level preferences and future product effects remain unverified hypotheses until tested with athletes.
- Confidence applies to the observed mechanism. The individual cards state narrower limits on real-device behavior and production exposure. Technical severity is separate from npm's package severity.

## 1A · Protect the only copy

Suggested lead — Client persistence and QA.

| Detail | Severity | Classification | Confidence | Finding or investment |
|---|---|---|---|---|
| [DAT-01](DATA_INTEGRITY.md#dat-01) | Critical | Confirmed bug | High | A failed load can erase the only copy |
| [DAT-03](DATA_INTEGRITY.md#dat-03) | Critical | Confirmed bug | High | A stale tab can replace newer workouts |
| [DAT-04](DATA_INTEGRITY.md#dat-04) | High | Confirmed bug | High | The store announces completion before saving succeeds |
| [DAT-02](DATA_INTEGRITY.md#dat-02) | Medium | Confirmed bug | High | Startup rewrites the AppData version to 14 |
| [DAT-05](DATA_INTEGRITY.md#dat-05) | High | Confirmed bug | High | Backup validation permits duplicate sessions and incomplete state |
| [DAT-06](DATA_INTEGRITY.md#dat-06) | High | Confirmed bug | High | A late catalogue response can undo a personal edit |
| [DAT-13](DATA_INTEGRITY.md#dat-13) | Medium | Confirmed bug | High | A backup can lose exercise labels while retaining sets |
| [QA-01](TESTING_AND_RELIABILITY_AUDIT.md#qa-01) | Medium | Confirmed bug | High | Test suite depends on ambient application configuration |
| [QA-02](TESTING_AND_RELIABILITY_AUDIT.md#qa-02) | High | Confirmed weakness | High | Passing contracts miss browser and database behavior |

## 1B · Contain editorial, device and release risks

Suggested lead — Backend, security and release engineering.

| Detail | Severity | Classification | Confidence | Finding or investment |
|---|---|---|---|---|
| [SEC-05](BACKEND_REVIEW.md#sec-05) | High | Confirmed bug | High | A delayed refresh can restore a logged-out administrator |
| [SEC-01](BACKEND_REVIEW.md#sec-01) | High | Confirmed weakness | High | Draft demonstration files are stored in a public bucket |
| [SEC-04](BACKEND_REVIEW.md#sec-04) | High | Confirmed bug | High | Removing a copied media row can delete another exercise's file |
| [SEC-03](BACKEND_REVIEW.md#sec-03) | High | Confirmed weakness | High | Merge eligibility and rollback claims exceed the recorded guarantees |
| [SEC-10](BACKEND_REVIEW.md#sec-10) | High | Confirmed bug | High | Ordinary exercise saves can erase localized data or partially publish changes |
| [SEC-11](BACKEND_REVIEW.md#sec-11) | High | Confirmed bug | High | Failed unsubscribe can reverse an explicit notification opt-out |
| [SEC-06](BACKEND_REVIEW.md#sec-06) | High | Potential risk | High | The public push service has weak input and resource boundaries |
| [SEC-08](BACKEND_REVIEW.md#sec-08) | High | Potential risk | Medium | Enrollment updates and grants leave version access underspecified |
| [SEC-13](BACKEND_REVIEW.md#sec-13) | High | Confirmed weakness | High | Publication trusts a client validation result and the most recent draft |
| [ENG-10](ENGINEERING_AUDIT.md#eng-10) | High | Confirmed weakness | High | Dependency and build reproducibility |
| [DAT-14](DATA_INTEGRITY.md#dat-14) | Medium | Confirmed weakness | High | Reset leaves device notification registration separate |
| [SEC-12](BACKEND_REVIEW.md#sec-12) | Medium | Confirmed weakness | High | Push records outlive the visible workout controls |
| [SEC-15](BACKEND_REVIEW.md#sec-15) | Medium | Confirmed weakness | High | The checked-in deployment guide cannot reproduce the backend |

## 2 · Keep the runner and history usable

Suggested lead — Workout, mobile and platform.

| Detail | Severity | Classification | Confidence | Finding or investment |
|---|---|---|---|---|
| [ENG-03](ENGINEERING_AUDIT.md#eng-03) | High | Confirmed bug | High | Countdown is attributed to the wrong movement |
| [ENG-02](ENGINEERING_AUDIT.md#eng-02) | High | Confirmed bug | High | Invalid workout can block the active slot |
| [ENG-01](ENGINEERING_AUDIT.md#eng-01) | High | Confirmed bug | High | Skill History render loop |
| [TRN-01](TRAINING_REVIEW.md#trn-01) | High | Confirmed bug | High | Replacing a required exercise can satisfy it without a result |
| [DAT-12](DATA_INTEGRITY.md#dat-12) | High | Confirmed bug | High | The first workout for a missing managed skill cannot finish |
| [UX-02](PRODUCT_AND_UX_AUDIT.md#ux-02) | High | Confirmed bug | High | Tablet runner overflow |
| [ENG-04](ENGINEERING_AUDIT.md#eng-04) | High | Confirmed bug | High | Browser Back can discard an edit |
| [ENG-05](ENGINEERING_AUDIT.md#eng-05) | High | Confirmed weakness | High | Runner ignores URL identity and mixes QA with personal sessions |
| [TRN-08](TRAINING_REVIEW.md#trn-08) | High | Confirmed bug | High | Workout-only substitutions silently ignore edited targets |
| [SEC-07](BACKEND_REVIEW.md#sec-07) | High | Confirmed weakness | High | Rest job retries and cancellations do not form one consistent state machine |
| [ENG-08](ENGINEERING_AUDIT.md#eng-08) | High | Confirmed weakness | High | Delivery and consent are conflated on resume |
| [ENG-09](ENGINEERING_AUDIT.md#eng-09) | Medium | Potential risk | Medium | Updates and notification clicks can displace in-progress work |
| [TRN-15](TRAINING_REVIEW.md#trn-15) | Medium | Confirmed bug | High | Finishing without work still earns attendance |

## 3 · Stabilize attribution and content releases

Suggested lead — Domain and publishing.

| Detail | Severity | Classification | Confidence | Finding or investment |
|---|---|---|---|---|
| [DAT-07](DATA_INTEGRITY.md#dat-07) | High | Confirmed bug | High | Redirected identities do not agree across screens |
| [DAT-08](DATA_INTEGRITY.md#dat-08) | High | Confirmed bug | High | Personal records omit repeated rows and can change units |
| [DAT-10](DATA_INTEGRITY.md#dat-10) | High | Confirmed weakness | High | Editing or deleting history leaves credited progress behind |
| [DAT-11](DATA_INTEGRITY.md#dat-11) | High | Confirmed weakness | High | An enrollment can silently follow a different definition |
| [SEC-09](BACKEND_REVIEW.md#sec-09) | High | Confirmed bug | High | The admin program list can install a draft into the athlete catalogue |
| [SEC-02](BACKEND_REVIEW.md#sec-02) | High | Confirmed bug | High | Saving a new skill draft withdraws the existing publication |
| [UX-11](PRODUCT_AND_UX_AUDIT.md#ux-11) | High | Potential risk | Medium | Stale merge preview |
| [SEC-14](BACKEND_REVIEW.md#sec-14) | Medium | Confirmed bug | High | Media order and primary selection can disagree |
| [ENG-06](ENGINEERING_AUDIT.md#eng-06) | Medium | Confirmed weakness | High | Publication loading is not observable consistently |
| [ENG-07](ENGINEERING_AUDIT.md#eng-07) | Medium | Confirmed weakness | High | Mixed responsibilities make regressions expensive |
| [UX-10](PRODUCT_AND_UX_AUDIT.md#ux-10) | Medium | Confirmed weakness | High | Editorial destinations and status |

## 4 · Make the next action clear

Suggested lead — Product, interaction and training.

| Detail | Severity | Classification | Confidence | Finding or investment |
|---|---|---|---|---|
| [UX-01](PRODUCT_AND_UX_AUDIT.md#ux-01) | High | UX improvement | High | One-handed set entry and rest |
| [TRN-02](TRAINING_REVIEW.md#trn-02) | High | Confirmed weakness | High | Home cannot reconcile personal, managed and skill training |
| [TRN-03](TRAINING_REVIEW.md#trn-03) | High | Confirmed bug | High | Attempt and enrollment states disagree about available actions |
| [TRN-04](TRAINING_REVIEW.md#trn-04) | High | Confirmed bug | High | The runner loses the meaning of per-side work |
| [UX-08](PRODUCT_AND_UX_AUDIT.md#ux-08) | High | Confirmed weakness | High | Completion and feedback honesty |
| [UX-03](PRODUCT_AND_UX_AUDIT.md#ux-03) | High | UX improvement | High | First plan and program hierarchy |
| [UX-04](PRODUCT_AND_UX_AUDIT.md#ux-04) | Medium | Confirmed weakness | High | Discoverability and route meaning |

## 5 · Make controls legible, accessible and consistent

Suggested lead — Design, localization and accessibility.

| Detail | Severity | Classification | Confidence | Finding or investment |
|---|---|---|---|---|
| [UX-05](PRODUCT_AND_UX_AUDIT.md#ux-05) | High | Confirmed bug | High | Contrast and hierarchy |
| [UX-06](PRODUCT_AND_UX_AUDIT.md#ux-06) | Medium | Confirmed bug | High | Incomplete Hebrew and mixed-direction values |
| [UX-07](PRODUCT_AND_UX_AUDIT.md#ux-07) | Medium | Confirmed bug | High | Modal accessibility and touch targets |
| [UX-09](PRODUCT_AND_UX_AUDIT.md#ux-09) | Medium | Confirmed bug | High | Settings save model |
| [TRN-13](TRAINING_REVIEW.md#trn-13) | Medium | Confirmed weakness | High | Most bundled exercise guidance is generic |

## 6 · Reduce measured costs

Suggested lead — Performance and QA.

| Detail | Severity | Classification | Confidence | Finding or investment |
|---|---|---|---|---|
| [ENG-11](ENGINEERING_AUDIT.md#eng-11) | Medium | Confirmed weakness | High | Rendering and storage costs scale with the log |

## 7 · Explain progression and analytics

Suggested lead — Training logic and analytics.

| Detail | Severity | Classification | Confidence | Finding or investment |
|---|---|---|---|---|
| [TRN-06](TRAINING_REVIEW.md#trn-06) | High | Confirmed bug | High | A zero-success stage can be called ready |
| [TRN-12](TRAINING_REVIEW.md#trn-12) | High | Confirmed bug | High | Skill status can contradict the evidence |
| [TRN-11](TRAINING_REVIEW.md#trn-11) | High | Confirmed bug | High | Weighted totals and records can misstate performance |
| [TRN-07](TRAINING_REVIEW.md#trn-07) | High | Confirmed bug | High | Strength substitutions can rank mobility drills first |
| [TRN-05](TRAINING_REVIEW.md#trn-05) | High | Confirmed weakness | High | Foundation’s advertised adaptive progression is disconnected |
| [DAT-09](DATA_INTEGRITY.md#dat-09) | Medium | Confirmed bug | High | Goals accept incompatible evidence |
| [TRN-09](TRAINING_REVIEW.md#trn-09) | Medium | Confirmed bug | High | A blank weekly target creates a 260-week streak |
| [TRN-10](TRAINING_REVIEW.md#trn-10) | Medium | Confirmed bug | High | Skipping is interpreted as declining performance |
| [TRN-14](TRAINING_REVIEW.md#trn-14) | Medium | Confirmed weakness | High | Milestones lack an observable evidence window |

## Product investments in value order

Suggested lead — Product discovery and delivery.

| Detail | Severity | Classification | Confidence | Finding or investment |
|---|---|---|---|---|
| [OPP-01](PRODUCT_OPPORTUNITIES.md#opp-01) | Critical | Opportunity | High | Recovery and portability |
| [OPP-02](PRODUCT_OPPORTUNITIES.md#opp-02) | High | Opportunity | High | A runner designed around one set |
| [OPP-03](PRODUCT_OPPORTUNITIES.md#opp-03) | High | Opportunity | High | Today, including missed sessions and rest |
| [OPP-04](PRODUCT_OPPORTUNITIES.md#opp-04) | High | Opportunity | High | Explain the workout result |
| [OPP-05](PRODUCT_OPPORTUNITIES.md#opp-05) | High | Opportunity | High | First session and program fit |
| [OPP-06](PRODUCT_OPPORTUNITIES.md#opp-06) | High | Opportunity | High | Reviewed regressions and equipment-aware alternatives |
| [OPP-07](PRODUCT_OPPORTUNITIES.md#opp-07) | High | Opportunity | High | Visible skill prerequisites |
| [OPP-08](PRODUCT_OPPORTUNITIES.md#opp-08) | High | Opportunity | High | Personal progression with evidence |
| [OPP-09](PRODUCT_OPPORTUNITIES.md#opp-09) | Medium | Opportunity | High | Progress and consistency worth interpreting |
| [OPP-10](PRODUCT_OPPORTUNITIES.md#opp-10) | Medium | Opportunity | Medium | Optional continuity and reminders |

