import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { Copy, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { DataBoundary } from '@/components/dashboard-data';
import { calculateGoals, objectiveOf, type Objective } from '@/lib/nutrition';
import { loadPrefs, loadSettings, loadStates, DEFAULT_SETTINGS } from '@/lib/plan-storage';
import { NO_PREFS, type PlanState } from '@/lib/plan-engine';
import { planShoppingList, purchaseQuantity } from '@/lib/shopping';

export const Route = createFileRoute('/compras')({
  head: () => ({ meta: [
    { title: 'Lista de compras · MassaFit' },
    { name: 'description', content: 'Lista de compras para 1 semana, 2 semanas ou 1 mês, gerada a partir do seu plano alimentar, com quantidades somadas.' },
    { property: 'og:title', content: 'Lista de compras · MassaFit' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  component: Shopping,
});
const KEY = 'massafit-shopping-checked';

function Shopping() { return <DataBoundary>{data => <ShoppingBody objective={objectiveOf(data.profile!)} goals={data.goals ?? calculateGoals(data.profile!)} />}</DataBoundary>; }

function ShoppingBody({ goals, objective }: { objective: Objective; goals: { calories: number; protein: number; carbs: number; fat: number } }) {
  const [shiftDays, setShiftDays] = useState(0);
  const [days, setDays] = useState<7 | 14 | 30>(7);
  const [cfg, setCfg] = useState<{ prefs: typeof NO_PREFS; meals: 4 | 5 | 6; states: Record<string, PlanState> }>({ prefs: NO_PREFS, meals: DEFAULT_SETTINGS.meals, states: {} });
  const [checked, setChecked] = useState<string[]>([]);
  useEffect(() => { const st = loadSettings(); setCfg({ prefs: loadPrefs(), meals: st.meals, states: loadStates() }); setShiftDays(st.shift ? 7 : 0); try { setChecked(JSON.parse(localStorage.getItem(KEY) ?? '[]')); } catch { /* ignora */ } }, []);
  const toggle = (n: string) => setChecked(c => { const next = c.includes(n) ? c.filter(x => x !== n) : [...c, n]; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignora */ } return next; });
  const items = useMemo(() => planShoppingList({ calories: goals.calories, protein: goals.protein, carbs: goals.carbs, fat: goals.fat }, { meals: cfg.meals, prefs: cfg.prefs, states: cfg.states, shiftDays, days, objective }).map(i => ({ ...i, buy: purchaseQuantity(i) })), [objective, goals.calories, goals.protein, goals.carbs, goals.fat, cfg, shiftDays, days]);
  const groups = useMemo(() => [...new Set(items.map(i => i.category))].map(c => ({ c, list: items.filter(i => i.category === c) })), [items]);
  const text = groups.map(g => `${g.c}\n${g.list.map(i => `- ${i.name}: ${i.buy.label} (${i.buy.detail})`).join('\n')}`).join('\n\n');
  return <div className="fade-in">
    <div className="dashboard-heading"><div><p className="eyebrow mb-2">SEM IMPROVISO</p><h1>Lista de compras<span className="text-primary">.</span></h1><p className="text-sm font-semibold mt-2">Para {days === 7 ? '1 semana (7 dias)' : days === 14 ? '2 semanas (14 dias)' : '1 mês (30 dias)'}</p><p className="text-xs text-muted-foreground mt-1">Mostra o que comprar em unidades e embalagens. Abaixo de cada item fica a quantidade exata do plano da Semana. Desconte o que já tem em casa.</p></div>
      <Button variant="secondary" className="w-full sm:w-auto" onClick={async () => { try { await navigator.clipboard.writeText(text); toast.success('Lista copiada!'); } catch { toast.error('Não foi possível copiar neste aparelho.'); } }}><Copy/>Copiar lista</Button></div>
    <div role="group" aria-label="Período da lista" className="grid grid-cols-3 gap-1 rounded-md border border-border bg-card p-1 mb-3">{([[7, '1 semana'], [14, '2 semanas'], [30, '1 mês']] as const).map(([d, l]) => <button type="button" key={d} aria-pressed={days === d} onClick={() => setDays(d)} className={`rounded py-2.5 text-sm font-semibold transition ${days === d ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>{l}</button>)}</div>
    <div className="panel p-4 mb-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-sm"><ShoppingCart size={18} className="text-primary"/><label htmlFor="shift-days" className="min-w-0">Dias de plantão por semana<span className="block text-xs text-muted-foreground">Dias com marmita, a partir de segunda</span></label>
      <select id="shift-days" className="h-11 min-w-16 bg-secondary rounded-md px-3" value={shiftDays} onChange={e => setShiftDays(Number(e.target.value))}>{[0, 1, 2, 3, 4, 5, 6, 7].map(n => <option key={n} value={n}>{n}</option>)}</select></div>
    <div className="nutrition-grid">{groups.map(g => <section className="panel p-4 sm:p-6" key={g.c}><h2 className="section-title mb-2">{g.c}</h2>{g.list.map(i => <label key={i.name} className={`min-h-14 py-3 border-b border-border last:border-b-0 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 text-sm cursor-pointer ${checked.includes(i.name) ? 'opacity-50' : ''}`}><input className="mt-1 size-5 accent-primary" type="checkbox" checked={checked.includes(i.name)} onChange={() => toggle(i.name)}/><span className="min-w-0"><span className="flex items-start justify-between gap-3"><span className={checked.includes(i.name) ? 'line-through' : ''}>{i.name}</span><strong className="shrink-0 max-w-[48%] text-right text-foreground">{i.buy.label}</strong></span><span className="block text-xs text-muted-foreground mt-1">{i.buy.detail}</span></span></label>)}</section>)}</div>
  </div>;
}
