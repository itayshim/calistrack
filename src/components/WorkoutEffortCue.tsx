import { Gauge } from 'lucide-react';
import type { WorkoutExercise } from '../types';
import { useI18n } from '../hooks/useI18n';
import { normalizeHistoricalWorkoutText, resolveWorkoutEffortCue } from '../features/workout/effortCue';

export function WorkoutEffortCue({ target }: { target?: WorkoutExercise }) {
  const { t } = useI18n();
  const cue = resolveWorkoutEffortCue(target);
  const notes = cue?.remainingNotes ?? (target?.notes ? normalizeHistoricalWorkoutText(target.notes) : undefined);
  if (!cue && !notes) return null;

  return (
    <div className="surface-subtle mt-4 rounded-xl border border-blue-400/20 px-3 py-2.5 text-sm" data-testid="workout-coaching-cue">
      {cue && (
        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-200">
          <Gauge aria-hidden="true" size={16} className="shrink-0" />
          <strong>{t('effortTarget')} · <bdi dir="ltr">{cue.label}</bdi></strong>
        </div>
      )}
      {cue?.kind === 'rir' && <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">{t('rirGuidance').replace('{range}', cue.label.replace(/^RIR\s*/, ''))}</p>}
      {notes && <p className={`${cue ? 'mt-1.5 border-t border-slate-200 pt-1.5 dark:border-white/10' : ''} text-xs leading-5 text-slate-600 dark:text-slate-300`}>{notes}</p>}
    </div>
  );
}
