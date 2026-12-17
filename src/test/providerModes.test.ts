import { afterEach, expect, it, vi } from 'vitest';

// The service reads configuration at import time. Each case gets a fresh graph.
afterEach(() => {
  vi.resetModules();
  vi.stubEnv('VITE_SUPABASE_URL', undefined);
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', undefined);
});

it('keeps the provider disabled with no fixture and rejects requests before transport', async () => {
  const client = await import('../services/supabase');
  const transport = vi.spyOn(globalThis, 'fetch');
  expect(client.supabaseConfigured).toBe(false);
  expect(client.getSupabasePublicUrl('demo')).toBe('');
  await expect(client.signInAdmin('test@example.invalid', 'fixture')).rejects.toThrow('Supabase is not configured');
  await expect(client.supabaseFunctionRequest('youtube-suggestions', {}, 'token'))
    .rejects.toThrow('Supabase is not configured');
  await expect(client.supabasePublicFunctionRequest('rest-notification-schedule', {}))
    .rejects.toThrow('Supabase is not configured');
  expect(transport).not.toHaveBeenCalled();
});

it('uses the last redirect cache without transport when the provider is disabled', async () => {
  const { loadExerciseMergeRedirects } = await import('../services/exerciseMerges');
  const transport = vi.spyOn(globalThis, 'fetch');
  const cached = [{
    id: 'merge-1', sourceExerciseId: 'old', sourceStableKey: 'old-key', sourceRuntimeId: 'builtin-old',
    targetExerciseId: 'new', targetStableKey: 'new-key', targetRuntimeId: 'builtin-new',
    auditId: 'audit-1', status: 'active',
  }];
  localStorage.setItem('calistrack.exercise-merge-redirects.v1', JSON.stringify(cached));
  await expect(loadExerciseMergeRedirects()).resolves.toEqual(cached);
  expect(transport).not.toHaveBeenCalled();
});

it('uses the configured fixture for a single explicitly released redirect request', async () => {
  await import('./configuredProvider');
  const client = await import('../services/supabase');
  const { loadExerciseMergeRedirects } = await import('../services/exerciseMerges');
  expect(client.supabaseConfigured).toBe(true);
  let release!: (response: Response) => void;
  const response = new Promise<Response>((resolve) => { release = resolve; });
  const transport = vi.spyOn(globalThis, 'fetch').mockReturnValueOnce(response);
  const pending = loadExerciseMergeRedirects();
  expect(transport).toHaveBeenCalledOnce();
  expect(transport).toHaveBeenCalledWith(
    'http://127.0.0.1:9/rest/v1/exercise_merge_redirects?status=eq.active&select=*',
    expect.objectContaining({ headers: expect.objectContaining({ apikey: 'audit-fixture' }) }),
  );
  expect(localStorage.getItem('calistrack.exercise-merge-redirects.v1')).toBeNull();
  release(Response.json([]));
  await expect(pending).resolves.toEqual([]);
  expect(localStorage.getItem('calistrack.exercise-merge-redirects.v1')).toBe('[]');
});
