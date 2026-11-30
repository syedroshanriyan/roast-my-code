import React, { useState } from 'react';
import {
  Flame,
  LayoutDashboard,
  Code2,
  History,
  Settings,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useTheme } from '../../context/ThemeContext.js';

interface DashboardLayoutProps {
  children: React.ReactNode;
  currentRoute: string;
  onNavigate: (route: string) => void;
  breadcrumbs?: string[];
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  currentRoute,
  onNavigate,
  breadcrumbs = ['Dashboard'],
}) => {
  const { user, stats, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'roast-new', label: 'New Roast', icon: Code2 },
    { id: 'history', label: 'Analysis History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const remaining = stats?.usage?.remainingToday ?? 5;
  const used = stats?.usage?.usedToday ?? 0;
  const dailyLimit = stats?.usage?.dailyLimit ?? 5;
  const quotaPercent = Math.min(100, Math.round((used / dailyLimit) * 100));

  return (
    <div className="min-h-screen flex bg-[#FAFAF9] dark:bg-[#111111] text-[#171717] dark:text-[#F5F5F5]">
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Desktop Sidebar (260px) & Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-neutral-200 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#191919] flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 shrink-0">
          <button
            onClick={() => {
              onNavigate('landing');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
          >
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white shadow-xs group-hover:bg-orange-600 transition-colors">
              <Flame className="w-5 h-5 fill-current" />
            </div>
            <span className="font-bold text-base tracking-tight text-neutral-900 dark:text-neutral-100">
              ROAST MY CODE
            </span>
          </button>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden p-1.5 rounded-md text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Primary Navigation */}
        <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors text-left ${
                  isActive
                    ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 font-semibold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800/60 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-orange-500' : 'text-neutral-400 dark:text-neutral-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Usage Quota Card */}
        <div className="p-4 mx-3 mb-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-medium text-neutral-600 dark:text-neutral-400">Daily Quota</span>
            <span className="font-mono text-neutral-900 dark:text-neutral-200 font-semibold">
              {remaining} / {dailyLimit} left
            </span>
          </div>
          <div className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                remaining === 0 ? 'bg-red-500' : remaining <= 1 ? 'bg-amber-500' : 'bg-orange-500'
              }`}
              style={{ width: `${quotaPercent}%` }}
            />
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-2">
            Resets at 00:00 UTC · Free tier
          </p>
        </div>

        {/* User Account Info & Logout */}
        <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 shrink-0">
          <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-neutral-100/60 dark:bg-neutral-800/40">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  {user?.displayName || 'Developer'}
                </p>
                {user?.emailVerified ? (
                  <span title="Verified Account">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                  </span>
                ) : (
                  <span title="Email Unverified">
                    <AlertCircle className="w-3 h-3 text-amber-500 shrink-0" />
                  </span>
                )}
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                {user?.email}
              </p>
            </div>
            <button
              onClick={() => {
                logout();
                onNavigate('landing');
              }}
              title="Sign out"
              className="p-1.5 rounded-md text-neutral-400 hover:text-red-500 hover:bg-neutral-200/50 dark:hover:bg-neutral-700/50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Frame (offset for 260px sidebar on md+) */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="h-16 border-b border-neutral-200 dark:border-neutral-800 bg-[#FFFFFF]/80 dark:bg-[#191919]/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb Trail */}
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <span className="text-neutral-400 dark:text-neutral-600">/</span>}
                  <span
                    className={
                      idx === breadcrumbs.length - 1
                        ? 'text-neutral-900 dark:text-neutral-100 font-semibold'
                        : ''
                    }
                  >
                    {crumb}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Top Bar Actions */}
          <div className="flex items-center gap-3 shrink-0">
            {currentRoute !== 'roast-new' && (
              <button
                onClick={() => onNavigate('roast-new')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-md transition-colors whitespace-nowrap shadow-xs"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>New Roast</span>
              </button>
            )}

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
