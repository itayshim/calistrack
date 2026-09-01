import type { WorkoutExercise } from '../../types';

const MOJIBAKE_REPLACEMENTS: Array<[string, string]> = [
  ['â€“', '–'],
  ['â€”', '—'],
  ['â€™', '’'],
  ['â€œ', '“'],
  ['â€\u009d', '”'],
  ['Â·', '·'],
  ['Â ', ' '],
];

export function normalizeHistoricalWorkoutText(value: string): string {
  return MOJIBAKE_REPLACEMENTS.reduce(
    (result, [malformed, replacement]) => result.split(malformed).join(replacement),
    value,
  );
}

export interface ResolvedEffortCue {
  kind: 'rir' | 'rpe';
  label: string;
  remainingNotes?: string;
}

const RIR_PATTERN = /(?:^|\s*[·|]\s*)RIR\s*(\d+)(?:\s*[–—-]\s*(\d+))?(?=\s*(?:[·|]|$))/i;

export function formatRirRange(min: number, max?: number): string {
  return `RIR ${min}${max !== undefined && max !== min ? `–${max}` : ''}`;
}

export function resolveWorkoutEffortCue(target?: WorkoutExercise): ResolvedEffortCue | undefined {
  if (!target) return undefined;
  const normalizedNotes = target.notes ? normalizeHistoricalWorkoutText(target.notes) : '';
  if (target.rirMin !== undefined) {
    return {
      kind: 'rir',
      label: formatRirRange(target.rirMin, target.rirMax),
      remainingNotes: normalizedNotes || undefined,
    };
  }
  const match = normalizedNotes.match(RIR_PATTERN);
  if (match) {
    const remainingNotes = normalizedNotes
      .replace(match[0], '')
      .replace(/^\s*[·|]\s*|\s*[·|]\s*$/g, '')
      .trim();
    return {
      kind: 'rir',
      label: formatRirRange(Number(match[1]), match[2] === undefined ? undefined : Number(match[2])),
      remainingNotes: remainingNotes || undefined,
    };
  }
  if (target.rpe) return { kind: 'rpe', label: target.rpe, remainingNotes: normalizedNotes || undefined };
  return undefined;
}
