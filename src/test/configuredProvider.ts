import { vi } from 'vitest';

// Import first in suites that exercise the real configured service with scoped replies.
vi.stubEnv('VITE_SUPABASE_URL', 'http://127.0.0.1:9');
vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'audit-fixture');
