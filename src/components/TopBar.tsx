import React from 'react';
import { Bell, Menu, Sprout } from 'lucide-react';
import type { Farm, Language, NavRoute } from '../types';
import { KisanLogoMark } from './BrandIcons';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  language: Language;
  avatarSrc: string;
  farms: Farm[];
  activeFarm: Farm | null;
  onSelectFarm: (farmId: string) => void;
  simpleMode: boolean;
  onToggleSimpleMode: () => void;
  activeAlertCount: number;
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  language,
  avatarSrc,
  farms,
  activeFarm,
  onSelectFarm,
  simpleMode,
  onToggleSimpleMode,
  activeAlertCount,
  activeRoute,
  onNavigate,
  onOpenMobileMenu,
}) => {
  return (
    <header className="app-header shrink-0 z-30 w-full bg-[#F8FBF6] border-b border-[#DCECD8] px-3.5 sm:px-5 lg:px-7">
      <div className="flex items-center justify-between gap-2.5 w-full max-w-[1380px] header-content mx-auto">
        {/* Left: Menu button ALWAYS visible on mobile + Kisan-Copilot brand */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white border border-[#DCECD8] text-[#034620] hover:bg-[#EAF7E2] active:scale-90 transition-all duration-150 shrink-0 cursor-pointer shadow-2xs"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex lg:hidden items-center gap-1.5 min-w-0 cursor-pointer active:scale-[0.97] transition"
          >
            <KisanLogoMark className="w-8 h-8 shrink-0 animate-leaf-sway" />
            <span className="text-[clamp(0.87rem,4.25vw,1.125rem)] font-extrabold text-[#034620] truncate">
              Kisan-Copilot
            </span>
          </button>

          {/* Desktop farm selector */}
          <div className="hidden lg:flex items-center gap-1.5 bg-white border border-[#DCECD8] rounded-full px-3.5 py-1.5 shadow-2xs transition hover:border-[#9AD88E]">
            <Sprout className="w-4 h-4 text-[#16802C] shrink-0" />
            {farms.length > 0 ? (
              <select
                aria-label="Select active farm"
                value={activeFarm?.id || ''}
                onChange={(e) => onSelectFarm(e.target.value)}
                className="bg-transparent text-sm font-semibold text-[#0C2D17] focus:outline-none cursor-pointer pr-1"
              >
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.area_acres.toFixed(1)} ac)
                  </option>
                ))}
              </select>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('farm')}
                className="text-sm font-semibold text-[#0A6C26] hover:underline cursor-pointer"
              >
                {language === 'en' ? '+ Add First Farm' : '+ पहला खेत जोड़ें'}
              </button>
            )}
          </div>
        </div>

        {/* Right: Clean & spacious */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleSimpleMode}
            className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer whitespace-nowrap shrink-0 active:scale-95 ${
              simpleMode
                ? 'bg-[#EAF7E2] border-[#9AD88E] text-[#034620]'
                : 'bg-white border-[#DCECD8] text-[#214B2D]'
            }`}
          >
            {simpleMode
              ? language === 'en' ? 'Simple' : 'सरल'
              : language === 'en' ? 'Detailed' : 'विस्तृत'}
          </button>

          <div className="hidden sm:block">
            <PWAInstallButton variant="compact" />
          </div>

          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            aria-label={`Risk alerts (${activeAlertCount} unread)`}
            className="relative w-11 h-11 rounded-full bg-white border border-[#DCECD8] flex items-center justify-center text-[#0C2D17] hover:bg-[#EAF7E2] active:scale-90 transition-all duration-150 cursor-pointer shrink-0 shadow-2xs"
          >
            <Bell className={`w-4.5 h-4.5 ${activeAlertCount > 0 ? 'animate-bell-ring' : ''}`} />
            {activeAlertCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center tabular-nums border-2 border-[#F5FAF2] animate-pulse-soft">
                {activeAlertCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Open profile"
            className={`w-11 h-11 rounded-full overflow-hidden border-2 shadow-xs active:scale-90 transition-all duration-150 cursor-pointer shrink-0 bg-[#EAF7E2] ${
              activeRoute === 'profile' ? 'border-[#0A6C26] ring-2 ring-[#C8F3A4]' : 'border-[#B9E2AD]'
            }`}
          >
            <img
              src={avatarSrc}
              alt="Profile"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </div>
    </header>
  );
};
