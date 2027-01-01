import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import type { Language } from '../types';

export type LanguageSaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const copy: Record<Language, Record<LanguageSaveStatus, string>> = {
  en: {
    idle: 'Language changes are saved automatically.',
    saving: 'Saving language…',
    saved: 'Language saved automatically.',
    error: 'Language could not be saved. Please try again.',
  },
  hi: {
    idle: 'भाषा अपने आप सहेजी जाएगी।',
    saving: 'भाषा सहेज रहे हैं…',
    saved: 'भाषा अपने आप सहेज ली गई।',
    error: 'भाषा नहीं सहेजी गई। फिर कोशिश करें।',
  },
  bho: {
    idle: 'भाषा अपने आप सहेजाइल जाई।',
    saving: 'भाषा सहेजल जा रहल बा…',
    saved: 'भाषा अपने आप सहेजा गइल।',
    error: 'भाषा ना सहेजाइल। फेर कोशिश करीं।',
  },
};

export function LanguageSaveFeedback({ language, status }: { language: Language; status: LanguageSaveStatus }) {
  return (
    <p role="status" aria-live="polite" className={`flex items-center gap-1.5 text-xs font-medium ${
      status === 'error' ? 'text-[#991B1B]' : status === 'saved' ? 'text-[#0A6C26]' : 'text-[#456A4C]'
    }`}>
      {status === 'saving' && <Loader2 aria-hidden="true" className="w-3.5 h-3.5 shrink-0 animate-spin" />}
      {status === 'saved' && <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />}
      {status === 'error' && <AlertCircle aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />}
      {copy[language][status]}
    </p>
  );
}
