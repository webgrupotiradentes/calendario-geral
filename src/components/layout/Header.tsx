import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Settings, Menu, X, LogIn, LogOut, Sun, Moon, CalendarDays, Key, Bell, BellOff, ChevronDown, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useState, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useDesktopNotifications } from '@/hooks/useDesktopNotifications';
import { toast } from 'sonner';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ChangePasswordModal } from '@/components/auth/ChangePasswordModal';

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { permission, requestPermission } = useDesktopNotifications();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  const handleRequestPermission = useCallback(async () => {
    if (!('Notification' in window)) { toast.error('Seu navegador não suporta notificações'); return; }
    if (permission === 'denied') { toast.error('As notificações estão bloqueadas no seu navegador'); return; }
    const granted = await requestPermission();
    if (granted) toast.success('Notificações ativadas');
    else toast.error('As notificações não foram ativadas');
  }, [permission, requestPermission]);

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) { toast.error('Não foi possível sair da conta'); return; }
    toast.success('Sessão encerrada');
    navigate('/');
  };

  const account = user ? (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="w-full justify-start h-12 px-2 border border-border rounded-lg">
          <Avatar className="h-7 w-7"><AvatarFallback className="bg-muted text-foreground text-xs">{user.email?.slice(0, 2).toUpperCase() || 'U'}</AvatarFallback></Avatar>
          <span className="truncate text-xs flex-1 text-left">{user.email?.split('@')[0]}</span>
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <p className="px-2 py-2 text-xs text-muted-foreground break-all">{user.email}</p>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => setIsChangePasswordOpen(true)}><Key className="mr-2 h-4 w-4" />Alterar senha</DropdownMenuItem>
        <DropdownMenuItem onClick={handleSignOut} className="text-destructive"><LogOut className="mr-2 h-4 w-4" />Sair da conta</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : (
    <Button asChild variant="outline" className="w-full justify-between h-10"><Link to="/auth"><span className="flex items-center gap-2"><LogIn className="h-4 w-4" />Entrar</span><ArrowUpRight className="h-4 w-4" /></Link></Button>
  );

  return (
    <header className="workspace-sidebar border-b lg:border-b-0">
      <div className="flex items-center justify-between px-4 py-4 lg:px-5 lg:py-6">
        <Link to="/" className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 flex shrink-0 items-center justify-center rounded-lg border border-border bg-muted"><CalendarDays className="h-5 w-5" /></div>
          <div><span className="block text-sm font-semibold">Calendário Geral</span><span className="block text-[11px] text-muted-foreground mt-0.5">Grupo Tiradentes</span></div>
        </Link>
        <Button variant="ghost" size="icon" className="lg:hidden h-9 w-9" aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'} onClick={() => setIsMobileMenuOpen(v => !v)}>{isMobileMenuOpen ? <X /> : <Menu />}</Button>
      </div>
      <div className={cn('px-3 pb-4 lg:flex lg:flex-col lg:h-[calc(100%-88px)]', !isMobileMenuOpen && 'hidden')}>
        <div className="px-2 pt-3 pb-2 text-[11px] text-muted-foreground">Área de trabalho</div>
        <nav className="space-y-1" aria-label="Navegação principal">
          <Button asChild variant="ghost" className={cn('w-full h-10 justify-start', location.pathname === '/' && 'bg-muted text-foreground')}><Link to="/" onClick={() => setIsMobileMenuOpen(false)}><CalendarDays />Calendário</Link></Button>
          {isAdmin && <Button asChild variant="ghost" className={cn('w-full h-10 justify-start', location.pathname === '/admin' && 'bg-muted text-foreground')}><Link to="/admin" onClick={() => setIsMobileMenuOpen(false)}><Settings />Administração</Link></Button>}
        </nav>
        <div className="mt-8 px-2">
          <p className="text-[11px] text-muted-foreground mb-4">Instituições</p>
          <div className="space-y-4 text-xs font-medium"><div className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary" />UNIT</div><div className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />FITS</div><div className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />UNIT Pernambuco</div></div>
        </div>
        <div className="mt-8 lg:mt-auto pt-5 border-t border-border space-y-3">
          <div className="flex items-center justify-between px-2"><span className="text-xs text-muted-foreground">Aparência</span><Button variant="outline" size="icon" className="h-8 w-8" onClick={toggleTheme} aria-label="Alternar tema" title={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}>{theme === 'dark' ? <Sun /> : <Moon />}</Button></div>
          <div className="flex items-center justify-between px-2"><span className="text-xs text-muted-foreground">Notificações</span><Button variant="ghost" size="icon" className={cn('h-8 w-8', permission === 'granted' && 'text-primary')} onClick={handleRequestPermission} aria-label="Ativar notificações" title="Ativar notificações">{permission === 'denied' ? <BellOff /> : <Bell />}</Button></div>
          {account}
          <p className="px-2 pt-2 text-[10px] text-muted-foreground">Calendário acadêmico · {new Date().getFullYear()}</p>
        </div>
      </div>
      <ChangePasswordModal isOpen={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen} />
    </header>
  );
}
