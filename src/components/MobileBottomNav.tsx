import React from 'react';
import { CloudSun, Home, MessageSquareText, ScanLine, Sprout } from 'lucide-react';
import type { Language, NavRoute } from '../types';

interface MobileBottomNavProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  language: Language;
}

const LABELS: Record<Language, Record<'home' | 'chat' | 'detect' | 'weather' | 'farm', string>> = {
  en: { home: 'Home', chat: 'AI Chat', detect: 'Detect', weather: 'Weather', farm: 'Farms' },
  hi: { home: 'होम', chat: 'AI चैट', detect: 'जांच', weather: 'मौसम', farm: 'खेत' },
  bho: { home: 'होम', chat: 'AI बात', detect: 'जाँच', weather: 'मौसम', farm: 'खेत' },
};

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeRoute,
  onNavigate,
  language,
}) => {
  const t = LABELS[language];
  const tabs: Array<{ route: NavRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { route: 'dashboard', label: t.home, icon: Home },
    { route: 'chat', label: t.chat, icon: MessageSquareText },
    { route: 'detect', label: t.detect, icon: ScanLine },
    { route: 'weather', label: t.weather, icon: CloudSun },
    { route: 'farm', label: t.farm, icon: Sprout },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="mobile-bottom-nav lg:hidden shrink-0 w-full z-40 bg-white border-t border-[#DCECD8] shadow-[0_-4px_16px_rgba(3,70,32,0.05)]"
    >
      <div className="grid grid-cols-5 h-[66px] w-full max-w-lg mx-auto">
        {tabs.map(({ route, label, icon: Icon }) => {
          const isActive = activeRoute === route;
          return (
            <button
              key={route}
              type="button"
              onClick={() => onNavigate(route)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] cursor-pointer ${
                isActive ? 'text-[#0A6C26]' : 'text-[#5C7263]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-0 h-[3px] w-8 rounded-b-full bg-[#0A6C26] transition-transform ${
                  isActive ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
              <div className={`px-3 py-1 rounded-full transition-all duration-200 ${isActive ? 'bg-[#DFF5D2] animate-tab-pop scale-105' : 'hover:bg-[#F2FAEC]'}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-[11px] leading-tight truncate max-w-full px-0.5 ${isActive ? 'font-bold text-[#075C22]' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
