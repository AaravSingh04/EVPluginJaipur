import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Info,
  X,
} from 'lucide-react';
import { EdgeCaseType, Language } from '../types';
import { Translations } from '../i18n/translations';

interface ErrorRecoveryModalProps {
  edgeCase: EdgeCaseType;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onPrimaryAction: (edgeCase: EdgeCaseType) => void;
  onSecondaryAction: (edgeCase: EdgeCaseType) => void;
}

export const ErrorRecoveryModal: React.FC<ErrorRecoveryModalProps> = ({
  edgeCase,
  lang,
  t,
  onClose,
  onPrimaryAction,
  onSecondaryAction,
}) => {
  const copy = t.edgeCases[edgeCase];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      className="fixed inset-0 z-[550] flex items-end justify-center bg-[#252C29]/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="animate-sheet-up max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E8E1] sm:hidden" />

        <div className="flex items-start justify-between gap-3 border-b border-[#E5E8E1] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFF0EE] text-[#C83F39]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-semibold tracking-wider text-[#777F78] uppercase">
                {lang === 'hi' ? 'आसान समाधान सहायता' : 'Guided Recovery'}
              </span>
              <h2 className="text-base font-semibold text-[#252C29]">{copy.title}</h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#777F78] hover:bg-[#F5F5EF]"
            aria-label={t.common.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-2xl border border-[#E5E8E1] bg-[#F5F5EF] p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#252C29] uppercase">
              <Info className="h-3.5 w-3.5 text-[#252C29]" />
              <span>{lang === 'hi' ? '1. क्या हुआ?' : '1. What happened?'}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#252C29]">{copy.whatHappened}</p>
          </div>

          <div className="rounded-2xl border border-[#E5E8E1] bg-white p-3.5">
            <div className="text-[11px] font-semibold tracking-wide text-[#777F78] uppercase">
              {lang === 'hi' ? '2. यह क्यों हुआ?' : '2. Why it happened?'}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#777F78]">{copy.whyHappened}</p>
          </div>

          <div className="rounded-2xl border border-[#245C43]/25 bg-[#E8F1EA]/70 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#245C43] uppercase">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{lang === 'hi' ? '3. अब आप क्या कर सकते हैं?' : '3. What you can do next'}</span>
            </div>
            <ul className="mt-2 space-y-1.5">
              {copy.nextSteps.map((step, i) => (
                <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-[#252C29]">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#245C43]" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onPrimaryAction(edgeCase)}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#245C43] text-xs font-semibold text-white hover:bg-[#3A7959] active:scale-[0.99]"
          >
            <span>{copy.primaryAction}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onSecondaryAction(edgeCase)}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-[#E5E8E1] bg-white text-xs font-semibold text-[#252C29] hover:bg-[#F5F5EF]"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{copy.secondaryAction}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
