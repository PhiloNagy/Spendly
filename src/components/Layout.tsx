import * as React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  Home, 
  Receipt, 
  BarChart3, 
  Target, 
  CreditCard, 
  Settings,
  Mic,
  Plus
} from 'lucide-react';
import { useAppStore } from '../store';
import { useTheme } from '../contexts/ThemeContext';
import QuickAdd from './QuickAdd';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }: { children: React.ReactNode }) => {
  const { openQuickAdd, isQuickAddOpen, closeQuickAdd } = useAppStore();
  const location = useLocation();
  const { resolvedTheme } = useTheme();

  const navigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Transactions', href: '/transactions', icon: Receipt },
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
    { name: 'Budgets', href: '/budgets', icon: Target },
    { name: 'Accounts', href: '/accounts', icon: CreditCard },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-all duration-500">
      {/* Mobile bottom navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 glass-strong border-t border-white/20 dark:border-gray-700/50 z-40 animate-slide-up">
        <div className="grid grid-cols-5 gap-1 px-2 py-2">
          {navigation.slice(0, 5).map((item, index) => {
            const isActive = location.pathname === item.href;
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center py-3 px-1 rounded-2xl text-xs font-semibold transition-all duration-500 animate-fade-in ${
                    isActive
                      ? 'text-primary-600 dark:text-primary-400 bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/30 dark:to-primary-800/30 shadow-lg scale-105'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100/80 dark:hover:bg-gray-700/80 hover:scale-110 hover:shadow-lg'
                  }`
                }
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <item.icon className="w-5 h-5 mb-1 transition-all duration-300 hover:scale-125 hover:animate-float" />
                <span className="text-[10px] transition-all duration-300 hover:scale-110">{item.name}</span>
                {isActive && (
                  <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-primary-500 rounded-full animate-pulse" />
                )}
              </NavLink>
            );
          })}
          {/* Settings as special item */}
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-3 px-1 rounded-2xl text-xs font-semibold transition-all duration-500 animate-fade-in ${
                isActive
                  ? 'text-primary-600 dark:text-primary-400 bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/30 dark:to-primary-800/30 shadow-lg scale-105'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100/80 dark:hover:bg-gray-700/80 hover:scale-110 hover:shadow-lg'
              }`
            }
            style={{ animationDelay: '500ms' }}
          >
            <Settings className="w-5 h-5 mb-1 transition-all duration-300 hover:scale-125 hover:animate-float" />
            <span className="text-[10px] transition-all duration-300 hover:scale-110">Settings</span>
            {location.pathname === '/settings' && (
              <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-primary-500 rounded-full animate-pulse" />
            )}
          </NavLink>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col animate-fade-in">
        <div className="flex flex-col flex-grow glass-strong border-r border-white/20 dark:border-gray-700/50">
          {/* Logo */}
          <div className="flex items-center h-16 px-6 border-b border-white/20 dark:border-gray-700/50">
            <div className="flex items-center">
              <div className="w-8 h-8 gradient-mesh rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-500 hover:scale-110 hover:rotate-6">
                <span className="text-white font-bold text-lg animate-glow">S</span>
              </div>
              <span className="ml-3 text-xl font-bold text-gray-900 dark:text-white transition-all duration-300 hover:scale-105">
                Spendly
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex-1 py-6 space-y-2">
            {navigation.map((item, index) => {
              const isActive = location.pathname === item.href;
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) =>
                    `flex items-center px-6 py-3 text-sm font-semibold transition-all duration-500 rounded-2xl mx-2 animate-fade-in ${
                      isActive
                        ? 'text-primary-600 dark:text-primary-400 bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/30 dark:to-primary-800/30 shadow-lg scale-105'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100/80 dark:hover:bg-gray-700/80 hover:scale-105 hover:shadow-lg'
                    }`
                  }
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <item.icon className="mr-3 h-5 w-5 transition-all duration-300 hover:scale-110 hover:animate-float" style={{ animationDelay: `${index * 0.1}s` }} />
                  <span className="transition-all duration-300 hover:scale-105">{item.name}</span>
                  {isActive && (
                    <div className="ml-auto w-2 h-2 bg-primary-500 rounded-full animate-pulse shadow-lg shadow-primary-500/50" />
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="md:pl-64">
        <main className="pb-24 md:pb-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="animate-fade-in">
              {children}
            </div>
          </div>
        </main>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => openQuickAdd('voice')}
        className="btn-fab ripple animate-bounce-in hover-glow"
        aria-label="Add transaction"
      >
        <Plus className="w-6 h-6 transition-all duration-300 hover:rotate-90 hover:scale-125" />
      </button>

      {/* Quick Add Modal */}
      <QuickAdd isOpen={isQuickAddOpen} onClose={closeQuickAdd} />
    </div>
  );
};

export default Layout;
