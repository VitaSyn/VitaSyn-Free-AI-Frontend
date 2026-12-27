import React, { useEffect, useRef, useState } from 'react';
import { Globe, LogOut, Menu, UserRound } from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../common/BrandLogo';

interface HeaderProps {
  currentTab: 'welcome' | 'hair' | 'eye' | 'history';
  onOpenMobileSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, onOpenMobileSidebar }) => {
  const { language, toggleLanguage, t } = useThemeLanguage();
  const { user, logout } = useAuth();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const pageTitle = currentTab === 'hair'
    ? t.navHair
    : currentTab === 'eye'
      ? t.navEye
      : currentTab === 'history'
        ? t.navHistory
        : t.dashboard;

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!accountMenuRef.current?.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountMenuOpen]);

  useEffect(() => {
    if (!signOutConfirmOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSignOutConfirmOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [signOutConfirmOpen]);

  const confirmSignOut = () => {
    setSignOutConfirmOpen(false);
    logout();
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-3 backdrop-blur sm:px-5 lg:px-7">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <BrandLogo size="sm" />
          <span className="hidden h-8 w-px bg-slate-200 sm:block" />
          <h1 className="hidden truncate text-sm font-semibold text-slate-700 sm:block">
            {pageTitle}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50"
            title="Switch Language"
          >
            <Globe className="h-4 w-4 text-blue-700" />
            <span>{language === 'en' ? 'தமிழ்' : 'EN'}</span>
          </button>

          {user && (
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((open) => !open)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                aria-label={`Account menu for ${user.name}`}
                aria-haspopup="menu"
                aria-expanded={accountMenuOpen}
              >
                {user.name.trim().charAt(0).toUpperCase() || <UserRound className="h-4 w-4" />}
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-12 z-40 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
                >
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setSignOutConfirmOpen(true);
                    }}
                    className="mt-1 flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
                  >
                    <LogOut className="h-4 w-4" />
                    {t.navLogout}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {signOutConfirmOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm"
          onClick={() => setSignOutConfirmOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="sign-out-title"
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <LogOut className="h-5 w-5" />
            </div>
            <h2 id="sign-out-title" className="text-lg font-semibold text-slate-900">
              {t.signOutConfirmTitle}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {t.signOutConfirmMessage}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSignOutConfirmOpen(false)}
                className="min-h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={confirmSignOut}
                className="min-h-10 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                {t.navLogout}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
};
