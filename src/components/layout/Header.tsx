import React from 'react';
import { Menu, Sun, Moon, Globe } from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext';

interface HeaderProps {
  currentTab: 'welcome' | 'hair' | 'eye' | 'history';
  onOpenMobileSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onOpenMobileSidebar,
}) => {
  const { theme, toggleTheme, language, toggleLanguage, t } = useThemeLanguage();
  const pageTitle = currentTab === 'hair'
    ? t.navHair
    : currentTab === 'eye'
      ? t.navEye
      : currentTab === 'history'
        ? t.navHistory
        : t.dashboard;

  return (
    <header className="sticky top-0 z-30 h-14 sm:h-16 px-3 sm:px-4 md:px-6 bg-white/80 dark:bg-[#0b0f0b]/80 backdrop-blur-md border-b border-zinc-200 dark:border-[#1e2a1e] flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Mobile menu trigger */}
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 min-h-[40px] min-w-[40px] flex items-center justify-center touch-manipulation cursor-pointer"
          aria-label="Open sidebar navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="truncate text-sm sm:text-base font-semibold text-zinc-800 dark:text-zinc-100">
          {pageTitle}
        </h1>
      </div>

      {/* Right Quick Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Language switch */}
        <button
          onClick={toggleLanguage}
          className="min-h-[38px] flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900/60 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:border-amber-400/50 transition-colors touch-manipulation cursor-pointer"
          title="Switch Language"
        >
          <Globe className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>{language === 'en' ? 'தமிழ்' : 'EN'}</span>
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="min-h-[38px] min-w-[38px] flex items-center justify-center p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 hover:border-lime-500/50 transition-colors touch-manipulation cursor-pointer"
          title={theme === 'dark' ? t.lightMode : t.darkMode}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-lime-600" />
          )}
        </button>
      </div>
    </header>
  );
};
