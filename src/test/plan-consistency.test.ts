import { describe, expect, it } from 'vitest';
import { buildDay, buildWeek, dayCtx, NO_PREFS, shoppingFromWeek, weekOpts } from '@/lib/plan-engine';
import { planShoppingList } from '@/lib/shopping';
import { parseSettings } from '@/lib/plan-storage';

const goals = { calories: 2800, protein: 140, carbs: 380, fat: 70 };
const base = { meals: 5 as const, prefs: NO_PREFS };
const grams = (l: { name: string; grams: number }[]) => Object.fromEntries(l.map(i => [i.name, i.grams]));

describe('Hoje, Semana e Compras usam o mesmo plano', () => {
  it('Hoje é igual ao dia da Semana, com troca aplicada', () => {
    const w0 = buildWeek(goals, base, weekOpts(4, [], {}));
    const m = w0[2]!.meals[0]!;
    const states = { '2': { opt: { [m.type]: (m.optionIndex + 1) % m.optionCount }, swap: {} } };
    const wo = weekOpts(4, [2], states);
    expect(buildDay(goals, dayCtx(base, 2, wo))).toEqual(buildWeek(goals, base, wo)[2]);
  });
  it('perfil com 3 treinos marca os mesmos 3 dias na Semana e na lista', () => {
    const wo = weekOpts(3, [], {});
    expect(wo.trainingDays).toEqual([0, 2, 4]);
    const week = buildWeek(goals, base, wo);
    const list = planShoppingList(goals, { ...base, shiftDays: [], trainingDays: wo.trainingDays! });
    expect(grams(list)).toEqual(grams(shoppingFromWeek(week).map(l => ({ name: l.food.name, grams: l.grams }))));
  });
  it('plantão na quarta aparece igual na Semana e na lista', () => {
    const wo = weekOpts(4, [2], {});
    const list = planShoppingList(goals, { ...base, shiftDays: [2], trainingDays: wo.trainingDays! });
    expect(grams(list)).toEqual(grams(shoppingFromWeek(buildWeek(goals, base, wo)).map(l => ({ name: l.food.name, grams: l.grams }))));
  });
  it('2 semanas somam o dobro da Semana antes de arredondar', () => {
    const one = grams(planShoppingList(goals, { ...base, shiftDays: [1] }));
    const two = grams(planShoppingList(goals, { ...base, shiftDays: [1], days: 14 }));
    for (const [n, g] of Object.entries(one)) expect(two[n]).toBeCloseTo(g * 2, 5);
  });
  it('configuração antiga de plantão vira todos os dias', () => {
    expect(parseSettings({ meals: 5, shift: true }).shiftDays).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(parseSettings({ meals: 4, shiftDays: [3, 1, 9] })).toEqual({ meals: 4, shiftDays: [1, 3] });
  });
});
