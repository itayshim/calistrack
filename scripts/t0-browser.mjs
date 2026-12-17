// T0 observation fixture adapted from docs/audit/evidence/browser-probes.cjs.txt (tabs).
// Run against a freshly built, provider-free dist. Playwright is supplied by the test host.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import process from 'node:process';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const report = (...args) => process.stdout.write(args.join(' ') + '\n');
const mime = {
  '.js': 'application/javascript', '.png': 'image/png', '.css': 'text/css',
  '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json',
  '.wav': 'audio/wav', '.html': 'text/html',
};
assert(!Object.keys(process.env).some(k => /^VITE_/i.test(k)), 'Clear VITE_* in the test process');
assert(!readdirSync('.').some(name => /^\.env($|\.)/.test(name) && name !== '.env.example'),
  'Use an isolated build without local environment files');
const files = new Map();
for (const file of readdirSync('dist', { recursive: true })) {
  if (Object.hasOwn(mime, extname(file))) {
    files.set('/' + file.replaceAll('\\', '/'), readFileSync(join('dist', file)));
  }
}
for (const path of ['/index.html', '/sw.js', '/push-sw.js']) assert(files.has(path), path);
const server = createServer((req, res) => {
  const path = req.url.split('?')[0];
  const resource = files.has(path) ? path : '/index.html';
  res.setHeader('Content-Type', mime[extname(resource)]);
  res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:");
  res.end(files.get(resource));
});

const key = 'calistrack.app.v1';
const state = page => page.evaluate(k => JSON.parse(globalThis.localStorage.getItem(k)), key);
const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
let browser;
try {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const baseURL = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({
    channel: process.env.T0_BROWSER_CHANNEL || 'chrome',
    args: ['--disable-background-networking', '--disable-component-update', '--mute-audio'],
  });
  report(process.version, 'Playwright', require('playwright/package.json').version, 'Browser', browser.version());
  const context = await browser.newContext({
    baseURL, locale: 'en-US', timezoneId: 'Asia/Jerusalem',
    viewport: { width: 390, height: 844 }, hasTouch: true,
  });
  context.setDefaultTimeout(15000);
  const errors = [];
  context.on('weberror', () => errors.push('page error'));
  await context.route('**/*', route => {
    if (route.request().url().startsWith(baseURL + '/')) return route.continue();
    errors.push('external request');
    return route.abort();
  });
  await context.clock.setFixedTime(new Date('2026-12-17T10:00:00Z'));
  const a = await context.newPage();
  await a.goto('/');
  await button(a, 'Skip').click();
  await a.waitForFunction(() => globalThis.navigator.serviceWorker.ready.then(() => true));
  await a.goto('/program');
  await a.waitForFunction(() => !!globalThis.navigator.serviceWorker.controller);
  await button(a, 'Use this program').click();
  await button(a, /Start workout: Workout A/).click();
  for (const value of ['27', '9']) {
    await a.locator('#set-value').fill(value);
    await button(a, 'Complete set').click();
  }
  await button(a, 'Pause timer').click();
  await button(a, 'Resume timer').waitFor();
  const paused = await state(a);
  const id = paused.activeWorkout.id;
  assert.equal(paused.activeWorkout.exercises[0].sets[0].durationSeconds, 27);
  assert.equal(paused.activeWorkout.exercises[1].sets[0].reps, 9);
  assert(paused.restTimer.pausedRemaining > 0);

  const b = await context.newPage();
  await b.goto('/settings');
  await button(b, 'עברית').waitFor();
  assert.equal((await state(b)).activeWorkout.id, id);
  await button(a, 'Finish').click();
  await button(a, 'Save workout').click();
  await a.locator('a[href="/history/' + id + '"]').waitFor();
  const saved = await state(a);
  assert.equal(saved.workoutSessions.length, 1);
  assert.equal(saved.workoutSessions[0].id, id);
  assert.equal(saved.activeWorkout, null);

  await button(b, 'עברית').click();
  await b.locator('html[lang="he"][dir="rtl"]').waitFor({ state: 'attached' });
  await context.setOffline(true);
  const response = await a.reload();
  assert(response.fromServiceWorker(), 'Expected cached navigation');
  await a.locator('main h1').first().waitFor();
  const after = await state(a);
  assert.equal(after.settings.language, 'he');
  const lost = after.workoutSessions.length === 0 && after.activeWorkout?.id === id
    && after.restTimer.pausedRemaining === paused.restTimer.pausedRemaining;
  const retained = after.workoutSessions.length === 1 && after.workoutSessions[0].id === id
    && !after.activeWorkout;
  assert(lost || retained, 'Unrecognized cross-tab outcome');
  report('DAT-03 offline reload:', lost ? 'DEFECT 1 -> 0, paused workout restored' : 'completion retained');

  // Use the saved copy so future-schema preservation is observable independently of DAT-03.
  const future = JSON.stringify({ ...saved, schemaVersion: 16 });
  await a.evaluate(([k, raw]) => globalThis.localStorage.setItem(k, raw), [key, future]);
  await a.reload();
  await a.locator('h1').first().waitFor();
  const raw = await a.evaluate(k => globalThis.localStorage.getItem(k), key);
  const final = JSON.parse(raw);
  const replaced = final.schemaVersion === 14 && !final.workoutSessions.length && !final.programs.length;
  assert(raw === future || replaced, 'Unrecognized future-schema outcome');
  report('DAT-01/02 offline reload:', replaced ? 'DEFECT v16 -> v14, history lost' : 'original preserved');
  await context.close();
  assert.deepEqual(errors, []);
  report('Observation complete. No unexpected requests or page errors.');
} finally {
  await browser?.close();
  server.close();
}
