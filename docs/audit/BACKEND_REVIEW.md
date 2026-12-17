# Backend, publishing and privacy review

This appendix to [Engineering audit](ENGINEERING_AUDIT.md) covers revision `3cd06a9`. **Three service failures reproduced with synthetic responses.** An in-flight refresh restored a signed-out session, the admin program loader fed a draft into the athlete catalogue, and a failed browser unsubscribe allowed the next reconciliation to re-enable notifications. These checks ran in memory. No administrator screen, real credential, production endpoint, push provider or database was used.

All references are repository-relative and use line numbers at the audited revision. *Confirmed bug* means the implementation contradicts its contract in a specified case. *Confirmed architectural weakness* identifies a missing guarantee. *Potential risk* depends on circumstances such as effective grants or operational controls. Confidence applies to the stated finding. No evidence of a production incident was sought or inferred. Complexity and regression risk are engineering estimates.

## Review boundary

All 16 tracked SQL migrations were read in filename order. They declare 17 application tables with 17 RLS enablements, two Storage buckets and 18 distinct SQL function names after replacements. Fourteen functions use `SECURITY DEFINER` and specify `search_path = public`. The other four are timestamp, category and YouTube helpers or triggers. No migration was executed. A policy in source cannot establish live grants, deployment history or effective cloud behavior.

| Files under `supabase/migrations/` | Effective intent and limits |
|---|---|
| `202607170001_global_content.sql` 3–150, `202607170002_published_media_reads.sql` 1–25 | Profiles are read by self or admin, with no client role-write policy. `is_admin()` checks the authenticated UUID in profiles. Public exercise and translation reads depend on exercise publication. Media metadata requires both parent and media publication. Admins can manage content. File bytes follow separate rules, see SEC-01. |
| `202607170004_measurement_types.sql` 3–60, `202607180001_exercise_taxonomy.sql` 1–94 | Time becomes duration and null becomes reps. Taxonomy is publicly readable and admin writable. A trigger checks category membership on insert or category change. Migration logic selects checks by text match and changes a named exercise in place. Preserve before-images for rehearsals. |
| `202607170005_suggested_video_cache.sql` 1–9, `202607170006_unique_youtube_media.sql` 4–188 | Cache privileges revoked from browser roles. YouTube identity normalization, keeper selection, duplicate deletion, partial unique index, trigger and guarded insert RPC. Rehearse the keeper set against a disposable copy before any future migration. No automatic undo of the historical deletion is declared. |
| `202607290001_rest_push_notifications.sql` 3–36, `202607300001_rest_notification_delivery_diagnostics.sql` 1–43, `202607300002_rest_notification_status_semantics.sql` 1–77 | Browser privileges revoked for subscriptions and queue. The service role handles writes. Unique subscription/completion pair, due and retry indexes, attempt and transition fields. Legacy `handled` becomes `foreground_handled` with a temporary compatibility constraint. |
| `202608030001_skill_builder.sql` 2–95, `202608040001_managed_program_builder.sql` 2–66 | Separate parent and version tables, one draft and one published version per parent at most. Save, publish and lifecycle RPCs check admin. Enrollment access uses row ownership and a definer helper. The app holds actual athlete enrollments locally. |
| `202608040002_builtin_content_overrides.sql` 1–85, `202608080001_managed_program_lifecycle_contract.sql` 2–52, `202608080002_builtin_content_availability.sql` 2–106 | Updated save signatures and managed lifecycle checks. Availability accepts both content types. Read policy changes and boot-time availability loading target programs only (`src/App.tsx:190–196`). Skills use the override/archive path in `src/pages/admin/AdminSkillBuilderPage.tsx:73–80,119–124`. Treat the generic skill availability option as unwired. |
| `202608080003_exercise_visuals.sql` 1–71 | Public artwork keyed by stable key, admin storage operations, guarded set/remove RPCs. Limits on declared MIME, size and path. Separate from exercise demonstration media. |
| `202608120001_exercise_merges.sql` 1–144 | Admin preview and transactional merge, active public redirects and admin-only audit rows. Checks for self, measurement, movement family and cycles. Locks source and target, appends aliases, copies media metadata, redirects progression links and retires the source. See SEC-03 and SEC-04. |

### Identity and privileges

- Athlete training history lives in the origin's storage. The store writes the enrollment array alongside workouts (`src/store/useAppStore.ts:107–122`, `src/pages/ManagedProgramPage.tsx:65–78`). No application request to `managed_program_enrollments` was found. No athlete sign-in, personal workout sync, cross-device conflict protocol or athlete account deletion service was found. Admin credentials and the device push token have separate lifecycles.
- The route guard is a navigation check (`src/features/admin/AdminGuard.tsx:4–7`). Password sign-in verifies a role before storing access and refresh tokens in session storage (`src/services/supabase.ts:116–140`). A focus, visibility and timer monitor refreshes while the admin layout is mounted (`src/pages/admin/AdminLayout.tsx:18–29`). The database role predicate, RLS, grants and RPC checks remain authoritative. Sign-in errors map to localized messages and development logs use codes and status (`src/services/authErrors.ts:11–40`). Provider rate limits and MFA policy are unknown.
- Admin RPCs check `public.is_admin()` inside the function. The two definer predicates are `is_admin` and `owns_managed_program_enrollment`. Both derive identity from `auth.uid()`. Repeated grants to authenticated roles do not imply every authenticated caller can mutate data. RLS, table grants and function privileges require separate verification. [Supabase RLS and grants](https://supabase.com/docs/guides/database/postgres/row-level-security) and [database function privileges](https://supabase.com/docs/guides/database/functions) explain the distinction.
- Public catalogue requests use the configured project URL and public key. Protected calls add the session access token. Public push calls use the public key and a separate device token (`src/services/supabase.ts:73–114,220–252,328–344`). Frontend code reads public configuration only in the reviewed call paths. Service-role, dispatch, private VAPID and YouTube secrets are read by functions. No secret values were needed. Ignored local files, historical secret exposure, live environment scopes and provider logs were outside verification.

### Edge entry points and deployment

| Entry point | Authority and boundaries |
|---|---|
| `supabase/functions/youtube-suggestions/index.ts:11–44,46–97` | POST with bearer user verification, then service-role profile check for admin. Query trimmed and bounded to 3–160 characters. Normalized 18-hour result cache, up to eight videos, search and details calls, public/embeddable filtering and quota handling. Cache write response status is unchecked. No per-admin quota control appears in the handler. |
| `supabase/functions/rest-notification-schedule/index.ts:34–92,93–198,199–291` | Public device registration, status, disable, schedule, foreground completion and cancellation. The service role acts on the token hash. Status additionally compares the endpoint and both keys. The authenticated admin session plays no part. |
| `supabase/functions/rest-notification-dispatch/index.ts:52–109,110–307`, `supabase/functions/_shared/restPushDiagnostics.ts:30–69,99–153,155–272` | Dedicated bearer secret required. VAPID configuration checked. A batch of up to 100 due rows is processed sequentially using conditional claims. Provider 201/202 means accepted, 404/410 disables a subscription, 429 and 5xx retry with backoff, up to five attempts. This cannot establish display or punctuality on a device. |
| `vercel.json:3–12`, `vite.config.ts:8–65`, `index.html:1–33` | Vite SPA built to dist, path rewrite, Workbox precache and imported push worker. Verify actual content types, caching and fallback behavior for `/push-sw.js`, sounds, icons, manifest, update paths and deep links on an isolated deployment. A rewrite pattern alone cannot establish production routing behavior. |

## Findings

<a id="sec-01"></a>

### SEC-01 · Draft demonstration files are stored in a public bucket

**Privacy and Storage · High severity · High confidence · Confirmed architectural weakness**

**Evidence and cause.** `src/pages/admin/AdminExerciseEditorPage.tsx:285–297` uploads the file first, then creates an unpublished media record. `src/services/supabase.ts:253–276` points to public object URLs. `supabase/migrations/202607170001_global_content.sql:130–150` marks the bucket public and permits bucket-wide SELECT. `supabase/migrations/202607170002_published_media_reads.sql:5–25` restricts metadata only. [Supabase Storage documentation](https://supabase.com/docs/guides/storage/buckets/fundamentals) confirms public URL downloads and the effect of broad listing policies.

**Impact.** A draft, unpublished or orphaned video may remain accessible even when invisible in the library. This is a schema-level exposure, with no claim about actual files or access.

**Proposal.** Keep originals and drafts private, publish only selected assets, remove anonymous listing and define revocation and cache behavior. **Alternative.** Use a private bucket with publication-aware reads and short-lived signed URLs throughout. This adds request and renewal overhead, especially for video.

**Delivery.** Medium complexity, high regression risk. Depends on an object/reference inventory, a shared-asset decision and compatibility for existing links. **Acceptance.** Anonymous draft listing and reads are denied, valid embedded demonstrations still play, authorized previews work, and unpublish removes access within a documented cache window. Cover failed metadata insertion too.

<a id="sec-02"></a>

### SEC-02 · Saving a new skill draft withdraws the existing publication

**Content lifecycle · High severity · High confidence · Confirmed bug by source**

**Evidence and cause.** The replacement `save_skill_draft` in `supabase/migrations/202608040002_builtin_content_overrides.sql:43–52` changes the parent to ready or draft even when an earlier published version exists. Both RLS (`supabase/migrations/202608030001_skill_builder.sql:35–40`) and the public loader (`src/services/skillDefinitions.ts:61–69`) require a published parent. The program draft routine preserves publication at lines 73–75 of the overrides migration.

**Impact.** A custom skill can vanish on reload or a managed override can silently revert to the built-in definition during editing. Existing local progress still exists but may be harder to reach.

**Proposal.** Preserve the released parent status while drafts exist. Display draft validity separately. **Alternative.** Maintain a dedicated published-version pointer and separate visibility flags. Avoid inferring intended publication from a historical version alone.

**Delivery.** Medium complexity, high regression risk. Separate admin and athlete definitions first (SEC-09), then review affected rows before restoring anything. **Acceptance.** Both valid and invalid draft saves keep the previous skill visible without exposing edits. Explicit archive and unpublish continue to work. Publishing switches readers atomically and preserves earlier progress.

<a id="sec-03"></a>

### SEC-03 · Merge eligibility and rollback claims exceed the recorded guarantees

**Exercise identity and recovery · High severity · High confidence · Confirmed architectural weakness**

**Evidence and cause.** `src/pages/admin/AdminExerciseMergePage.tsx:77–93,106–132,148–159` offers all rows except the opposing ID and labels audits rollback eligible. Preview in `supabase/migrations/202608120001_exercise_merges.sql:50–89` checks the source's redirect status but does not require a published, terminal target. It counts version references with substring searches. Lines 99–136 save the two exercise rows, preview and aggregate results, then change translated aliases, incoming progression links and media. There is no full before-image of those translations or incoming link identities, no list of inserted media IDs and no rollback RPC in the tracked migrations. Eligibility defaults true at line 12. The emitted change event has no matching production listener in `src/`.

**Impact.** A retired source can point to a draft unavailable to users. A merge into a redirected target may write metadata to the intermediate record. An operator cannot reconstruct every pre-merge association from this audit alone. Local rewrites in `src/services/exerciseMerges.ts:181–219` also need a compatibility plan, as described in [DAT-07](DATA_INTEGRITY.md).

**Proposal.** Require a resolvable, published canonical target in preview and execution, bind preview to both revisions, record exact touched rows and guard rollback on later edits. Refresh the catalogue, redirect cache and audit list after commit. **Alternative.** Temporarily permit only reversible alias redirects without moving content. Remove the eligibility claim until restoration is rehearsed.

**Delivery.** High complexity, high regression risk. Depends on reference inventory, a client identity contract and SEC-04. **Acceptance.** Draft, redirected, incompatible and stale targets are blocked. A synthetic merge and reversal recover both locales, progression links, media, redirect state, historical references and record totals. Later edits block automatic reversal.

<a id="sec-04"></a>

### SEC-04 · Removing a copied media row can delete another exercise's file

**Media integrity · High severity · High confidence · Confirmed bug by source**

**Evidence and cause.** `supabase/migrations/202608120001_exercise_merges.sql:119–128` copies the same `storage_path` into a second row. `src/pages/admin/AdminExerciseEditorPage.tsx:339–345,354–362,604–609` deletes the old storage path on removal or replacement. The merged-source guard disables the main save, while media actions still render. `src/services/supabase.ts:304–327` deletes the object directly.

**Impact.** A surviving public demonstration or rollback copy can become a broken link. Storage and metadata failures also leave orphaned objects.

**Proposal.** Treat the file as a shared asset and detach references transactionally. Recheck live and rollback references in a server cleanup job before deletion, with a grace period. **Alternative.** Duplicate files on merge with independent object keys. Simpler ownership costs more storage and requires retry handling.

**Delivery.** Medium complexity, high regression risk. Depends on SEC-01's storage plan and a read-only reference inventory. **Acceptance.** Merge two exercises, replace or remove either reference, then verify the other still plays. Retrying cleanup cannot delete a referenced file, and failed uploads are reconciled.

<a id="sec-05"></a>

### SEC-05 · A delayed refresh can restore a logged-out administrator

**Session control · High severity · High confidence · Confirmed bug, local service reproduction**

**Evidence and cause.** `src/services/supabase.ts:80–99,143–184,186–216` tracks aborters only for requests with an access token in the common client. The refresh exchange is untracked. Successful refresh writes the session without checking whether logout or a newer login intervened. Focus, visibility and timer refreshes can overlap. Sign-out clears the tab only. `src/pages/admin/AdminLayout.tsx:18–29,52–58` accepts a subsequent refresh event as valid.

**Impact.** A shared device can resume admin state after deliberate logout. A stale failed refresh can also invalidate a later session. Local clearing alone does not request remote revocation. [Supabase sign-out semantics](https://supabase.com/docs/guides/auth/signout) distinguish refresh-token revocation from access-token expiry.

**Proposal.** Serialize refresh, attach a session generation, reject late results on both success and failure, abort pending refresh, and revoke the current provider session when feasible. Clear local access immediately even offline. **Alternative.** Disable automatic renewal until the race is resolved and require fresh sign-in at expiry, with more interruptions to editing.

**Delivery.** Medium complexity, medium regression risk. Depends on explicit local versus all-device logout scope and draft recovery. **Acceptance.** No refresh can restore a signed-out identity or clear a newer one. Concurrent resume signals issue one exchange. Test logout offline, demotion, expired sessions and revoked refresh credentials with synthetic identities.

<a id="sec-06"></a>

### SEC-06 · The public push service has weak input and resource boundaries

**Edge authorization and abuse prevention · High severity · High confidence in code, deployment controls unknown · Potential risk**

**Evidence and cause.** The device UUID is generated locally (`src/services/backgroundNotifications.ts:70–88`), hashed on the server and used to scope requests. Registration checks minimum token length, subscription shape and HTTPS, then upserts with service authority (`supabase/functions/rest-notification-schedule/index.ts:34–70,127–188`, `supabase/functions/_shared/restPushDiagnostics.ts:30–69`). Dispatch uses the stored destination (`supabase/functions/rest-notification-dispatch/index.ts:147–169`). No supported-provider restriction, proof of endpoint control, per-device quota, upper size bounds for the identifiers or scheduling horizon is visible in these handlers. The token provides possession-based isolation. It does not establish account or endpoint ownership.

**Impact.** Unexpected outbound destinations, excess queue growth and notification cost are plausible. No network reachability, unauthorized delivery or abuse was tested.

**Proposal.** Retain anonymous use with scoped, revocable device credentials. Validate exact request shapes, bounded IDs, time and keys, enforce provider-compatible destination and network controls at registration and delivery, and impose per-device and aggregate budgets. [OWASP outbound request guidance](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) informs the egress boundary. **Alternative.** Restrict background delivery to verified registrations while keeping foreground timers fully local.

**Delivery.** Medium to high complexity, high regression risk. Requires supported push-provider inventory and a rotation path for existing installs. **Acceptance.** In a test harness, unsupported destinations and malformed or over-budget requests fail before dispatch, two devices cannot modify each other's jobs, and valid Safari and Chromium subscriptions survive key rotation.

<a id="sec-07"></a>

### SEC-07 · Rest job retries and cancellations do not form one consistent state machine

**Delivery reliability · High severity · High confidence · Confirmed architectural weakness**

**Evidence and cause.** `supabase/functions/rest-notification-schedule/index.ts:93–125,127–197,210–246,248–285` replaces prior jobs and upserts in separate requests, resetting the same completion to scheduled without a revision check. Several cancellation and disable operations ignore returned database errors. `supabase/functions/rest-notification-dispatch/index.ts:84–130,166–190,237–254` selects due jobs and then claims by ID and status only. A reset can change the deadline under the same ID (`src/store/useAppStore.ts:654–677`). A claim abandoned in sending is outside future due queries. No expiry cutoff appears in dispatch. The client plays the foreground alert before its claim completes (`src/App.tsx:102–124`), and the worker's deduplication set lives only in memory (`public/push-sw.js:2–27`).

**Impact.** A paused or extended rest may alert early, an interrupted dispatch may never recover and foreground plus push may both alert. Observed delivery rates are unknown.

**Proposal.** Atomically advance the active timer revision per device, require matching revision and due time at claim, expire stale reminders, recover abandoned claims conservatively and surface failed cancellation. Keep bounded durable client deduplication across worker restarts. **Alternative.** Prefer dropping ambiguous retries for expired rests and communicate best-effort delivery. Provider acceptance alone cannot guarantee exactly one visible notification.

**Delivery.** High complexity, high regression risk. Depends on additive queue fields, legacy-client handling, measured dispatcher cadence and SEC-11. **Acceptance.** Fake-clock tests cover reversed request order, pause/resume, reset during claim, two workers, dropped acknowledgements, a stopped worker and late retry. Old revisions cannot supersede newer ones. Every job eventually reaches a terminal or explicitly uncertain state. Verify device display separately.

<a id="sec-08"></a>

### SEC-08 · Enrollment updates and grants leave version access underspecified

**Database authorization · High severity · Medium confidence in effective exposure · Potential risk**

**Evidence and cause.** `supabase/migrations/202608040001_managed_program_builder.sql:21–28,36–47` checks publication on enrollment insert but checks only user ownership on update. The program/version pair is also the input to the definer ownership predicate used by the final read policies in `supabase/migrations/202608080002_builtin_content_availability.sql:60–106`. The helper is explicitly granted to authenticated users, yet the policies also apply to anonymous reads. Table privileges for the program and skill families and anonymous helper execution depend partly on environment defaults. Some definers use unqualified relations in the public search path (`supabase/migrations/202608040002_builtin_content_overrides.sql:32–75`).

**Impact.** If owner updates are granted beyond progress fields, a version entitlement can drift from the originally published enrollment. Conversely, restrictive defaults can break intended catalogue reads. No athlete enrollment API is used by the current client, and live grants, schema CREATE rights and function ownership were not inspected.

**Proposal.** Limit updates to progress fields, keep enrollment identity immutable, explicitly scope grants and separate anonymous predicates from authenticated owner reads. Qualify relations and use a locked-down search path for privileged routines. **Alternative.** Revoke client writes on unused enrollment tables until a cloud enrollment product is approved. Preserve existing rows and legitimate read access.

**Delivery.** Medium complexity, high regression risk. Requires the actual role/grant inventory and disposable database fixtures. **Acceptance.** A fresh install and an upgraded fixture pass anonymous published-only reads, owner historical reads, cross-owner and draft denials, admin lifecycle actions, immutable version links and denial of direct privileged writes. Test with both restrictive and legacy default privileges.

<a id="sec-09"></a>

### SEC-09 · The admin program list can install a draft into the athlete catalogue

**Publication isolation · High severity · High confidence · Confirmed bug, local service reproduction**

**Evidence and cause.** `src/services/managedPrograms.ts:49–69,84–92` selects the draft first while keeping the parent's published status. `src/pages/admin/AdminProgramBuilderPage.tsx:102–123` installs those admin results in the same registry consumed by `src/pages/ProgramsPage.tsx:24–40,75–99` and `src/pages/ManagedProgramPage.tsx:33–50`. Installation tests parent status and key, with no check of the selected version's lifecycle (`src/services/managedPrograms.ts:171–199`). Skills have a similar draft-first mapping and admin lifecycle installation (`src/services/skillDefinitions.ts:42–58`, `src/pages/admin/AdminSkillBuilderPage.tsx:73–78`).

**Impact.** In the same tab after an admin visit, a program may show or compile unpublished content as its released version. This reproduction does not establish draft exposure to independent anonymous devices.

**Proposal.** Keep admin draft state in the editor. Refresh the athlete registry only from an explicitly published projection that matches the released version and schema. **Alternative.** Carry both definitions in separate typed fields and require an explicit choice at every consumer.

**Delivery.** Medium complexity, medium regression risk. Coordinate with SEC-02 and version preservation in [DAT-11](DATA_INTEGRITY.md). **Acceptance.** An admin can preview v2, return to training or sign out, and see only released v1 until publication. Publishing and withdrawal update the current tab without refresh. No preview data is persisted as athlete progress.

<a id="sec-10"></a>

### SEC-10 · Ordinary exercise saves can erase localized data or partially publish changes

**Editorial data integrity · High severity · High confidence · Confirmed bug by source**

**Evidence and cause.** `src/pages/admin/AdminExerciseEditorPage.tsx:138–160,172,213–251` reads parent aliases but serializes both translations with empty alias and keyword arrays, even for existing records. Instruction lists split on commas as well as newlines. A create request with a matching key reuses the existing ID and upserts the parent before writing translations. The built-in media identity helper also upserts entire translation rows when the parent already exists (`src/services/adminExerciseIdentity.ts:30–64,78–88,116–126`). The public mapper reads those localized arrays (`src/services/globalContent.ts:56–80`).

**Impact.** Editing unrelated metadata can remove Hebrew search terms, break a coaching sentence into steps or replace edited guidance. A failed second request can leave a published parent with old or missing translations.

**Proposal.** Use an admin transaction with revision checks for the parent and both translations. Save only intentionally changed fields, delimit instructions by line and distinguish create from editing an existing key. Provision missing translations without replacing existing ones. **Alternative.** First preserve absent fields on update and keep incomplete new parents unpublished until a verified final action.

**Delivery.** Medium complexity, high regression risk. Requires bilingual round-trip fixtures and an explicit stable-key ownership rule. **Acceptance.** Change only difficulty and compare aliases, keywords, punctuation, original author and IDs in both locales. An interrupted write publishes nothing partial. A duplicate create or stale editor produces a conflict and retains unsaved input.

<a id="sec-11"></a>

### SEC-11 · Failed unsubscribe can reverse an explicit notification opt-out

**Consent and settings · High severity · High confidence · Confirmed bug, local service reproduction**

**Evidence and cause.** `src/services/backgroundNotifications.ts:233–251` ignores false or rejected unsubscribe results and suppresses backend failure. It reports a disabled device. Reconciliation defaults to repairing a missing registration at lines 135–165. Both `src/App.tsx:169–189` and `src/pages/SettingsPage.tsx:45–54,65–75,248–259` derive the saved preference from observed registration. Registration sets enabled true (`supabase/functions/rest-notification-schedule/index.ts:47–65`). Browser permission, intended consent and delivery health are represented by one saved boolean.

**Impact.** A user who switched notifications off can receive them again. A transient offline error can also present as a changed preference.

**Proposal.** Persist device-specific intent before cleanup, let opt-out win over pending operations and run one reconciliation owner. Retry cleanup without re-registering. Show pending or unavailable state independently of consent. **Alternative.** Require an explicit tap to repair any unregistered subscription. See [DAT-14](DATA_INTEGRITY.md) for application reset scope.

**Delivery.** Medium complexity, medium regression risk. Requires a conservative decision for legacy settings and an acknowledgement contract with SEC-07. **Acceptance.** False, rejected and offline unsubscribes never cause a register call after opt-out across focus, reload, key rotation or Settings remount. A fresh opt-in works. A lost status request does not silently change intent.

<a id="sec-12"></a>

### SEC-12 · Push records outlive the visible workout controls

**Data minimization and observability · Medium severity · High confidence in repository coverage · Confirmed architectural weakness**

**Evidence and cause.** `src/services/backgroundNotifications.ts:42–52,70–88` and `supabase/migrations/202607290001_rest_push_notifications.sql:3–24` associate a subscription with completion ID, workout ID, language and timing. Disabling notifications updates the enabled flag and job state (`supabase/functions/rest-notification-schedule/index.ts:93–125`). Dispatch logs completion, subscription and notification IDs, provider host and sanitized diagnostics (`supabase/functions/rest-notification-dispatch/index.ts:199–213,270–285`, `supabase/functions/_shared/restPushDiagnostics.ts:99–153`). No purge schedule for terminal jobs, stale subscriptions or expired suggestion queries is present in the tracked migrations or handlers. The app's JSON export covers training data (`src/pages/SettingsPage.tsx:77–102`). The notification description explains delivery requirements (`src/locales/translations.ts:255–257`).

**Impact.** Operational records can reveal a pattern of training times even without set data. A local reset or export has a different scope from server retention. The actual provider retention period is unknown.

**Proposal.** Disclose uploaded fields and retention at opt-in, keep only the correlation needed for delivery, use short-lived diagnostic IDs, restrict logs and expire terminal jobs and inactive subscriptions. Offer explicit device removal. **Alternative.** Resolve the active workout locally after a generic notification, omitting workout IDs from the server. This loses direct navigation to an exact workout.

**Delivery.** Medium complexity, medium regression risk. Depends on an agreed support window and SEC-07/11. **Acceptance.** A clock-advanced fixture shows due jobs preserved, old terminal rows and disabled subscriptions removed, deletion acknowledged, and logs free of raw subscriptions, keys, personal workout IDs and free-form user input.

<a id="sec-13"></a>

### SEC-13 · Publication trusts a client validation result and the most recent draft

**Content validation and concurrency · High severity · High confidence · Confirmed architectural weakness**

**Evidence and cause.** `src/services/managedPrograms.ts:94–127` and `src/services/skillDefinitions.ts:84–117` send definition and validation together. Save RPCs upsert the current draft without an expected revision (`supabase/migrations/202608040002_builtin_content_overrides.sql:32–76`). Publication accepts an ID and reads the stored validity boolean (`supabase/migrations/202608030001_skill_builder.sql:68–79`, `supabase/migrations/202608040001_managed_program_builder.sql:61–62`). Structural constraints check JSON object type and omit the full content contract. The editors' local guards are helpful (`src/pages/admin/AdminProgramBuilderPage.tsx:340–370,701–729`, `src/pages/admin/AdminSkillBuilderPage.tsx:218–222,608–624`). A concurrent editor or an older build can still change what will publish.

**Impact.** An admin can publish a different revision than the one reviewed. A removed reference or stale validation may reach athletes. In particular, workout compilation expects exact stable keys (`src/features/programs/managedProgram.ts:365–370`). This is an integrity issue among authorized editors.

**Proposal.** Check the expected draft revision on save and publish. Revalidate the exact document and content references at the trusted publication boundary, then publish only the checked revision. Preserve independent schema and release versions as described in [DAT-11](DATA_INTEGRITY.md). **Alternative.** Use immutable draft snapshots and an approval record tied to a server-computed digest.

**Delivery.** High complexity, high regression risk. Depends on versioned validators, the canonical exercise resolver and support for older documents. **Acceptance.** Two editors cannot silently overwrite or publish each other's work. Reject stale validation, unavailable references and malformed nested fields. A failed check leaves the previously released content intact.

<a id="sec-14"></a>

### SEC-14 · Media order and primary selection can disagree

**Editorial reliability · Medium severity · High confidence · Confirmed bug by source**

**Evidence and cause.** In `src/pages/admin/AdminExerciseEditorPage.tsx:305–306,333–338,604`, Move up sets the chosen row's order to the previous array index without moving its neighbor. A primary change sets one row and then patches others separately. The published reader sorts by primary and order (`src/services/exerciseMedia.ts:65–71,104–110`). The YouTube RPC checks whether any published item exists before insertion (`supabase/migrations/202607170006_unique_youtube_media.sql:137–171`), while its unique index covers video identity only (lines 88–90).

**Impact.** Starting with positions 0 and 1, moving the second up produces two zeroes. The next load can show an unexpected item first. Partial or concurrent changes can leave competing primary flags.

**Proposal.** Apply an ordered ID list and one explicit primary choice atomically per exercise with a stable tie-breaker and uniqueness constraint. **Alternative.** Derive the primary item from one ordering field and remove independent primary state after a compatibility period.

**Delivery.** Medium complexity, medium regression risk. Depends on inspecting existing duplicate flags and preserving YouTube deduplication. **Acceptance.** Reorder and reload three mixed providers in both languages. Order is deterministic, concurrent primary edits cannot produce two primaries and a failed write shows recoverable feedback.

<a id="sec-15"></a>

### SEC-15 · The checked-in deployment guide cannot reproduce the backend

**Release engineering · Medium severity · High confidence · Confirmed architectural weakness**

**Evidence and cause.** `README.md:57–80,93–97` describes the first migration and older routes, and suggests the same project settings for Preview and Production. `.env.example:1–3` omits the frontend push public key required by `src/services/backgroundNotifications.ts:191–192`. The initial schema accepts different measurement labels (`supabase/migrations/202607170001_global_content.sql:15`, `supabase/migrations/202607170004_measurement_types.sql:32–58`). `vercel.json:3–12` describes only the frontend build and rewrite. No tracked Supabase function gateway configuration, dispatch schedule or Deno dependency lock was found. Function imports include floating Supabase v2 references (`supabase/functions/rest-notification-schedule/index.ts:1–2`, `supabase/functions/youtube-suggestions/index.ts:1`) and pinned web-push 3.6.7 (`supabase/functions/rest-notification-dispatch/index.ts:1–2`).

**Impact.** A new installation following the instructions can lack required tables, RPCs, push processing and current measurement validation. A preview using the same backend risks modifying live content if an authorized editor uses it. No live configuration was checked.

**Proposal.** Version the deployment checklist and Edge dependencies, isolate preview data and service secrets, specify the gateway policy and scheduler ownership, document migration order and recovery, and test the frontend against the intended backend revision. **Alternative.** Keep infrastructure externally managed with a reviewed, secret-free configuration manifest and recorded compatibility checks.

**Delivery.** Low complexity for documentation, medium including reproducible environment checks. Low regression risk for the guide, medium for rollout. Depends on the deployment owner's inventory. **Acceptance.** A clean disposable environment can be provisioned from the guide, exercises and both builders load, default browser roles match the intended matrix, and a simulated due job can reach a fake provider. Preview cannot write to production. Secret values remain outside the repository.

## Additional checks and evidence limits

### Isolated service checks performed

The [service fixture](evidence/backend-probes.mjs.txt) and [observed output](evidence/backend-probes.out.txt) are local audit artifacts. To repeat in PowerShell at the repository root using the existing dependencies, run `Get-Content -Raw docs/audit/evidence/backend-probes.mjs.txt | node --input-type=module`.

Node 24.11.1 transpiled the checked-out TypeScript in memory with the installed TypeScript compiler. Synthetic environment values and mocked dependencies replaced IO. No network requests, token extraction, protected route access or persistent sessions occurred. These are local service results outside the existing test count.

| ID | Fixture and action | Observed result |
|---|---|---|
| SEC-05 | Use the public sign-in function with a synthetic password-grant response and fake admin profile in memory. Hold the mock refresh response, call sign-out, verify empty session, release response and wait for profile verification. | The session was restored. Events were `SIGNED_IN → SIGNED_OUT → TOKEN_REFRESHED`. |
| SEC-09 | Give the admin loader an admin-created published parent with released v1 and draft v2, each with the same key and distinct name. Run its real mapper, install the result, then query the athlete registry. | `publishedVersion` remained 1 while the selected definition name was `Draft`. |
| SEC-11 | Mock a granted device with a matching application key. Browser unsubscribe returns false and the subscription remains. Backend disable succeeds. Subsequent status reports unregistered. Call disable then reconcile. | Status moved from `device-unregistered` to `enabled`. Backend actions were `disable → status → register`. |

### Additional defensive checks

- **Rendering and input.** The source scan found no production `dangerouslySetInnerHTML` or dynamic script evaluation in `src/`. YouTube embeds derive from a parsed, constrained ID (`src/utils/youtube.ts:1–20`), external anchors isolate the opener (`src/components/ExerciseDemonstration.tsx:196–260`) and SVG screening checks parsed elements and attributes before admin upload (`src/services/exerciseVisuals.ts:81–185`). These are positive controls. Extend SEC-01/13 acceptance to server-side file validation, safe URL schemes at both ingestion and render time and malformed imported documents. No executable XSS was established.
- **Browser policy.** `index.html:1–33` and `vercel.json:1–13` declare no CSP. Verify platform headers separately as part of SEC-15. Evaluate report-only restrictions for scripts, framing, connections, objects and base URLs with real media and worker traffic before enforcement. A browser script on this origin has access to local workout state and tab session storage.
- **Infrastructure dependencies.** A frontend npm advisory check cannot establish the transitive versions served by JSR or the Deno runtime. Record the resolved graph and rerun dependency review when pinning Edge imports. Do not infer a clean advisory baseline for Edge dependencies. No live database plans, index usage, function quotas, cloud logs, cron cadence, Storage metadata, backup restore or signed provider traffic were inspected.
- **Database regression coverage.** `src/services/mediaPolicy.test.ts:1–14`, `src/services/exerciseMergeMigration.test.ts:1–39`, `src/services/managedProgramMigration.test.ts:1–28` and `src/services/skillBuilderMigration.test.ts:1–10` inspect SQL strings. They do not exercise the final effective schema, permissions or object reads. `src/services/backgroundNotifications.test.ts:20–49,116–157` uses a successful unsubscribe fixture. Add the service cases above to the regular suite. In a later approved phase, run fresh and upgrade fixtures on an isolated backend with anonymous, ordinary owner, different user, admin, demoted admin and service roles. Include failed second writes, role changes, stale draft conflicts, media rollback and deadline races. No production data is necessary.
