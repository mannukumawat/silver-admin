import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, Package, ShoppingBag, Tag, Settings,
  ChevronLeft, ChevronRight, Gem
} from 'lucide-react';
import { clsx } from 'clsx';
import { useAppDispatch, useAppSelector } from '@/store';
import { toggleSidebarCollapsed } from '@/store/slices/uiSlice';
import { ROUTES } from '@/constants/routes';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, to: ROUTES.DASHBOARD },
  { label: 'Users', icon: Users, to: ROUTES.USERS.LIST },
  { label: 'Products', icon: Package, to: ROUTES.PRODUCTS.LIST },
  { label: 'Orders', icon: ShoppingBag, to: ROUTES.ORDERS.LIST },
  { label: 'Categories', icon: Tag, to: ROUTES.CATEGORIES.LIST },
  { label: 'Settings', icon: Settings, to: ROUTES.SETTINGS },
];

export const Sidebar = () => {
  const dispatch = useAppDispatch();
  const { sidebarCollapsed } = useAppSelector((state) => state.ui);

  return (
    <aside
      className={clsx(
        'hidden lg:flex flex-col bg-gray-900 text-white transition-all duration-300 ease-in-out flex-shrink-0',
        sidebarCollapsed ? 'w-16' : 'w-64',
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-700">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2">
            <Gem size={22} className="text-primary-400" />
            <span className="font-bold text-lg">Silver Admin</span>
          </div>
        )}
        {sidebarCollapsed && <Gem size={22} className="text-primary-400 mx-auto" />}
        <button
          onClick={() => dispatch(toggleSidebarCollapsed())}
          className={clsx(
            'p-1 rounded text-gray-400 hover:text-white hover:bg-gray-700 transition-colors',
            sidebarCollapsed && 'mx-auto',
          )}
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-2">
          {navItems.map(({ label, icon: Icon, to }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === ROUTES.DASHBOARD}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-700',
                    sidebarCollapsed && 'justify-center',
                  )
                }
                title={sidebarCollapsed ? label : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                {!sidebarCollapsed && <span>{label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};
