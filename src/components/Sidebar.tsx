import React from 'react';
import {
  Bell,
  CloudSun,
  Droplets,
  FlaskConical,
  Home,
  MessageSquareText,
  ScanLine,
  Settings,
  Sparkles,
  Sprout,
  User,
  Users,
} from 'lucide-react';
import type { Language, NavRoute } from '../types';
import { KisanLogoMark } from './BrandIcons';

interface SidebarProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  language: Language;
  activeAlertCount: number;
}

const NAV_LABELS: Record<Language, Record<NavRoute, string>> = {
  en: {
    dashboard: 'Dashboard',
    chat: 'AI Farmer Chat',
    detect: 'Disease Screening',
    'crop-advisor': 'Crop Advisor',
    weather: 'Weather & Advisory',
    farm: 'My Farms & Crops',
    irrigation: 'Irrigation Advisor',
    soil: 'Soil & Fertilizer',
    alerts: 'Risk Alerts',
    experts: 'Help & Resources',
    profile: 'My Profile',
    settings: 'Settings',
  },
  hi: {
    dashboard: 'डैशबोर्ड',
    chat: 'किसान AI चैट',
    detect: 'रोग जांच',
    'crop-advisor': 'फसल सुझाव',
    weather: 'मौसम व सलाह',
    farm: 'मेरे खेत',
    irrigation: 'सिंचाई सलाह',
    soil: 'मृदा व उर्वरक',
    alerts: 'जोखिम अलर्ट',
    experts: 'सहायता व संसाधन',
    profile: 'मेरी प्रोफ़ाइल',
    settings: 'सेटिंग्स',
  },
  bho: {
    dashboard: 'डैशबोर्ड',
    chat: 'किसान AI बात',
    detect: 'रोग जाँच',
    'crop-advisor': 'फसल सुझाव',
    weather: 'मौसम आ सलाह',
    farm: 'हमार खेत',
    irrigation: 'पटवन सलाह',
    soil: 'माटी आ खाद',
    alerts: 'चेतावनी',
    experts: 'मदद आ संसाधन',
    profile: 'हमार प्रोफ़ाइल',
    settings: 'सेटिंग्स',
  },
};

const NAV_ITEMS: Array<{ route: NavRoute; icon: React.ComponentType<{ className?: string }> }> = [
  { route: 'dashboard', icon: Home },
  { route: 'chat', icon: MessageSquareText },
  { route: 'detect', icon: ScanLine },
  { route: 'crop-advisor', icon: Sparkles },
  { route: 'weather', icon: CloudSun },
  { route: 'farm', icon: Sprout },
  { route: 'irrigation', icon: Droplets },
  { route: 'soil', icon: FlaskConical },
  { route: 'alerts', icon: Bell },
  { route: 'experts', icon: Users },
  { route: 'profile', icon: User },
  { route: 'settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  language,
  activeAlertCount,
}) => {
  const labels = NAV_LABELS[language];

  return (
    <aside className="hidden lg:flex flex-col w-[248px] shrink-0 bg-gradient-to-b from-[#044A21] via-[#033F1C] to-[#023215] text-white h-full overflow-hidden select-none">
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <KisanLogoMark className="w-10 h-10 shrink-0" />
        <div className="leading-tight min-w-0">
          <div className="text-[19px] font-extrabold tracking-tight text-white truncate">
            Kisan-Copilot
          </div>
          <div className="text-[11px] font-medium text-[#BFE8B1] truncate">
            {language === 'en' ? 'Smart Farming Assistant' : 'स्मार्ट खेती सहायक'}
          </div>
        </div>
      </div>

      <div className="mx-5 h-px bg-white/12 mb-2" />

      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto pb-2" aria-label="Sidebar navigation">
        {NAV_ITEMS.map(({ route, icon: Icon }) => {
          const isActive = activeRoute === route;
          return (
            <button
              key={route}
              type="button"
              onClick={() => onNavigate(route)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13.5px] font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-[#C8F3A4] text-[#034620] shadow-md'
                  : 'text-[#EBF7E8] hover:bg-white/10'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-[#034620]' : 'text-[#A8DF9C]'}`} />
                <span className="truncate">{labels[route]}</span>
              </span>
              {route === 'alerts' && activeAlertCount > 0 && (
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold rounded-full tabular-nums ${
                    isActive ? 'bg-[#034620] text-white' : 'bg-[#DC2626] text-white'
                  }`}
                >
                  {activeAlertCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="relative mt-auto shrink-0">
        <div className="relative h-[120px] w-full overflow-hidden">
          <img
            src="/assets/images/sidebar_farm.png"
            alt="Green farm hills"
            className="w-full h-full object-cover object-bottom block opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#023215] via-[#023215]/30 to-[#022C14]/80" />
          <div className="absolute bottom-2.5 left-4 right-4 text-center">
            <p className="text-[11px] font-bold text-white drop-shadow-sm">
              {language === 'en' ? 'Grow Better Together' : 'साथ बढ़ें, समृद्ध किसान'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
