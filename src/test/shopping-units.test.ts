import { describe, expect, it } from 'vitest';
import { NO_PREFS, buildWeek, shoppingFromWeek } from '@/lib/plan-engine';
import { mustFood } from '@/lib/plan-foods';
import { planShoppingList, purchaseQuantity } from '@/lib/shopping';

const goals = { calories: 2200, protein: 140, carbs: 250, fat: 70 };
describe('compras em quantidades práticas', () => {
  it('converte 14 ovos em 1 dúzia + 2 ovos', () => {
    expect(purchaseQuantity({ name: 'Ovo cozido', grams: 700, category: 'Proteínas', food: mustFood('ovo') }).label).toBe('1 dúzia + 2 ovos');
  });
  it('arroz cozido vira pacotes secos arredondados para cima', () => {
    const q = purchaseQuantity({ name: 'Arroz', grams: 2280, category: 'Carboidratos', food: mustFood('arroz') });
    expect(q.label).toBe('2 pacotes de 500 g (secos)');
    expect(q.requiredGrams).toBe(912);
  });
  it('leite vira caixas de 1 L', () => {
    expect(purchaseQuantity({ name: 'Leite', grams: 730, category: 'Laticínios', food: mustFood('leite-integral') }).label).toBe('1 caixa de 1 L');
  });
  it('1 mês soma 30 dias reais da Semana antes de arredondar', () => {
    const week = buildWeek(goals, { meals: 5, prefs: NO_PREFS }, { shiftDays: [] });
    const days = Array.from({ length: 30 }, (_, d) => week[d % 7]!);
    const expected = shoppingFromWeek(days).map(l => [l.food.name, l.grams]).sort();
    const list = planShoppingList(goals, { meals: 5, prefs: NO_PREFS, shiftDays: 0, days: 30 }).map(l => [l.name, l.grams]).sort();
    expect(list).toEqual(expected);
  });
});
