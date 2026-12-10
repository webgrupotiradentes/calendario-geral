import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format, startOfWeek, endOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarViewType } from './ViewSelector';
interface CalendarHeaderProps {
  currentDate: Date;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onClear: () => void;
  viewType?: CalendarViewType;
}
export function CalendarHeader({ currentDate, onPreviousMonth, onNextMonth, onToday, onClear, viewType = 'month' }: CalendarHeaderProps) {
  const label = viewType === 'month' ? format(currentDate, 'MMMM yyyy', { locale: ptBR })
    : viewType === 'week' ? `${format(startOfWeek(currentDate, { locale: ptBR }), 'd MMM', { locale: ptBR })} – ${format(endOfWeek(currentDate, { locale: ptBR }), 'd MMM yyyy', { locale: ptBR })}`
    : viewType === 'day' ? format(currentDate, "d 'de' MMMM yyyy", { locale: ptBR }) : format(currentDate, 'yyyy');
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-4 mb-2">
      <h2 className="text-xl sm:text-2xl font-semibold capitalize">{label}</h2>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="sm" onClick={onToday} className="h-8 mr-2 text-xs">Hoje</Button>
        <Button variant="ghost" size="icon" onClick={onPreviousMonth} className="h-8 w-8" aria-label="Período anterior" title="Período anterior"><ChevronLeft /></Button>
        <Button variant="ghost" size="icon" onClick={onNextMonth} className="h-8 w-8" aria-label="Próximo período" title="Próximo período"><ChevronRight /></Button>
        <span className="w-px h-4 bg-border mx-1" />
        <Button variant="ghost" size="icon" onClick={onClear} className="h-8 w-8 text-muted-foreground" aria-label="Resetar calendário" title="Resetar calendário"><RotateCcw /></Button>
      </div>
    </div>
  );
}
