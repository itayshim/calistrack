import { describe, expect, it } from 'vitest';
import type { WorkoutExercise } from '../../types';
import { formatRirRange, normalizeHistoricalWorkoutText, resolveWorkoutEffortCue } from './effortCue';

const target = (changes: Partial<WorkoutExercise> = {}): WorkoutExercise => ({
  id: 'target', exerciseId: 'builtin-pike-push-up', order: 0,
  targetSets: 3, targetMin: 8, targetMax: 12, restSeconds: 90,
  ...changes,
});

describe('workout effort cue compatibility', () => {
  it('formats zero, single-value, and range RIR without mojibake', () => {
    expect(formatRirRange(0)).toBe('RIR 0');
    expect(formatRirRange(1, 1)).toBe('RIR 1');
    expect(formatRirRange(1, 2)).toBe('RIR 1–2');
    expect(formatRirRange(1, 2)).not.toContain('â');
  });

  it('prefers structured RIR and preserves authored coaching notes separately', () => {
    expect(resolveWorkoutEffortCue(target({ rirMin: 1, rirMax: 2, notes: 'Keep control' }))).toEqual({
      kind: 'rir', label: 'RIR 1–2', remainingNotes: 'Keep control',
    });
  });

  it('renders historical malformed persisted RIR safely without rewriting it', () => {
    expect(resolveWorkoutEffortCue(target({ notes: 'Keep control Â· RIR 1â€“2' }))).toEqual({
      kind: 'rir', label: 'RIR 1–2', remainingNotes: 'Keep control',
    });
    expect(normalizeHistoricalWorkoutText('donâ€™t â€œrushâ€\u009d')).toBe('don’t “rush”');
  });
});
