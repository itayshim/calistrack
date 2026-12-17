# CalisTrack Phase 1 · T0 validation report

**17 December 2026 · Windows · baseline `3cd06a9` · D1 only**

[Approved T0 scope](PHASE_1_IMPLEMENTATION_PLAN.md#t0) · [Original failure log](evidence/tests.log.txt) · [Original configured run](evidence/fixture.log.txt) · [Commands](#commands) · [Decision](#decision)

## Executive summary

**601 of 601 tests passed in 92 files in each of four environments.** All 597 existing cases remain, with four additional provider-mode cases and zero skips. The two deliberately failing network controls were run separately in a disposable directory. Both failed for the intended reason, even though application-style error handling caught the transport errors.

**QA-01 is resolved in the test harness. QA-02 has its T0 baseline only.** The browser fixture reproduced both critical data-loss cases under an offline production PWA. These remain open application defects. A paired build of HEAD and the T0 overlay produced identical relative paths and SHA-256 hashes for all **100 production files**, including the generated service worker.

No runtime source, production configuration, package manifest, dependency lock, Supabase policy, migration or user record changed. No credentials, existing browser profile, production API or physical device were used. No install, upgrade, commit, push or deployment was performed. D2–D8 remain pending.

## What failed and what changed

The [Phase 0 baseline](TESTING_AND_RELIABILITY_AUDIT.md#qa-01) passed 590/597 without provider settings and 597/597 with dummy values. The seven failures shared two mechanisms.

- **Six early configuration failures.** `src/services/supabase.ts` captures URL and anonymous key at module evaluation. The request and function paths reject missing configuration before fetch. Three Supabase authentication/header cases, the merge dry-run case and two admin session cases depended on ambient settings to reach their synthetic responses.
- **One incorrect unconditional request count.** The admin visual filter mocks the catalogue request. Its real redirect loader skips the second request when disabled. The test expected two calls in either environment. The configured case still requires exactly one catalogue and one redirect request. The disabled case requires one catalogue and zero redirect requests. Both compare the entire call list before and after filtering. The disabled UI test exercises filtering against a supplied catalogue fixture. The separate real-service tests establish that a disabled client sends nothing.

### Changed files

All paths below are relative to the repository root.

| File | Purpose |
|---|---|
| [vitest.config.ts](../../vitest.config.ts) · new | Reuse Vite transforms, jsdom setup and PWA stub. Disable dotenv loading for Vitest and exclude scratch copies under work and outputs while retaining Vitest defaults. All 91 original files remain in discovery, including the Supabase diagnostics tests. |
| [src/test/setup.ts](../../src/test/setup.ts) | Clear the five app-related Vite settings before module evaluation. Default to disabled. Deny unhandled fetch and XHR, record caught attempts, fail after the case, restore spies and global stubs. The existing audio stub and localStorage cleanup remain. |
| [src/test/configuredProvider.ts](../../src/test/configuredProvider.ts) · new | Opt in before service imports using the audit's loopback URL and synthetic key. No real provider is started. |
| [src/test/providerModes.test.ts](../../src/test/providerModes.test.ts) · new | Three cases exercise the real service, reset module state between modes and control completion of a deferred response. |
| [src/services/supabase.test.ts](../../src/services/supabase.test.ts) | Select configured mode explicitly and supply a single response for the Edge header test. |
| [src/services/exerciseMerges.test.ts](../../src/services/exerciseMerges.test.ts) | Configure the RPC case, bound its fetch response and require exactly one call. Leave the schema-14 characterization intact. |
| [src/services/exerciseVisualAdmin.test.ts](../../src/services/exerciseVisualAdmin.test.ts) | Use one-shot upload responses. Exercise the configured DELETE path explicitly and assert the dedicated visual URL, method and single call. This prevents disabled mode from bypassing the object-deletion check. |
| [src/pages/admin/AdminSessionExperience.test.tsx](../../src/pages/admin/AdminSessionExperience.test.tsx) | Configure before imports. Replace the suite-wide successful fetch fallback with scoped replies for each interaction. Keep 401, expiry, recovery, focus and Hebrew RTL assertions. |
| [src/pages/admin/AdminExercisesVisualFilter.test.tsx](../../src/pages/admin/AdminExercisesVisualFilter.test.tsx) | Exercise the original configured case and a second disabled case with exact initial and final request checks. |
| [src/App.test.tsx](../../src/App.test.tsx) | Drive three existing rest timer cases with a fixed clock, explicit deadline steps and React act. Check pre-deadline silence, changed sound and repeat count, hidden suppression and exact foreground acknowledgement. |
| [scripts/t0-browser.mjs](../../scripts/t0-browser.mjs) · new | Adapt the archived tabs scenario into a Windows-compatible production-browser observation script with no arbitrary waits or bundled browser dependency. |
| `docs/audit/PHASE_1_T0_REPORT.md` · new | Record evidence, limitations and the next decision. |

### Count reconciliation and validation results

| Run | Files | Tests | Outcome |
|---|---:|---:|---|
| Phase 0, no settings | 87/91 | 590/597 | Historical seven failures |
| Phase 0, dummy settings | 91/91 | 597/597 | Historical reference |
| T0, no VITE settings | 92/92 | 601/601 | Pass · 20.02 s |
| T0, dummy provider settings | 92/92 | 601/601 | Pass · 19.31 s |
| T0, unrelated and conflicting ambient settings | 92/92 | 601/601 | Pass · 19.19 s |
| T0, synthetic ignored .env.local with no VITE settings in the shell | 92/92 | 601/601 | Pass · 18.80 s |
| Explicit real-service provider cases under conflicting ambient settings | 1/1 | 3/3 | Two disabled, one configured · pass |
| Separate network negative controls | 1 disposable file | 2 intentional failures | Vitest exit 1 with both expected guard errors. Control check passed. |

**597 + 3 + 1 = 601.** The three new service cases check disabled auth and Edge requests, offline redirect cache reads and a configured delayed redirect fetch. The fourth case is the disabled filter variant. Existing timer and visual tests were strengthened in place. Browser and archived probes are observations outside the Vitest count. The disposable controls do not ship with the suite.

| Engineering check | Final result |
|---|---|
| ESLint | Exit 0. Initial lint flagged browser callback globals in the new Node script. Explicit globalThis references fixed all five diagnostics. |
| TypeScript | Forced project build and independent Vitest config check both exit 0. Used the installed compiler directly. The first standalone invocation required TypeScript 6's `--ignoreConfig` when naming a file. |
| Production build | Exit 0, Vite 8.1.5, 2,463 transformed modules. Existing main chunk `index-BVYqWMei.js`, 430.33 kB and 132.25 kB gzip. |
| PWA | vite-plugin-pwa 1.3.0, generateSW, 116 precache entries. The working-file copy reported 1,598.69 KiB. Matched Git archives both reported 1,598.80 KiB. Same-input comparison found zero changed outputs across 100 files. Precache entry count and physical file count measure different things. |
| Browser | Chrome 159.0.8154.107 with host Playwright 1.62.1. Repeated successfully on the isolated build and the Git archive overlay. Cached navigation confirmed by service worker response. No unexpected routed requests or page errors. |
| Whitespace and scope | `git diff --check` passed. Also checked added files outside Git's tracked diff. Git emitted Windows line-ending conversion notices. No staged changes. |

## Regression fixtures and open defects

| Fixture | Boundary and result |
|---|---|
| Provider modes and network controls | Fresh test module graph between modes, loopback fixture only. Deferred request verifies no cache write before explicit release. A request outside an explicit reply fails even when caught. No synthetic success fallback is installed globally. |
| [Browser fixture](../../scripts/t0-browser.mjs) from the [archived tabs probe](evidence/browser-probes.cjs.txt) | New Chrome context, ephemeral IPv4 loopback port, 390×844 touch, en-US, Asia/Jerusalem, clock fixed at 2026-12-17T10:00:00Z. Use seeded Beginner Full Body, Workout A, 27 seconds and 9 reps. Wait for worker control, paused rest, tab B's Settings view, saved history link, Hebrew RTL and cached route readiness. Use the session's generated ID for equality within the run. No fixed sleeps. |
| DAT-03 | A saved one completion with no active session. B switched to Hebrew. A reloaded offline and found **zero completions and the same active ID with the paused rest value restored**. The harness checks the prerequisite recorded values and the exact identity. |
| DAT-01/02 | Starting independently from A's saved document, set only its version to 16. Offline reload rewrote it to 14 with no history or programs. The module probe separately observed v15 → v14 with empty redirects. |
| [Data module probe](evidence/data-probes.cjs.txt) · [original observations](evidence/data-probes.out.txt) | Replayed in memory with synthetic storage and blocked fetch. DAT-04 showed success and one completion in memory while disk held zero and an active session. DAT-05 accepted two duplicate IDs and one delete removed both. DAT-06 lost the personal row on the next settings write. DAT-13 retained sets but no global row or summary. DAT-14 left the device token. Other original data and countdown cases remain archived. Timing samples are diagnostic only. |
| [Backend probe](evidence/backend-probes.mjs.txt) · [original observations](evidence/backend-probes.out.txt) | Replayed with a held token response and synthetic device. SEC-05 emitted SIGNED_IN → SIGNED_OUT → TOKEN_REFRESHED and restored the admin. SEC-11 returned to enabled after disable → status → register. SEC-09 selected a draft under a published parent. These are mocked service results. |
| Foreground and push safety | The existing [app](../../src/App.test.tsx), [audio](../../src/services/restAlert.test.ts), [device](../../src/services/backgroundNotifications.test.ts) and [dispatch diagnostics](../../supabase/functions/_shared/restPushDiagnostics.test.ts) suites stayed green. The timer cases now step from 149 to 150 ms for the changed sound and to 100 ms for visibility cases. Browser audio is muted. None of these prove physical sound or iOS delivery. |

The browser script reports recognized outcomes, including **DEFECT**. Its exit code confirms execution, prerequisite checks and recognized observations. It does **not** certify that the product is fixed. Unknown outcomes, missing worker control, unexpected routed requests or page errors fail the script. At the owning package, add the corresponding positive safety assertion and compare against the captured baseline. Existing Phase 0 evidence remains unchanged.

### Expectations reserved for A1

1. [storage.test.ts](../../src/services/storage.test.ts) currently accepts a schema-15 seed-shaped result after malformed storage. A1 must require a distinct recovery result, untouched source and blocked startup/focus writes, alongside successful genuinely empty initialization.
2. [exerciseMerges.test.ts](../../src/services/exerciseMerges.test.ts) currently expects AppData schema 14 after redirect application. A1 must preserve the document schema, verify v15 through repeated boots and separately prove the merge RPC compatibility number remains 14.

Both defective expectations are intentionally preserved for this checkpoint. T0 changes neither behavior.

<a id="commands"></a>

## Reproduction and exact validation commands

Windows PowerShell 7.7.0, Node 24.11.1, npm 11.6.2, TypeScript 6.0.3 and Vitest 4.1.10. Commands ran in isolated shell processes. Existing ancestor node_modules provided the locked project tools. No network install was necessary. Run each block in the indicated directory. Use disposable directories and new log names if repeating. The example substitutes fresh directory names for this run's scratch names.

### Prepare the test copy from the repository root

The working-file copy included tracked source and T0 candidates, the original project configuration, assets and Supabase tests. It excluded ignored data, user settings, prior dist and existing scratch files. Only .env.example appeared at its root. The later paired-build check used an independent git archive of HEAD.

```powershell
$dest = Join-Path (Get-Location) ('work/t0-' + [guid]::NewGuid().ToString('N'))
$paths = git ls-files --cached --others --exclude-standard -- src supabase scripts public
$paths += git ls-files --cached --others --exclude-standard -- ':/*' ':(exclude)**/*/*' ':(exclude)docs/**'
foreach ($file in ($paths | Sort-Object -Unique)) {
  $to = Join-Path $dest $file
  [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($to)) | Out-Null
  Copy-Item -LiteralPath $file -Destination $to
}
Set-Location -LiteralPath $dest
```

### Full matrix and targeted provider cases

Run inside the copy. The dummy and ambient values are test strings. Each suite still selects its own provider mode. Fixture responses are local and no provider server listens on port 9.

```powershell
$ErrorActionPreference = 'Stop'
Get-ChildItem Env:VITE_* | ForEach-Object { Remove-Item -LiteralPath ('Env:' + $_.Name) }
$env:CI='1'; $env:NO_COLOR='1'; $env:TZ='Asia/Jerusalem';
npm test *> ../t0-clean.log
if ($LASTEXITCODE) { Get-Content ../t0-clean.log -Tail 50; exit 1 }
Get-Content ../t0-clean.log -Tail 9
$env:VITE_SUPABASE_URL = 'http://127.0.0.1:9'
$env:VITE_SUPABASE_ANON_KEY = 'audit-fixture'
npm test *> ../t0-dummy.log
if ($LASTEXITCODE) { Get-Content ../t0-dummy.log -Tail 50; exit 1 }
Get-Content ../t0-dummy.log -Tail 9
$env:VITE_SUPABASE_URL = 'https://ambient.invalid'
$env:VITE_SUPABASE_ANON_KEY = 'ambient-only'
$env:VITE_WEB_PUSH_PUBLIC_KEY = 'unrelated'
$env:VITE_MEDIA_UPLOAD_LIMIT_MB = '1'
$env:VITE_YOUTUBE_API_KEY = 'synthetic'
$env:VITE_UNRELATED = 'ambient'
npm test *> ../t0-ambient.log
if ($LASTEXITCODE) { Get-Content ../t0-ambient.log -Tail 55; exit 1 }
Get-Content ../t0-ambient.log -Tail 9
npm test -- src/test/providerModes.test.ts --reporter=verbose
exit $LASTEXITCODE
```

### Static checks, production PWA and browser replay

Start a fresh shell inside the copy before introducing the synthetic .env.local file. The script uses Node's module resolution with an optional host-supplied NODE_PATH. For CI, provision the same Playwright and browser versions externally and omit the Windows NODE_PATH assignment when Playwright is already resolvable. Chrome is the default channel. T0_BROWSER_CHANNEL can select another installed Playwright channel. Use a freshly built provider-free dist. The script rejects ambient VITE settings or local environment files, binds only to loopback and creates its own temporary browser context.

```powershell
Get-ChildItem Env:VITE_* | ForEach-Object { Remove-Item -LiteralPath ('Env:' + $_.Name) }
$env:CI='1'; $env:NO_COLOR='1'; $env:TZ='Asia/Jerusalem';
npm run lint
if ($LASTEXITCODE) { exit 1 }
node ../../node_modules/typescript/bin/tsc -b --force
if ($LASTEXITCODE) { exit 1 }
node ../../node_modules/typescript/bin/tsc --ignoreConfig --noEmit --skipLibCheck --types node --module esnext --moduleResolution bundler vitest.config.ts
if ($LASTEXITCODE) { exit 1 }
npm run build *> ../t0-build.log
$rc = $LASTEXITCODE
Get-Content ../t0-build.log -Tail 14
if ($rc) { exit 1 }
$env:NODE_PATH = Join-Path $HOME '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'; node scripts/t0-browser.mjs
exit $LASTEXITCODE
```

The following output was observed on the final replay.

```text
v24.11.1 Playwright 1.62.1 Browser 159.0.8154.107
DAT-03 offline reload: DEFECT 1 -> 0, paused workout restored
DAT-01/02 offline reload: DEFECT v16 -> v14, history lost
Observation complete. No unexpected requests or page errors.
```

### Original isolated module reproductions

In the same copy, with the archived text in the parent repository, run the original scripts from standard input. Both exited 0. Their observations above are separate from acceptance of any future fix.

```powershell
Get-Content -Raw ../../docs/audit/evidence/data-probes.cjs.txt | node --input-type=commonjs
Get-Content -Raw ../../docs/audit/evidence/backend-probes.mjs.txt | node --input-type=module
```

### Network guard and ignored-file challenge

Only in the disposable copy, with VITE variables cleared. The first block verifies Vitest reports both caught attempts as failures. The next moves the temporary test out of discovery before the fourth complete run. The file created here contains synthetic values only.

```powershell
Get-ChildItem Env:VITE_* | ForEach-Object { Remove-Item -LiteralPath ('Env:' + $_.Name) }
$env:CI='1'; $env:NO_COLOR='1'; $env:TZ='Asia/Jerusalem';
@'
import { it } from 'vitest';
it('caught fetch', async () => {
  await fetch('http://127.0.0.1:9/canary').catch(() => {});
});
it('caught XHR', () => {
  const request = new XMLHttpRequest();
  request.open('POST', 'http://127.0.0.1:9/canary');
  try { request.send(); } catch { /* simulate application handling */ }
});
'@ | Set-Content -LiteralPath src/test/negativeControl.test.ts
npm test -- src/test/negativeControl.test.ts *> ../t0-negative.log
$rc = $LASTEXITCODE
$log = Get-Content -Raw ../t0-negative.log
$log
if ($rc -ne 1 -or $log -notmatch 'Unexpected network request via fetch' -or $log -notmatch 'Unexpected network request via XMLHttpRequest') {throw 'Guard check failed'}
Move-Item -LiteralPath src/test/negativeControl.test.ts -Destination ../t0-negative.txt
@'
VITE_SUPABASE_URL=https://ignored.invalid
VITE_SUPABASE_ANON_KEY=ignored-test-key
VITE_WEB_PUSH_PUBLIC_KEY=ignored
VITE_YOUTUBE_API_KEY=ignored
'@ | Set-Content -LiteralPath .env.local
npm test *> ../t0-ignored.log
$rc = $LASTEXITCODE
Get-Content ../t0-ignored.log -Tail 20
exit $rc
```

### Independent production comparison

Run at the repository root while reviewing this uncommitted change set. The first build uses HEAD. The second overlays the T0 tests, config and browser fixture in that same archive. No production source file was in the overlay. The script checks paths and hashes, including the worker, before the browser replay.

```powershell
$ErrorActionPreference='Stop'
Get-ChildItem Env:VITE_* | ForEach-Object { Remove-Item -LiteralPath ('Env:' + $_.Name) }
$env:CI='1'; $env:NO_COLOR='1'; $env:TZ='Asia/Jerusalem';
$root = (Get-Location).Path
$compare = Join-Path $root ('work/t0-compare-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $compare | Out-Null
git archive --format=tar HEAD -o "$compare/head.tar"
tar -xf "$compare/head.tar" -C $compare
$edited = git ls-files -m -o --exclude-standard -- src scripts vitest.config.ts
Set-Location -LiteralPath $compare
function Read-BuildManifest {
  Get-ChildItem dist -Recurse -File | Sort-Object FullName | ForEach-Object {
    $_.FullName.Substring($compare.Length) + ' ' + (Get-FileHash -LiteralPath $_.FullName).Hash
  }
}
npm run build *> ../t0-head.log
if ($LASTEXITCODE) {throw 'HEAD build failed'}
$before = Read-BuildManifest
foreach ($file in $edited) {Copy-Item -LiteralPath (Join-Path $root $file) -Destination $file}
npm run build *> ../t0-overlay.log
if ($LASTEXITCODE) {throw 'T0 build failed'}
$after = Read-BuildManifest
Write-Output "Baseline $($before.Count), T0 $($after.Count)"
Compare-Object $before $after
if (Compare-Object $before $after) {throw 'Build differs'}
Get-Content ../t0-overlay.log -Tail 8
$env:NODE_PATH = Join-Path $HOME '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'; node scripts/t0-browser.mjs
exit $LASTEXITCODE
```

At the original repository root, check the tracked diff and the five new files. An empty diagnostic stream is required. Git's no-index comparison returns 1 for a file that differs from an empty file.

```powershell
git diff --check
git diff --cached --check
git status --short
$added = @('scripts/t0-browser.mjs','src/test/configuredProvider.ts','src/test/providerModes.test.ts','vitest.config.ts','docs/audit/PHASE_1_T0_REPORT.md')
foreach ($file in $added) {
  $issues = git diff --no-index --check -- /dev/null $file
  if ($issues -or $LASTEXITCODE -gt 1) {throw "Whitespace check failed for $file"}
}
```

<a id="decision"></a>

## Limits, readiness and next approval

- **QA-01** meets T0 acceptance. **QA-02** now has real browser observations, controlled service fixtures and timing checks. Full browser, upgrade, final database, role, Storage and provider acceptance still belong to later packages. No T0 validation was blocked.
- The network controls cover the application's current fetch and XHR transports plus the isolated browser's same-origin policy and request routing. They do not constitute an operating-system firewall. Future transports require their own controls. The browser fixture checks the existing localStorage shape. Its reader and outcome assertions will need a reviewed update when the storage contract changes.
- No fresh dependency installation, hosted CI run, live provider access, production deployment inspection, actual push delivery, physical iPhone, standalone Safari or Android lifecycle verification was attempted. Real iPhone PWA foreground audio, rest timing, lock/suspend, offline resume and background Web Push remain mandatory later release gates.
- Before any IndexedDB adoption, measure write amplification, total storage including retained recovery revisions, hydration and commit latency at the planned history sizes on physical iPhone PWA builds and other supported targets. Local recovery snapshots share the origin's loss boundary. An external portable backup is required for recovery after complete browser storage loss. Neither mechanism was implemented here.
- Production code and resources remain unchanged, including athlete data handling, identities, progress, settings, localizations, RTL, themes, timers and notification behavior. No athlete account or cloud sync was introduced. Existing defects remain open.

**Ready for A1 review only.** The recommended next decision is explicit authorization for [A1 startup protection and schema separation](PHASE_1_IMPLEMENTATION_PLAN.md#a1). D3 needs separate review before any standalone guarded release. This report grants no authorization for A1 implementation, deployment or D2–D8.
