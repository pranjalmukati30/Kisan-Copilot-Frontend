import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  CloudSun,
  Droplets,
  FlaskConical,
  Home,
  Loader2,
  MessageSquareText,
  ScanLine,
  Settings,
  Sparkles,
  Sprout,
  User,
  Users,
  X,
} from 'lucide-react';
import { api, onSessionExpired, setAuthTokens, tryRefreshSession } from './services/api';
import type { AuthUser, DashboardData, Farm, Language, NavRoute } from './types';
import { WelcomeScreen } from './components/WelcomeScreen';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { KisanLogoMark } from './components/BrandIcons';
import { useProfileAvatar } from './hooks/useProfileAvatar';
import { SessionWelcome } from './components/SessionWelcome';
import { DashboardView } from './views/DashboardView';
import type { LanguageSaveStatus } from './components/LanguageSaveStatus';

// Lazy-load secondary views so the initial mobile bundle loads fast
const ChatView = lazy(() => import('./views/ChatView').then((m) => ({ default: m.ChatView })));
const DiseaseDetectionView = lazy(() =>
  import('./views/DiseaseDetectionView').then((m) => ({ default: m.DiseaseDetectionView }))
);
const CropAdvisorView = lazy(() =>
  import('./views/CropAdvisorView').then((m) => ({ default: m.CropAdvisorView }))
);
const WeatherView = lazy(() =>
  import('./views/WeatherView').then((m) => ({ default: m.WeatherView }))
);
const RiskAlertsView = lazy(() =>
  import('./views/RiskAlertsView').then((m) => ({ default: m.RiskAlertsView }))
);
const ExpertHelpView = lazy(() =>
  import('./views/ExpertHelpView').then((m) => ({ default: m.ExpertHelpView }))
);
const MyFarmView = lazy(() =>
  import('./views/MyFarmView').then((m) => ({ default: m.MyFarmView }))
);
const IrrigationView = lazy(() =>
  import('./views/IrrigationView').then((m) => ({ default: m.IrrigationView }))
);
const SoilView = lazy(() => import('./views/SoilView').then((m) => ({ default: m.SoilView })));
const ProfileView = lazy(() =>
  import('./views/ProfileView').then((m) => ({ default: m.ProfileView }))
);
const SettingsView = lazy(() =>
  import('./views/SettingsView').then((m) => ({ default: m.SettingsView }))
);

const PREFS_KEY = 'kisan_copilot_ui_prefs_v2';

type AuthStage = 'checking' | 'auth' | 'onboarding' | 'session-welcome' | 'authenticated';

function loadUiPrefs(): { language?: Language; simpleMode?: boolean } {
  try {
    return JSON.parse(window.localStorage.getItem(PREFS_KEY) || '{}');
  } catch {
    return {};
  }
}

export default function App() {
  const prefs = loadUiPrefs();
  const [stage, setStage] = useState<AuthStage>('checking');
  const [user, setUser] = useState<AuthUser | null>(null);
  const avatarSrc = useProfileAvatar(user);
  const [isNewUser, setIsNewUser] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  const [onboardingState, setOnboardingState] = useState<{ token: string; maskedPhone: string } | null>(null);

  const [language, setLanguage] = useState<Language>(prefs.language || 'en');
  const [languageSaveStatus, setLanguageSaveStatus] = useState<LanguageSaveStatus>('idle');
  const languageRequest = useRef({ generation: 0, busy: false });
  const [simpleMode, setSimpleMode] = useState<boolean>(prefs.simpleMode ?? true);
  const [activeRoute, setActiveRoute] = useState<NavRoute>('dashboard');
  useEffect(() => { mainRef.current?.scrollTo({ top: 0, behavior: 'instant' }); }, [activeRoute]);
  const [navHistory, setNavHistory] = useState<NavRoute[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [farms, setFarms] = useState<Farm[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [dashLoading, setDashLoading] = useState(false);
  const [dataError, setDataError] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [pendingChatPrompt, setPendingChatPrompt] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify({ language, simpleMode }));
    } catch {
      // ignore
    }
  }, [language, simpleMode]);

  const resetToAuth = useCallback(() => {
    languageRequest.current.generation += 1;
    languageRequest.current.busy = false;
    setLanguageSaveStatus('idle');
    setAuthTokens(null, null);
    setUser(null);
    setFarms([]);
    setDashboard(null);
    setUnreadAlerts(0);
    setNavHistory([]);
    setActiveRoute('dashboard');
    setStage('auth');
  }, []);

  useEffect(() => {
    onSessionExpired(resetToAuth);
    return () => onSessionExpired(null);
  }, [resetToAuth]);

  const finishWelcome = useCallback(() => setStage('authenticated'), []);

  useEffect(() => {
    let mounted = true;
    let timer: ReturnType<typeof setTimeout>;
    const minimumSplash = new Promise<void>((resolve) => { timer = setTimeout(resolve, 900); });
    Promise.all([tryRefreshSession(), minimumSplash])
      .then(([res]) => {
        if (!mounted) return;
        if (res?.user) {
          setUser(res.user);
          setLanguage(res.user.preferred_language);
          setStage('authenticated');
        } else {
          setStage('auth');
        }
      })
      .catch(() => {
        if (mounted) setStage('auth');
      });
    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, []);

  const refreshAppData = useCallback(async () => {
    if (!user) return;
    setDashLoading(true);
    setDataError(false);
    try {
      const [farmResult, dashResult] = await Promise.allSettled([api.listFarms(), api.getDashboard()]);
      if (farmResult.status === 'fulfilled') setFarms(farmResult.value);
      if (dashResult.status === 'fulfilled') {
        setDashboard(dashResult.value);
        setUnreadAlerts(dashResult.value.unread_alerts_count);
      }
      setDataError(farmResult.status === 'rejected' || dashResult.status === 'rejected');
    } finally { setDashLoading(false); }
  }, [user]);

  useEffect(() => {
    if (stage === 'authenticated' && user) {
      void refreshAppData();
    }
  }, [stage, user, refreshAppData]);

  const activeFarm = farms.find((f) => f.is_active) || farms[0] || null;

  const handleLanguageChange = async (nextLang: Language) => {
    if (!user || stage !== 'authenticated' || languageRequest.current.busy || nextLang === language) return;
    const previous = user.preferred_language;
    const generation = ++languageRequest.current.generation;
    languageRequest.current.busy = true;
    setLanguage(nextLang);
    setLanguageSaveStatus('saving');
    try {
      const updated = await api.updateProfile({ preferred_language: nextLang });
      if (generation !== languageRequest.current.generation) return;
      if (updated.preferred_language !== nextLang) throw new Error('Language was not saved');
      // Only merge the language: don't overwrite a newer avatar or other profile fields.
      setUser((current) => current?.id === user.id
        ? { ...current, preferred_language: updated.preferred_language }
        : current);
      setLanguageSaveStatus('saved');
    } catch {
      if (generation !== languageRequest.current.generation) return;
      setLanguage(previous);
      setLanguageSaveStatus('error');
    } finally {
      if (generation === languageRequest.current.generation) languageRequest.current.busy = false;
    }
  };

  const handleSelectFarm = async (farmId: string) => {
    await api.setActiveFarm(farmId);
    await refreshAppData();
  };

  const handleNavigate = (route: NavRoute) => {
    if (route !== activeRoute) {
      setNavHistory((prev) => [...prev.slice(-15), activeRoute]);
      setActiveRoute(route);
      if (typeof window !== 'undefined') {
        window.history.pushState({ route }, '', `#${route}`);
      }
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleGoBack = useCallback(() => {
    setNavHistory((prev) => {
      if (prev.length === 0) {
        setActiveRoute('dashboard');
        return [];
      }
      const next = [...prev];
      const previousRoute = next.pop()!;
      setActiveRoute(previousRoute);
      return next;
    });
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      const stateRoute = (e.state as { route?: NavRoute } | null)?.route;
      if (stateRoute) {
        setActiveRoute(stateRoute);
        setNavHistory((prev) => prev.slice(0, -1));
      } else {
        setActiveRoute('dashboard');
        setNavHistory([]);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleAskAI = (prompt: string) => {
    setPendingChatPrompt(prompt);
    handleNavigate('chat');
  };

  if (stage === 'checking') {
    return <WelcomeScreen language={language} />;
  }

  if (stage === 'auth') {
    return (
      <>
        <AuthScreen
          language={language}
          onChangeLanguage={setLanguage}
          onAuthenticated={(authUser) => {
            setUser(authUser);
            setLanguage(authUser.preferred_language);
            setIsNewUser(false);
            setStage('session-welcome');
          }}
          onOnboardingRequired={(token, maskedPhone) => {
            setOnboardingState({ token, maskedPhone });
            setStage('onboarding');
          }}
        />
        <OfflineIndicator language={language} />
      </>
    );
  }

  if (stage === 'onboarding' && onboardingState) {
    return (
      <>
        <OnboardingScreen
          onboardingToken={onboardingState.token}
          verifiedPhoneMasked={onboardingState.maskedPhone}
          initialLanguage={language}
          onCompleted={(newUser) => {
            setUser(newUser);
            setLanguage(newUser.preferred_language);
            setOnboardingState(null);
            setIsNewUser(true);
            setStage('session-welcome');
            setActiveRoute('dashboard');
          }}
        />
        <OfflineIndicator language={language} />
      </>
    );
  }

  if (stage === 'session-welcome' && user) {
    return <SessionWelcome user={user} avatarSrc={avatarSrc} isNew={isNewUser} onContinue={finishWelcome} />;
  }

  const drawerItems: Array<{ route: NavRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { route: 'dashboard', label: language === 'en' ? 'Dashboard' : 'डैशबोर्ड', icon: Home },
    { route: 'chat', label: language === 'en' ? 'AI Farmer Chat' : language === 'hi' ? 'किसान AI चैट' : 'किसान AI बात', icon: MessageSquareText },
    { route: 'detect', label: language === 'en' ? 'Disease Screening' : language === 'hi' ? 'रोग जांच' : 'रोग जाँच', icon: ScanLine },
    { route: 'crop-advisor', label: language === 'en' ? 'Crop Advisor' : 'फसल सुझाव', icon: Sparkles },
    { route: 'weather', label: language === 'en' ? 'Weather & Advisory' : language === 'hi' ? 'मौसम व सलाह' : 'मौसम आ सलाह', icon: CloudSun },
    { route: 'farm', label: language === 'en' ? 'My Farms & Crops' : language === 'hi' ? 'मेरे खेत' : 'हमार खेत', icon: Sprout },
    { route: 'irrigation', label: language === 'en' ? 'Irrigation Advisor' : language === 'hi' ? 'सिंचाई सलाह' : 'पटवन सलाह', icon: Droplets },
    { route: 'soil', label: language === 'en' ? 'Soil & Fertilizer' : language === 'hi' ? 'मृदा व उर्वरक' : 'माटी आ खाद', icon: FlaskConical },
    { route: 'alerts', label: language === 'en' ? 'Risk Alerts' : language === 'hi' ? 'जोखिम अलर्ट' : 'चेतावनी', icon: Bell },
    { route: 'experts', label: language === 'en' ? 'Help & Resources' : language === 'hi' ? 'सहायता व संसाधन' : 'मदद आ संसाधन', icon: Users },
    { route: 'profile', label: language === 'en' ? 'My Profile' : language === 'hi' ? 'मेरी प्रोफ़ाइल' : 'हमार प्रोफ़ाइल', icon: User },
    { route: 'settings', label: language === 'en' ? 'Settings' : 'सेटिंग्स', icon: Settings },
  ];

  const routeFallback = (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="w-7 h-7 animate-spin text-[#0A6C26]" />
    </div>
  );

  return (
    <div className="app-shell w-full flex bg-[#F5FAF2] text-[#0C2D17]">
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        language={language}
        activeAlertCount={unreadAlerts}
      />

      {/* Smoothly animated Mobile Drawer (stays mounted for both OPEN and CLOSE animations!) */}
      <div
        className={`lg:hidden fixed inset-0 z-50 flex transition-opacity duration-300 ease-out ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
      >
        <div
          className="fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-300"
          onClick={() => setMobileMenuOpen(false)}
        />
        <aside
          className={`relative z-10 w-[278px] max-w-[84vw] bg-gradient-to-b from-[#044A21] to-[#023215] text-white h-full flex flex-col shadow-2xl pt-safe pb-safe transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <KisanLogoMark className="w-9 h-9 animate-leaf-sway" />
              <div className="font-extrabold text-base">Kisan-Copilot</div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="w-9.5 h-9.5 rounded-xl flex items-center justify-center hover:bg-white/10 active:scale-90 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {drawerItems.map(({ route, label, icon: Icon }) => {
              const isActive = activeRoute === route;
              return (
                <button
                  key={route}
                  type="button"
                  onClick={() => handleNavigate(route)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                    isActive ? 'bg-[#C8F3A4] text-[#034620] shadow-sm' : 'text-[#EBF7E8] hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="truncate">{label}</span>
                  </span>
                  {route === 'alerts' && unreadAlerts > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#DC2626] text-white">
                      {unreadAlerts}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        <TopBar
          language={language}
          avatarSrc={avatarSrc}
          farms={farms}
          activeFarm={activeFarm}
          onSelectFarm={handleSelectFarm}
          simpleMode={simpleMode}
          onToggleSimpleMode={() => setSimpleMode((v) => !v)}
          activeAlertCount={unreadAlerts}
          activeRoute={activeRoute}
          onNavigate={handleNavigate}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main
          ref={mainRef}
          className={`app-main flex-1 min-h-0 min-w-0 flex flex-col w-full max-w-[1380px] mx-auto px-3 sm:px-5 lg:px-7 ${activeRoute === 'chat' ? 'chat-main overflow-hidden py-2.5' : 'overflow-y-auto pt-3 pb-5 lg:pb-6'}`}
        >
          {/* Back button placed cleanly BELOW the navbar on all sub-pages */}
          {activeRoute !== 'dashboard' && activeRoute !== 'chat' && (
            <div className="mb-3 shrink-0 animate-fade-in">
              <button
                type="button"
                onClick={handleGoBack}
                className="group inline-flex items-center gap-1.5 rounded-full bg-white border border-[#DCECD8] px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#073B17] shadow-2xs hover:bg-[#EAF7E2] hover:border-[#9AD88E] active:scale-95 transition-all duration-150 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
                <span>{language === 'en' ? 'Back' : language === 'hi' ? 'वापस' : 'पीछे'}</span>
              </button>
            </div>
          )}

          <div key={activeRoute} className={`animate-page-enter flex-1 flex flex-col min-w-0 ${activeRoute === 'chat' ? 'min-h-0' : 'shrink-0'}`}>
            <Suspense fallback={routeFallback}>
              {activeRoute === 'dashboard' && (
                <DashboardView
                  language={language}
                  data={dashboard}
                  user={user}
                  avatarSrc={avatarSrc}
                  loading={dashLoading}
                  dataError={dataError}
                  onRefresh={refreshAppData}
                  simpleMode={simpleMode}
                  onNavigate={handleNavigate}
                  onQuickAsk={handleAskAI}
                />
              )}
              {activeRoute === 'chat' && (
                <ChatView
                  language={language}
                  activeFarm={activeFarm}
                  pendingPrompt={pendingChatPrompt}
                  onConsumePendingPrompt={() => setPendingChatPrompt(null)}
                />
              )}
              {activeRoute === 'detect' && (
                <DiseaseDetectionView
                  language={language}
                  activeFarm={activeFarm}
                  onAskAI={handleAskAI}
                />
              )}
              {activeRoute === 'crop-advisor' && (
                <CropAdvisorView language={language} activeFarm={activeFarm} />
              )}
              {activeRoute === 'weather' && (
                <WeatherView language={language} activeFarm={activeFarm} onAskAI={handleAskAI} />
              )}
              {activeRoute === 'farm' && (
                <MyFarmView
                  language={language}
                  farms={farms}
                  activeFarm={activeFarm}
                  onFarmsChanged={refreshAppData}
                  profile={user?.profile || null}
                />
              )}
              {activeRoute === 'irrigation' && (
                <IrrigationView language={language} activeFarm={activeFarm} />
              )}
              {activeRoute === 'soil' && (
                <SoilView language={language} activeFarm={activeFarm} />
              )}
              {activeRoute === 'alerts' && (
                <RiskAlertsView language={language} onUnreadChanged={setUnreadAlerts} />
              )}
              {activeRoute === 'experts' && <ExpertHelpView language={language} />}
              {activeRoute === 'profile' && user && (
                <ProfileView
                  language={language}
                  user={user}
                  avatarSrc={avatarSrc}
                  onUserUpdated={(updated) => setUser((current) => current?.id === updated.id
                    ? { ...updated, preferred_language: current.preferred_language }
                    : current)}
                  onChangeLanguage={handleLanguageChange}
                  languageSaveStatus={languageSaveStatus}
                  onLoggedOut={resetToAuth}
                />
              )}
              {activeRoute === 'settings' && (
                <SettingsView
                  language={language}
                  onChangeLanguage={handleLanguageChange}
                  languageSaveStatus={languageSaveStatus}
                  simpleMode={simpleMode}
                  onToggleSimpleMode={() => setSimpleMode((v) => !v)}
                  onNavigate={handleNavigate}
                />
              )}
            </Suspense>
          </div>

          {activeRoute !== 'chat' && (
            <footer className="hidden lg:flex mt-6 pt-5 pb-3 border-t border-[#DCECD8] flex-col items-center gap-1.5 text-center">
              <div className="inline-flex items-center gap-2">
                <KisanLogoMark className="w-6 h-6 animate-leaf-sway" />
                <span className="text-base font-extrabold tracking-tight text-[#073318]">
                  Kisan-Copilot
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-[#43684C]">
                {language === 'en' ? 'Smart Farming, Happy Farmer' : 'स्मार्ट खेती, समृद्ध किसान'}
              </p>
            </footer>
          )}
        </main>

        <MobileBottomNav activeRoute={activeRoute} onNavigate={handleNavigate} language={language} />
      </div>

      <OfflineIndicator language={language} />
    </div>
  );
}
