import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { I18nProvider } from '../app/I18nProvider';
import { useAppStore } from '../store/useAppStore';
import { WorkoutEffortCue } from './WorkoutEffortCue';

const target = { id: 'target', exerciseId: 'builtin-pike-push-up', order: 0, targetSets: 3, targetMin: 8, targetMax: 12, restSeconds: 90, rirMin: 1, rirMax: 2 };

describe('WorkoutEffortCue', () => {
  afterEach(cleanup);
  it('renders the compact English coaching cue', () => {
    useAppStore.setState((state) => ({ settings: { ...state.settings, language: 'en' } }));
    render(<I18nProvider><WorkoutEffortCue target={target} /></I18nProvider>);
    expect(screen.getByText(/Effort target/)).toHaveTextContent('Effort target · RIR 1–2');
    expect(screen.getByText('Finish the set with approximately 1–2 reps left in reserve.')).toBeInTheDocument();
    expect(screen.getByTestId('workout-coaching-cue')).toHaveClass('py-2.5');
  });

  it('keeps the technical range LTR inside Hebrew RTL copy', () => {
    useAppStore.setState((state) => ({ settings: { ...state.settings, language: 'he' } }));
    render(<I18nProvider><div dir="rtl"><WorkoutEffortCue target={target} /></div></I18nProvider>);
    expect(screen.getByText(/יעד מאמץ/)).toHaveTextContent('יעד מאמץ · RIR 1–2');
    expect(screen.getByText(/סיים את הסט/)).toHaveTextContent('1–2');
    expect(screen.getByText('RIR 1–2')).toHaveAttribute('dir', 'ltr');
  });
});
