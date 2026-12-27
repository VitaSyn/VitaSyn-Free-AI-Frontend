import React from 'react';
import { CheckCircle2, XCircle, MonitorSmartphone, Moon, Flame, Droplets, Brain, EyeOff, Loader2, Sparkles, RotateCcw } from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext';
import { YES_NO_QUESTION_KEYS, type ScreenTimeOption, type YesNoAnswers, type YesNoKey } from './eyeTestData';

interface EyeSymptomFormProps {
  screenTime: ScreenTimeOption | null;
  onScreenTimeChange: (value: ScreenTimeOption) => void;
  answers: YesNoAnswers;
  onAnswerChange: (key: YesNoKey, value: boolean) => void;
  colorPassed: number;
  leftScore: number;
  rightScore: number;
  bothScore: number;
  isSubmitting: boolean;
  onSubmit: () => void;
  onBack: () => void;
}

interface YesNoRow {
  key: YesNoKey;
  icon: React.ComponentType<{ className?: string }>;
  prompt: string;
  tint: string;
  activeTint: string;
}

export const EyeSymptomForm: React.FC<EyeSymptomFormProps> = ({
  screenTime,
  onScreenTimeChange,
  answers,
  onAnswerChange,
  colorPassed,
  leftScore,
  rightScore,
  bothScore,
  isSubmitting,
  onSubmit,
  onBack,
}) => {
  const { t, language } = useThemeLanguage();
  const isTamil = language === 'ta';

  const yesNoRows: YesNoRow[] = [
    { key: 'phoneAtNight', icon: Moon, prompt: t.phoneAtNightPrompt, tint: 'text-blue-700', activeTint: 'bg-blue-500/20 border-blue-500' },
    { key: 'eyeIrritation', icon: Flame, prompt: t.eyeIrritationPrompt, tint: 'text-blue-700', activeTint: 'bg-blue-500/20 border-blue-500' },
    { key: 'wateryEyes', icon: Droplets, prompt: t.wateryEyesPrompt, tint: 'text-blue-700', activeTint: 'bg-blue-500/20 border-blue-500' },
    { key: 'headache', icon: Brain, prompt: t.headachePrompt, tint: 'text-blue-700', activeTint: 'bg-blue-500/20 border-blue-500' },
    { key: 'blurryVision', icon: EyeOff, prompt: t.blurryVisionPrompt, tint: 'text-blue-700', activeTint: 'bg-blue-500/20 border-blue-500' },
  ];

  const screenTimeOptions: { value: ScreenTimeOption; label: string }[] = [
    { value: 'below1', label: t.screenTimeBelow1hr },
    { value: '1to3', label: t.screenTime1to3hr },
    { value: 'above3', label: t.screenTimeAbove3hr },
  ];

  const isComplete =
    screenTime !== null && YES_NO_QUESTION_KEYS.every((key) => answers[key] !== null);

  return (
    <div className="w-full flex flex-col bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
      {/* Header */}
      <div className="page-fit-band border-b border-slate-200 pb-3">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 ">{t.phase3Title}</h2>
        <p className="text-[11px] text-slate-700 mt-0.5">{t.eyePhase3Desc}</p>
      </div>

      {/* Test performance recap */}
      <div className="page-fit-band grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px] sm:text-xs">
        <div>
          <span className="text-slate-700 ">{t.colorDiscriminationLabel}:</span>{' '}
          <span className="font-bold text-blue-700 ">{colorPassed}/10</span>
        </div>
        <div>
          <span className="text-slate-700 ">{t.leftEyeLabel}:</span>{' '}
          <span className="font-bold text-blue-700 ">{leftScore}/5</span>
        </div>
        <div>
          <span className="text-slate-700 ">{t.rightEyeLabel}:</span>{' '}
          <span className="font-bold text-blue-700 ">{rightScore}/5</span>
        </div>
        <div>
          <span className="text-slate-700 ">{t.bothEyesLabel}:</span>{' '}
          <span className="font-bold text-blue-700 ">{bothScore}/5</span>
        </div>
      </div>

      {/* Keep questions in normal document flow so they remain reachable on short screens. */}
      <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-x-5 gap-y-3 content-start">
        {/* Question 1: Screen time dropdown */}
        <div className="space-y-1.5">
          <label
            htmlFor="eye-screen-time"
            className="flex items-center gap-2 text-xs sm:text-[13px] font-semibold text-slate-800 "
          >
            <MonitorSmartphone className="w-4 h-4 text-blue-700 shrink-0" />
            <span>
              1. {t.screenTimePrompt}
              <span className="text-blue-700 ml-1">*</span>
            </span>
          </label>
          <select
            id="eye-screen-time"
            value={screenTime ?? ''}
            onChange={(e) => onScreenTimeChange(e.target.value as ScreenTimeOption)}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors cursor-pointer"
          >
            <option value="" disabled>
              {isTamil ? '— தேர்ந்தெடுக்கவும் —' : '— Select an option —'}
            </option>
            {screenTimeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Questions 2-6: yes/no rows */}
        {yesNoRows.map((row, idx) => {
          const value = answers[row.key];
          const Icon = row.icon;
          return (
            <div key={row.key} className="space-y-1.5">
              <label className="flex items-start gap-2 text-xs sm:text-[13px] font-semibold text-slate-800 ">
                <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${row.tint}`} />
                <span>
                  {idx + 2}. {row.prompt}
                  <span className="text-blue-700 ml-1">*</span>
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onAnswerChange(row.key, true)}
                  className={`min-h-[40px] py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer touch-manipulation active:scale-[0.98] flex items-center justify-center gap-1.5 ${
 value === true
 ? `${row.activeTint} text-slate-900 font-bold`
 : 'bg-slate-50 border-slate-200 text-slate-700 '
 }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.yes}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAnswerChange(row.key, false)}
                  className={`min-h-[40px] py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer touch-manipulation active:scale-[0.98] flex items-center justify-center gap-1.5 ${
 value === false
 ? 'bg-blue-50 border-slate-500 text-slate-900 font-bold'
 : 'bg-slate-50 border-slate-200 text-slate-700 '
 }`}
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>{t.no}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="page-fit-band mt-3 pt-3 flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5 border-t border-slate-200 ">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto min-h-[40px] text-xs text-slate-700 hover:text-slate-900 flex items-center justify-center gap-1 cursor-pointer touch-manipulation"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t.backToReadingTest}</span>
        </button>

        <div className="flex flex-col sm:flex-row items-center gap-2.5">
          {!isComplete && (
            <span className="text-[11px] text-slate-600 order-last sm:order-first">
              {isTamil ? 'அனைத்துக் கேள்விகளுக்கும் பதிலளிக்கவும்.' : 'Please answer all questions to continue.'}
            </span>
          )}
          <button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting || !isComplete}
            className="w-full sm:w-auto min-h-[44px] flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm active:scale-[0.98] transition-all cursor-pointer touch-manipulation disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.aiConsulting}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{t.submitEyeAnalysis}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
