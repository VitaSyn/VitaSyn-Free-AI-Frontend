import React, { useEffect } from 'react';
import { ClipboardList, X, Play, Lightbulb, Timer, Eye as EyeIcon, ListChecks } from 'lucide-react';
import { useThemeLanguage } from '../../context/ThemeLanguageContext';

interface PreInstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStart: () => void;
}

/**
 * Pre-Instructions modal card shown before the eye test begins.
 * Pressing OK acknowledges the instructions and opens the colour test.
 */
export const PreInstructionsModal: React.FC<PreInstructionsModalProps> = ({ isOpen, onClose, onStart }) => {
  const { t, language } = useThemeLanguage();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Enter') onStart();
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose, onStart]);

  if (!isOpen) return null;

  const highlights = [
    { icon: Timer, text: language === 'ta' ? 'வண்ண பரிசோதனை: 10 நிலைகள், ஒவ்வொன்றுக்கும் 10 வினாடி நேரம்' : 'Colour test: 10 stages, 10 seconds each' },
    { icon: EyeIcon, text: language === 'ta' ? 'வாசிப்பு பரிசோதனை: இடது கண், வலது கண், இரு கண்களும்' : 'Reading test: Left eye, Right eye, Both eyes' },
    { icon: ListChecks, text: language === 'ta' ? 'ஒவ்வொரு கண் பரிசோதனையிலும் 5 வாக்கிய அளவு நிலைகள்' : 'Each eye test has 5 word-size stages' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-blue-600/70 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pre-instructions-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92dvh] overflow-y-auto rounded-2xl bg-white border border-blue-400/40 shadow-2xl shadow-blue-500/10 animate-[scaleIn_0.22s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative p-5 sm:p-6 pb-4 rounded-t-2xl bg-gradient-to-br from-blue-500/10 to-blue-500/10 border-b border-slate-200 ">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 hover:bg-slate-100/70 transition-colors cursor-pointer touch-manipulation"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-3">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-blue-500/20 text-blue-700 flex items-center justify-center shrink-0">
              <ClipboardList className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="pr-8">
              <h2
                id="pre-instructions-title"
                className="text-lg sm:text-xl font-bold text-slate-900 "
              >
                {t.preTestTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                {t.preTestSubtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Highlighted key points */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {highlights.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-start gap-2 p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/25 text-[11px] sm:text-xs font-semibold text-blue-700 "
              >
                <Icon className="w-4 h-4 shrink-0 mt-px text-blue-700 " />
                <span className="leading-snug">{text}</span>
              </div>
            ))}
          </div>

          {/* Full instruction list — two columns so all 8 points stay visible at once */}
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {t.preTestInstructions.map((instruction, idx) => (
              <li
                key={instruction}
                className="flex items-start gap-2.5 p-2.5 sm:p-3 rounded-xl bg-slate-50 border border-slate-200 "
              >
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-px">
                  {idx + 1}
                </span>
                <span className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  {instruction}
                </span>
              </li>
            ))}
          </ul>

          {/* Tip */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-400/10 border border-blue-400/25">
            <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-blue-700 " />
            <p className="text-[11px] sm:text-xs text-blue-700 leading-relaxed">
              {language === 'ta'
                ? 'சரியான முடிவுக்கு: உலர் கண், முழு விதிப்பு வள்ளம், மற்றும் உங்கள் சாதாரண உடல் நிலையில் இருக்கவும்.'
                : 'For an accurate result: use a dry, well-lit room and test while you are rested.'}
            </p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-5 sm:p-6 pt-0 flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="sm:w-auto min-h-[44px] flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer touch-manipulation active:scale-[0.98]"
          >
            {t.preTestSkipBtn}
          </button>
          <button
            type="button"
            onClick={onStart}
            autoFocus
            className="min-h-[44px] flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm transition-all cursor-pointer touch-manipulation active:scale-[0.98]"
          >
            <Play className="w-4 h-4" />
            <span>OK — {t.preTestStartBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
