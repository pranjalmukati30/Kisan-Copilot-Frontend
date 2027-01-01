import type { Language } from '../types';
import { KisanLogoMark } from './BrandIcons';

export function WelcomeScreen({ language }: { language: Language }) {
  return (
    <div className="auth-safe min-h-[100dvh] flex items-center justify-center bg-gradient-to-b from-white via-[#F4FAF0] to-[#DCEFC9] px-6">
      <div className="flex flex-col items-center text-center splash-logo">
        <div className="w-24 h-24 rounded-[30px] bg-[#034620] flex items-center justify-center shadow-xl shadow-[#034620]/15">
          <KisanLogoMark className="w-16 h-16 animate-leaf-sway" />
        </div>
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-[#073318]">Kisan-Copilot</h1>
        <p className="mt-2 text-sm font-semibold text-[#43684C]">{language === 'en' ? 'Your farming companion' : language === 'bho' ? 'खेती में रउआ साथी' : 'खेती में आपका साथी'}</p>
        <div className="splash-track mt-8 h-1.5 w-28 rounded-full overflow-hidden bg-[#CDE6C3]" aria-hidden="true" />
        <p role="status" className="mt-3 text-xs text-[#43684C]">{language === 'en' ? 'Opening app…' : 'ऐप खुल रहा है…'}</p>
      </div>
    </div>
  );
}
