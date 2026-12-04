/** Persistência local (neste aparelho) das escolhas do plano alimentar. */
import { EMPTY_STATE, NO_PREFS, type Prefs, type PlanState } from './plan-engine';

/** `shiftDays`: dias de plantão (0 = segunda), os mesmos para Hoje, Semana e Compras. */
export type PlanSettings = { meals: 4 | 5 | 6; shiftDays: number[] };
export type Favorite = { id: string; name: string; meal: string; items: { name: string; grams: number; calories: number; protein: number; carbs: number; fat: number }[] };
export const DEFAULT_SETTINGS: PlanSettings = { meals: 5, shiftDays: [] };

const K = { prefs: 'massafit-plan-prefs', settings: 'massafit-plan-settings', state: 'massafit-plan-state', fav: 'massafit-plan-favorites' };

function read<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? ({ ...fallback, ...JSON.parse(raw) } as T) : fallback; } catch { return fallback; }
}
function write(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignora */ } }

export const loadPrefs = (): Prefs => read<Prefs>(K.prefs, NO_PREFS);
export const savePrefs = (p: Prefs) => write(K.prefs, p);
export function parseSettings(raw: unknown): PlanSettings {
  const v = (raw && typeof raw === 'object' ? raw : {}) as { meals?: unknown; shift?: unknown; shiftDays?: unknown };
  const meals = v.meals === 4 || v.meals === 6 ? v.meals : 5;
  const shiftDays = Array.isArray(v.shiftDays) ? [...new Set(v.shiftDays.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6))].sort()
    : v.shift === true ? [0, 1, 2, 3, 4, 5, 6] : []; // valor antigo: plantão em todos os dias
  return { meals, shiftDays };
}
export const loadSettings = (): PlanSettings => { try { return parseSettings(JSON.parse(localStorage.getItem(K.settings) ?? 'null')); } catch { return DEFAULT_SETTINGS; } };
export const saveSettings = (s: PlanSettings) => write(K.settings, s);
/** Trocas e cardápios escolhidos, guardados por dia da semana (0 = segunda). */
export const loadStates = (): Record<string, PlanState> => { try { return JSON.parse(localStorage.getItem(K.state) ?? '{}') as Record<string, PlanState>; } catch { return {}; } };
export const saveStates = (s: Record<string, PlanState>) => write(K.state, s);
export const stateFor = (all: Record<string, PlanState>, weekday: number): PlanState => all[String(weekday)] ?? EMPTY_STATE;
export const loadFavorites = (): Favorite[] => { try { const v = JSON.parse(localStorage.getItem(K.fav) ?? '[]'); return Array.isArray(v) ? (v as Favorite[]) : []; } catch { return []; } };
export const saveFavorites = (f: Favorite[]) => write(K.fav, f);
