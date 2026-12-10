import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { Copy, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { DataBoundary } from '@/components/dashboard-data';
import { calculateGoals, objectiveOf, type Objective } from '@/lib/nutrition';
import { loadPrefs, loadSettings, loadStates, DEFAULT_SETTINGS } from '@/lib/plan-storage';
import { NO_PREFS, weekOpts, type PlanState } from '@/lib/plan-engine';
import { exampleProfile } from '@/lib/nutrition';
import { planShoppingList, purchaseQuantity } from '@/lib/shopping';

export const Route = createFileRoute('/compras')({
  head: () => ({ meta: [
    { title: 'Lista de compras · MassaFit' },
    { name: 'description', content: 'Lista de compras para 1 semana, 2 semanas ou 1 mês, gerada a partir do seu plano alimentar, com quantidades somadas.' },
    { property: 'og:title', content: 'Lista de compras · MassaFit' }, { property: 'og:description', content: 'Organize suas compras com quantidades práticas calculadas pelo plano alimentar da semana.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  component: Shopping,
});
const KEY = 'massafit-shopping-checked';
const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function Shopping() { return <DataBoundary>{data => { const prof = data.profile ?? exampleProfile; return <ShoppingBody trainingCount={prof.training_days} objective={objectiveOf(prof)} goals={data.goals ?? calculateGoals(prof)} />; }}</DataBoundary>; }

function ShoppingBody({ goals, objective, trainingCount }: { trainingCount: number; objective: Objective; goals: { calories: number; protein: number; carbs: number; fat: number } }) {
  const [shiftDays, setShiftDays] = useState<number[]>([]);
  const [days, setDays] = useState<7 | 14 | 30>(7);
  const [cfg, setCfg] = useState<{ prefs: typeof NO_PREFS; meals: 4 | 5 | 6; states: Record<string, PlanState> }>({ prefs: NO_PREFS, meals: DEFAULT_SETTINGS.meals, states: {} });
  const [checked, setChecked] = useState<string[]>([]);
  useEffect(() => { const st = loadSettings(); setCfg({ prefs: loadPrefs(), meals: st.meals, states: loadStates() }); setShiftDays(st.shiftDays); try { setChecked(JSON.parse(localStorage.getItem(KEY) ?? '[]')); } catch { /* ignora */ } }, []);
  const toggle = (n: string) => setChecked(c => { const next = c.includes(n) ? c.filter(x => x !== n) : [...c, n]; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignora */ } return next; });
  const items = useMemo(() => planShoppingList({ calories: goals.calories, protein: goals.protein, carbs: goals.carbs, fat: goals.fat }, { meals: cfg.meals, prefs: cfg.prefs, states: cfg.states, shiftDays, trainingDays: weekOpts(trainingCount, shiftDays, cfg.states).trainingDays ?? [], days, objective }).map(i => ({ ...i, buy: purchaseQuantity(i) })), [objective, goals.calories, goals.protein, goals.carbs, goals.fat, cfg, shiftDays, days, trainingCount]);
  const groups = useMemo(() => [...new Set(items.map(i => i.category))].map(c => ({ c, list: items.filter(i => i.category === c) })), [items]);
  const text = groups.map(g => `${g.c}\n${g.list.map(i => `- ${i.name}: ${i.buy.label} (${i.buy.detail})`).join('\n')}`).join('\n\n');
  return <div className="fade-in">
    <div className="dashboard-heading"><div><p className="eyebrow mb-2">SEM IMPROVISO</p><h1>Lista de compras<span className="text-primary">.</span></h1><p className="text-sm font-semibold mt-2">Para {days === 7 ? '1 semana (7 dias)' : days === 14 ? '2 semanas (14 dias)' : '1 mês (30 dias)'}</p><p className="text-xs text-muted-foreground mt-1">Mostra o que comprar em unidades e embalagens. Abaixo de cada item fica a quantidade exata do plano da Semana. Desconte o que já tem em casa.</p></div>
      <Button variant="secondary" className="w-full sm:w-auto" onClick={async () => { try { await navigator.clipboard.writeText(text); toast.success('Lista copiada!'); } catch { toast.error('Não foi possível copiar neste aparelho.'); } }}><Copy/>Copiar lista</Button></div>
    <div role="group" aria-label="Período da lista" className="grid grid-cols-3 gap-1 rounded-md border border-border bg-card p-1 mb-3">{([[7, '1 semana'], [14, '2 semanas'], [30, '1 mês']] as const).map(([d, l]) => <Button type="button" variant={days === d ? 'default' : 'ghost'} key={d} aria-pressed={days === d} onClick={() => setDays(d)} className={`rounded py-2.5 text-sm ${days === d ? '' : 'text-muted-foreground'}`}>{l}</Button>)}</div>
    <div className="border-y border-border py-4 mb-6 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-sm"><ShoppingCart size={18} className="text-primary"/><span className="min-w-0">Dias de plantão: {shiftDays.length ? shiftDays.map(d => DAYS[d]).join(', ') : 'nenhum'}<span className="block text-xs text-muted-foreground">Os mesmos marcados no Plano, dia a dia</span></span>
      <Link to="/plano" className="text-primary text-sm font-semibold min-h-11 inline-flex items-center">Alterar</Link></div>
    <div className="nutrition-grid">{groups.map(g => <section className="panel p-4 sm:p-6" key={g.c}><div className="flex items-center justify-between gap-3 mb-3"><h2 className="section-title">{g.c}</h2><span className="text-[10px] font-semibold bg-secondary text-muted-foreground px-2 py-1 rounded">{g.list.length} {g.list.length === 1 ? 'item' : 'itens'}</span></div>{g.list.map(i => <label key={i.name} className={`min-h-14 py-3 border-b border-border last:border-b-0 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 text-sm cursor-pointer ${checked.includes(i.name) ? 'opacity-50' : ''}`}><input className="mt-1 size-5 accent-primary" type="checkbox" checked={checked.includes(i.name)} onChange={() => toggle(i.name)}/><span className="min-w-0"><span className="flex items-start justify-between gap-3"><span className={checked.includes(i.name) ? 'line-through' : ''}>{i.name}</span><strong className="shrink-0 max-w-[48%] text-right text-foreground">{i.buy.label}</strong></span><span className="block text-xs text-muted-foreground mt-1">{i.buy.detail}</span></span></label>)}</section>)}</div>
  </div>;
}
