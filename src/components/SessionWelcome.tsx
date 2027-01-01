import { useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { AuthUser } from '../types';
import { KisanLogoMark } from './BrandIcons';

export function SessionWelcome({ user, avatarSrc, isNew, onContinue }: {
  user: AuthUser; avatarSrc: string; isNew: boolean; onContinue: () => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(onContinue, 1800);
    return () => window.clearTimeout(timer);
  }, [onContinue]);
  const en = user.preferred_language === 'en';
  const name = user.profile?.full_name?.trim() || (en ? 'Farmer' : 'किसान');
  return (
    <div className="session-welcome auth-safe min-h-[100dvh] flex flex-col items-center justify-center px-5 py-8 text-center">
      <div className="w-full max-w-[400px]">
        <div className="flex items-center justify-center gap-2 text-[#034620] font-extrabold text-lg stagger-item stagger-1">
          <KisanLogoMark className="w-9 h-9" /> Kisan-Copilot
        </div>
        <div className="relative mx-auto mt-10 mb-7 w-32 h-32 welcome-portrait">
          <div className="absolute -inset-3 rounded-full border border-[#A8D7A0] welcome-ring" />
          <img src={avatarSrc} alt="" className="relative w-full h-full object-cover rounded-full border-4 border-white shadow-lg" />
          <span className="absolute bottom-0 right-0 rounded-full bg-[#08672B] text-white border-3 border-white p-1.5"><CheckCircle2 className="w-6 h-6" /></span>
        </div>
        <h1 className="text-[clamp(1.8rem,7vw,2.5rem)] font-extrabold leading-tight tracking-tight text-[#073318] stagger-item stagger-2">
          {en ? (isNew ? 'Welcome to Kisan-Copilot!' : 'Welcome back!') : (isNew ? 'किसान कोपायलट में स्वागत है!' : 'आपका फिर से स्वागत है!')}
        </h1>
        <p className="mt-3 text-xl font-bold text-[#0A6C26] break-words stagger-item stagger-3">{name}</p>
        <div className="mx-auto mt-8 h-1.5 w-32 overflow-hidden rounded-full bg-[#CDE6C3]"><div className="welcome-progress h-full bg-[#16802C] rounded-full" /></div>
        <p role="status" className="mt-3 text-sm text-[#43684C]">{en ? 'Opening your farm…' : 'आपका ऐप खुल रहा है…'}</p>
      </div>
    </div>
  );
}
