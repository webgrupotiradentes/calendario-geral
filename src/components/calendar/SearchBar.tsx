import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
interface SearchBarProps { value: string; onChange: (value: string) => void; className?: string; }
export function SearchBar({ value, onChange, className }: SearchBarProps) {
  return <div className={cn('relative group', className)}>
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
    <Input type="search" aria-label="Buscar eventos" placeholder="Buscar eventos…" value={value} onChange={e => onChange(e.target.value)} className="pl-9 pr-9 h-10 rounded-lg text-xs bg-card border-border [&::-webkit-search-cancel-button]:hidden" />
    {value && <Button variant="ghost" size="icon" onClick={() => onChange('')} aria-label="Limpar busca" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"><X /></Button>}
  </div>;
}
