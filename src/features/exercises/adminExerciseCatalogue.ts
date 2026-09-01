import type { Exercise } from '../../types';

export interface AdminExerciseCatalogueItem {
  id: string;
  stable_key: string;
  movement_family: string;
  category: string;
  difficulty: string;
  is_published: boolean;
  updated_at?: string;
  source?: 'built-in' | 'global';
  has_builtin_source?: boolean;
  builtin_runtime_id?: string;
  exercise_translations: Array<{ locale: string; name: string; description?: string; instructions: string[] }>;
  exercise_media: Array<{ id: string; is_published: boolean }>;
}

const stableKeyOf = (exercise: Exercise) =>
  exercise.stableKey ?? exercise.id.replace(/^builtin-/, '');

const builtInTranslations = (exercise: Exercise) => [
  { locale: 'en', name: exercise.nameEn, description: exercise.description, instructions: exercise.instructions },
  { locale: 'he', name: exercise.nameHe, description: exercise.descriptionHe, instructions: exercise.instructionsHe ?? [] },
];

/**
 * Projects the runtime catalogue and its database enrichment into one Admin row
 * per stable identity. A draft backing row must not hide a public source-code
 * built-in: normal runtime resolution still serves that built-in.
 */
export function projectAdminExerciseCatalogue(
  globalItems: AdminExerciseCatalogueItem[],
  builtIns: Exercise[],
): AdminExerciseCatalogueItem[] {
  const byKey = new Map<string, AdminExerciseCatalogueItem>(
    globalItems.map((item) => [item.stable_key, { ...item, source: 'global', has_builtin_source: false }]),
  );

  builtIns.forEach((exercise) => {
    const key = stableKeyOf(exercise);
    const existing = byKey.get(key);
    if (existing) {
      byKey.set(key, {
        ...existing,
        has_builtin_source: true,
        builtin_runtime_id: exercise.id,
        // Interrupted identity provisioning may leave translations incomplete.
        exercise_translations: existing.exercise_translations.length
          ? existing.exercise_translations
          : builtInTranslations(exercise),
      });
      return;
    }
    byKey.set(key, {
      id: `builtin:${key}`,
      stable_key: key,
      movement_family: exercise.movementFamily ?? exercise.category,
      category: exercise.category,
      difficulty: exercise.difficulty,
      is_published: false,
      source: 'built-in',
      has_builtin_source: true,
      builtin_runtime_id: exercise.id,
      exercise_translations: builtInTranslations(exercise),
      exercise_media: [],
    });
  });

  return [...byKey.values()];
}

export const isEffectivelyAvailableAdminExercise = (item: AdminExerciseCatalogueItem) =>
  item.is_published || item.has_builtin_source === true;

export const countDraftRowsShadowingBuiltIns = (items: AdminExerciseCatalogueItem[]) =>
  items.filter((item) => item.has_builtin_source && item.source === 'global' && !item.is_published).length;
