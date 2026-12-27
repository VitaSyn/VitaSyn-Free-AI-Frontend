import React, { useEffect } from 'react';
import {
  Sparkles,
  Eye,
  History,
  LayoutDashboard,
  Globe,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
  X,
} from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../common/BrandLogo';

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
  const { language, toggleLanguage, t } = useThemeLanguage();
  const { user, logout } = useAuth();

  // Close sidebar on small screens when a navigation item is clicked
  const handleNavClick = (callback: () => void) => {
    callback();
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  // Lock body scroll when mobile sidebar drawer is open
  useEffect(() => {
    if (isOpen && typeof window !== 'undefined' && window.innerWidth < 768) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      {/* Mobile & Tablet Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={() => setIsOpen(false)}
          aria-label="Close sidebar backdrop"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-slate-200 transition-all duration-300 ease-in-out ${
 isOpen ? 'w-72 sm:w-80 lg:w-72 translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-16'
 }`}
      >
        {/* Top Header / Branding */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between min-h-[65px]">
          {isOpen ? (
            <div className="overflow-hidden flex-1">
              <BrandLogo size="md" />
            </div>
          ) : (
            <div className="mx-auto">
              <img src="/logo.png" alt="Logo" className="brand-mark w-8 h-8 object-contain rounded-lg" />
            </div>
          )}

          {/* Desktop collapse toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-600 hover:text-blue-700 hover:bg-slate-100 transition-colors ml-2 shrink-0"
            title={isOpen ? 'Collapse' : 'Expand'}
          >
            {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          {/* Mobile & Tablet explicit close button */}
          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-blue-700 hover:bg-slate-100 transition-colors ml-2 shrink-0 touch-manipulation"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dashboard Button */}
        <div className="p-3">
          <button
            onClick={() => handleNavClick(onNewAssessment)}
            className={`w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 shadow-sm active:scale-[0.98] touch-manipulation cursor-pointer ${
 isOpen
 ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/10'
 : 'bg-blue-600 text-white hover:bg-blue-700 justify-center'
 }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0 stroke-[2.5]" />
            {isOpen && <span>{t.dashboard}</span>}
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 px-3 py-2 space-y-2 overflow-y-auto">
          {/* Hair Analysis Tab */}
          <button
            onClick={() => handleNavClick(() => setCurrentTab('hair'))}
            className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all touch-manipulation cursor-pointer ${
 isOpen ? '' : 'justify-center'
 } ${
 currentTab === 'hair'
 ? 'bg-blue-50 text-blue-700 border border-blue-100'
 : 'text-slate-700 hover:bg-slate-100/70 '
 }`}
            title={t.navHair}
          >
            <div className={`p-1.5 rounded-lg shrink-0 ${currentTab === 'hair' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600'}`}>
              <Sparkles className="w-4 h-4" />
            </div>
            {isOpen && (
              <div className="text-left flex-1 min-w-0">
                <div className="font-semibold truncate">{t.navHair}</div>
                <div className="text-[11px] text-slate-600 truncate">
                  {language === 'ta' ? 'AI பார்வை சரிபார்ப்பு' : 'AI Vision Verification'}
                </div>
              </div>
            )}
          </button>

          {/* Eye Checkup AI Tab */}
          <button
            onClick={() => handleNavClick(() => setCurrentTab('eye'))}
            className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all touch-manipulation cursor-pointer ${
 isOpen ? '' : 'justify-center'
 } ${
 currentTab === 'eye'
 ? 'bg-blue-50 text-blue-700 border border-blue-100'
 : 'text-slate-700 hover:bg-slate-100/70 '
 }`}
            title={t.navEye}
          >
            <div className={`p-1.5 rounded-lg shrink-0 ${currentTab === 'eye' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600'}`}>
              <Eye className="w-4 h-4" />
            </div>
            {isOpen && (
              <div className="text-left flex-1 min-w-0">
                <div className="font-semibold truncate">{t.navEye}</div>
                <div className="text-[11px] text-slate-600 truncate">
                  {language === 'ta' ? '10 நிலை வண்ண & பார்வை' : '10-Stage Color & Acuity'}
                </div>
              </div>
            )}
          </button>

          {/* Past Reports Tab */}
          <button
            onClick={() => handleNavClick(() => setCurrentTab('history'))}
            className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all touch-manipulation cursor-pointer ${
 isOpen ? '' : 'justify-center'
 } ${
 currentTab === 'history'
 ? 'bg-slate-100 text-slate-900 border border-slate-300 '
 : 'text-slate-700 hover:bg-slate-100/70 '
 }`}
            title={t.navHistory}
          >
            <div className="p-1.5 rounded-lg bg-slate-200 text-slate-700 shrink-0">
              <History className="w-4 h-4" />
            </div>
            {isOpen && (
              <div className="text-left flex-1 min-w-0">
                <div className="font-semibold truncate">{t.navHistory}</div>
                <div className="text-[11px] text-slate-600 truncate">
                  {language === 'ta' ? 'சேமிக்கப்பட்ட பதிவுகள்' : 'Saved Records'}
                </div>
              </div>
            )}
          </button>
        </div>

        {/* Logged-in User Info (only when expanded) */}
        {isOpen && user && (
          <div className="mx-3 mb-2 p-3 rounded-xl bg-slate-50 border border-slate-200 ">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-700 flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">{user.name}</div>
                <div className="text-[10px] text-slate-600 truncate">{user.email}</div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Controls: Language and Logout */}
        <div className="p-3 border-t border-slate-200 space-y-1.5">
          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            className={`w-full min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors touch-manipulation cursor-pointer ${
 !isOpen ? 'justify-center' : ''
 }`}
            title={`Switch to ${language === 'en' ? 'தமிழ்' : 'English'}`}
          >
            <Globe className="w-4 h-4 text-blue-700 shrink-0" />
            {isOpen && (
              <div className="flex items-center justify-between w-full">
                <span>{language === 'ta' ? 'மொழி' : 'Language'}</span>
                <span className="px-2 py-0.5 rounded-md bg-blue-400/20 text-blue-700 text-[11px] font-bold">
                  {language === 'en' ? 'EN' : 'தமிழ்'}
                </span>
              </div>
            )}
          </button>

          {/* Logout */}
          <button
            onClick={() => handleNavClick(logout)}
            className={`w-full min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors touch-manipulation cursor-pointer ${
 !isOpen ? 'justify-center' : ''
 }`}
            title={t.navLogout}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {isOpen && <span>{t.navLogout}</span>}
          </button>
        </div>
      </aside>
    </>
  );
};
