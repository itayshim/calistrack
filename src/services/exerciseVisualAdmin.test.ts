import '../test/configuredProvider';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ request: vi.fn(), session: { accessToken: 'admin-token' } as { accessToken: string } | null }));
vi.mock('./supabase', () => ({
  getAdminSession: () => api.session,
  supabaseConfigured: true,
  supabaseRequest: api.request,
}));
import { clearExerciseVisualsForTests, getExerciseVisual, installExerciseVisuals, removeExerciseVisual, saveExerciseVisual } from './exerciseVisuals';

describe('Exercise Visual administrator lifecycle', () => {
  beforeEach(() => { api.request.mockReset(); api.session = { accessToken: 'admin-token' }; clearExerciseVisualsForTests(); vi.restoreAllMocks(); });
  it('uploads and replaces through the stable-key RPC contract', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('', { status: 200 }));
    api.request.mockResolvedValue([{ stable_key: 'push-up', storage_path: 'visuals/push-up/visual.webp', mime_type: 'image/webp', file_size_bytes: 10 }]);
    await saveExerciseVisual('push-up', new File(['visual'], 'push.webp', { type: 'image/webp' }));
    expect(api.request).toHaveBeenCalledWith('/rest/v1/rpc/admin_set_exercise_visual', expect.objectContaining({ body: expect.stringContaining('"p_stable_key":"push-up"') }), 'admin-token');
    expect(getExerciseVisual({ id: 'other-id', stableKey: 'push-up' }).source).toBe('uploaded');
  });
  it('validates and uploads a converter-produced SVG through storage, metadata, and resolver publication', async () => {
    const source = '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1095 1095"><path d="M0 0h1095v1095z" fill="#495163" fill-rule="evenodd" stroke="#495163" stroke-width="0.25"/></svg>';
    const storage = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('', { status: 200 }));
    api.request.mockResolvedValue([{ stable_key: 'pull-up', storage_path: 'visuals/pull-up/visual.svg', mime_type: 'image/svg+xml', file_size_bytes: source.length, view_box: '0 0 1095 1095' }]);

    await saveExerciseVisual('pull-up', new File([source], 'pullup.svg', { type: 'image/svg+xml' }), { viewBox: '0 0 1095 1095' });

    expect(storage).toHaveBeenCalledWith(expect.stringContaining('/storage/v1/object/exercise-visuals/visuals/pull-up/visual.svg'), expect.objectContaining({ method: 'POST', headers: expect.objectContaining({ 'Content-Type': 'image/svg+xml', 'x-upsert': 'true' }) }));
    expect(api.request).toHaveBeenCalledWith('/rest/v1/rpc/admin_set_exercise_visual', expect.objectContaining({ body: expect.stringContaining('"p_stable_key":"pull-up"') }), 'admin-token');
    expect(getExerciseVisual({ id: 'builtin-pull-up', stableKey: 'pull-up' })).toMatchObject({ source: 'uploaded', type: 'svg', isFallback: false });
  });
  it('removes metadata and its dedicated object without touching demo media', async () => {
    const storage = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 204 }));
    installExerciseVisuals([{ stableKey: 'pull-up', storagePath: 'visuals/pull-up/visual.png', mimeType: 'image/png', format: 'png', fileSizeBytes: 10 }]);
    api.request.mockResolvedValue(undefined);
    await removeExerciseVisual('pull-up');
    expect(storage).toHaveBeenCalledOnce();
    expect(storage).toHaveBeenCalledWith(
      'http://127.0.0.1:9/storage/v1/object/exercise-visuals/visuals/pull-up/visual.png',
      expect.objectContaining({ method: 'DELETE' }),
    );
    expect(api.request).toHaveBeenCalledWith('/rest/v1/rpc/admin_remove_exercise_visual', expect.objectContaining({ body: '{"p_stable_key":"pull-up"}' }), 'admin-token');
    expect(getExerciseVisual({ id: 'builtin-pull-up', stableKey: 'pull-up' }).source).toBe('built-in');
  });
  it('rejects a non-Admin client before upload or database mutation', async () => {
    api.session = null;
    await expect(saveExerciseVisual('handstand', new File(['x'], 'x.png', { type: 'image/png' }))).rejects.toThrow('not_admin');
    expect(api.request).not.toHaveBeenCalled();
  });
});
