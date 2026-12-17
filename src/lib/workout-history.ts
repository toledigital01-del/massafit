import { isNewRecord, type SetRow } from './records';
import type { Exercise } from './workout';

/** Wall-clock countdown catches up after the browser suspends its timers. */
export const restSecondsLeft = (deadline: number, now: number) => Math.max(0, Math.ceil((deadline - now) / 1000));

/** Only performed sets count. Timed holds remain seconds, never repetitions or kg volume. */
export function workoutHistory(logs: SetRow[], exercises: Exercise[]) {
  const bySlug = new Map(exercises.map(e => [e.slug, e]));
  const relevant = logs.filter(l => bySlug.has(l.exercise));
  return [...new Set(relevant.map(l => l.day))].sort().reverse().map(day => {
    const rows = relevant.filter(l => l.day === day);
    const details = exercises.flatMap(ex => {
      const sets = rows.filter(l => l.exercise === ex.slug).sort((a, b) => a.set_number - b.set_number);
      return sets.length ? [{ exercise: ex, sets }] : [];
    });
    return {
      day, sets: rows.length, exercises: details.length, details,
      volume: Math.round(rows.reduce((sum, l) => sum + (bySlug.get(l.exercise)?.timed ? 0 : Number(l.weight) * l.reps), 0)),
      reps: rows.reduce((sum, l) => sum + (bySlug.get(l.exercise)?.timed ? 0 : l.reps), 0),
      seconds: rows.reduce((sum, l) => sum + (bySlug.get(l.exercise)?.timed ? l.reps : 0), 0),
      records: details.filter(({ exercise, sets }) => sets.some(s => isNewRecord(logs, s))).map(d => d.exercise.name),
    };
  });
}

export function previousExerciseSets(logs: SetRow[], slug: string, day: string) {
  const previousDay = logs.filter(l => l.exercise === slug && l.day < day).map(l => l.day).sort().at(-1);
  return logs.filter(l => l.exercise === slug && l.day === previousDay).sort((a, b) => a.set_number - b.set_number);
}