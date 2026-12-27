import React from 'react';
import { ArrowRight, Eye, HeartPulse, ShieldCheck, Sparkles } from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../common/BrandLogo';

interface WelcomeViewProps {
  onStartHair: () => void;
  onStartEye: () => void;
}

export const WelcomeView: React.FC<WelcomeViewProps> = ({ onStartHair, onStartEye }) => {
  const { t, language } = useThemeLanguage();
  const { user } = useAuth();

  return (
    <div className="mx-auto w-full max-w-6xl px-1 pb-8 sm:px-2">
      <section className="py-8 text-center sm:py-12">
        <div className="mb-6 flex justify-center">
          <BrandLogo size="lg" />
        </div>
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">
          <Sparkles className="h-3.5 w-3.5" />
          {t.freeAiTag}
        </p>
        <h1 className="mx-auto max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
          {t.welcomeTitle}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
          {t.welcomeSubtitle}
        </p>
        {user && (
          <p className="mt-4 text-sm text-slate-500">
            {t.loggedInAs}: <span className="font-semibold text-slate-700">{user.name}</span>
          </p>
        )}
      </section>

      <section aria-label={t.dashboard} className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
        <button
          type="button"
          onClick={onStartHair}
          className="group flex min-h-[250px] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5 focus-visible:outline-blue-500 sm:p-8"
        >
          <div>
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
              {language === 'ta' ? 'AI முடி ஆய்வு & ஆலோசனை' : 'AI vision analysis'}
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
              {t.hairCardTitle}
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600">
              {t.hairCardDesc}
            </p>
          </div>
          <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
            {t.startBtn}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </button>

        <button
          type="button"
          onClick={onStartEye}
          className="group flex min-h-[250px] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5 focus-visible:outline-blue-500 sm:p-8"
        >
          <div>
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Eye className="h-5 w-5" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
              {language === 'ta' ? '10 நிலைகள் + பார்வை அளவீடு + AI வழிகாட்டல்' : 'Vision & colour screening'}
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
              {t.eyeCardTitle}
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600">
              {t.eyeCardDesc}
            </p>
          </div>
          <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
            {t.startBtn}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </button>
      </section>

      <footer className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {language === 'ta' ? 'VitaSyn Pvt Ltd சுகாதார முயற்சி' : 'A VitaSyn healthcare initiative'}
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {language === 'ta'
                ? 'அனைவருக்கும் எளிய மற்றும் இலவசமான AI நல்வாழ்வு தொழில்நுட்பம்.'
                : 'Accessible, preventative AI wellness tools for everyone.'}
            </p>
          </div>
        </div>
        <a
          href="https://vitasyn.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50"
        >
          <HeartPulse className="h-4 w-4" />
          vitasyn.in
        </a>
      </footer>
    </div>
  );
};
