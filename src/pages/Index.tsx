import { useState, useCallback } from 'react';
import { addMonths, subMonths, addWeeks, subWeeks, addDays, subDays, addYears, subYears } from 'date-fns';
import { X, ChevronDown, Filter } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { CalendarHeader } from '@/components/calendar/CalendarHeader';
import { CalendarGrid } from '@/components/calendar/CalendarGrid';
import { EventList } from '@/components/calendar/EventList';
import { EventDetailModal } from '@/components/calendar/EventDetailModal';
import { SearchBar } from '@/components/calendar/SearchBar';
import { ViewSelector, CalendarViewType } from '@/components/calendar/ViewSelector';
import { WeekView } from '@/components/calendar/WeekView';
import { DayView } from '@/components/calendar/DayView';
import { YearView } from '@/components/calendar/YearView';
import { PdfCalendarGenerator } from '@/components/calendar/PdfCalendarGenerator';
import { SEO } from '@/components/layout/SEO';
import { useCalendarEvents } from '@/hooks/useCalendarEvents';
import { useDesktopNotifications } from '@/hooks/useDesktopNotifications';
import { useCategories } from '@/hooks/useCategories';
import { useMacros } from '@/hooks/useMacros';
import { useMicros } from '@/hooks/useMicros';
import { CalendarEvent } from '@/types/calendar';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';

const Index = () => {
  const { events, filterEvents, isLoading: eventsLoading } = useCalendarEvents();
  const { categories, isLoading: categoriesLoading } = useCategories();
  const { macros, isLoading: macrosLoading } = useMacros();
  const { micros, isLoading: microsLoading } = useMicros();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [activeCategories, setActiveCategories] = useState<string[]>([]);
  const [activeMacros, setActiveMacros] = useState<string[]>([]);
  const [activeMicro, setActiveMicro] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [currentView, setCurrentView] = useState<CalendarViewType>('month');

  const { notifyEvents } = useDesktopNotifications();

  useEffect(() => {
    const triggerNotifications = async () => {
      if (!eventsLoading && events.length > 0) {
        const today = new Date().toLocaleDateString('en-CA');
        const todayEvents = events.filter(e => {
          const start = e.date;
          const end = e.endDate || e.date;
          const isToday = today >= start && today <= end;
          return isToday;
        });

        console.log(`[Notifications] Today: ${today}, Events found: ${todayEvents.length}`);

        if (todayEvents.length > 0) {
          const lastNotified = localStorage.getItem('last_notified_date');
          console.log(`[Notifications] Last notified: ${lastNotified}`);
          
          if (lastNotified !== today) {
            console.log('[Notifications] Sending notification...');
            const success = await notifyEvents(todayEvents);
            if (success) {
              console.log('[Notifications] Notification sent successfully');
              localStorage.setItem('last_notified_date', today);
            } else {
              console.warn('[Notifications] Notification failed to send (permission denied or blocked)');
            }
          }
        }
      }
    };
    triggerNotifications();
  }, [eventsLoading, events, notifyEvents]);

  const isLoading = eventsLoading || categoriesLoading || macrosLoading || microsLoading;

  // Filter micros based on selected macros (if any)
  const availableMicros = activeMacros.length > 0
    ? micros.filter(m => activeMacros.includes(m.macroId))
    : micros;

  const handlePrevious = useCallback(() => {
    setSelectedDate(null);
    setCurrentDate(prev => {
      switch (currentView) {
        case 'month': return subMonths(prev, 1);
        case 'week': return subWeeks(prev, 1);
        case 'day': return subDays(prev, 1);
        case 'year': return subYears(prev, 1);
      }
    });
  }, [currentView]);

  const handleNext = useCallback(() => {
    setSelectedDate(null);
    setCurrentDate(prev => {
      switch (currentView) {
        case 'month': return addMonths(prev, 1);
        case 'week': return addWeeks(prev, 1);
        case 'day': return addDays(prev, 1);
        case 'year': return addYears(prev, 1);
      }
    });
  }, [currentView]);

  const handleToday = useCallback(() => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  }, []);

  const handleToggleCategory = useCallback((categoryId: string) => {
    setActiveCategories(prev =>
      prev.includes(categoryId) ? prev.filter(c => c !== categoryId) : [...prev, categoryId]
    );
  }, []);

  const handleToggleMacro = useCallback((macroId: string) => {
    setActiveMacros(prev =>
      prev.includes(macroId) ? prev.filter(m => m !== macroId) : [...prev, macroId]
    );
    // Clear active micro when toggling macros to avoid invalid micro selections
    setActiveMicro(undefined);
  }, []);

  const handleSelectDate = useCallback((date: Date) => {
    setSelectedDate(date);
    setCurrentDate(date);
  }, []);

  const clearAllFilters = () => {
    setActiveCategories([]);
    setActiveMacros([]);
    setActiveMicro(undefined);
    setSearchQuery('');
  };

  const handleClearCalendar = useCallback(() => {
    setCurrentDate(new Date());
    setSelectedDate(null);
    setCurrentView('month');
    clearAllFilters();
  }, []);

  const hasActiveFilters = activeCategories.length > 0 || activeMacros.length > 0 || activeMicro || searchQuery;

  const filteredEvents = filterEvents(activeCategories, searchQuery, activeMacros, activeMicro);
  const selectedCategory = selectedEvent ? categories.find(c => c.id === selectedEvent.categoryId) : undefined;


  return (
    <div className="workspace-page bg-background selection:bg-primary selection:text-primary-foreground">
      <SEO
        title="Calendário Acadêmico"
        description="Confira todas as datas importantes do calendário acadêmico da Universidade Tiradentes (UNIT, FITS, UNIT PE). Acompanhe provas, feriados e eventos acadêmicos."
        keywords="UNIT, FITS, UNIT PE, calendário acadêmico, calendário unit, datas provas, feriados unit"
        schemaMarkup={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "name": "Universidade Tiradentes",
              "url": "https://www.unit.br",
              "logo": "https://www.unit.br/hubfs/Unit%20Universidade%20Tiradentes%20June2017/images/unit-logo.png"
            },
            {
              "@type": "BreadcrumbList",
              "itemListElement": [{
                "@type": "ListItem",
                "position": 1,
                "name": "Calendário Geral",
                "item": "https://www.unit.br/calendario"
              }]
            }
          ]
        }}
      />
      <Header />

      <main className="workspace-content">
        {/* ── Editorial Header ────────────────────────────────────── */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5 mb-7 animate-reveal">
          <div className="max-w-4xl">
            <p className="text-xs text-muted-foreground mb-3">
              Área de trabalho / Calendário
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold leading-tight text-foreground mb-2">
              Calendário
              <span className="gradient-text"> Geral </span>
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Acompanhe todas as datas importantes do ano letivo
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              
              <PdfCalendarGenerator events={events} categories={categories} />
            </div>
            <ViewSelector currentView={currentView} onViewChange={setCurrentView} />
          </div>
        </div>

        {/* ── Filtering Sidebar/Bar ────────────────────────────────── */}
        <div className="mb-4 animate-reveal" style={{ animationDelay: '100ms' }}>
          <div className="flex flex-wrap items-center gap-2 py-4 border-y border-border w-full">

            {/* Search with custom wrapper */}
            <div className="relative w-full sm:w-64">
              <SearchBar value={searchQuery} onChange={setSearchQuery} className="w-full" />
            </div>

            <div className="h-6 w-px bg-border/40 mx-1 hidden sm:block" />

            {/* Categories */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  className={cn(
                    'flex items-center h-10 gap-2 px-3 rounded-lg text-xs font-medium border transition-colors',
                    activeCategories.length > 0
                      ? 'bg-secondary text-foreground border-primary/60'
                      : 'bg-background text-muted-foreground border-border hover:bg-muted'
                  )}
                >
                  <Filter className="w-4 h-4" />
                  Categorias
                  {activeCategories.length > 0 && (
                    <span className="ml-1 bg-foreground/10 rounded-lg px-2 py-1 leading-none">
                      {activeCategories.length}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64 glass-card p-2 mt-2">
                <div className="px-2 py-2 mb-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Filtrar por Categoria</p>
                </div>
                {categories.map(cat => (
                  <DropdownMenuCheckboxItem
                    key={cat.id}
                    checked={activeCategories.includes(cat.id)}
                    onCheckedChange={() => handleToggleCategory(cat.id)}
                    className="gap-3 rounded-lg py-3 focus:bg-primary focus:text-primary-foreground"
                  >
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: `hsl(${cat.color})`, boxShadow: `0 0 10px hsl(${cat.color}/0.3)` }}
                    />
                    <span className="font-bold">{cat.name}</span>
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* IES Selectors */}
            <div className="flex gap-1 overflow-x-auto max-w-full">
              {macros.map(mac => {
                const isActive = activeMacros.includes(mac.id);
                return (
                  <Button
                    key={mac.id}
                    onClick={() => handleToggleMacro(mac.id)}
                    className={cn(
                      'relative h-10 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors',
                      isActive
                        ? 'bg-muted text-foreground border border-border'
                        : 'bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted'
                    )}
                  >
                    {mac.name}
                  </Button>
                );
              })}
            </div>

            {/* Locations dropdown */}
            {micros.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    className={cn(
                      'flex items-center h-10 gap-2 px-3 rounded-lg text-xs font-medium border transition-colors',
                      activeMicro
                        ? 'bg-secondary text-foreground border-primary/60'
                        : 'bg-background text-muted-foreground border-border hover:bg-muted'
                    )}
                  >
                    Local
                    {activeMicro && (
                      <span className="ml-1 text-[10px] bg-foreground/10 rounded-lg px-2 py-1 leading-none max-w-[100px] truncate">
                        {micros.find(m => m.id === activeMicro)?.name}
                      </span>
                    )}
                    <ChevronDown className="w-4 h-4 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64 glass-card p-2 mt-2">
                  <div className="px-2 py-2 mb-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Selecionar Unidade/Local</p>
                  </div>
                  {activeMicro && (
                    <>
                      <DropdownMenuItem onClick={() => setActiveMicro(undefined)} className="rounded-lg text-destructive font-bold text-xs">
                        Limpar seleção
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="opacity-40" />
                    </>
                  )}
                  {availableMicros.map(micro => (
                    <DropdownMenuCheckboxItem
                      key={micro.id}
                      checked={activeMicro === micro.id}
                      onCheckedChange={() => setActiveMicro(activeMicro === micro.id ? undefined : micro.id)}
                      className="rounded-lg py-3 focus:bg-primary focus:text-primary-foreground"
                    >
                      <span className="font-bold">{micro.name}</span>
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {hasActiveFilters && (
              <Button
                onClick={clearAllFilters}
                aria-label="Limpar filtros" title="Limpar filtros"
                className="h-10 w-10 p-0 bg-transparent text-muted-foreground hover:text-destructive hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {isLoading && <p role="status" className="py-2 text-xs text-muted-foreground">Atualizando calendário…</p>}

        {/* ── Calendar Section ────────────────────────────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_280px] gap-6 items-start">
          <div className="min-w-0 flex flex-col">
            <div className="flex-shrink-0">
              <CalendarHeader
                currentDate={currentDate}
                onPreviousMonth={handlePrevious}
                onNextMonth={handleNext}
                onToday={handleToday}
                onClear={handleClearCalendar}
                viewType={currentView}
              />
            </div>

            <div className="relative group flex-1">
              <div className="relative z-10 h-full">
                {currentView === 'month' && (
                  <CalendarGrid
                    currentDate={currentDate}
                    events={filteredEvents}
                    categories={categories}
                    selectedDate={selectedDate}
                    onSelectDate={handleSelectDate}
                    onEventClick={setSelectedEvent}
                    activeCategories={activeCategories}
                  />
                )}

                {currentView === 'week' && (
                  <WeekView
                    currentDate={currentDate}
                    events={filteredEvents}
                    categories={categories}
                    selectedDate={selectedDate}
                    onSelectDate={handleSelectDate}
                    activeCategories={activeCategories}
                    onEventClick={setSelectedEvent}
                  />
                )}

                {currentView === 'day' && (
                  <DayView
                    currentDate={currentDate}
                    events={filteredEvents}
                    categories={categories}
                    selectedDate={selectedDate}
                    onSelectDate={handleSelectDate}
                    activeCategories={activeCategories}
                    onEventClick={setSelectedEvent}
                  />
                )}

                {currentView === 'year' && (
                  <YearView
                    currentDate={currentDate}
                    events={filteredEvents}
                    onDateClick={(date) => {
                      handleSelectDate(date);
                      setCurrentView('day');
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* ── Sidebar Event List ────────────────────────────────── */}
          <div className="min-w-0 xl:border-l xl:border-border xl:pl-6 xl:mt-6">
            <EventList
              events={filteredEvents}
              categories={categories}
              selectedDate={selectedDate}
              activeCategories={activeCategories}
              onEventClick={setSelectedEvent}
              className="max-h-[750px]"
            />
          </div>
        </div>
      </main>

      <EventDetailModal
        event={selectedEvent}
        category={selectedCategory}
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />

    </div>
  );
};

export default Index;
