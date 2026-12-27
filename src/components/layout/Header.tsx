import React from 'react';
import { Menu, Globe } from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext';

interface HeaderProps {
  currentTab: 'welcome' | 'hair' | 'eye' | 'history';
  onOpenMobileSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onOpenMobileSidebar,
}) => {
  const { language, toggleLanguage, t } = useThemeLanguage();
  const pageTitle = currentTab === 'hair'
    ? t.navHair
    : currentTab === 'eye'
      ? t.navEye
      : currentTab === 'history'
        ? t.navHistory
        : t.dashboard;

  return (
    <header className="sticky top-0 z-30 h-14 sm:h-16 px-3 sm:px-4 md:px-6 bg-white/90 backdrop-blur-md border-b border-slate-200 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Mobile menu trigger */}
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-50 min-h-[40px] min-w-[40px] flex items-center justify-center touch-manipulation cursor-pointer"
          aria-label="Open sidebar navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="truncate text-sm sm:text-base font-semibold text-slate-800 ">
          {pageTitle}
        </h1>
      </div>

      {/* Right Quick Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Language switch */}
        <button
          onClick={toggleLanguage}
          className="min-h-[38px] flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-700 hover:border-blue-400/50 transition-colors touch-manipulation cursor-pointer"
          title="Switch Language"
        >
          <Globe className="w-3.5 h-3.5 text-blue-700 shrink-0" />
          <span>{language === 'en' ? 'தமிழ்' : 'EN'}</span>
        </button>

      </div>
    </header>
  );
};
