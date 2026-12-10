import { CalendarDays, CalendarRange, Calendar, Grid3X3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
export type CalendarViewType = 'month' | 'week' | 'day' | 'year';
interface ViewSelectorProps { currentView: CalendarViewType; onViewChange: (view: CalendarViewType) => void; }
const views = [
  { type: 'month' as const, label: 'Mês', icon: Calendar },
  { type: 'week' as const, label: 'Semana', icon: CalendarRange },
  { type: 'day' as const, label: 'Dia', icon: CalendarDays },
  { type: 'year' as const, label: 'Ano', icon: Grid3X3 },
];
export function ViewSelector({ currentView, onViewChange }: ViewSelectorProps) {
  return <div className="inline-flex items-center rounded-lg border border-border bg-muted/50 p-1 gap-0.5" role="group" aria-label="Visualização do calendário">
    {views.map(({ type, label, icon: Icon }) => <Button key={type} variant="ghost" size="sm" onClick={() => onViewChange(type)} aria-pressed={currentView === type} aria-label={label} className={cn('h-8 px-2.5 text-xs gap-1.5 font-medium', currentView === type ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground')}><Icon className="h-3.5 w-3.5" /><span>{label}</span></Button>)}
  </div>;
}
