import { useState } from 'react';
import { CalendarDays, ChevronDown, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SetRow } from '@/lib/records';
import type { Exercise } from '@/lib/workout';
import { workoutHistory } from '@/lib/workout-history';

export function WorkoutHistory({ logs, exercises }: { logs: SetRow[]; exercises: Exercise[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const history = workoutHistory(logs, exercises);
  if (!history.length) return <div className="py-12 text-center border-y border-border"><CalendarDays className="mx-auto mb-3 text-primary"/><h2 className="section-title">Seu próximo treino começa esta história</h2><p className="text-sm text-muted-foreground mt-2">As séries registradas aparecem aqui com suas cargas e repetições.</p></div>;
  return <section aria-label="Histórico de treinos" className="space-y-3"><p className="text-xs text-muted-foreground mb-4">Séries registradas nos últimos 90 dias · {history.length} {history.length === 1 ? 'dia' : 'dias'} com treino neste modo.</p>{history.map(session => <article key={session.day} className="panel overflow-hidden">
    <Button variant="ghost" className="h-auto w-full justify-between whitespace-normal p-4 text-left" aria-expanded={expanded === session.day} onClick={() => setExpanded(expanded === session.day ? null : session.day)}>
      <span className="min-w-0"><span className="flex items-center gap-2"><CalendarDays className="text-primary"/>{session.day.split('-').reverse().join('/')}</span><span className="block text-xs font-normal text-muted-foreground mt-2">{session.exercises} {session.exercises === 1 ? 'exercício' : 'exercícios'} · {session.sets} {session.sets === 1 ? 'série' : 'séries'} · {session.volume.toLocaleString('pt-BR')} kg de volume{session.seconds > 0 ? ` · ${session.seconds} s de isometria` : ''}</span></span><ChevronDown className={`shrink-0 transition-transform ${expanded === session.day ? 'rotate-180' : ''}`}/>
    </Button>
    {expanded === session.day && <div className="border-t border-border px-4 pb-4">
      {session.records.length > 0 && <p className="flex items-start gap-2 text-xs text-primary py-3"><Trophy className="size-4 shrink-0"/>Recordes: {session.records.join(', ')}</p>}
      {session.details.map(({ exercise, sets }) => <div key={exercise.slug} className="py-3 border-b border-border last:border-0"><h3 className="text-sm font-semibold">{exercise.name}</h3><div className="mt-2 space-y-1">{sets.map(s => <p key={s.set_number} className="flex justify-between gap-3 text-xs text-muted-foreground"><span>{s.set_number}ª série</span><span className="tabular-nums text-foreground">{exercise.timed ? `${s.reps} s` : `${Number(s.weight)} kg × ${s.reps}${exercise.perSide ? ' por lado' : ' reps'}`}</span></p>)}</div></div>)}
    </div>}
  </article>)}</section>;
}