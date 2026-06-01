import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  Truck,
  ArrowLeftRight,
  Bell,
  BarChart3,
  MessageSquare,
  MessageCircleMore,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Warehouse,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useInventory } from '@/hooks/useInventory';
import { cn } from '@/lib/utils';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const location = useLocation();
  const { state, dispatch, getUnreadAlerts, getPlanByEmail } = useInventory();
  const unreadAlerts = getUnreadAlerts();
  const isMaster = state.currentUser?.role === 'master';
  const assignedPlan = state.currentUser?.email
    ? getPlanByEmail(state.currentUser.email)?.plan
    : undefined;
  const effectivePlan = isMaster ? 'PREMIUM' : assignedPlan ?? 'BASICO';
  const canSeeAlerts = isMaster || effectivePlan !== 'BASICO';
  const canSeeReports = isMaster || effectivePlan !== 'BASICO';
  const canUseAi = isMaster || effectivePlan === 'INTERMEDIO' || effectivePlan === 'PREMIUM';
  const canUseWhatsappAi = isMaster || effectivePlan === 'PREMIUM';

  const navigation = [
    { name: 'Dashboard', href: '/app', icon: LayoutDashboard },
    { name: 'Productos', href: '/app/products', icon: Package },
    { name: 'Categorias', href: '/app/categories', icon: Tags },
    { name: 'Proveedores', href: '/app/suppliers', icon: Truck },
    { name: 'Movimientos', href: '/app/movements', icon: ArrowLeftRight },
    ...(canSeeAlerts ? [{ name: 'Alertas', href: '/app/alerts', icon: Bell }] : []),
    ...(canSeeReports ? [{ name: 'Reportes', href: '/app/reports', icon: BarChart3 }] : []),
    ...(canUseAi ? [{ name: 'Preguntale a la IA', href: '/app/ai', icon: MessageSquare }] : []),
    ...(canUseWhatsappAi
      ? [{ name: 'Conecta IA a tu WhatsApp', href: '/app/ai-whatsapp', icon: MessageCircleMore }]
      : []),
    ...(isMaster ? [{ name: 'Planes', href: '/app/plans', icon: ShieldCheck }] : []),
  ];

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <>
      {isOpen && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onToggle} />}

      <Button
        variant="ghost"
        size="icon"
        className="fixed left-4 top-4 z-50 lg:hidden"
        onClick={onToggle}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-screen w-64 border-r border-gray-200 bg-white transition-transform duration-300 ease-in-out lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <Warehouse className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight text-gray-900">Gesta</h1>
            <p className="text-xs text-gray-500">Gesta</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-4">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;
            const isAlerts = item.name === 'Alertas';

            return (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    onToggle();
                  }
                }}
                className={cn(
                  'flex items-center justify-between rounded-lg px-4 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className={cn('h-5 w-5', isActive ? 'text-primary' : 'text-gray-400')} />
                  <span>{item.name}</span>
                </div>
                {isAlerts && unreadAlerts.length > 0 && (
                  <Badge variant="destructive" className="text-xs">
                    {unreadAlerts.length}
                  </Badge>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="absolute right-0 bottom-0 left-0 border-t border-gray-200 bg-white p-4">
          {state.currentUser && (
            <div className="mb-3 flex items-center gap-3 px-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                <span className="text-sm font-medium text-primary">
                  {state.currentUser.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">{state.currentUser.name}</p>
                <p className="truncate text-xs text-gray-500">{state.currentUser.email}</p>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-gray-600 hover:text-gray-900"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            <span>Cerrar sesion</span>
          </Button>
        </div>
      </aside>
    </>
  );
}
