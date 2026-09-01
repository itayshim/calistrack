import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../../app/I18nProvider';
import { useAppStore } from '../../store/useAppStore';
import { AdminExercisesPage } from './AdminExercisesPage';

const api = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock('../../services/supabase', () => ({
  getAdminSession: () => ({ accessToken: 'token', userId: 'admin' }),
  supabaseRequest: api.request,
}));
vi.mock('../../services/exerciseMerges', async (importOriginal) => ({
  ...await importOriginal<typeof import('../../services/exerciseMerges')>(),
  loadExerciseMergeRedirects: () => Promise.resolve([]),
  installExerciseMergeRedirects: vi.fn(),
  findActiveExerciseMergeRedirect: () => undefined,
}));
vi.mock('../../services/exerciseVisuals', () => ({
  isExerciseVisualRegistryReady: () => true,
  useExerciseVisualRegistry: () => 1,
  getExerciseVisual: () => ({ source: 'fallback', isFallback: true }),
}));

const pikeBackingDraft = {
  id: '4d184de5-b47d-4fc8-b1e8-481b642323ac',
  stable_key: 'pike-push-up', movement_family: 'Handstand Push-Up', category: 'push',
  difficulty: 'intermediate', is_published: false,
  exercise_translations: [
    { locale: 'en', name: 'Pike Push-Up', description: 'Pike press', instructions: ['Press'] },
    { locale: 'he', name: 'שכיבות סמיכה פייק', description: 'תרגיל', instructions: ['לחץ'] },
  ],
  exercise_media: [],
};

describe('Admin Exercise Management canonical runtime coverage', () => {
  afterEach(() => { cleanup(); api.request.mockReset(); });

  it('keeps Pike Push-Up searchable and manageable when its DB backing row is unpublished', async () => {
    useAppStore.setState((state) => ({ settings: { ...state.settings, language: 'en' } }));
    api.request.mockResolvedValue([pikeBackingDraft]);
    render(<MemoryRouter><I18nProvider><AdminExercisesPage /></I18nProvider></MemoryRouter>);
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Search shared exercises'), 'pike');
    const links = screen.getAllByRole('link', { name: 'Pike Push-Up' });
    expect(links[0]).toHaveAttribute('href', `/admin/exercises/${pikeBackingDraft.id}/edit`);
    expect(screen.getAllByRole('heading', { name: 'Pike Push-Up' })).toHaveLength(1);
    expect(screen.getByText('Advanced Pike Push-Up')).toBeInTheDocument();
  });
});
