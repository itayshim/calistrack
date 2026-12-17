import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, vi } from 'vitest';

// Vitest runs this before each isolated test file. Provider tests opt in before imports.
for (const key of [
  'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY', 'VITE_WEB_PUSH_PUBLIC_KEY',
  'VITE_MEDIA_UPLOAD_LIMIT_MB', 'VITE_YOUTUBE_API_KEY',
]) vi.stubEnv(key, undefined);

// Direct assignments keep the guard in place across restoreAllMocks / unstubAllGlobals.
// Record even caught errors (e.g. the app's offline fallback). Never print credentials.
const unexpected: string[] = [];
function deny(transport: string): never {
  unexpected.push(transport);
  throw new Error('Unexpected network request via ' + transport);
}
globalThis.fetch = async () => deny('fetch');
XMLHttpRequest.prototype.send = () => deny('XMLHttpRequest');

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  if (unexpected.length) throw new Error('Unexpected network request via ' + unexpected.splice(0).join(', '));
});

class MockAudio {
  src = '';
  currentTime = 0;
  muted = false;
  preload = '';
  play = () => Promise.resolve();
  pause = () => undefined;
  load = () => undefined;
}

Object.defineProperty(globalThis, 'Audio', {
  configurable: true,
  writable: true,
  value: MockAudio,
});

beforeEach(() => localStorage.clear());
