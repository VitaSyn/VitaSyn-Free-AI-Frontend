import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  History,
  LayoutDashboard,
  Sparkles,
  X,
} from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext';

interface SidebarProps {
  currentTab: 'welcome' | 'hair' | 'eye' | 'history';
  setCurrentTab: (tab: 'welcome' | 'hair' | 'eye' | 'history') => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onNewAssessment: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  isOpen,
  setIsOpen,
  onNewAssessment,
}) => {
  const { t } = useThemeLanguage();
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const isExpanded = isOpen || isHovered || isPinned;

  useEffect(() => {
    if (isOpen && window.innerWidth < 1024) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleMouseEnter = () => {
    if (window.innerWidth >= 1024) setIsHovered(true);
  };

  const handleNavClick = (callback: () => void) => {
    callback();
    if (window.innerWidth < 1024) setIsOpen(false);
  };

  const navItems = [
    { id: 'hair' as const, label: t.navHair, icon: Sparkles },
    { id: 'eye' as const, label: t.navEye, icon: Eye },
    { id: 'history' as const, label: t.navHistory, icon: History },
  ];

  return (
    <>
      {isOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside
        aria-label="Primary navigation"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed inset-y-0 left-0 z-50 h-[100dvh] w-72 shrink-0 transition-[width,transform] duration-200 lg:sticky lg:top-0 lg:left-auto lg:inset-y-auto lg:h-[100dvh] lg:translate-x-0 ${
          isExpanded ? 'lg:w-64' : 'lg:w-16'
        } ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div
          className={`flex h-full w-full flex-col border-r border-slate-200 bg-white transition-shadow duration-200 ${
            isExpanded ? 'shadow-xl' : ''
          }`}
        >
          <div className="shrink-0 p-3">
            <button
              type="button"
              onClick={() => handleNavClick(onNewAssessment)}
              className={`flex min-h-11 w-full items-center gap-3 rounded-xl bg-blue-600 px-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 ${
                isExpanded ? '' : 'lg:justify-center'
              }`}
              title={t.dashboard}
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" />
              {isExpanded && <span className="truncate">{t.dashboard}</span>}
            </button>
          </div>

          <nav aria-label="Sections" className="flex-1 space-y-1 px-3">
            {navItems.map(({ id, label, icon: Icon }) => {
              const active = currentTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavClick(() => setCurrentTab(id))}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
                    active
                      ? 'border border-blue-100 bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  } ${isExpanded ? '' : 'lg:justify-center'}`}
                  aria-current={active ? 'page' : undefined}
                  title={label}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-blue-700' : 'text-slate-500'}`} />
                  {isExpanded && <span className="truncate">{label}</span>}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto flex shrink-0 justify-end p-3">
            <button
              type="button"
              onClick={() => setIsPinned((pinned) => !pinned)}
              className="hidden h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-700 lg:flex"
              aria-label={isPinned ? 'Collapse navigation' : 'Expand navigation'}
              title={isPinned ? 'Collapse navigation' : 'Expand navigation'}
            >
              {isPinned ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-700 lg:hidden"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
