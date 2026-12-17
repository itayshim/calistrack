# ENG-10 · Dependency exposure in the production build

**Release security · Confirmed architectural weakness · High severity · High confidence in package mapping.** The saved npm report contains 31 flagged package names. **Two are in the browser dependency graph and 29 belong to tooling.** The browser pair represents the same React Router advisory family. One of seven advisory contexts applies to this app's routing mode. Its practical impact on a specific device is unverified. Both critical package entries concern tools.

This is supporting evidence for [ENG-10](../ENGINEERING_AUDIT.md), using revision `3cd06a9` and the [saved package-to-advisory index](npm-audit.txt). Counts include inherited warnings and group multiple installed versions under one name.

## How exposure was classified

- Inspected the existing report `advisories.json`, resolved each flagged installation against `package-lock.json`, and reviewed the app's actual imports and the configuration in `package.json:6–45`, `postcss.config.js:1`, `eslint.config.js:1–16`, `vite.config.ts:1–10,51–73` and `vercel.json:3–12`.
- Walked the lock graph from React, React DOM, React Router DOM, Lucide React, Recharts, Zustand and the Workbox window, core, precaching and routing packages. Included installed peers and optional dependencies. Only the two router entries overlapped the flagged names. Browser-facing imports are narrower than the npm production group, which also includes Vite and CSS tools.
- Cross-checked the existing local output under `dist/`. Its `index.html:28` loads `assets/index-BVYqWMei.js`, with a Vite preload helper at line 10 and React Router marker at line 12. Inspected markers across 70 JavaScript files, including `sw.js`, `push-sw.js`, `workbox-2fbc6a65.js` and the Workbox window chunk. Vite and PWA tools contribute generated code. The flagged dev server, CLI and file-globbing paths have no identified browser execution route.
- Marker absence alone cannot prove code absence in minified output. This is a source and build-path review. No deployment, package change, repeated audit, build, load test or exploit test was performed. The Deno/JSR Edge dependency graph needs separate review under [SEC-15](../BACKEND_REVIEW.md).

## All 31 flagged package entries

Each group is counted once by its primary path, including tools shared across groups. Numbers in the last column identify the installed package blocks in `package-lock.json` in the same order as the entries.

| Primary path | Flagged names and locked versions | Lock lines |
|---|---|---|
| Browser navigation (2) | `react-router` 7.18.1, `react-router-dom` 7.18.1 | 7611, 7633 |
| Vite dev server and build (1) | `vite` 8.1.5 | 9160 |
| CSS and target selection (6) | `postcss` 8.5.19, `postcss-selector-parser` 6.1.4, `browserslist` 4.28.6, `baseline-browser-mapping` 2.10.43, `nanoid` 3.3.16, `source-map-js` 1.2.1 | 7309, 7447, 4129, 4070, 6996, 8273 |
| PWA generation and minification (6) | `vite-plugin-pwa` 1.3.0, `workbox-build` 7.4.1, `glob` 11.1.0, `fast-uri` 3.1.3, `terser` 5.49.0, `serialize-javascript` 7.0.7 | 9238, 9585, 5603, 5271, 8617, 8065 |
| Shared lint, build and process tooling (4) | `cross-spawn` 7.0.6, `minimatch` 10.2.5, `brace-expansion` 5.0.7 and 2.1.2, `semver` 7.8.5 and 6.3.1 | 4357, 6952, 4104 + 5327, 3598 + 8055 |
| Lint and analysis (9) | `eslint` 10.7.0, `@eslint/config-array` 0.23.5, `typescript-eslint` 8.64.0, `@typescript-eslint/eslint-plugin`, `@typescript-eslint/parser`, `@typescript-eslint/type-utils`, `@typescript-eslint/typescript-estree`, `@typescript-eslint/utils` all 8.64.0, `zod` 4.4.3 | 4997, 1879, 8945, 3409, 3448, 3531, 3570, 3611, 9863 |
| Test tools (3) | `vitest` 4.1.10, `@vitest/mocker` 4.1.10, `undici` 7.28.0 through jsdom | 9281, 3696, 8988 |

The two critical flags deserve prompt attention on development and CI hosts. The [Vite advisory](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) concerns a network-accessible dev server. The [cross-spawn advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) concerns Windows batch command handling. The lock connects the latter to ESLint and to Workbox generation through glob and foreground-child. Whether the affected command paths receive untrusted input on the actual build hosts is unknown. The warning inherited by `vite-plugin-pwa` leads through `workbox-build` to glob. No matching advisory was reported against the Workbox runtime packages. The flagged nanoid copy comes through PostCSS. The app uses its own ID utility at `src/utils/id.ts:1–2`.

## React Router applicability

`src/main.tsx:1–18` mounts a client root and BrowserRouter. `src/App.tsx:217–263` declares Routes, nested Route elements and client-side Navigate fallbacks. The installed router's declarative implementation calls the matcher in `node_modules/react-router/dist/production/chunk-IEF7VMTA.js:7247–7298,9955–9960`. The frontend build produces a static SPA. No React Router server entry, framework plugin, server actions, data router, RSC endpoints or calls to the router's redirect response helper were found. Supabase function handlers operate independently of React Router.

| Advisory and npm severity | Context in this application | First fixed 7.x |
|---|---|---|
| [GHSA-x8j4-g9rr-8j87](https://github.com/advisories/GHSA-x8j4-g9rr-8j87) · High | **Applicable mode.** Declarative matching processes URL paths on the browser's main thread. Excessive matching work may delay navigation or make the app unresponsive. No duration or likelihood is inferred. | 7.18.3 |
| [GHSA-qwww-vcr4-c8h2](https://github.com/advisories/GHSA-qwww-vcr4-c8h2) · High | Requires experimental React Server Components action handling. No such handler in the repository. | 7.18.2 |
| [GHSA-2rq8-3rm6-2w8f](https://github.com/advisories/GHSA-2rq8-3rm6-2w8f) · High | Requires server-side route discovery during framework rendering or RSC processing. The lazy imports here load browser chunks. | 7.18.5 |
| [GHSA-qhgm-jj2j-75wj](https://github.com/advisories/GHSA-qhgm-jj2j-75wj) · High | Requires framework data deserialization. The app uses ordinary JSON over fetch, including `src/services/supabase.ts:73–114`. | 7.18.5 |
| [GHSA-mjj8-rxh9-q8f5](https://github.com/advisories/GHSA-mjj8-rxh9-q8f5) · Moderate | Requires server-rendered RSC redirect HTML with untrusted input. Navigation runs on the client. | 7.18.4 |
| [GHSA-7m2v-44vx-v55w](https://github.com/advisories/GHSA-7m2v-44vx-v55w) · Moderate | Requires an affected data or framework redirect path and untrusted redirect input. The route table uses local Navigate destinations. | 7.18.3 |
| [GHSA-8wpx-2pj4-ggvx](https://github.com/advisories/GHSA-8wpx-2pj4-ggvx) · Moderate | Requires server-side origin validation on actions. The SPA has no such React Router action server. | 7.18.3 |

## ENG-10 release decision

**Recommended scope.** Keep the current framework. After approval, update the paired router packages together to a compatible patched v7 release. **7.18.5** is the minimum v7 level covering these seven records. Recheck current advisories at implementation time. Isolate dev servers and address Vite and Windows toolchain updates in parallel. Review the remaining build and test dependency groups separately. Earlier installed clients may run cached chunks until their service worker updates.

**Alternative.** If a tool cannot yet move, document a short-lived environment restriction with an owner, expiry and a retest. This does not mitigate browser matching. **Complexity and regression risk** are medium. Dependencies include supported Node versions, compatible Vite and PWA plugins and isolated release testing.

**Acceptance.** Verify resolved versions in a clean locked install. Repeat advisory review, test nested admin routes, authenticated and unauthenticated navigation, deep links, back navigation and unknown paths. Confirm a cached PWA upgrades without losing an active workout. Record each remaining critical or high advisory's owner, applicability and review date. Reassess the six currently absent router contexts if server rendering or data routing is introduced.

