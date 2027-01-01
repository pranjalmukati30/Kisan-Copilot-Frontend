import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { api, setAuthTokens } from '../services/api';
import type { AuthUser, Language } from '../types';
import { LocationPicker } from './LocationPicker';
import { KisanLogoMark } from './BrandIcons';

interface OnboardingScreenProps {
  onboardingToken: string;
  verifiedPhoneMasked: string;
  initialLanguage: Language;
  onCompleted: (user: AuthUser) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onboardingToken,
  verifiedPhoneMasked,
  initialLanguage,
  onCompleted,
}) => {
  const [fullName, setFullName] = useState('');
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [location, setLocation] = useState({
    latitude: null as number | null,
    longitude: null as number | null,
    village_or_city: '',
    district: '',
    state: '',
    postal_code: '',
    country: 'India',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError(
        language === 'en'
          ? 'Please enter your full name (at least 2 characters).'
          : 'कृपया अपना पूरा नाम लिखें।'
      );
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.completeRegistration({
        onboarding_token: onboardingToken,
        full_name: fullName.trim(),
        preferred_language: language,
        latitude: location.latitude,
        longitude: location.longitude,
        village_or_city: location.village_or_city || null,
        district: location.district || null,
        state: location.state || null,
        postal_code: location.postal_code || null,
        country: location.country || 'India',
      });
      setAuthTokens(res.access_token, res.csrf_token);
      onCompleted(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete registration.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-safe min-h-[100dvh] w-full bg-gradient-to-b from-[#FFFFFF] via-[#F4FAF0] to-[#DCEFC9] flex items-center justify-center px-4 py-8">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-3xl bg-white border border-[#DCECD8] shadow-xl p-6 sm:p-8 space-y-5 animate-page-enter"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#034620] flex items-center justify-center shrink-0">
            <KisanLogoMark className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#073318] leading-tight">
              {language === 'en' ? 'Welcome to Kisan-Copilot' : 'Kisan-Copilot में आपका स्वागत है'}
            </h1>
            <p className="text-xs font-semibold text-[#16802C] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Verified mobile: {verifiedPhoneMasked}</span>
            </p>
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-xl bg-[#FEF2F2] border border-[#F5C6C6] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]">
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="onboard-name" className="block text-sm font-bold text-[#0C2D17]">
            {language === 'en' ? 'Full Name *' : 'पूरा नाम *'}
          </label>
          <input
            id="onboard-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={language === 'en' ? 'e.g., Ramesh Kumar' : 'जैसे: रमेश कुमार'}
            className="w-full rounded-xl border border-[#C6E0C1] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#16802C]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-bold text-[#0C2D17]">
            {language === 'en' ? 'Preferred Language *' : 'पसंदीदा भाषा *'}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिंदी' },
                { code: 'bho', label: 'भोजपुरी' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`rounded-xl border-2 py-2.5 text-sm font-bold transition cursor-pointer ${
                  language === opt.code
                    ? 'bg-[#EEF8E8] border-[#16802C] text-[#073B17]'
                    : 'bg-[#F8FAF7] border-[#DCECD8] text-[#2B5235]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#F5FAF2] border border-[#DCECD8] p-4 space-y-2">
          <h2 className="text-sm font-bold text-[#0C2D17]">
            {language === 'en' ? 'Your Location (Optional)' : 'आपका स्थान (वैकल्पिक)'}
          </h2>
          <LocationPicker language={language} value={location} onChange={setLocation} />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#034620] hover:bg-[#065728] text-white font-bold text-base shadow-lg transition cursor-pointer disabled:opacity-60"
        >
          {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
          <span>{language === 'en' ? 'Finish & Open Dashboard' : 'आगे बढ़ें और डैशबोर्ड खोलें'}</span>
        </button>
      </form>
    </div>
  );
};
