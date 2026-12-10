import { useMemo, CSSProperties } from 'react';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, isToday, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarEvent, Category } from '@/types/calendar';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
interface CalendarGridProps {
  currentDate: Date;
  events: CalendarEvent[];
  categories: Category[];
  selectedDate: Date | null;
  onSelectDate: (date: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
  activeCategories: string[];
}
export function CalendarGrid({ currentDate, events, categories, selectedDate, onSelectDate, onEventClick, activeCategories }: CalendarGridProps) {
  const days = useMemo(() => eachDayOfInterval({ start: startOfWeek(startOfMonth(currentDate), { locale: ptBR }), end: endOfWeek(endOfMonth(currentDate), { locale: ptBR }) }), [currentDate]);
  return (
    <div className="calendar-surface animate-reveal">
      <div className="grid grid-cols-7 border-b border-border bg-muted/30">
        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => <div key={day} className="py-3 text-center text-[11px] font-medium text-muted-foreground">{day}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {days.map(day => {
          const date = format(day, 'yyyy-MM-dd');
          const dayEvents = events.filter(event => date >= event.date && date <= (event.endDate || event.date) && (activeCategories.length === 0 || activeCategories.includes(event.categoryId)));
          const selected = selectedDate !== null && isSameDay(day, selectedDate);
          const today = isToday(day);
          return (
            <div key={date} onClick={() => onSelectDate(day)} className={cn('group relative min-w-0 min-h-[86px] sm:min-h-[112px] 2xl:min-h-[132px] p-1 sm:p-2 border-b border-r border-border/70 transition-colors cursor-pointer hover:bg-muted/40', !isSameMonth(day, currentDate) && 'bg-muted/20 text-muted-foreground', selected && 'bg-primary/5 ring-1 ring-inset ring-primary/40')}>
              <Button variant="ghost" size="icon" aria-label={format(day, "d 'de' MMMM yyyy", { locale: ptBR })} aria-pressed={selected} onClick={e => { e.stopPropagation(); onSelectDate(day); }} className={cn('h-7 w-7 mb-2 rounded-full text-xs font-medium', today && 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground', !isSameMonth(day, currentDate) && 'opacity-45')}>
                {format(day, 'd')}
              </Button>
              <div className="hidden sm:block space-y-1">
                {dayEvents.slice(0, 3).map(event => {
                  const category = categories.find(c => c.id === event.categoryId);
                  return <Button key={event.id} variant="ghost" onClick={e => { e.stopPropagation(); onEventClick(event); }} title={event.title} className="category-label w-full min-w-0 h-6 px-1.5 justify-start rounded text-[10px] font-medium hover:opacity-80" style={{ '--category-color': category?.color } as CSSProperties}><span className="category-dot h-1 w-1 rounded-full shrink-0" /><span className="truncate">{event.title}</span></Button>;
                })}
              </div>
              <div className="sm:hidden flex flex-wrap gap-1 px-1">
                {dayEvents.slice(0, 3).map(event => <span key={event.id} className="category-dot h-1.5 w-1.5 rounded-full" style={{ '--category-color': categories.find(c => c.id === event.categoryId)?.color } as CSSProperties} />)}
              </div>
              {dayEvents.length > 3 && <Button variant="ghost" onClick={e => { e.stopPropagation(); onSelectDate(day); }} className="h-5 p-0 text-[10px] font-normal text-muted-foreground">+{dayEvents.length - 3} mais</Button>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
