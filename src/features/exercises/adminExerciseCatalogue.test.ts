import { describe, expect, it } from 'vitest';
import { builtInExercises } from '../../data/exercises';
import {
  countDraftRowsShadowingBuiltIns,
  isEffectivelyAvailableAdminExercise,
  projectAdminExerciseCatalogue,
  type AdminExerciseCatalogueItem,
} from './adminExerciseCatalogue';

const pike = builtInExercises.find((item) => item.stableKey === 'pike-push-up')!;
const backingDraft: AdminExerciseCatalogueItem = {
  id: '4d184de5-b47d-4fc8-b1e8-481b642323ac',
  stable_key: 'pike-push-up',
  movement_family: 'Handstand Push-Up',
  category: 'push',
  difficulty: 'intermediate',
  is_published: false,
  exercise_translations: [{ locale: 'en', name: 'Pike Push-Up', instructions: [] }],
  exercise_media: [],
};

describe('Admin canonical exercise catalogue projection', () => {
  it('keeps a runtime built-in manageable when its database enrichment is a draft', () => {
    const projected = projectAdminExerciseCatalogue([backingDraft], [pike]);
    expect(projected).toHaveLength(1);
    expect(projected[0]).toMatchObject({
      id: backingDraft.id,
      stable_key: 'pike-push-up',
      source: 'global',
      has_builtin_source: true,
      builtin_runtime_id: 'builtin-pike-push-up',
    });
    expect(isEffectivelyAvailableAdminExercise(projected[0])).toBe(true);
    expect(countDraftRowsShadowingBuiltIns(projected)).toBe(1);
  });

  it('projects every normal runtime built-in exactly once without creating duplicate Pike identities', () => {
    const projected = projectAdminExerciseCatalogue([], builtInExercises);
    expect(projected).toHaveLength(builtInExercises.length);
    expect(new Set(projected.map((item) => item.stable_key)).size).toBe(projected.length);
    expect(projected.filter((item) => item.stable_key === 'pike-push-up')).toHaveLength(1);
    expect(projected.every(isEffectivelyAvailableAdminExercise)).toBe(true);
  });

  it('does not change unrelated published database exercises', () => {
    const global = { ...backingDraft, id: 'global-only', stable_key: 'global-only', is_published: true };
    expect(projectAdminExerciseCatalogue([global], [pike])).toContainEqual(expect.objectContaining({
      id: 'global-only', stable_key: 'global-only', source: 'global', has_builtin_source: false,
    }));
  });
});
