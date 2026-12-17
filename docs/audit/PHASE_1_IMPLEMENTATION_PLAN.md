# CalisTrack Phase 1 implementation plan

**Data integrity, recovery, security and authorization**

Planning checkpoint · 17 December 2026 · Phase 0 baseline `3cd06a9` · **Awaiting approval**

[Decisions](#decisions) · [Coverage](#coverage) · [Storage contract](#storage) · [Upgrade risk](#upgrade) · [Work packages](#packages) · [Regression matrix](#validation) · [Release gates](#release)

## Executive summary

**Protect the only copy of each workout first.** Phase 0 observed a completed workout disappear and paused rest return when a second tab changed language. Startup also replaced a simulated newer document with defaults. A failed finish left a success message in memory while the durable record was still active. Administrator logout and notification opt-out were both reversed in controlled service tests.

1. **First change after approval** — make the existing tests independent of local credentials and turn the recorded failures into repeatable regression cases. Deliver an early reader guard and separate the two version numbers. In parallel, contain delayed admin refresh, unsafe editorial writes and development exposure.
2. **Recommended storage decision** — keep React, TypeScript, Zustand and the current workout model. Use native IndexedDB for a single revision-checked local record with recovery copies. Keep the old key available for recovery. Switch authority once per installation only after comparing both copies, rehearsing restore and testing incompatible clients. No athlete account, server backup, synchronization service or network requirement.
3. **Success means a committed result** — exactly one history entry per completed session, one set of applicable credits, no active copy of that session, and the same result after offline reload. Failed writes keep the previous checkpoint and offer the unsaved input for retry or export.
4. **Security needs its own release gates.** Fix client races independently. Establish effective permissions on a disposable backend before changing grants, object access, privileged operations or device registration. Block unsafe legacy operations at the server as well as in the editor. Keep browser patches separate from build-tool patches.

**The largest residual risk is an already running old app.** Until a verified copy exists outside its reach, it can still destroy the only local record. After cutover, it can still lose work written in an old window. No deployment date, timeout or service worker message proves that every suspended client has gone away. [The transition protocol](#upgrade) makes this limitation explicit.

This document proposes work only. It changes no application code, tests, dependencies, configuration or stored records. Validation below is a future acceptance contract. The observations come from the [register](FINDINGS.md), [data review](DATA_INTEGRITY.md), [backend review](BACKEND_REVIEW.md), [roadmap](IMPLEMENTATION_ROADMAP.md), [architecture](CURRENT_ARCHITECTURE.md) and [reliability evidence](TESTING_AND_RELIABILITY_AUDIT.md).

<a id="decisions"></a>

## Decisions for approval

| Decision | Recommended default and consequence | Approval point |
|---|---|---|
| D1 · Scope | Authorize the test baseline first. Review evidence per package before promoting it. Keep the current stack, design and offline product. Use existing test tools and the isolated browser harness. No new production dependency. | Explicit implementation approval is still required. Approval of this plan alone authorizes no rollout. |
| D2 · Local authority | Adopt native IndexedDB after the reader guard. Use one logical document per revision initially. If it is blocked or unavailable, allow safe reads and export, then retry. A writable fallback would create divergent histories. | Before A3. Confirm supported browsers and the read-only failure mode. |
| D3 · Transition and conflicts | Allow a temporary single-writer guard for legacy clients. Keep the legacy source and protected migration copy. Stop before switching when the source changed. Require review for competing workouts and restored active IDs. Permit automatic reapplication only of independent preference changes. | Before any G release, A4 and the A8 pilot. No automatic merge, legacy cleanup or destructive downgrade. |
| D4 · Recovery and privacy | Retain a verified prior checkpoint, three recent finish checkpoints and the last pre-replacement copy, plus pinned migration and unresolved recovery sources. Disclose local retention, distinguish recoverable reset from erasure and offer separate explicit removal of identified copies. Plain JSON backups contain personal notes. | Before A7. Approve retention, reset wording and file limits after fixture measurements. No silent purges of sole copies. |
| D5 · Admin scope | Sign out the current provider session and invalidate matching local views immediately. Leave unrelated device sessions alone. Prefer temporary read-only editing to unguarded merge, publish, translation or media operations. | Before B1 and B3. All-device sign-out or auth configuration changes require separate review. |
| D6 · Backend authority and assets | Suspend unused browser enrollment writes after checking consumers. Preserve legitimate historical reads. Keep demonstration objects private and issue short-lived authorized playback URLs. Propose a five-minute maximum new URL lifetime, subject to video and cache tests. Retain originals privately. | Before B3–B6. Require an environment-specific reviewed rollout and separate production authorization. |
| D7 · Device consent and retention | Keep notification choices. Ambiguous legacy state requires confirmation before new registration. Retain cleanup credentials only as needed. Propose seven days for terminal delivery records and sanitized diagnostics, removal of disabled endpoints after acknowledged cleanup, and no automatic deletion of enabled registrations in this phase without an approved inactivity policy. | Before B7–B9. Approve device re-enrollment, provider support, retention and deletion boundaries. |
| D8 · Release changes | Review the exact Router pair, tool groups and Edge lock changes separately. Prefer compatible patches and locked builds. Require named, dated approval for any temporary exception. | Before each dependency change. No upgrades, migrations or deployments under this checkpoint. |

<a id="coverage"></a>

## Complete Phase 1 remediation map

The [Phase 0 priority groups](FINDINGS.md) assign **nine findings to 1A and thirteen to 1B**. OPP-01 is a separate recovery investment. Each row links the original evidence to a package and a release test. “Contain” means that the unsafe operation must be unavailable wherever the permanent contract is missing. It stays open for Phase 3.

| Audit evidence | Planned disposition | Packages | Proof |
|---|---|---|---|
| [DAT-01](DATA_INTEGRITY.md#dat-01) · Critical | Separate absence, incompatibility and damage. Stop every writer and preserve the source. | [A1](#a1), [A2](#a2), [A3](#a3) | [V01–03](#v01) |
| [DAT-03](DATA_INTEGRITY.md#dat-03) · Critical | Compare generation and revision inside the transaction. Reject stale workout changes. Isolate legacy writers. | [A1](#a1), [A3](#a3), [A4](#a4), [A5](#a5), [A8](#a8) | [V04–08](#v04), [V14](#v14) |
| [DAT-04](DATA_INTEGRITY.md#dat-04) · High | Publish only after commit. Complete once or preserve the previous checkpoint. | [A4](#a4), [A5](#a5) | [V06–10](#v06) |
| [DAT-02](DATA_INTEGRITY.md#dat-02) · Medium | Separate AppData v15 from merge RPC v14. | [A1](#a1), [A2](#a2) | [V02](#v02) |
| [DAT-05](DATA_INTEGRITY.md#dat-05) · High | Decode nested data, compare a staged candidate, snapshot and replace atomically. | [A2](#a2), [A7](#a7) | [V03](#v03), [V11–13](#v11) |
| [DAT-06](DATA_INTEGRITY.md#dat-06) · High | Project shared data over current personal data and reject old responses. | [A6](#a6) | [V05](#v05), [V13](#v13) |
| [DAT-13](DATA_INTEGRITY.md#dat-13) · Medium | Preserve referenced labels, recorded units, aliases and redirects offline. | [A6](#a6), [A7](#a7) | [V02](#v02), [V11](#v11) |
| [QA-01](TESTING_AND_RELIABILITY_AUDIT.md#qa-01) · Medium | Make configured and disabled provider cases deterministic. | [T0](#t0) | [V00](#v00) |
| [QA-02](TESTING_AND_RELIABILITY_AUDIT.md#qa-02) · High | Run browser, lifecycle, upgrade and effective access tests for this phase. | [T0](#t0), [A8](#a8), [B2](#b2) | [V00–25](#v00) |
| [OPP-01](PRODUCT_OPPORTUNITIES.md#opp-01) · Recovery | Provide automatic checkpoints, save status and validated portable restore. | [A7](#a7), [A3](#a3)–[A5](#a5) | [V08–14](#v08) |
| [SEC-05](BACKEND_REVIEW.md#sec-05) · High | Reject late auth results, serialize refresh and revoke the intended session. | [B1](#b1) | [V15](#v15) |
| [SEC-01](BACKEND_REVIEW.md#sec-01) · High | Deny public draft bytes and listing, including legacy paths. | [B4](#b4), [B2](#b2)–[B3](#b3) | [V16–17](#v16) |
| [SEC-04](BACKEND_REVIEW.md#sec-04) · High | Revoke browser object deletion and detach shared references safely. | [B4](#b4), [B3](#b3) | [V18](#v18) |
| [SEC-03](BACKEND_REVIEW.md#sec-03) · High | Contain by freezing destructive merges and withdrawing unsupported rollback claims. | [B3](#b3), [B4](#b4) | [V18](#v18) |
| [SEC-10](BACKEND_REVIEW.md#sec-10) · High | Protect localized fields and commit parent and translations as one reviewed change. | [B5](#b5), [B3](#b3) | [V19](#v19) |
| [SEC-11](BACKEND_REVIEW.md#sec-11) · High | Persist intent separately and make opt-out win over pending work. | [B7](#b7), [B8](#b8) | [V21](#v21) |
| [SEC-06](BACKEND_REVIEW.md#sec-06) · High · risk | Scope device authority, validate destinations and bound work at both endpoints. | [B8](#b8) | [V22](#v22) |
| [SEC-08](BACKEND_REVIEW.md#sec-08) · High · risk | Verify actual grants. Remove unused mutation rights and prevent entitlement changes. | [B2](#b2), [B3](#b3) | [V16](#v16) |
| [SEC-13](BACKEND_REVIEW.md#sec-13) · High | Contain legacy publish paths. Require exact reviewed revision and trusted validation on enabled paths. | [B6](#b6), [B3](#b3) | [V20](#v20) |
| [ENG-10](ENGINEERING_AUDIT.md#eng-10) · High | Patch reachable browser routing and remediate tools in separate changes. | [B10](#b10), [B11](#b11) | [V24–25](#v24) |
| [DAT-14](DATA_INTEGRITY.md#dat-14) · Medium | Separate training reset from device disconnect and surface pending cleanup. | [B7](#b7), [A7](#a7), [B9](#b9) | [V13](#v13), [V21](#v21), [V23](#v23) |
| [SEC-12](BACKEND_REVIEW.md#sec-12) · Medium | Minimize delivery data, document retention and test expiry and removal. | [B9](#b9) | [V23](#v23) |
| [SEC-15](BACKEND_REVIEW.md#sec-15) · Medium | Reproduce backend state, lock Edge inputs, isolate preview and rehearse rollback. | [B2](#b2), [B11](#b11) | [V16](#v16), [V25](#v25) |

### Explicit boundaries

- **Phase 2 retains** ENG-01–05, ENG-08/09, SEC-07, DAT-12 and related training and layout changes. This plan guards commit, consent and update boundaries only. It does not fix the Skill History render loop, empty runner, replacement countdown, missing-skill scoring or complete notification delivery state machine. A post-commit screen failure must leave one saved session. A computation failure must leave recoverable active work. Neither is a reason to repeat a completion.
- **Phase 3 retains** DAT-07/08/10/11 and the broader identity, correction, release and draft model, including SEC-02/09/14 and permanent SEC-03/04/10/13 work. Guard against draft leakage at privileged transitions, preserve historical inputs and block operations whose safety depends on unresolved identity. Do not recalculate records, reverse awards, reassign attempts, publish old drafts or change training rules.
- CSV, new dashboards, athlete accounts, background workout uploads, cloud merge, new coaching, visual redesign and unrelated cleanup are excluded. Use existing English/Hebrew, themes, status and confirmation components for essential recovery and error states.

<a id="storage"></a>

## Recommended storage and recovery contract

### Why change persistence now

Today `calistrack.app.v1` is one localStorage string. A tab saves a copy of the entire document after updating memory. The [recorded failure](evidence/data-probes.out.txt) makes atomic comparison and replacement a correctness requirement. The 1,000-session fixture was 4,979,529 UTF-8 bytes and took 10.68 ms to serialize and assign to a Map. Those figures do not measure browser quota, mobile I/O or IndexedDB speed.

| Option | Benefit | Cost and decision |
|---|---|---|
| Keep localStorage and listen for changes | Minimal code and familiar export | A read and later write can interleave. A notification arrives too late to prevent that. Reject as the final writer. |
| Add Web Locks and a guarded legacy document | Serializes participating tabs if every path follows the protocol | Old clients ignore locks. Coordinating recovery copies, version markers and the live key across failures needs a separate protocol. Useful only as a short-lived mitigation. Avoid building two writers. |
| **Native IndexedDB, immutable AppData revisions and a current pointer** | A single local transaction can check the base, store the result and advance recovery references. Existing domain types stay intact. | Async callers, upgrade handling and additional disk space require testing. Recommended for concurrency and rollback. Keep a staged, offline-readable legacy source. |
| Normalize every session, set and projection immediately | Smaller updates for large histories | More joins, migrations, validation and backup complexity. Defer unless device measurements show document commits are unworkable. Preserve the same repository contract if splitting records becomes necessary. |

### One write boundary

**Proposed flow** — existing pages → Zustand actions → typed commands → local repository → validated committed state → UI effects. Keep domain calculation pure and local. Use a thin native adapter under `src/services/`, with the existing `src/services/storage.ts` as a compatibility boundary during the move. File names for new modules are proposals.

| Repository operation | Contract |
|---|---|
| `open()`, `read()` | Return a discriminated state and a consistent read of the head, payload and required metadata. Loading, migration, conflict and recovery states have no normal write capability. |
| `commit(command, base)` | Accept an explicit intent, operation ID, expected generation and revision, and relevant session/row/timer IDs. Return committed revision, already committed result, conflict, incompatible, unavailable, quota failure or indeterminate outcome. Never accept a stale whole Zustand snapshot. |
| `observe()` | Use BroadcastChannel where supported to send only generation and revision hints after commit. On resume, focus, pageshow, reconnect or a gap, reread the authority. Lost or unordered messages cannot affect correctness. |
| `exportCommitted()`, `exportRaw()`, `listRecovery()` | Read a consistent revision or a specifically selected original. Label pending edits separately. Never call a file verified just because a download started. |
| `stageRestore(input)`, `confirmRestore(plan, base)`, `reset(base, scope)` | Decode into a fresh allowlisted object, preview effects and compare the same base at confirmation. A successful replacement creates a new generation and invalidates outstanding work. |

The model leaves a future Supabase adapter a defined boundary for stable IDs, operation identity, revisions, deletions and explicit conflicts. Keep local revision distinct from any future remote revision. There is no athlete identifier, synchronization queue, extra upload, database dependency or account bootstrap in Phase 1. Any future implementation needs separate consent, owner authorization, remote idempotency and deletion rules.

**Proposed IndexedDB layout.** Use one database, for example `calistrack-athlete`. Keep its structural version, repository format, minimum reader/writer, portable backup version, AppData schema **15** and merge client contract **14** independent.

- **Head** — one record containing a random installation lineage, generation, increasing revision, current and recovery pointers, format gates and the legacy source fingerprint at adoption. Never trust a file's revision as local authority.
- **Revisions** — immutable validated athlete payloads with a stable encoding and digest, original identity/label metadata and protected recovery references. Include a terminal session index or equivalent durable receipts keyed by session ID. A receipt records the operation, input identity, completion time, committed revision and outcome. Edits and deletions must not turn a terminal ID back into an available active ID. Keep only necessary identifiers for deleted records. Keep terminal IDs across ordinary restore and recoverable reset, including IDs from superseded heads. Rebuild them from verified history when importing a legacy file. Include minimal terminal protection in a portable backup without copying deleted content or local credentials. Never infer prior completions on a fresh device from evidence the file lacks.
- **Recovery** — pinned original strings, migration baseline, separately identified recovery candidates and conflicts. Keep the manifest and payloads consistent. A digest detects accidental mismatch. It provides no proof of authenticity. Never deserialize functions, UI state or permissions.
- **Device state** — separate, nonportable consent generation, cleanup status and registration references managed by B7–B9. A restore must not reauthorize a device. Keep admin session data, job secrets, caches and volatile drafts out of athlete records. No authorization decision may use an imported field.

### Read, validate and preserve

| Observation at startup | Allowed action |
|---|---|
| Both stores readable and empty, no migration, recovery records or surviving adoption marker | Initialize once, conditionally inside a transaction. Check the legacy key again before promotion. An empty string is malformed. Complete site-data loss can look identical to a new device. Keep restore available. |
| Compatible committed head | Validate digest, schema, references and invariants, then hydrate once. Compare surviving legacy source with the adoption fingerprint. Never reimport it on ordinary boot. |
| Supported legacy version 1–15 with no adopted head | Capture the exact source and available redirect evidence. Stage migration on a copy, compare and follow the cutover procedure. Handle apparent v14 documents containing v15 attempts. |
| Invalid JSON, damaged nested data, failed migration, missing head with prior traces, missing payload or bad checksum | Enter recovery. Preserve the original in place and, if storage works, quarantine a byte-preserving copy in a protected slot. Show the error path and available verified snapshots. Require explicit restore. Never silently fall back to the preceding revision. |
| Higher document, backup, database or writer version | Stop mutation. Preserve raw readable data, identify the required compatible build and allow export. Never downgrade or open the database with a destructive upgrade. An unreadable newer database may require its newer client to export. |
| Blocked upgrade, denied read, unavailable IndexedDB, failed copy or uncertain prior adoption | Keep writes off, show retry, close-other-window and accessible export options. Missing access is never evidence of absence. If an older copy is readable, identify it as potentially stale. |

Validate source shape **before** migration and the full current shape afterwards. For each supported source version, record the expected transformations and fixture provenance. Run migrations deterministically using captured inputs. Avoid dependence on the live registry, current clock, fresh IDs or fetch order. Restrict generated legacy IDs to deterministic, collision-checked repairs such as missing first-attempt links. Preserve original values and a transformation log. Never replace a previously recorded unit with today's catalogue unit.

**Preservation oracle.** Compare these projections by ID and recorded order before migration, after commit, after two cold boots and after export to a clean offline origin. Counts alone cannot establish preservation.

| Data | Required equality or explicit migration rule |
|---|---|
| Workout and active state | Session IDs and status, original start/end timestamps, names, notes, ratings, selected index, warm-up/cooldown, completion state, active timer identity, original deadlines and paused values. No automatic credit on restore. Flag expired or ambiguous running timers for review. |
| Exercises, rows and sets | Original IDs, row order and repeats, target and replacement links, merged-from IDs, skips, set IDs/order, completion flags/times, notes, fractional reps, seconds and kg including zero. Convert legacy `time` and `value` only with known units. Retain ambiguous evidence without guessing. |
| Programs and progression | Personal programs, goals, templates, schedule and active choice. Managed program key, version, phase/week/day, enrollment, attempts including repeated stages, decisions, dates and all key lists. Preserve detached and preview flags. No implicit attempt reset or version advancement. |
| Skills and personal records | Skill/level/template links, assessment IDs, recorded metrics, successful sessions, unlocked/mastered levels and active level. Compare existing PR and progress outputs against the same frozen reference catalogue and all underlying evidence. Preserve known discrepancies for later review. No retroactive rescoring. |
| Identity and preferences | Custom records and names in both languages, canonical and runtime IDs, stable keys, redirect chains and recorded units. Preserve all settings including notification choice, language, theme, sound, timing and onboarding. Device delivery authority stays local. |

Reject duplicate or conflicting IDs in their real scope, invalid status transitions, unsafe keys, impossible values, invalid indices and broken required links. Repeated occurrences of an exercise with different row IDs are legal. Bound file bytes before reading, nesting, collection sizes, strings and numeric ranges using the largest approved fixtures plus headroom. Use exact-limit and limit-plus-one tests. Oversized existing data enters exportable recovery without truncation. For unsupported fields or ambiguous legacy duplicates, preserve raw input and report the path. Optional missing historical references stay visible as unresolved. Do not synthesize a missing label, date, version or measurement. Keep linked-template repairs distinct from detached user edits.

### Atomic write and conflict policy

1. Capture a typed intention against the view the person edited. Assign operation IDs, timestamps and set IDs once per intent. Queue dependent actions in that tab. Track the last committed snapshot separately from dirty form values. A failed predecessor blocks dependent commands, including Finish.
2. Read the committed base. Compute and validate the candidate, receipts, comparison and digest outside the write transaction. No network, user prompts, unrelated awaits or asynchronous hashing inside the transaction.
3. In one IndexedDB `readwrite` transaction covering the head and affected stores, reread the authority. Check format, minimum writer, generation, referenced revision and operation/session preconditions. Require all writers to include the head. Check generation **before** recognizing retries. Abort on inconsistent data or any failed request. On a matching base, write the new payload, receipt, required recovery references and head together.
4. Resolve success only from transaction **complete**. An individual request succeeding is insufficient. Request `strict` durability where supported for athlete commits. Validate the browser's actual behavior and log capability in the test evidence. The [IndexedDB specification](https://www.w3.org/TR/IndexedDB-3/) describes durability as a hint. A completed transaction is the app's acknowledgement boundary. It cannot guarantee survival of hardware failure or cleared site data.
5. Publish the committed snapshot once, then navigate, clear the matching draft, announce success and start eligible notification effects. Ignore acknowledgements older than an already observed head. If the outcome is unknown after suspension, read the receipt and current head before any retry. A lost response never proves rollback.

| Collision | Resolution |
|---|---|
| B changes language after A saves | Send the changed field and its base value. If the generation is unchanged and that field has not changed, recalculate on the latest head and compare again. If already equal, return a no-op. A conflicting field prompts review. Never send the old settings object or old workout. |
| Two tabs start, edit the same set, finish versus edit, or cancel versus finish | The first valid commit wins. Require the expected session and session state for every workout command. The second tab refreshes without replacing its draft. Show the competing revision and allow copy/export or explicit reapplication after review. Never combine sets by time or silently take ownership. |
| Two identical finishes or a retry after a lost acknowledgement | Check a terminal receipt for that session and matching intent, including the captured active revision and user inputs. Return the original outcome even if another tab has advanced the head. Ignore retry-only timestamps when comparing intent. Different inputs require review. Never issue a second credit, erase a newer active workout or replay success effects. |
| Import, reset or snapshot restore while another window is stale | Use a new generation even when the contents look identical. Reject all old commands, including preferences, timers and late loads. A reviewed file may contain an older active form of a terminal session. Block its promotion as active, preserve both sources and require resolution. |
| Quota, abort, connection loss or conflicting catalogue | Leave the last complete revision intact. Keep dirty data in memory with a visible unsaved state, retry and a clearly labeled emergency export. If storage still works, retain an independent recovery draft. Do not promise that memory-only work survives termination. |

**Completion invariant.** Within one transaction, move the one matching active workout to history, preserve final inputs and completion timestamp, apply the existing eligible skill and enrollment changes once, clear only its active/timer state and record the terminal receipt. QA previews retain their existing no-credit behavior. A failed evaluation cannot commit half a workout. A previously completed or intentionally deleted session cannot be reactivated by a callback, stale view, old backup or automatic rollback. An explicit correction of a saved workout is a distinct guarded command.

### Backup, snapshots and low storage

- **Local checkpoints.** Keep the previous verified revision on every commit. Pin the three latest distinct completed-workout checkpoints and the last pre-import/reset/restore checkpoint. Reuse references when they point at the same revision. Pin the adoption source and any unresolved recovery branch separately. Rotate only disclosed redundant checkpoints after a successful commit and verification. Never delete the current head, a pinned source, a conflict or the only copy of displaced work to make space. Require export and explicit release if a protected slot would otherwise be overwritten.
- **Portable JSON v1.** Use a distinct envelope with application identifier, backup format, source schema/build, capture time, revision for diagnosis, counts, payload, historical identity dictionary, validated redirect evidence and integrity digest. Include active work and all portable preferences. Keep original identifiers separate from resolved aliases. Exclude admin data, device secrets, subscriptions, signed URLs, caches, recovery copies and unsaved UI data. Label raw rescue exports as unvalidated and potentially private. Never send a backup to Supabase. Report last export generation separately from a file the user has re-opened and verified.
- **Restore.** Accept audited legacy AppData JSON and the new envelope. Check digest where supplied, then independently validate. Compare added, missing and changed records, active work, conflicting terminals, unresolved references, units, attempts, PR evidence and preference effects. Show both revisions and replacement scope before confirmation. No side effects on preview, cancel or failure. Back up the current head in the same transaction that installs the selected candidate. Block stale previews and ambiguous activation. Replace only after explicit confirmation. No automatic union of device histories. A byte-equivalent retry is a no-op. Recovery from a snapshot uses the same path and a new generation.
- **Quota and privacy.** Estimate capacity for source, staging, next revision and required checkpoints, then handle actual transaction failure regardless of estimates. Never clear athlete storage or offline shell resources as an automatic fix. Offer offline export, retry after freeing space and review of redundant copies. Browser persistence permission can be evaluated separately. All local copies share an eviction boundary under [browser storage rules](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). A file held elsewhere is the recovery path after total loss.
- **Reset.** Disclose what remains on this device, including protected snapshots, the legacy key, separate device registration and any user-held files. A recoverable training reset starts a fresh generation. Explicit permanent removal needs a separate, scoped confirmation and verification for all listed local copies. Never clear the entire origin or claim successful erasure while an old window can repopulate it. A disconnect is a distinct action. No public content or admin account changes follow a training reset.

<a id="upgrade"></a>

## Older PWA instances and the remaining loss window

**Use a reader-first release followed by one authority switch.** G denotes the guarded legacy build, N the first transactional build. A client may jump straight from the audited build to N while offline for weeks between visits. No release may assume G ran.

| Period | What can still go wrong | Required protection and exit |
|---|---|---|
| Before G reaches a profile and while only legacy writers exist | An unpatched tab can still seed over corrupt or newer data and overwrite another tab's completed workout. | Advise one working window, save/export and close old windows at a safe point. G protects failed reads on updated clients. Allow at most one writable G window. An unpatched window still ignores that restriction and can overwrite G. |
| First N read through protected capture | localStorage and IndexedDB have no cross-store transaction. A legacy save can occur between any two reads. Work overwritten before capture may be unrecoverable. | Read exact legacy bytes including available redirect evidence. Pin a copy outside the old writer's keys before normalization. If the copy fails, stop. A previous trusted export may be the only earlier copy. |
| Capture through adoption | An older window can change or clear the legacy source. Two N clients can attempt adoption. | Stage without authority. Compare raw source again, verify the candidate from disk and run the preservation oracle. Require the expected unadopted head in the promotion transaction. Only one N wins. On a changed source, save both candidates for review. |
| Immediately after promotion and indefinitely while old clients can resume | A late write can race the last legacy check. Old windows may show a resurrected workout, lose each other's new legacy work, change old cache keys or send old device requests. They cannot write the new athlete database via the audited writer. | Recheck immediately after commit and on legacy storage events, launch, pageshow and focus. Compare with the adoption fingerprint. Preserve observed changes as separate reviewable inputs, never as the head. Show a persistent warning and offer exports. Missed intermediate legacy writes cannot be reconstructed. |
| Two N builds, blocked upgrade or rollback | A client can hold an older schema, worker or lazy chunk. A previous bundle can attempt to write a newer database. | Check minimum reader/writer and generation at open and commit. On `versionchange`, stop writes and close the connection. On `blocked`, show close/retry guidance. A compatible reader may export. No automatic deletion or down-conversion. |

**Guard release condition.** Use an exclusive [Web Lock](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API) for the lifetime of a writable G view. Acquire it before reading the base. Other G windows are read-only and must reload fresh data after acquiring ownership. Compare the exact legacy value and adoption marker immediately before each save, updating the expected value only after success. On any difference, lost ownership or failed write, stop, retain pending input and offer export. Never steal a lock from a suspended window. If coordination is unavailable, G is read-only. This limits cooperating legacy writers without building another commit protocol. It cannot close the race with pre-G code. If the guard cannot ship safely, skip its standalone release and include the reader in N.

**Cutover sequence per profile**

1. Open the repository before mounting editable views or starting persistence effects. Where supported, N must obtain the same guard lock for the migration interval and recheck for an existing head inside it. If G owns the lock, ask the user to finish or export and close that view. The normal N writer relies on IndexedDB transactions. A fresh installation also records its authority so that a subsequently opened G view refuses to initialize legacy data. If a verified head exists, use it. If only a surviving adoption marker, incomplete staging or recovery records remain, ask for recovery. Never reimport a stale legacy source automatically after evidence of adoption.
2. Record an additive adoption-intent marker outside the existing key before promoting. Store only lineage and source fingerprint there. Require it for legacy adoption, with an explicit retry if unavailable. A full localStorage quota can block even a tiny marker. Offer raw export and explicit removal of replaceable, already captured public cache data, never removal of the legacy athlete key. An orphan marker after interruption leads to inspection and safe resume. A verified head remains authoritative even if the marker later disappears. This marker helps compatible clients detect partial loss. It cannot constrain old code.
3. Capture, migrate and verify under a staging ID. Compare a stable digest of the input and normalized preservation projections. Read back the staged candidate and test portable export/decode before first activation. If unsupported, changed, low on space or unverified, leave the legacy value untouched. A staged candidate never wins over a committed head.
4. Promote by conditional transaction and mark adoption committed in IndexedDB. Record completion of the auxiliary marker separately. Reopen and compare. On mismatch, restrict to recovery and offer both originals. On success, allow writes only to N. Never mirror a new save back to the old key or copy a v16 document into it.
5. For legacy divergence, show a comparison with the adoption baseline and current head. Distinguish a stale copy from unique later sets or edits. Retain differing inputs, allow export and reviewed replacement through A7, block terminal-to-active collisions. Without a safe mapping, leave both recoverable and keep the N session authoritative.

**PWA activation.** Keep prompt mode in `vite.config.ts`. Defer update-and-reload while a write, unsaved draft, restore or active workout is open. Ask other reachable windows to report readiness. Where readiness is unknown, prefer natural activation after close. Do not force a worker to take over a mixed set of pages. Retain compatible shell assets through the tested overlap, handle missing chunks without repeated reload, and preserve drafts on notification focus. [Service worker lifecycle guidance](https://web.dev/articles/service-worker-lifecycle) explains why immediate activation can mix two builds. The worker has no authority to edit training records.

**Rollback rule.** Keep a tested N-compatible read-only recovery build available before the first promotion. Disable further adoption on unaffected installations if a defect appears. For adopted installations, fix forward or switch to the compatible reader, preserve all later commits and export. Never point an adopted profile back at the old key. An offline client cannot receive an instant remote stop. Its local validation must suffice. Scope guarantees to windows sharing the same browser storage partition. Separate profiles or devices require deliberate file transfer.

<a id="packages"></a>

## Independently testable work packages

**Estimates** are engineering effort for implementation, focused tests and review. S ≈ 1–2 days, M ≈ 3–5, L ≈ 6–10. They exclude owner decisions, device access, rollout observation and production approval. Split an L package into the indicated internal steps with separate test evidence. No package inherits deployment permission from another.

**Order and dependencies**

- T0 → A1 → A2 → A3 → A4 → A5. A6 can start after A2, with A4 required for integration. A7 needs A3–A6. A8 qualifies the combined client. G may ship earlier after its own gates. A2–A7 can be tested independently in isolation. Do not enable a partially converted writer in a normal client.
- After T0, run B1, B2, B10 and B11 independently. Immediate operational containment can be prepared alongside T0. B2 → B3 → B4, B5 and B6. B2 → B8 → B9. B7 uses A4 and the B8 contract for full rollout. A7 and B7 share reset semantics. A8 requires safe local consent handling and an identified safe dependency baseline. If B8 is pending, hold new remote registrations and background scheduling, retain preferences, expose cleanup status and keep foreground timers working. Local data protection must not wait for a backend deployment.
- Each package lists its automated test IDs from the [matrix](#validation) and a separate human check. Capture failing baseline evidence for each bug, green evidence on the candidate, an upgrade comparison and a rollback result. Independent QA reviews the evidence before promotion. New code stays inactive until its listed prerequisites pass.

<a id="t0"></a>

### T0 · Reproducible baseline and failing fixtures

**QA-01, QA-02 · M · Low regression risk · first, no prerequisites**

- **Cause and files.** Configuration is read before fetch mocks. jsdom and source assertions miss browser and policy behavior. See `src/services/supabase.ts`, `src/test/setup.ts`, `vite.config.ts`, `src/services/{supabase,exerciseMerges}.test.ts` and `src/pages/admin/{AdminSessionExperience,AdminExercisesVisualFilter}.test.tsx`.
- **Change.** Inject fixture settings before module evaluation, reset modules and spies between modes, block unexpected network access and explicitly exercise disabled mode. Assert that filtering introduces no additional request relative to each mode. Reuse [browser](evidence/browser-probes.cjs.txt), [data](evidence/data-probes.cjs.txt) and [service](evidence/backend-probes.mjs.txt) inputs in isolated origins. Use controlled clocks, deferred responses and test barriers instead of sleeps. Record the browser/runtime versions and deterministic fixture seeds.
- **Migration and compatibility.** No runtime migration. Preserve every existing test's intent. Port synchronous assertions to await committed outcomes as required. Two assertions encode known defects — `src/services/storage.test.ts:37–41` expects seed-shaped success on malformed storage and `src/services/exerciseMerges.test.ts:69` expects schema 14. Replace those expectations with stricter safety checks in A1 and independently assert the RPC still uses 14. Document each changed assertion. Never hide failures with skips or real credentials.
- **Regression risk.** A blanket provider mock can hide broken offline behavior. Include an explicit provider-disabled suite and a failing unexpected-request trap.
- **Acceptance.** Automate V00, then add regression cases with their owning packages. Manually run both modes from a clean archive and inspect outbound requests and test discovery. No reliance on ignored environment files, scratch artifacts or production services.
- **Release and rollback.** Require reproducible results before functional changes. If a harness masks a real integration failure, isolate and repair that harness, preserve the failing case and block promotion. No deployment or athlete recovery action.

<a id="a1"></a>

### A1 · Guard startup and stop schema regression

**DAT-01, DAT-02, DAT-03 containment, QA-02 · M · High risk · follows T0**

- **Cause and files.** A failed read returns a seed and startup redirects persist it. The merge client number overwrites the schema. Touch `src/services/{storage,appSchema,exerciseMerges}.ts`, `src/store/useAppStore.ts`, `src/App.tsx`, `src/pages/{ManagedProgramPage,SettingsPage}.tsx`, `src/locales/translations.ts` and the two T0 tests.
- **Change.** Introduce typed read states and a central write gate below all save, import and reset paths. Gate timers, reconciliation, redirect installation and normalization as well as routes. Skip no-op writes. Preserve the incoming document schema through redirects. Make migration the only version transition. Provide raw rescue and retry even when normal UI cannot mount.
- **Migration and compatibility.** G reads prior formats without a schema bump and leaves failed inputs untouched. Use only the existing writer on supported, validated legacy state while no adoption or higher-format signal exists. Refuse ambiguous import/reset until protected replacement is available. Unknown status, including blocked reads, suspends writes. Apply the [single-writer release condition](#upgrade). G does not deliver the final DAT-03/04 guarantees.
- **Regression risk.** A legitimate older profile could become read-only. Classify it visibly and preserve export while fixing the reader. A bare guard cannot make a previously unpatched finish durable.
- **Acceptance.** Automate the startup portions of V01–03 and the G-only cases in V04 and V14, including StrictMode, focus and a delayed startup effect. Manually boot a future document twice, export its original, compare bytes, then initialize a genuinely empty fixture. Check both locales and denied access.
- **Release and rollback.** Require all write entry points covered, D3 approval, one writable G window at most and an emergency read-only reader. If G misclassifies a valid log, preserve it and patch the decoder. Never revert to seed-on-error. [Legacy risk remains](#upgrade).

<a id="a2"></a>

### A2 · Versioned decoder and preservation fixtures

**DAT-01, DAT-02, DAT-05, DAT-13, QA-02 · M · High risk · follows A1**

- **Cause and files.** Shallow validation accepts duplicate sessions. Migration can rebuild the catalogue before preserving labels. Work in `src/services/storage.ts`, proposed `src/services/athleteCodec.ts`, `src/types/index.ts`, `src/services/exerciseMerges.ts`, `src/utils/{performance,exerciseLocalization}.ts` and migration tests.
- **Change.** Implement the [two-stage decoder and preservation oracle](#storage). Derive a candidate without applying it. Use the same boundary for startup, backup and recovery. Report path-specific errors without writing raw notes to diagnostics.
- **Migration and compatibility.** Inventory v1–15 shapes from existing fixtures and history. Label reconstructions explicitly. Preserve pre-v5 value fields, old timing and sound choices, prior onboarding state, first and repeated attempts, linked and detached templates, custom IDs and original strings. Where historical defaults cannot be distinguished from an explicit preference, retain the value and flag ambiguity. Reject unsupported conversion without dropping the source.
- **Regression risk.** Overly strict validation can reject valid historical values. Test known legacy exceptions alongside malformed lookalikes.
- **Acceptance.** Automate V01–03 and V11 fixture comparisons. Manually compare the v14-with-attempts fixture, a Hebrew legacy template and an offline global-only exercise before and after a second decode. Check that invalid input changes nothing.
- **Release and rollback.** Require reviewed fixture diffs for every supported version. Keep this decoder in shadow validation until A3. On mismatch, use the compatible guard for inspection, preserve raw data and correct the specific migration.

<a id="a3"></a>

### A3 · Transactional repository and protected staging

**DAT-01, DAT-03, DAT-04, OPP-01 · L · High risk · follows A2 and D2**

- **Cause and files.** Whole-key writes lack an atomic revision check or recovery boundary. Add proposed `src/services/athleteRepository.ts` and `src/services/indexedDbStorage.ts`. Keep `src/services/storage.ts` as the legacy reader. Use `src/store/useAppStore.ts` for the adapter boundary.
- **Change.** First test the head, immutable payload, generation and receipt protocol on synthetic data. Then add protected capture and shadow migration. Finally add conditional promotion in an isolated test origin. Include explicit aborted, unknown, denied, blocked, quota and future-format results. Prevent a second adopter from replacing an existing head.
- **Migration and compatibility.** Follow the [cutover protocol](#upgrade). Keep AppData at 15 and write new metadata only to the separate namespace. Retain the legacy key. No production adoption in this package.
- **Regression risk.** Whole-document revisions amplify quota pressure. Measure the full retained set on real phones and block promotion if a representative log cannot be copied and recovered.
- **Acceptance.** Automate V01–04, V08–10 and V14 with a real IndexedDB engine. Manually interrupt each staging step, open two migrators and inspect head and original bytes. Confirm a denied database never triggers a fallback write.
- **Release and rollback.** Require a tested compatible reader, quota headroom and a verified capture before any promotion. Discard only proven disposable test candidates. In real recovery keep partial staging isolated and resume from the verified source. A promoted profile remains on the new authority.

<a id="a4"></a>

### A4 · Route every athlete mutation through the repository

**DAT-03, DAT-04, DAT-06, QA-02 · L · High risk · follows A3 and D3**

- **Cause and files.** The store mutates first, then calls `persist()`. `src/pages/ManagedProgramPage.tsx:44–106` bypasses actions and `src/pages/WorkoutPage.tsx:153` persists on leave. Cover `src/store/useAppStore.ts`, `src/App.tsx`, `src/pages/{SettingsPage,HistoryDetailPage,ExercisesPage,GoalsPage,ProgramEditorPage}.tsx`, onboarding, start/preview callers and timer effects.
- **Change.** Convert settings, personal content and history first, enrollment and stage commands next, then workout and timer callers. Replace direct state writes and full settings saves with explicit intent. Make page-view normalization read-only unless an explicit migration passed. Wait for the committed ID before navigation. Reject stale callbacks by generation, revision and target identity. Track pending, committed and failed values separately. Test for forbidden raw writes and ignored async action results.
- **Migration and compatibility.** No payload change. Use a per-tab queue and conditional repository transactions across tabs. Preserve drafts when the base changes and invalidate old draft namespaces after a verified replacement. Gate adoption on all mutations being converted, including admin previews. No mixed-writer release.
- **Regression risk.** Synchronous callers may treat a Promise as success, especially in workout launch and timer paths. Verify every conditional and navigation with a delayed failure.
- **Acceptance.** Automate V04–10 and V13. Manually repeat the paused-rest/language case with a backgrounded tab and disabled cross-tab messaging. Change an enrollment, note and goal during a delayed save. Observe committed values or explicit conflicts after two reloads.
- **Release and rollback.** Require a complete write-path inventory and caller checks. On stale behavior or false success, disable affected writes and preserve the last committed head plus pending input. Reopen only through a compatible implementation.

<a id="a5"></a>

### A5 · Exactly-once workout completion

**DAT-03, DAT-04 · M · High risk · follows A4**

- **Cause and files.** `src/store/useAppStore.ts:512–590,883–931` constructs completion and credit before persistence. `src/pages/WorkoutPage.tsx:193–206` navigates regardless of result. Cover the repository, `src/features/programs/managedProgramProgress.ts` and existing store/runner tests.
- **Change.** Capture the final inputs once, drain earlier set and note commands, enforce the [completion invariant](#storage) and expose pending, retry and emergency export. Treat a duplicated request as a lookup. A mismatched active version returns conflict. Only the first committed transition can schedule feedback or clear drafts. A later navigation exception never runs Finish again.
- **Migration and compatibility.** Derive terminal protection for existing completed IDs without rerunning progression. Preserve preview behavior, session IDs, timestamps and existing scoring rules. Missing optional historical references must not rewrite evidence. A scoring exception retains active work for recovery pending the separate DAT-12 fix.
- **Regression risk.** A retry after a later session starts could clear that new session or duplicate advancement. Check generation and receipt before touching the current slot.
- **Acceptance.** Automate V04–10 with ordinary, assessment, repeated-stage and preview sessions. Manually double-tap Finish, terminate during save, reopen offline and inspect history, attempt IDs, assessment counts, active slot and timers. Inject a destination render error and verify disk independently.
- **Release and rollback.** Require all-or-nothing fault tests and duplicate proof. If uncertain, read current status by session ID. Offer retry only against a compatible active checkpoint. Never recreate an active session from a stale finish screen.

<a id="a6"></a>

### A6 · Preserve personal edits and historical identity

**DAT-06, DAT-13 · M · Medium risk · follows A2, integrates with A4**

- **Cause and files.** A slow fetch reinstalls a captured personal list. Rehydration drops global-only catalogue rows. Cover `src/App.tsx:190–212`, `src/services/{globalContent,exerciseMerges,storage}.ts`, `src/store/useAppStore.ts`, `src/pages/HistoryDetailPage.tsx` and `src/utils/progressExercises.ts`.
- **Change.** Fetch only shared rows. Derive the view from the latest personal records and current public result. Check generation, locale, request order and source version before cache or registry installation. Preserve a historical dictionary for references in sessions, templates, goals and replacements. Keep personal IDs distinct and retain original redirects and aliases independently of public cache refresh. Read-only historical fallbacks remain unavailable for new selection.
- **Migration and compatibility.** Capture available labels and recorded units before legacy normalization. Preserve missing, cyclic or conflicting identity evidence for review. Never silently map by display name, allow imported redirects to change public authority, or publish imported media. Preserve the existing PR interpretation for unchanged data. This is the portable fallback portion of identity work.
- **Regression risk.** Fallback labels could mask a different personal exercise with the same name. Verify source, ID and recorded unit independently.
- **Acceptance.** Automate V05, V11 and V13. Manually add, edit and delete personal records while reversing public responses and switching languages. Restore without the network, compare a global-only exercise, then reconnect and confirm one history row per original row.
- **Release and rollback.** Require collision and offline parity fixtures. On ambiguity, stop refreshing the affected projection, keep personal records and last verified identity metadata, and display unresolved history. Never replay the late combined array.

<a id="a7"></a>

### A7 · Recovery, export, validated replacement and reset

**DAT-01, DAT-03, DAT-04, DAT-05, DAT-13, DAT-14, OPP-01 · L · High risk · follows A3–A6 and D4**

- **Cause and files.** `src/pages/SettingsPage.tsx:77–111,398–439` selects fields manually and replaces after a shallow parse. `src/store/useAppStore.ts:641–653` merges imported state or removes the only key. Cover the codec, repository, `src/components/ConfirmDialog.tsx` and `src/locales/translations.ts`.
- **Change.** First ship the recovery reader and export capability in the candidate. Next test snapshot rotation and quota behavior. Finally add diff preview, guarded confirmation and scoped reset under the [backup rules](#storage). Use existing surfaces to show storage location, unsaved work, copy dates, conflict counts and what remains after reset. Offer a separate device disconnect through B7.
- **Migration and compatibility.** Read legacy and new backups. Never overwrite the source file. Validate and migrate into a separate candidate, retain a verified pre-replacement revision, increment generation on success and keep device-specific opt-out authoritative. No admin or push token in the file. Never automatically claim a portable opt-in is usable on the destination device.
- **Regression risk.** A correct file can still replace newer work. Invalidate preview on any intervening revision and require a recoverable before-image.
- **Acceptance.** Automate V03, V08–14 and V21. Manually transfer between two clean offline browser profiles, open the downloaded JSON locally, compare the preservation oracle and attempt stale import, quota failure, reset and snapshot recovery in both languages.
- **Release and rollback.** Require device cleanup semantics agreed with B7 and a successful full restore rehearsal before any N cutover. Disable replacement while retaining export if validation disagrees. Recover a selected previous snapshot as a new guarded revision after review, preserving later work.

<a id="a8"></a>

### A8 · Qualify the PWA switch and rollback

**DAT-01, DAT-03, DAT-04, QA-02, OPP-01 · M · High risk · follows A1–A7, reset integration and approved client dependencies**

- **Cause and files.** Already-running clients ignore the new protocol and prompt acceptance currently reloads immediately. Cover `src/components/PwaUpdatePrompt.tsx`, `vite.config.ts`, `src/App.tsx`, `public/push-sw.js`, `src/test/pwa-register-stub.ts` and the two-build browser fixture.
- **Change.** Exercise G → N and direct old → N under the [transition protocol](#upgrade). Defer forced navigation during pending work, keep compatible assets available and check writer capability on every resume and commit. Use actual generated workers for the release suite.
- **Migration and compatibility.** Only this package enables per-installation adoption after the required checks. Retain old sources indefinitely until an approved, explicit cleanup. No fixed time limit establishes safety.
- **Regression risk.** Mixed worker assets can break a lazy route while the device is offline. Verify the rescue reader from a primed cache and on a cold relaunch.
- **Acceptance.** Automate V04, V08–14, V21 and V24. Manually suspend an old installed PWA, update another window, finish offline and resume the old app. Inspect both sources, warning, update deferral, recovery reader, blocked upgrade and direct rollback. Repeat on supported iOS and Android.
- **Release and rollback.** Require a fresh-origin and upgrade pilot with zero unexplained diffs, a compatible recovery build and release authorization. Stop promotion at the first lost record, false success, forced draft loss or broken export. Use the [rollback rule](#upgrade).

## Security and authorization packages

**Evidence boundary.** Phase 0 analyzed 16 migrations, 17 RLS-enabled application tables, two buckets and three Edge entry points. The [mock service trace](evidence/backend-probes.out.txt) establishes client behavior for SEC-05 and SEC-11. Source establishes the declared public bucket, destructive reference path, draft checks and grant assumptions. **Actual policies, effective permissions, existing objects, provider settings, production versions and incidents remain unverified.** SEC-06 and SEC-08 are risks pending environment evidence. No live incident or unauthorized access is inferred.

**Early containment after approval.** Until B3–B6 are enforced, ask the release owner to pause destructive merges, direct demo removal/replacement, unpublished uploads and unverified publishing. Restrict development servers to trusted local access. These are interim operational measures only. Legacy clients can bypass UI restrictions. Any server-side block still needs the reviewed change sequence below.

<a id="b1"></a>

### B1 · Administrator session lifecycle

**SEC-05 · M · Medium risk · follows T0 and D5, independent of athlete storage**

- **Cause and files.** The refresh exchange escapes request cancellation and writes unconditionally after a later logout. Cover `src/services/supabase.ts:80–99,116–216`, `src/pages/admin/AdminLayout.tsx`, `src/features/admin/AdminGuard.tsx` and session tests.
- **Change.** Use one in-flight refresh per session generation. Capture generation, current identity and token identity through login, refresh, role check and protected response handling. Verify before writes, invalidation, events and rescheduling. Invalidate first on logout, stop timers, abort pending work, clear local access and notify only matching session views without broadcasting tokens. Clear protected editor state and avoid carrying a draft into another identity. Attempt provider sign-out for the captured session only. Never restore credentials for a retry.
- **Migration and compatibility.** No athlete or provider schema change. Reject invalid stored sessions and require sign-in. Offline logout clears the local view immediately and discloses unconfirmed remote revocation. Existing access tokens can remain valid until expiry under [Supabase sign-out semantics](https://supabase.com/docs/guides/auth/signout). Server role checks remain mandatory. Older clients can retain the old race until replaced.
- **Regression risk.** A stale failure can invalidate a newer login. Test token rotation and both completion orders, including a late sign-out response.
- **Acceptance.** Automate V15. Manually hold a synthetic refresh during logout, then repeat with another login, demotion and offline logout. Check both UI access and event order, including a delayed 401 from the prior identity.
- **Release and rollback.** Require explicit logout scope and a tested protected-route fixture. If renewal is unreliable, disable automatic refresh and require fresh sign-in while preserving the generation checks. Never revert to accepting late tokens.

<a id="b2"></a>

### B2 · Establish the effective backend and rehearsal environment

**SEC-15, SEC-08, QA-02 · M · Medium risk · follows T0**

- **Cause and files.** Source-string tests and a first-migration guide cannot establish the effective backend. Cover `README.md`, `.env.example`, `vercel.json`, `supabase/migrations/`, `supabase/functions/`, `src/services/{mediaPolicy,exerciseMergeMigration,managedProgramMigration,skillBuilderMigration}.test.ts` and a proposed secret-free release checklist.
- **Change.** Define isolated preview and staging project identifiers, reject production targets in the harness, document dummy public settings, separate server secrets, Edge runtime/import lock, gateway authentication per function, dispatcher owner and schedule, backup and restore. Inventory roles, grants, default privileges, definer owners/search paths, storage policies, bucket flags, referenced paths and any existing consumers. Include current header, cache, SPA, worker MIME and environment checks.
- **Migration and compatibility.** In a later approved disposable environment, provision all 16 historical migrations in order and a separate representative upgrade fixture. Compare final states under restrictive and legacy defaults. Inspect drift before proposing additive migrations. Do not edit applied history or replay destructive historical migrations against production.
- **Regression risk.** An inaccurately seeded environment can give false confidence. Compare effective privileges and the deployed migration ledger before proposing changes.
- **Acceptance.** Automate V16 and V25. A second engineer manually provisions from the guide with synthetic identities and a fake provider, verifies both builders and a due job, and demonstrates that preview cannot mutate production.
- **Release and rollback.** A reviewed inventory and successful rehearsal are prerequisites for backend changes. Rebuild only the disposable fixture on mismatch. Preserve the policy diff, stop promotion and resolve environment drift before changing permissions.

<a id="b3"></a>

### B3 · Least privilege and destructive-operation containment

**SEC-08, SEC-03, SEC-04, SEC-10, SEC-13 · M · High risk · follows B2 and D5–D6**

- **Cause and files.** Enrollment updates bind only the owner, permission defaults vary, and older merge, media and publishing paths lack complete safeguards. Review `supabase/migrations/202608040001_managed_program_builder.sql`, `202608080002_builtin_content_availability.sql`, `202608120001_exercise_merges.sql`, `202607170001_global_content.sql`, `src/pages/admin/{AdminExerciseMergePage,AdminExerciseEditorPage}.tsx` and `src/services/exerciseMerges.ts`. All proposed database changes go into new reviewed migrations.
- **Change.** Freeze unused browser enrollment writes after consumer verification. If a legitimate integration requires updates, require a separate decision and constrain changes to progress fields with immutable ownership, program and version. Separate anonymous published reads from authenticated ownership. Explicitly restrict table, column and routine privileges, including inherited and PUBLIC execution. Qualify privileged references, lock search paths, check roles inside routines and protect direct table and Storage paths. See [Supabase grants and RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) and [function privileges](https://supabase.com/docs/guides/database/functions).
- **Containment.** Deny destructive merge execution even from an old admin client. Remove rollback eligibility claims. Leave audit history and redirects readable under intended permissions. Reject unresolved, unpublished, already redirected or stale targets in preview. Keep mutation disabled pending Phase 3 before-images and reversal tests. Block unsafe direct writes and old RPC signatures before claiming any replacement is protected.
- **Migration and compatibility.** Add restrictive grants and new endpoints through prepared server changes, preserving rows and legitimate reads. Unsupported editors receive an explicit update-required or read-only response. Check every enabled editor still has a safe path. A maintenance interval is preferable to concurrent unsafe writes.
- **Regression risk.** Over-restricting helper execution can break anonymous catalogue reads. Rehearse the intended reads with both legacy and restrictive defaults.
- **Acceptance.** Automate V16, V18–20 with the role matrix below. Manually test current and old clients with an owner, another user, a demoted admin and an anonymous reader. Verify progress and historical access without changed version entitlement.
- **Release and rollback.** Require reviewed grant diffs, consumer sign-off, tested recovery and authorized maintenance timing. Restore a narrowly verified missing read if necessary. Keep unsafe write paths disabled. Never reinstate broad grants as a blanket rollback.

<a id="b4"></a>

### B4 · Private demonstration media and shared-file safety

**SEC-01, SEC-04, SEC-03 · L · High risk · follows B2–B3 and D6**

- **Cause and files.** Unpublished uploads use public `exercise-media` paths. Merge copies paths and editor removal deletes bytes. Cover `src/services/{supabase,exerciseMedia,globalContent}.ts`, `src/pages/admin/AdminExerciseEditorPage.tsx`, `src/components/ExerciseDemonstration.tsx`, `supabase/migrations/202607170001_global_content.sql`, `202607170002_published_media_reads.sql`, `202608120001_exercise_merges.sql` and a proposed authorized media resolver.
- **Change.** First inventory all metadata, orphan, duplicate, historical and rollback references. Next stage private originals under immutable paths with server-side size, type and content checks. Only a trusted resolver can issue short-lived access after verifying both parent and media publication or a current preview role. Restrict listing and object mutation. Never cache private previews in the public worker, athlete log or export. Handle token expiry during playback. Keep separate public exercise artwork outside this change.
- **Migration and compatibility.** Freeze legacy upload and delete. Copy, verify hashes, sizes and playback, map every reference, then move clients to authorized reads. Make the original bucket private and remove broad listing and old direct access in the reviewed window. Copying alone leaves public exposure. Check existing URLs, CDN expiry and purge options. [Public bucket behavior](https://supabase.com/docs/guides/storage/buckets/fundamentals) explains the separate object boundary. Already downloaded copies cannot be recalled. Legacy players may require an update.
- **Failure and recovery.** Upload into private staging first. Link metadata in one server transaction, retry by operation ID and retain failed objects privately for reconciliation. Removal detaches a reference. Prevent physical deletion while any live, historical or rollback reference exists. Keep automatic physical deletion disabled pending an approved grace period, serialized reference recheck and explicit cleanup rehearsal.
- **Regression risk.** Private playback can fail mid-stream or leave old URLs readable. Test range requests, refresh, withdrawal and cache expiry independently.
- **Acceptance.** Automate V17–18. Manually verify anonymous playback, denied draft URLs, unpublish, signed URL expiry, both shared-reference directions and a failed metadata insert. Record measured maximum residual access including caches.
- **Release and rollback.** Require complete mapping and an approved revocation window. Switch back to a verified private mapping or disable playback for affected assets. Retain originals privately and reconcile references. Never reopen public draft access.

<a id="b5"></a>

### B5 · Atomic bilingual exercise changes

**SEC-10 · M · High risk · follows B3**

- **Cause and files.** `src/pages/admin/AdminExerciseEditorPage.tsx:138–251` overwrites translated arrays, splits instructions on commas and writes the parent separately. `src/services/adminExerciseIdentity.ts:30–126` can overwrite translations during identity provisioning. Cover these, `src/services/{globalContent,supabase}.ts` and a proposed guarded server save routine.
- **Change.** Distinguish create from edit, require an expected revision covering parent and translations, and process only intentional field changes. Preserve commas and line breaks, authors, aliases, keywords and IDs. Provision missing rows only. Enforce admin rights, key uniqueness, validation and atomic publication on the server.
- **Migration and compatibility.** Add a revision or equivalent server-side comparison token to existing entities without rewriting content. Reject older multi-request writes. Keep conflicting edits locally available to the same authorized editor for review. No guessed repair of already missing translations.
- **Regression risk.** An incomplete field comparison can still blank localized data. Verify unchanged fields against the exact before-image.
- **Acceptance.** Automate V19. Manually change only difficulty, trigger media identity creation, open both locales, interrupt the second write and race a second editor. Verify no partial or stale publication.
- **Release and rollback.** Require transactional fixtures, direct-write denial and verified before-images. Disable edits on failure. Restore an affected revision only after comparing later changes and obtaining approval. Keep the last valid public read available.

<a id="b6"></a>

### B6 · Guard the exact draft being published

**SEC-13 · L · High risk · follows B3, depends on verified reference rules**

- **Cause and files.** Client validity and the most recent stored draft control publication. Cover `src/services/{managedPrograms,skillDefinitions}.ts`, `src/pages/admin/{AdminProgramBuilderPage,AdminSkillBuilderPage}.tsx`, `supabase/migrations/202608030001_skill_builder.sql`, `202608040001_managed_program_builder.sql` and `202608040002_builtin_content_overrides.sql`.
- **Change.** First require expected revisions for draft save and publish, including concurrent tabs. Then enforce server validation of that exact revision, nested content, schema and released references. Lock or compare relevant source versions again at atomic publication. Client validation is advisory. Authorize each routine, deny bypass and preserve the prior release on error. Keep a path disabled if this cannot be proved without Phase 3. Never publish the latest draft merely by parent ID.
- **Migration and compatibility.** Introduce additive revision metadata, inventory existing drafts and keep prior release IDs. Editing an existing release must not implicitly withdraw it or install draft state into the athlete registry. Block affected paths if SEC-02/09 still prevent that guarantee. No retroactive publishing or enrollment migration. Unsupported clients can read approved public releases only.
- **Regression risk.** Overly restrictive validation can strand older drafts. Preserve the draft and allow authorized inspection without relaxing the release checks.
- **Acceptance.** Automate V20. Manually review v1, have another editor change v2 or a dependency, then try the earlier publish. Confirm a visible conflict, retained draft and unchanged public revision.
- **Release and rollback.** Require versioned validator fixtures and a released-content comparison. Keep incompatible paths read-only and restore the last verified release pointer only after checking intervening edits. Defer generalized release versioning and registry redesign.

<a id="b7"></a>

### B7 · Opt-out, training reset and device disconnect

**SEC-11, DAT-14, SEC-12 · M · High risk · follows T0, integrates with A4, A7 and B8**

- **Cause and files.** Two reconcilers treat registration status as permission to change intent. Failed cleanup is suppressed. Cover `src/services/backgroundNotifications.ts`, `src/App.tsx:134–189`, `src/pages/SettingsPage.tsx`, `src/store/useAppStore.ts`, `src/locales/translations.ts` and `public/push-sw.js`.
- **Change.** One reconciliation owner distinguishes user intent, browser permission, subscription, server acknowledgement and cleanup pending. Persist device opt-out and increment its generation before cleanup. Stop scheduling immediately. Reject stale registration, status and retry responses. Retry disable/cancel and unsubscribe independently until acknowledged. Retain only the credential needed for outstanding cleanup. Require an explicit user action to re-enable. A failed local write must show that opt-out could not be persisted and still attempt safe disable. Never display false success.
- **Migration and compatibility.** Retain existing preference and verified matching registrations. Treat contradictory legacy states as needing review. An imported preference does not override local refusal or authorize repair. Distinguish reset of training, pending disconnect and confirmed disconnect. No remote account deletion. Old registrations require B8 enforcement to prevent reactivation from an older client.
- **Regression risk.** Old or failed registration responses can reverse refusal. Test device generation across two tabs and an offline restart.
- **Acceptance.** Automate V13 and V21. Manually test denial, false and rejected unsubscribe, offline disable, resume, reset and later explicit opt-in. Check local preferences and remote fixture separately. Do not promise recall of a message already delivered.
- **Release and rollback.** Require B8 stale-registration denial for full rollout. If status is uncertain, suppress new background sends, retain opt-out and pending cleanup, and leave foreground timers usable. Never restore automatic registration.

<a id="b8"></a>

### B8 · Bound anonymous device authority and delivery

**SEC-06, SEC-11 · L · High risk · follows B2 and D7, server before B7 rollout**

- **Cause and files.** A client-generated token and HTTPS check do not establish endpoint control or limit resource use. Cover `supabase/functions/rest-notification-schedule/index.ts`, `supabase/functions/rest-notification-dispatch/index.ts`, `supabase/functions/_shared/restPushDiagnostics.ts`, `src/services/backgroundNotifications.ts` and the existing rest notification schema in `supabase/migrations/202607290001_rest_push_notifications.sql`.
- **Change.** First bound request bytes, shapes, identifier lengths, subscription keys, timing horizon, queue depth and per-device/aggregate rates. Use a reviewed supported-provider policy at registration and dispatch, enforce outbound network restrictions, prohibit redirects and reject unsupported destinations before any send. See [OWASP outbound request guidance](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html). Require separate dispatcher authority. Treat the public API key as public.
- **Authorization.** Bind scoped, revocable device credentials to the verified subscription with a server generation and hashed credential storage. Require proof of control before enabling new or changed endpoints, for example an expiring challenge returned via the approved subscription and acknowledged from the requesting device. Verify provider and visible-notification constraints first. If proof cannot be implemented safely, restrict delivery to verified registrations. Never create an athlete account. Device B cannot inspect, replace, cancel or disable A's jobs.
- **Migration and compatibility.** Add versioned registration state. Keep disable available for valid legacy credentials during transition. Refuse legacy enable or schedule after revocation. Revalidate existing destinations, suspend unverifiable sends and request explicit re-enrollment. Preserve intent and allow local-only operation. Do not redesign retry scheduling under SEC-07.
- **Regression risk.** Overly narrow provider rules can silently disable supported devices. Block unsafe requests while showing an explicit local-only state.
- **Acceptance.** Automate V21–22. Manually verify supported Safari and Chromium registration, opt-out during pending activation, rotation and unsupported-provider fallback with test subscriptions and approved test infrastructure.
- **Release and rollback.** Require measured timing and capacity bounds, approved provider inventory, a gateway review and a simulated kill switch. Disable registration and dispatch on failure, retain revocations and cleanup access. Never fall back to unbounded delivery.

<a id="b9"></a>

### B9 · Retention and acknowledged cleanup

**SEC-12, DAT-14 · M · Medium risk · follows B7–B8 and D7**

- **Cause and files.** Delivery rows and diagnostics outlive visible controls. Cover both rest Edge handlers, their shared diagnostics, `supabase/functions/youtube-suggestions/index.ts`, the three rest migrations, `src/services/backgroundNotifications.ts`, `public/push-sw.js` and Settings copy.
- **Change.** Disclose transmitted fields and retention at opt-in. Minimize job correlation, omit raw workout identifiers where a local lookup suffices and redact endpoint, key, token and user-entered values from logs. Use bounded diagnostic IDs. Document provider logs and backups separately. Report disabled subscriptions and expired suggestion-cache records independently of active jobs.
- **Migration and compatibility.** Introduce expiry and cleanup with a dry-run inventory, then approved batched actions limited to eligible records. Preserve due, uncertain and in-flight work. Retain minimal revocation evidence while old credentials could still be accepted. Removing an endpoint must never reopen registration. Use the D7 window only after approval. No automatic purge of athlete history or enabled devices.
- **Regression risk.** An expiry job can delete pending work or remove revocation evidence too early. Check the retention predicate against a second pass and concurrent status changes.
- **Acceptance.** Automate V23. Manually review redacted diagnostics, disconnect one synthetic device and compare eligible and retained rows before and after two cleanup passes. Verify disclosure against actual behavior.
- **Release and rollback.** Require approved counts, schedule ownership, retention and recovery limits. Pause cleanup on drift and preserve the audit of outcomes. Deletion may be irreversible. Never restore revoked credentials or replay expired jobs as rollback.

<a id="b10"></a>

### B10 · Browser dependency remediation

**ENG-10 · S · Medium risk · follows T0 and D8**

- **Cause and files.** [Phase 0 dependency evidence](evidence/DEPENDENCY_EXPOSURE.md) traced two browser-linked flags to `react-router-dom` and `react-router` 7.18.1. [Path matching](https://github.com/advisories/GHSA-x8j4-g9rr-8j87) applies to declarative routing. The six other audited Router contexts require absent modes. No measured production incident. Scope to `package.json`, `package-lock.json` and route tests around `src/main.tsx` and `src/App.tsx`.
- **Change.** Recheck advisories at implementation, select a compatible patched v7 DOM package and verify the resolved core pair. The audit records 7.18.5 as the floor across its seven notices. This historical baseline requires a fresh clearance. Review lockfile changes separately from tooling.
- **Migration and compatibility.** No data migration. Existing PWA clients can retain vulnerable chunks until updated. Preserve routes, prompt-controlled updates and the previous compatible recovery reader.
- **Regression risk.** A route matcher change can alter guarded redirects or deep links. Rehearse the real generated bundle with both admin states.
- **Acceptance.** Automate V24–25. Manually open protected and unprotected links, use Back and an unknown path, resume an offline workout and verify the served and cached build identities.
- **Release and rollback.** Require a clean locked build and advisory comparison. Prefer a corrected patched pair if routing regresses. A rollback cannot reintroduce an unsafe data writer. Record any remaining exposure and owner.

<a id="b11"></a>

### B11 · Development, build and Edge dependency remediation

**ENG-10, SEC-15 · M per compatible group · Medium risk · follows T0 and D8, Edge validation uses B2**

- **Cause and files.** The other 29 [flagged package entries](evidence/npm-audit.txt) were tooling. The critical flags involve [Vite development serving](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) and [cross-spawn on Windows](https://github.com/advisories/GHSA-ghv9-86vm-4v8m). Host exposure is unverified. Review `package.json`, `package-lock.json`, `vercel.json`, `vite.config.ts`, `eslint.config.js`, `postcss.config.js` and Edge imports separately.
- **Change.** Restrict dev serving and untrusted build input immediately after approval. Review Vite/plugin compatibility and Windows process dependencies first. Then isolate PWA generation, CSS, lint and test dependency groups. Account for each of the 31 original rows including inherited warnings. Replace relevant floating resolutions with reviewed versions and use a locked clean install for CI and hosting. Pin and review the separate Deno/JSR graph. Avoid broad automatic fixes or forced major upgrades.
- **Migration and compatibility.** No athlete migration. Record Node/npm, Deno and browser support. Diff generated worker, assets and cache behavior for each build group. A frontend npm audit cannot clear Edge imports.
- **Regression risk.** A transitive patch can change worker generation or supported Node versions. Compare built artifacts and runtime support after each group.
- **Acceptance.** Automate V25 on clean Windows and release-host environments. Manually inspect lock diffs, development binding, environment separation and offline update. Recheck each unresolved advisory against actual execution paths.
- **Release and rollback.** Require no unreviewed critical/high entry and a documented decision for every remaining flag. Roll back one group to a previously verified compatible lock with temporary host restrictions, named owner, expiry and retest. Never mix this rollback with storage rollback.

<a id="validation"></a>

## Regression matrix

**Baseline evidence.** The [clean test log](evidence/tests.log.txt) recorded 590/597 passing, with seven failures across four files. The [dummy-provider run](evidence/fixture.log.txt) passed 597/597 across 91 files. Lint and build passed in Phase 0. These figures are comparison points. No Phase 1 tests have run yet.

For each reproduced defect, preserve the original trigger and observe the incorrect result on the baseline in an isolated fixture before accepting the corrected assertion. For a potential risk, record the effective behavior first and test both permitted and denied cases without claiming a prior breach. Use the same fixture for comparison. Do not leave deliberately failing tests on a release branch. Each test below needs recorded evidence of its assertions, independent of a toast or rendered page.

### Local data, recovery and PWA

| ID | Automated scenario | Required observable result |
|---|---|---|
| <a id="v00"></a>V00 | Run the existing suite in a clean checkout with no env file, then with dummy process settings and unrelated ambient values. Exercise configured mocks and disabled mode explicitly in each. Block outbound access. Run lint and build. | All 597 existing cases or documented stronger equivalents and all new cases pass, no skips. No real keys, nonlocal requests or startup-order dependencies. Filter actions generate zero additional requests. |
| <a id="v01"></a>V01 | Start with no key, empty string, invalid JSON, denied read, broken child, thrown migration, unsupported v16, future repository or missing adopted head. Fire hydration twice, delayed redirects, settings reconciliation, timers and focus. | Only true absence initializes once. Other inputs retain identical readable bytes and no athlete writes. Recovery offers the correct explanation, retry or raw export where possible. |
| <a id="v02"></a>V02 | Migrate a labeled fixture for each v1–15, including apparent v14 with live attempts. Use empty and populated redirects, offline boots and a second migration. Inspect the merge request in a mock. | Preservation oracle passes twice. AppData remains v15, merge payload stays 14, deterministic IDs stay stable and no current attempt or preference changes unexpectedly. |
| <a id="v03"></a>V03 | Try duplicate session/set IDs in scope, active/completed collision, out-of-range cursor, reserved property names, malformed numeric units, corrupt nested attempts, future files, checksum mismatch, oversize and deeply nested input. | No head, action, setting or credential changes. Report the exact failing path. Valid repeated rows, zero kg, half reps and optional unresolved history still import. |
| <a id="v04"></a>V04 | Repeat the [Chrome tabs case](TESTING_AND_RELIABILITY_AUDIT.md) with paused rest. Open Settings in B, finish in A, change language in B, reload both. Reverse order. Disable messages and suspend B. | Exactly one completion survives. No active or paused copy returns. Language either commits independently or has an explicit conflict. Verify with a fresh persistent read. With two G views, B must be read-only until it acquires the lock and reloads. |
| <a id="v05"></a>V05 | Release simultaneous edits to one set, conflicting language changes, two different goals, two starts, edit versus finish and cancel versus finish. Deliver messages out of order. | Only valid serial outcomes occur. No silent overwrites or duplicate active work. The losing draft remains available for comparison. No stale command affects another session. |
| <a id="v06"></a>V06 | Double-tap Finish, submit concurrently from both windows, retry a dropped acknowledgement, change the losing payload and repeat after subsequent edit, deletion and new session start. | One terminal transition, original timestamp, at most one applicable assessment and stage credit, zero preview credits. A divergent request conflicts. A late retry leaves deletion and a new session untouched. |
| <a id="v07"></a>V07 | Fail the last note or set, fail scoring, abort before history insertion, after writing history and before head update. Fail a write after an individual request succeeds. | No success, navigation or irreversible effects. Persisted state equals the last complete checkpoint. Pending input is visibly unsaved. One retry completes once. |
| <a id="v08"></a>V08 | Reload or terminate before transaction start, during persistence, after commit before acknowledgement and after navigation failure. Repeat with a pending update and a second tab. | Reopen into exactly the pre-commit state or exactly one complete result. No half-credit, stale replay, or duplicate. A pre-commit draft without a durable checkpoint cannot be promised after termination. |
| <a id="v09"></a>V09 | Force storage denial, quota exhaustion during capture, set, finish, snapshot and import, lost connection and failed read-back. Retry after increasing fixture capacity. | No automatic clearing, seed or fallback writer. Prior data survives, recovery remains available for readable data and the UI reports failure or uncertainty accurately. |
| <a id="v10"></a>V10 | Prime an isolated PWA and disconnect. Repeat the 16-set workout with mid-session reload, paused rest, 26 seconds, 9.5 reps and a separate 7.5-rep +10 kg entry. Finish, reopen and export. | All submitted typed work and notes survive. No auth, push or catalogue dependency on ordinary saves. Under an unavailable special evaluator, retain the full active checkpoint and identify the Phase 2 limitation. |
| <a id="v11"></a>V11 | Export a complete synthetic history with custom and global-only rows, redirects, repeated attempts, skill assessments, PR fixtures, goals, active state, settings and bilingual labels. Restore to a clean offline origin, re-export, then reconnect. | Compare the full preservation oracle after excluding envelope timestamps and local authority. Historical labels and units resolve, no PR duplication, no credentials or live links to private assets, no new registration. |
| <a id="v12"></a>V12 | Cancel an import, confirm a stale preview, restore the same file twice, interrupt replacement, import a pre-finish active copy and restore a prior snapshot. Corrupt the newest checkpoint. | No change on cancel or conflict. One verified replacement or the original head. A terminal session cannot become active. Older data is offered explicitly. Pre-replacement and later work remain recoverable. |
| <a id="v13"></a>V13 | Delay shared catalogue, normalization, timer and registration responses. Add/edit/delete personal rows, toggle locale, then import or reset in the other tab. Release responses in reverse order. | Personal state follows the latest authorized action. Old generations cannot undo reset, reinstall deleted entries or alter consent. Retained recovery and disconnect status match the disclosed scope. |
| <a id="v14"></a>V14 | Serve old/G/N and a future incompatible build from one isolated origin. Skip G, race two adopters, change the old key across each capture boundary, block upgrade, resume an old worker offline and rehearse rollback. | One adopted head. Old writes cannot overwrite it. Observed legacy divergence is reviewable. No forced update during dirty work. No silent downgrade, mirrored legacy write or lost usable export. Document the unobservable legacy interval. |

### Security, authorization and release

| ID | Automated scenario | Required observable result |
|---|---|---|
| <a id="v15"></a>V15 | Delay token exchange and profile verification independently. Trigger timer, focus and visibility together. Log out, revoke, demote or log in again. Release old successes and failures, including stale 401/403. | One current exchange. Logout yields no later refresh event for that session, no restored credentials and no cleared newer identity. Offline local clearing works. Record provider outcome separately. |
| <a id="v16"></a>V16 | Provision fresh and upgrade fixtures with both privilege defaults. Run the matrix below via SQL, HTTP, RPC and relevant object APIs. Compare role grants, owners and search paths. | All intended reads and operations succeed. No unauthorized row or version visibility, privilege changes or direct mutation. A denied operation leaves rows unchanged. |
| <a id="v17"></a>V17 | Upload a draft, fail metadata insertion, access old and new paths, list anonymously, preview, publish, renew playback, unpublish and check caches at the approved deadline. | No public draft or orphan bytes. Only authorized preview and released playback work. No fresh grant after withdrawal. Record expiration and residual delivery separately. |
| <a id="v18"></a>V18 | Try an old merge RPC and invalid targets. Seed two metadata rows sharing a file. Remove or replace each side, retry and simulate a rollback reference reappearing. | Destructive merge and direct deletion denied. Surviving reference plays. No referenced original is removed. No unsupported rollback claim. |
| <a id="v19"></a>V19 | Edit one parent field with multilingual aliases, commas and keywords. Simulate a duplicate create, missing translation, identity provisioning, stale revision and transaction failure. | Unchanged fields, authors and identifiers compare equal. Conflicts retain input. No incomplete public save or accidental overwrite. |
| <a id="v20"></a>V20 | Two editors review different revisions. Change content references, submit invalid nested data with a valid flag, or use the previous API. Visit the athlete view after a blocked save. | Only an authorized, checked, exact revision can publish. Otherwise the operation is blocked. Prior released content remains intact. |
| <a id="v21"></a>V21 | Reject or return false from unsubscribe, drop disable acknowledgement, complete an old register after opt-out, then focus, reload, rotate keys, reset, import and opt in explicitly. | No spontaneous re-registration, schedule or changed preference. Pending cleanup is visible until acknowledged. A new opt-in needs explicit device authorization. |
| <a id="v22"></a>V22 | Exercise two device credentials with a fake provider. Test malformed, unsupported, expired, revoked, out-of-budget and boundary-valid registrations and jobs. Repeat checks at dispatch. | No cross-device operation or unauthorized egress. Invalid inputs fail before delivery. Supported verified test devices work across approved key rotation. |
| <a id="v23"></a>V23 | Advance a fixture clock across approved cutoffs. Include active, due, abandoned, terminal and disabled rows. Rehearse two cleanup runs and inspect sanitized diagnostics. | Only authorized eligible data expires. Pending and active work survives. Revocation still holds. No personal payload, raw identifier or secret in logs. |
| <a id="v24"></a>V24 | Test nested admin, signed-out, signed-in, deep link, Back, unknown route, offline launch and cached-client upgrade after the paired Router update. | Correct route or intentional denial. No new history entry or lost work from navigation. Installed and built versions match approved patched versions. |
| <a id="v25"></a>V25 | Resolve a clean locked install during the approved implementation phase, compare advisories and build outputs, test generated worker and Edge graph separately, run isolated preview and fake dispatch. | All original entries and any new flags have a disposition. No unreviewed high/critical exposure, floating deployment inputs or preview access to live writes. Document old cached versions. |

### Required role and object matrix for V16–20

| Principal | Must still work | Must be denied |
|---|---|---|
| Anonymous | Released catalogue and approved demonstrations, intended public redirects | Draft or protected historical versions, profile changes, private paths, listing, admin writes, job tables |
| Authenticated ordinary owner | Public content, own allowed profile and verified historical enrollment version | Other owners, unrelated drafts, version or owner reassignment, direct privileged changes |
| Different ordinary user | Own authorized reads | First owner's row or entitlement, another device's jobs, editor operations |
| Admin | Role-checked preview and reviewed, versioned operations when enabled | Unvalidated publish, arbitrary role escalation, unsafe merge, direct shared-file removal and revoked legacy writes |
| Demoted or expired admin | Only currently authorized ordinary or anonymous reads | Continued protected access via stale UI, old session callbacks, direct endpoints or routine execution |
| Device, dispatcher and backend service | Each approved endpoint with its own credential, least necessary server action and synthetic provider | Interchangeable credentials, scheduler access from public clients, client access to service keys or unscoped device operations |

Exercise both allowed and denied cases against final policies. Record row counts and before/after digests as well as response codes. A filtered empty result, denied request and partial mutation are different outcomes. Verify privileged service behavior at the endpoint boundary even where a service role bypasses RLS.

<a id="release"></a>

## Promotion, stop conditions and recovery

| Gate | Evidence required before proceeding | Accountable review |
|---|---|---|
| Baseline → changes | T0 deterministic runs, defect reproductions, fixture inventory, redacted traces and documented assertion changes | Client engineer and independent QA |
| Guard → limited release | G cold-start and failed-read proofs, untouched original, single-writer enforcement, old-format compatibility and read-only fallback | Client lead and release owner |
| Shadow → first N adoption | V01–14, exact preservation diff, round-trip export, offline profile transfer, quota and rollback rehearsal. Measure commit latency, cold hydration and space on 0/100/500/1,000-session fixtures plus long notes and full recovery retention. Establish acceptable mobile budgets before promotion. | Data owner and device QA |
| Backend proposal → staging candidate | Isolated test project, ordered forward changes, role and asset inventory, current-versus-target diff, recovery rehearsal, secret-free runbook and pending consumer decisions | Backend owner and independent security reviewer |
| Staging → production decision | V15–25 as applicable, old/new compatibility, negative authorization proofs, real-device lifecycle results, reviewed advisory exceptions and signed release checklist | Product owner and release owner with explicit production approval |
| Pilot → wider rollout | Fresh, upgraded and previously offline installations. Verify one completion, one portable restore, localized recovery, unchanged permissions and compatible rollback. Check privacy-safe error counts with no workout contents or credentials. | Independent QA and release owner |

**Separate backend rollout review.** Before any production Storage, database, RLS, grant, authentication or Edge change, submit the exact environment and revision, expected policy/object/row changes, consumer impact, downtime, backup and restore proof, cache limits, responsible operators and explicit go/no-go criteria. Rehearse on a disposable fresh and upgraded backend, then on approved staging. Classify each step as reversible, access-restricting or irreversible. Prepare authorization controls and compatibility endpoints before enabling clients. Freeze unsafe legacy mutations, verify private copies, switch reads and revoke old paths in the reviewed sequence. Verify direct access again. Defer removal of originals and retained records to a separately approved cleanup. No deployment is authorized here.

**Stop on the first unexplained difference** in athlete evidence, duplicate completion, restored terminal session, unreadable export, false success, unauthorized access, reversed opt-out, unexpected deletion or failed rollback. Preserve both sides, isolate the affected operation and document the last verified revision. Repair forward from a compatible reader or a safe restricted backend. Do not restore an older system wholesale over new writes.

**Evidence to retain per package.** Record baseline and candidate commits, client/worker/schema/backend versions, test identities by role only, OS/browser, fixture hashes, exact tests and results, manual observations, denied cases, known limitations, rollback proof and reviewer decision. Use synthetic records, redacted logs and separate test projects. A missing required test is a blocked release gate.

### What remains unverified

- Live Supabase grants, owners, RLS, policies, object inventory, cache exposure, auth settings, deployed code, scheduler, service credentials, actual provider reachability, retention, backups and production restore capability.
- Historical client binaries and representative real v1–15 documents beyond the audited fixtures. Synthetic reconstructions establish expected behavior only. Actual user histories and external enrollment consumers require approved evidence.
- IndexedDB capacity, transactional latency, strict-durability support, eviction and power-loss behavior on supported devices. Real iOS Safari, installed PWA, Android, multiple storage partitions, background suspension, updates and push delivery require physical testing.
- Current dependency resolution and advisory status at implementation, Deno transitive imports, build-host exposure, cached production chunks and any real-world exploitation.
- Data overwritten before any surviving capture, intermediate old-window writes never observed by a compatible client, copies already downloaded outside the application and work that never reached durable storage cannot be guaranteed recoverable.

**Checkpoint decision requested** — authorize T0 explicitly if ready. D2–D8 may be decided separately before the affected work begins. Until then, keep the repository at planning only.
