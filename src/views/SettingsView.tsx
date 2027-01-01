import React from 'react';
import { Globe, Settings, Smartphone, Sparkles, User } from 'lucide-react';
import type { Language, NavRoute } from '../types';
import { LanguageSaveFeedback, type LanguageSaveStatus } from '../components/LanguageSaveStatus';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface SettingsViewProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  languageSaveStatus: LanguageSaveStatus;
  simpleMode: boolean;
  onToggleSimpleMode: () => void;
  onNavigate: (route: NavRoute) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  language,
  onChangeLanguage,
  languageSaveStatus,
  simpleMode,
  onToggleSimpleMode,
  onNavigate,
}) => {
  return (
    <div className="space-y-4 sm:space-y-5 max-w-3xl">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[#E1F5D6] border border-[#C3E9B2] flex items-center justify-center text-[#16802C] shrink-0">
          <Settings className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#073318]">
            {language === 'en' ? 'Settings & Preferences' : 'सेटिंग्स और भाषा'}
          </h1>
          <p className="text-sm text-[#43684C]">
            {language === 'en'
              ? 'Manage your language, display mode, and app preferences.'
              : 'अपनी भाषा, देखने का मोड और ऐप सेटिंग्स बदलें।'}
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs space-y-3">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0C2D17]">
          <Globe className="w-5 h-5 text-[#16802C]" />
          <span>{language === 'en' ? 'Preferred Language' : 'पसंदीदा भाषा'}</span>
        </h2>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
          {(
            [
              { code: 'en', label: 'English', sub: 'International' },
              { code: 'hi', label: 'हिंदी', sub: 'Hindi' },
              { code: 'bho', label: 'भोजपुरी', sub: 'Bhojpuri' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => onChangeLanguage(opt.code)}
              disabled={languageSaveStatus === 'saving'}
              aria-pressed={language === opt.code}
              className={`min-h-[60px] rounded-xl border-2 p-2 sm:p-3 text-left min-w-0 cursor-pointer ${
                language === opt.code
                  ? 'bg-[#EEF8E8] border-[#16802C] text-[#073B17]'
                  : 'bg-[#F8FAF7] border-[#DCECD8] text-[#2B5235]'
              }`}
            >
              <div className="text-base font-bold">{opt.label}</div>
              <div className="text-[10px] sm:text-xs text-[#4C6D55] break-words">{opt.sub}</div>
            </button>
          ))}
        </div>
        <LanguageSaveFeedback language={language} status={languageSaveStatus} />
      </section>

      <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs flex flex-wrap sm:flex-nowrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0C2D17]">
            <Sparkles className="w-5 h-5 text-[#16802C]" />
            <span>{language === 'en' ? 'Display Density' : 'देखने का मोड'}</span>
          </h2>
          <p className="text-xs text-[#4C6D55]">Switch between simplified large controls and detailed layout.</p>
        </div>
        <button
          type="button"
          onClick={onToggleSimpleMode}
          className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
            simpleMode ? 'bg-[#0A6C26] text-white' : 'bg-[#EAF7E2] text-[#0C4F1F]'
          }`}
        >
          {simpleMode ? 'Simple Mode On' : 'Detailed Mode'}
        </button>
      </section>

      <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs flex flex-wrap sm:flex-nowrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <User className="w-5 h-5 text-[#16802C]" />
          <span className="text-sm font-semibold text-[#0C2D17]">
            {language === 'en' ? 'Edit Profile, Avatar & Account' : 'प्रोफ़ाइल, फोटो और खाता प्रबंधन'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="rounded-xl bg-[#0A6C26] px-4 py-2 text-xs font-bold text-white cursor-pointer"
        >
          {language === 'en' ? 'Open Profile' : 'प्रोफ़ाइल खोलें'}
        </button>
      </section>

      <section className="rounded-2xl border border-[#CBE6C0] bg-gradient-to-r from-[#EEF8E8] to-[#E2F3D6] p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#083B18]">
            <Smartphone className="w-5 h-5 text-[#16802C]" />
            <span>{language === 'en' ? 'Install Kisan-Copilot App' : 'Kisan-Copilot ऐप इंस्टॉल करें'}</span>
          </h2>
          <p className="text-xs text-[#355A3E] mt-1">Add to your home screen for quick mobile access.</p>
        </div>
        <PWAInstallButton variant="card" />
      </section>
    </div>
  );
};
