import { Menu, Bell, LogOut, User, Sun, Moon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store';
import { toggleSidebar, setTheme } from '@/store/slices/uiSlice';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'react-router-dom';

const routeTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/users': 'Users',
  '/products': 'Products',
  '/orders': 'Orders',
  '/categories': 'Categories',
  '/settings': 'Settings',
};

export const Header = () => {
  const dispatch = useAppDispatch();
  const { user, signOut } = useAuth();
  const { theme } = useAppSelector((state) => state.ui);
  const location = useLocation();

  const pageTitle = routeTitles[location.pathname] ?? 'Admin Panel';

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
      <div className="flex items-center gap-4">
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-semibold text-gray-900">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={() => dispatch(setTheme(theme === 'dark' ? 'light' : 'dark'))}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications stub */}
        <button className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* User menu */}
        <div className="flex items-center gap-3 pl-2 border-l border-gray-200">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-sm font-medium text-gray-900 leading-tight">{user?.name}</span>
            <span className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
            <User size={16} className="text-primary-600" />
          </div>
          <button
            onClick={signOut}
            className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};
