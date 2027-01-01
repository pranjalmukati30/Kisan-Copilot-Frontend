import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  CloudRain,
  Droplets,
  MapPin,
  MessageSquareText,
  Send,
  Sprout,
  Wind,
} from 'lucide-react';
import type { AuthUser, DashboardData, Language, NavRoute } from '../types';
import { KisanRobot } from '../components/KisanRobot';
import { WeatherIcon } from '../components/BrandIcons';

interface DashboardViewProps {
  language: Language;
  data: DashboardData | null;
  user: AuthUser | null;
  avatarSrc: string;
  loading: boolean;
  dataError: boolean;
  onRefresh: () => Promise<void>;
  simpleMode: boolean;
  onNavigate: (route: NavRoute) => void;
  onQuickAsk: (question: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  language,
  data,
  user,
  avatarSrc,
  loading, dataError, onRefresh, simpleMode,
  onNavigate,
  onQuickAsk,
}) => {
  const [miniPrompt, setMiniPrompt] = useState('');

  const handleMiniSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = miniPrompt.trim();
    if (!trimmed) {
      onNavigate('chat');
      return;
    }
    setMiniPrompt('');
    onQuickAsk(trimmed);
  };

  const farmerName = user?.profile?.full_name?.trim() || data?.farmer_name?.trim() || (language === 'en' ? 'Kisan Bhai' : 'किसान भाई');
  const weather = data?.weather?.current;
  const activeFarm = data?.active_farm;
  const activeCrops = data?.active_crops || [];
  const pendingTasks = data?.pending_tasks || [];
  const recentAlerts = data?.recent_alerts || [];
  const recentReports = data?.recent_disease_reports || [];
  const farmLocated = activeFarm?.lat != null && activeFarm?.lon != null;
  const profileLocation = [user?.profile?.village_or_city, user?.profile?.district, user?.profile?.state]
    .filter(Boolean).filter((item, i, items) => items.indexOf(item) === i).slice(0, 2).join(', ');
  const weatherLocation = farmLocated
    ? (activeFarm?.location_label || activeFarm?.name)
    : (profileLocation || (language === 'en' ? 'Saved profile location' : 'सहेजा हुआ स्थान'));
  const usingFallback = !!activeFarm && !farmLocated;

  return (
    <div className="space-y-3.5 sm:space-y-4 w-full">
      {/* Greeting Hero Banner — preserves Tripti's visual identity */}
      <section className="stagger-item stagger-1 relative overflow-hidden rounded-2xl border border-[#CBE6C0] bg-gradient-to-r from-[#DCEFC7] via-[#EBF6DB] to-[#CFE9B8] shadow-xs card-interactive">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3.5 px-4 py-3.5 sm:px-6 sm:py-4 relative z-10">
          <div className="flex items-center gap-3.5 sm:gap-5 w-full sm:w-auto">
            <div className="w-[72px] h-[72px] sm:w-[84px] sm:h-[84px] rounded-2xl overflow-hidden border-2 border-white/80 shadow-md shrink-0 bg-[#E6F4D8]">
              <img
                src={avatarSrc}
                alt="Profile picture"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-[clamp(1.25rem,4.5vw,1.75rem)] font-extrabold tracking-tight text-[#073318] leading-tight">
                {language === 'en'
                  ? `Namaste, ${farmerName}!`
                  : language === 'hi'
                    ? `नमस्ते, ${farmerName}!`
                    : `प्रणाम, ${farmerName}!`}
              </h1>
              <p className="text-xs sm:text-sm font-medium text-[#2A5334] mt-0.5">
                {activeFarm
                  ? `${activeFarm.name} · ${activeFarm.area_acres.toFixed(2)} acres · ${activeFarm.active_crops_count} active crop(s)`
                  : language === 'en'
                    ? 'Add your first farm to unlock live weather, crop & irrigation insights.'
                    : 'लाइव मौसम, फसल और सिंचाई सलाह के लिए अपना पहला खेत जोड़ें।'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('farm')}
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#065728] px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-[#04411E] transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>{activeFarm ? (language === 'en' ? 'My Farm Details' : 'मेरा खेत') : (language === 'en' ? 'Add First Farm' : 'पहला खेत जोड़ें')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {loading && !data && (
        <div className="rounded-2xl border border-[#DCECD8] bg-white p-8 text-center text-sm font-medium text-[#43684C]">
          {language === 'en' ? 'Loading your farm dashboard...' : 'डैशबोर्ड लोड हो रहा है...'}
        </div>
      )}

      {dataError && <div role="alert" className="rounded-xl border border-[#EAC879] bg-[#FFF4D7] text-[#6D460C] p-3 text-sm flex items-center justify-between gap-2"><span>{language === 'en' ? 'Some farm data could not load. Displayed data may be old or incomplete.' : 'कुछ जानकारी नहीं मिल सकी। दिख रही जानकारी पुरानी या अधूरी हो सकती है।'}</span><button type="button" onClick={() => void onRefresh()} className="shrink-0 underline font-bold">{language === 'en' ? 'Retry' : 'फिर कोशिश करें'}</button></div>}
      {simpleMode && <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {([
          ['weather', CloudRain, 'Weather', 'मौसम देखें'],
          ['detect', Camera, 'Check crop photo', 'फसल की फोटो जांचें'],
          ['chat', MessageSquareText, 'Ask Kisan AI', 'सवाल पूछें'],
          ['farm', Sprout, 'My farm', 'मेरा खेत'],
        ] as const).map(([route, Icon, en, hi]) => <button key={route} type="button" onClick={() => onNavigate(route)} className="rounded-2xl bg-white border border-[#DCECD8] p-3 flex items-center gap-2.5 min-h-[58px] text-left shadow-xs font-bold text-xs sm:text-sm text-[#0C3B1A]"><span className="rounded-xl bg-[#E8F5DF] p-2 shrink-0"><Icon className="w-5 h-5 text-[#16802C]"/></span><span>{language === 'en' ? en : hi}</span></button>)}
      </section>}
      {/* Weather + Farm Summary */}
      <div className="stagger-item stagger-2 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section className="weather-tile lg:col-span-6 rounded-[24px] border border-[#C5DBEE] p-4 sm:p-5 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex justify-between items-start gap-3">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-extrabold text-[#153F5F]">
                  {language === 'en' ? "Today's Weather" : 'आज का मौसम'}
                </h2>
                <div className="mt-1 flex items-start gap-1 text-xs font-medium text-[#28536F]">
                  <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span className="break-words">{weatherLocation}</span>
                </div>
              </div>
              <button type="button" onClick={() => onNavigate('weather')} aria-label={language === 'en' ? 'Open weather forecast' : 'मौसम पूर्वानुमान'} className="rounded-full w-11 h-11 bg-white/80 border border-white flex justify-center items-center text-[#174D76] shrink-0 active:scale-90 transition"><ArrowRight className="w-5 h-5" /></button>
            </div>
            {usingFallback && weather && <p className="mt-2 text-xs font-semibold text-[#28536F]">{language === 'en' ? 'Farm location not set. Showing your saved location instead.' : 'खेत का स्थान नहीं चुना है। आपके सहेजे स्थान का मौसम दिख रहा है।'}</p>}
            {data?.weather?.is_stale && <p role="status" className="mt-2 p-2 rounded-lg bg-[#FFF1C9] text-[#6D460C] text-xs font-bold">{language === 'en' ? 'Old weather data — refresh forecast.' : 'पुरानी मौसम जानकारी — फिर अपडेट करें।'}</p>}
            {weather ? (
              <>
                <div className="flex items-center gap-4 mt-4 mb-5">
                  <WeatherIcon type={weather.icon} className="w-[70px] h-[70px] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[clamp(2.5rem,10vw,3.75rem)] font-extrabold text-[#123956] tracking-tight leading-none tabular-nums">
                      {weather.temp_c != null ? `${weather.temp_c}°` : '—'}<span className="text-lg align-top font-semibold">C</span>
                    </div>
                    <p className="text-sm font-semibold text-[#28536F] mt-1">{language === 'en' ? weather.condition_en : weather.condition_hi}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { Icon: Droplets, value: weather.humidity_pct, unit: '%', label: language === 'en' ? 'Humidity' : 'नमी' },
                    { Icon: Wind, value: weather.wind_kmh, unit: ' km/h', label: language === 'en' ? 'Wind' : 'हवा' },
                    { Icon: CloudRain, value: weather.precipitation_mm, unit: ' mm', label: language === 'en' ? 'Rain' : 'बारिश' },
                  ].map(({ Icon, value, unit, label }) => (
                    <div key={label} className="rounded-2xl bg-white/65 border border-white/80 px-2 py-2.5 min-w-0 flex flex-col gap-1 items-start">
                      <Icon className="w-4 h-4 text-[#2478A6]" />
                      <span className="text-[11px] font-medium text-[#28536F]">{label}</span>
                      <span className="text-xs sm:text-sm font-extrabold tabular-nums text-[#123956] break-words">{value == null ? '—' : `${value}${unit}`}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <p className="py-6 text-sm text-[#28536F]">{language === 'en' ? 'Add a farm or set your profile location to see local weather.' : 'मौसम देखने के लिए अपना स्थान जोड़ें।'}</p>}
          </div>
          <button type="button" onClick={() => onNavigate('weather')} className="relative z-10 mt-3 w-full flex items-center justify-center gap-2 text-sm font-bold text-[#174D76] rounded-xl bg-white/70 min-h-[44px] active:scale-[.98] transition">
            {language === 'en' ? 'View 7-day forecast' : '7 दिन का पूर्वानुमान'} <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        {/* Active Crops Summary (no fake health scores!) */}
        <section className="card-interactive lg:col-span-6 rounded-2xl border border-[#DCECD8] bg-white p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h2 className="flex items-center gap-2 text-base sm:text-lg font-bold text-[#0C2D17]">
              <Sprout className="w-5 h-5 text-[#1CA134]" />
              <span>{language === 'en' ? 'Active Crops' : 'सक्रिय फसलें'} ({data ? activeCrops.length : '—'})</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('farm')}
              className="text-xs font-semibold text-[#0A6C26] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{language === 'en' ? 'Manage' : 'प्रबंधित करें'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {activeCrops.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center rounded-xl bg-[#F6FBF3] border border-dashed border-[#BBDAB4] p-5 text-center">
              <p className="text-sm font-semibold text-[#234A2D]">
                {!data ? (language === 'en' ? 'Crop information unavailable.' : 'फसल की जानकारी उपलब्ध नहीं है।') : language === 'en' ? 'No crops added yet.' : 'अभी कोई फसल नहीं जोड़ी गई है।'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('farm')}
                className="mt-2.5 rounded-xl bg-[#0A6C26] px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                {language === 'en' ? 'Add Crop' : 'फसल जोड़ें'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeCrops.slice(0, 4).map((c) => (
                <div key={c.id} className="rounded-xl border border-[#E4EFE1] bg-[#FAFDF8] p-3">
                  <div className="font-bold text-sm text-[#0C2D17] capitalize">{c.crop}</div>
                  <div className="text-xs text-[#4C6D55]">{c.growth_stage || 'Stage not set'}</div>
                  <div className="text-[11px] text-[#5B7762] mt-1">Sown: {c.sowing_date}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Alerts + Tasks */}
      <div className="stagger-item stagger-3 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-6 rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#0C2D17]">
              <AlertTriangle className="w-5 h-5 text-[#D97706]" />
              <span>{language === 'en' ? 'Recent Alerts' : 'हालिया अलर्ट'}</span>
            </h2>
            <button onClick={() => onNavigate('alerts')} className="text-xs font-semibold text-[#0A6C26] hover:underline cursor-pointer">
              {language === 'en' ? 'View all' : 'सभी देखें'} ({data?.unread_alerts_count ?? 0})
            </button>
          </div>
          {recentAlerts.length === 0 ? (
            <p className="text-xs text-[#54725B] py-3">
              {!data ? (language === 'en' ? 'Alert information unavailable.' : 'चेतावनी की जानकारी उपलब्ध नहीं है।') : language === 'en' ? 'No active alerts right now.' : 'अभी कोई सक्रिय अलर्ट नहीं है।'}
            </p>
          ) : (
            <div className="space-y-2">
              {recentAlerts.map((a) => (
                <div key={a.id} className="rounded-xl bg-[#FFFBEB] border border-[#F2E0A2] p-3">
                  <div className="text-sm font-bold text-[#78350F]">{language === 'en' ? a.title_en : a.title_hi}</div>
                  <div className="text-xs text-[#451A03] mt-0.5">{language === 'en' ? a.message_en : a.message_hi}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-6 rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#0C2D17]">
              <CheckCircle2 className="w-5 h-5 text-[#16802C]" />
              <span>{language === 'en' ? 'Pending Tasks' : 'आगामी कार्य'}</span>
            </h2>
            <button onClick={() => onNavigate('farm')} className="text-xs font-semibold text-[#0A6C26] hover:underline cursor-pointer">
              {language === 'en' ? 'Manage tasks' : 'प्रबंधित करें'}
            </button>
          </div>
          {pendingTasks.length === 0 ? (
            <p className="text-xs text-[#54725B] py-3">
              {language === 'en' ? 'No pending farm tasks. Add tasks from My Farm.' : 'कोई लंबित कार्य नहीं है।'}
            </p>
          ) : (
            <ul className="space-y-2">
              {pendingTasks.map((tk) => (
                <li key={tk.id} className="rounded-xl bg-[#F5FAF2] border border-[#DCECD8] px-3 py-2 flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#0C2D17] truncate">{tk.title}</span>
                  {tk.due_date && <span className="text-[11px] font-semibold text-[#C26700] shrink-0">{tk.due_date}</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Quick Tools Row */}
      <div className="stagger-item stagger-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-4 rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs flex flex-col justify-between">
          <h2 className="text-base font-bold text-[#0C2D17] mb-2">
            {language === 'en' ? 'Disease Check' : 'रोग जांच'}
          </h2>
          <div className="rounded-xl border-2 border-dashed border-[#BBDAB4] bg-[#F6FBF3] p-4 text-center">
            <Camera className="w-6 h-6 text-[#1B76C5] mx-auto mb-1.5" />
            <p className="text-xs text-[#3F6348] mb-2.5">
              {recentReports.length > 0
                ? `${recentReports.length} recent scan(s) saved.`
                : language === 'en'
                  ? 'Upload a clear leaf photo for screening.'
                  : 'जांच के लिए पत्ती की साफ फोटो अपलोड करें।'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('detect')}
              className="w-full rounded-xl bg-[#0A6C26] px-3 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {language === 'en' ? 'Open Disease Check' : 'फोटो जांचें'}
            </button>
          </div>
        </section>

        <section className="lg:col-span-4 rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs flex flex-col justify-between">
          <h2 className="text-base font-bold text-[#0C2D17] mb-2">
            {language === 'en' ? 'Crop & Irrigation Tools' : 'फसल व सिंचाई उपकरण'}
          </h2>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('crop-advisor')}
              className="w-full rounded-xl bg-[#EEF8E8] border border-[#C6E0C1] px-3.5 py-2.5 text-sm font-bold text-[#0A6C26] text-left flex justify-between items-center cursor-pointer"
            >
              <span>{language === 'en' ? 'Crop Recommendation (ML)' : 'फसल सुझाव (ML)'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('irrigation')}
              className="w-full rounded-xl bg-[#EBF4FD] border border-[#B7D4F0] px-3.5 py-2.5 text-sm font-bold text-[#0C3558] text-left flex justify-between items-center cursor-pointer"
            >
              <span>{language === 'en' ? 'Irrigation Advisor' : 'सिंचाई सलाहकार'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        <section className="lg:col-span-4 rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-bold text-[#0C2D17]">{language === 'en' ? 'Kisan Assistant' : 'किसान सहायक'}</h2>
            <MessageSquareText className="w-4 h-4 text-[#16802C]" />
          </div>
          <div className="flex items-center gap-2.5 my-1">
            <KisanRobot className="w-14 h-14" interactive greeting />
            <div className="rounded-xl bg-[#EEF8E8] px-3 py-2 text-xs font-semibold text-[#174824]">
              {language === 'en' ? 'Ask me about crops, weather, or soil.' : 'फसल, मौसम या मिट्टी के बारे में पूछें।'}
            </div>
          </div>
          <form onSubmit={handleMiniSubmit} className="mt-2 flex items-center gap-1.5">
            <input
              type="text"
              value={miniPrompt}
              onChange={(e) => setMiniPrompt(e.target.value)}
              placeholder={language === 'en' ? 'Ask anything...' : 'कुछ भी पूछें...'}
              className="flex-1 min-w-0 rounded-xl border border-[#D0E4CA] bg-[#F8FCF6] px-3 py-2 text-xs focus:outline-none focus:border-[#16802C]"
            />
            <button
              type="submit"
              aria-label="Send prompt"
              className="w-9 h-9 rounded-xl bg-[#0A6C26] text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
