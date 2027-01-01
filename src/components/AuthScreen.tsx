import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, Smartphone, ShieldCheck } from 'lucide-react';
import { api, setAuthTokens } from '../services/api';
import type { AuthUser, Language } from '../types';
import { KisanLogoMark } from './BrandIcons';

declare global {
  interface Window {
    phoneEmailListener?: (userObj: { user_json_url?: string }) => void;
  }
}

interface AuthScreenProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onAuthenticated: (user: AuthUser) => void;
  onOnboardingRequired: (onboardingToken: string, maskedPhone: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  language,
  onChangeLanguage,
  onAuthenticated,
  onOnboardingRequired,
}) => {
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientId, setClientId] = useState('');
  const [scriptUrl, setScriptUrl] = useState('https://www.phone.email/sign_in_button_v1.js');
  const [txnNonce, setTxnNonce] = useState<string | null>(null);
  const [configMissing, setConfigMissing] = useState(false);
  const widgetContainerRef = useRef<HTMLDivElement>(null);

  const initTransaction = async (previousError?: string) => {
    setLoading(true);
    setError(previousError || null);
    setConfigMissing(false);
    try {
      const start = await api.startPhoneAuth();
      setClientId(start.client_id);
      setScriptUrl(start.provider_script_url);
      setTxnNonce(start.nonce);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to start login right now.';
      setError(msg);
      if (msg.includes('PHONE_EMAIL_CLIENT_ID')) {
        setConfigMissing(true);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void initTransaction();
  }, []);

  useEffect(() => {
    window.phoneEmailListener = async (userObj) => {
      const url = userObj?.user_json_url;
      if (!url) {
        setError(
          language === 'en'
            ? 'Verification could not be completed. Please try again.'
            : 'सत्यापन पूरा नहीं हो सका। कृपया पुनः प्रयास करें।'
        );
        return;
      }
      setVerifying(true);
      setError(null);
      try {
        const res = await api.verifyPhoneAuth(url, txnNonce || undefined);
        if (res.status === 'authenticated') {
          setAuthTokens(res.access_token, res.csrf_token);
          onAuthenticated(res.user);
        } else {
          onOnboardingRequired(res.onboarding_token, res.verified_phone_masked);
        }
      } catch (err) {
        void initTransaction(err instanceof Error ? err.message : 'Sign-in failed. Please retry.');
      } finally {
        setVerifying(false);
      }
    };

    return () => {
      delete window.phoneEmailListener;
    };
  }, [language, onAuthenticated, onOnboardingRequired, txnNonce]);

  useEffect(() => {
    if (loading || !clientId || !txnNonce || !widgetContainerRef.current) return;
    const container = widgetContainerRef.current;
    container.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.className = 'pe_signin_button';
    wrapper.setAttribute('data-client-id', clientId);

    const script = document.createElement('script');
    script.src = scriptUrl;
    script.async = true;
    script.onerror = () => setError(language === 'en' ? 'Could not load phone verification. Check your connection and try again.' : 'फोन सत्यापन लोड नहीं हुआ। फिर कोशिश करें।');
    wrapper.appendChild(script);
    container.appendChild(wrapper);
    return () => { container.replaceChildren(); };
  }, [clientId, scriptUrl, txnNonce, loading]);

  return (
    <div className="auth-safe min-h-[100dvh] w-full bg-gradient-to-b from-[#FFFFFF] via-[#F4FAF0] to-[#DCEFC9] flex items-center justify-center px-4 py-6">
      <div className="w-full max-w-[420px] rounded-3xl bg-white border border-[#DCECD8] shadow-xl p-6 sm:p-7 space-y-6 animate-page-enter">
        {/* Compact Brand Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#034620] flex items-center justify-center shrink-0">
              <KisanLogoMark className="w-7 h-7" />
            </div>
            <span className="text-lg font-extrabold text-[#073318]">Kisan-Copilot</span>
          </div>
          <select
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as Language)}
            aria-label="Language"
            className="rounded-xl border border-[#DCECD8] bg-[#F5FAF2] px-2.5 py-1 text-xs font-semibold text-[#0C2D17] cursor-pointer"
          >
            <option value="en">English</option>
            <option value="hi">हिंदी</option>
            <option value="bho">भोजपुरी</option>
          </select>
        </div>

        {/* Clean Title */}
        <div className="space-y-2 text-center pt-1">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EAF7E2] border border-[#C3E9B2] flex items-center justify-center text-[#0A6C26]">
            <Smartphone className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#073318]">
            {language === 'en'
              ? 'Sign in with your phone'
              : language === 'hi'
                ? 'मोबाइल से लॉगिन करें'
                : 'मोबाइल से लॉगिन करीं'}
          </h1>
          <p className="text-sm text-[#43684C]">
            {language === 'en'
              ? 'Verify your mobile number to sign in or create your account.'
              : language === 'hi'
                ? 'OTP से लॉगिन करने के लिए अपना मोबाइल नंबर सत्यापित करें।'
                : 'OTP से लॉगिन करे खातिर मोबाइल नंबर डालीं।'}
          </p>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 py-4 text-sm font-medium text-[#3C6447]">
            <Loader2 className="w-5 h-5 animate-spin text-[#16802C]" />
            <span>{language === 'en' ? 'Loading...' : 'लोड हो रहा है...'}</span>
          </div>
        )}

        {verifying && (
          <div className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#EEF8E8] text-sm font-semibold text-[#0A6C26]">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>{language === 'en' ? 'Signing you in...' : 'लॉगिन हो रहा है...'}</span>
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-xl bg-[#FEF2F2] border border-[#F5C6C6] p-3 text-xs text-[#991B1B] space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            {configMissing && (
              <p className="text-[11px] text-[#7F1D1D]">
                Add <code>PHONE_EMAIL_CLIENT_ID</code> in <code>backend/.env</code> and restart the backend.
              </p>
            )}
            <button
              type="button"
              onClick={() => void initTransaction()}
              className="rounded-lg bg-white border border-[#F0BDBD] px-3 py-1 text-xs font-bold text-[#991B1B] cursor-pointer"
            >
              {language === 'en' ? 'Try Again' : 'पुनः प्रयास करें'}
            </button>
          </div>
        )}

        {!loading && clientId && (
          <div className="flex flex-col items-center justify-center py-2">
            <div className="w-full rounded-2xl border border-[#DCECD8] bg-[#F5FAF2] p-4 text-center space-y-3">
              <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#034620]"><ShieldCheck className="w-5 h-5" /> {language === 'en' ? 'Secure phone verification' : 'सुरक्षित फोन सत्यापन'}</div>
              <div ref={widgetContainerRef} className={`min-h-[48px] flex items-center justify-center ${verifying ? 'pointer-events-none opacity-50' : ''}`} />
              <p className="text-xs leading-relaxed text-[#43684C]">{language === 'en' ? 'Enter your number and OTP in the Phone.Email verification window. You’ll return here automatically.' : 'Phone.Email की सुरक्षित विंडो में नंबर और OTP डालें। फिर आप ऐप में वापस आएँगे।'}</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
