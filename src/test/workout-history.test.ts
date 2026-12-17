import { describe, expect, it } from 'vitest';
import { previousExerciseSets, restSecondsLeft, workoutHistory } from '@/lib/workout-history';
import { workoutPlan } from '@/lib/workout';
import type { SetRow } from '@/lib/records';
const exercises = workoutPlan.flatMap(d => d.exercises);
const row = (exercise: string, day: string, weight: number, reps: number, set_number = 1): SetRow => ({ exercise, day, weight, reps, set_number });
describe('histórico de treino', () => {
  it('descanso acompanha o tempo real e nunca fica negativo', () => {
    expect(restSecondsLeft(120000, 90500)).toBe(30);
    expect(restSecondsLeft(120000, 130000)).toBe(0);
  });
  it('separa segundos de isometria de repetições e volume', () => {
    const session = workoutHistory([row('prancha', '2026-12-11', 0, 60), row('desenvolvimento', '2026-12-11', 20, 10)], exercises)[0];
    expect(session).toMatchObject({ sets: 2, exercises: 2, seconds: 60, reps: 10, volume: 200 });
  });
  it('conta um recorde por exercício mesmo com várias séries superiores', () => {
    const history = workoutHistory([row('supino-reto', '2026-12-10', 40, 8), row('supino-reto', '2026-12-11', 50, 10), row('supino-reto', '2026-12-11', 50, 10, 2)], exercises);
    expect(history[0]?.records).toEqual(['Supino reto com barra']);
    expect(history[1]?.records).toEqual([]);
  });
  it('seleciona o último dia anterior e ordena as séries independentemente da entrada', () => {
    const logs = [row('supino-reto', '2026-12-10', 50, 8, 2), row('supino-reto', '2026-12-09', 40, 10), row('supino-reto', '2026-12-11', 60, 8), row('supino-reto', '2026-12-10', 50, 10)];
    expect(previousExerciseSets(logs, 'supino-reto', '2026-12-11').map(s => [s.set_number, s.weight, s.reps])).toEqual([[1, 50, 10], [2, 50, 8]]);
  });
  it('não inclui exercícios de outro modo no histórico selecionado', () => {
    expect(workoutHistory([row('flexao', '2026-12-11', 0, 10)], exercises)).toEqual([]);
  });
});