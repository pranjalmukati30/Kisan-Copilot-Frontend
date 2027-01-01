import React, { useEffect, useState } from 'react';
import { CloudRain, Droplets, Loader2, RefreshCw, Sparkles, Wind } from 'lucide-react';
import { api, ApiError } from '../services/api';
import type { Farm, Language, WeatherData } from '../types';
import { WeatherIcon } from '../components/BrandIcons';

interface WeatherViewProps {
  language: Language;
  activeFarm: Farm | null;
  onAskAI: (prompt: string) => void;
}

export const WeatherView: React.FC<WeatherViewProps> = ({ language, activeFarm, onAskAI }) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const farmLocated = activeFarm?.lat != null && activeFarm?.lon != null;
  const loadWeather = async () => {
    setLoading(true);
    setError(null);
    setWeather(null);
    try {
      const data = activeFarm && farmLocated
        ? await api.getWeatherForFarm(activeFarm.id)
        : await api.getWeatherForecast();
      setWeather(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.getLocalized(language) : (language === 'en' ? 'Weather unavailable. Please refresh.' : 'मौसम उपलब्ध नहीं है। फिर कोशिश करें।'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFarm?.id, activeFarm?.lat, activeFarm?.lon]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#073318]">
            {language === 'en' ? 'Weather & Advisory' : 'मौसम और कृषि सलाह'}
          </h1>
          <p className="text-sm text-[#43684C]">
            {language === 'en'
              ? 'Plan farm activities around local weather conditions.'
              : 'स्थानीय मौसम के अनुसार खेती के काम तय करें।'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadWeather()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#C6E0C1] bg-white px-3.5 py-2 text-xs font-bold text-[#0C4F1F] cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{language === 'en' ? 'Refresh' : 'रिफ्रेश'}</span>
        </button>
      </div>

      {loading && !weather && (
        <div className="rounded-2xl border border-[#DCECD8] bg-white p-10 text-center text-sm text-[#43684C] flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#16802C]" />
          <span>{language === 'en' ? 'Loading live forecast...' : 'मौसम की जानकारी आ रही है...'}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-[#F5C6C6] bg-[#FEF2F2] p-5 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {weather && (
        <>
          {weather.is_stale && <div role="status" className="rounded-xl bg-[#FFF4D7] border border-[#E8C77F] px-4 py-3 text-sm text-[#6D460C] font-semibold">{language === 'en' ? 'Old weather data — live update unavailable. Refresh before making farming decisions.' : 'पुरानी मौसम जानकारी — अभी अपडेट नहीं हुआ। खेती का फैसला करने से पहले फिर अपडेट करें।'}</div>}
          <section className="rounded-2xl bg-gradient-to-b from-[#0A6CE0] via-[#1C8AF5] to-[#5BB4FF] text-white p-6 shadow-md space-y-4">
            {activeFarm && !farmLocated && <p className="rounded-lg bg-white/20 p-2 text-sm font-semibold">{language === 'en' ? 'Your farm location is not set. This is the weather for your saved profile location, not necessarily your farm.' : 'खेत का स्थान नहीं चुना है। यह आपके सहेजे स्थान का मौसम है, जरूरी नहीं कि खेत का हो।'}</p>}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">
                {activeFarm && farmLocated ? activeFarm.name : (language === 'en' ? 'Saved Location Weather' : 'सहेजे स्थान का मौसम')}
              </h2>
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                {language === 'en' ? 'Updated' : 'अपडेट'} {new Date(weather.fetched_at).toLocaleString(language === 'en' ? 'en-IN' : 'hi-IN', {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="flex items-center gap-4">
                <WeatherIcon type={weather.current.icon} className="w-20 h-20 shrink-0" />
                <div>
                  <div className="text-5xl font-extrabold tabular-nums">
                    {weather.current.temp_c != null ? `${weather.current.temp_c}°C` : '—'}
                  </div>
                  <div className="text-base font-semibold">
                    {language === 'en' ? weather.current.condition_en : weather.current.condition_hi}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:border-l sm:border-white/30 sm:pl-6 text-sm">
                <div>
                  <div className="text-white/80 text-xs flex items-center gap-1"><Droplets className="w-3.5 h-3.5" /> {language === 'en' ? 'Humidity' : 'नमी'}</div>
                  <div className="font-bold tabular-nums">{weather.current.humidity_pct ?? '—'}%</div>
                </div>
                <div>
                  <div className="text-white/80 text-xs flex items-center gap-1"><Wind className="w-3.5 h-3.5" /> {language === 'en' ? 'Wind' : 'हवा'}</div>
                  <div className="font-bold tabular-nums">{weather.current.wind_kmh ?? '—'} km/h</div>
                </div>
                <div>
                  <div className="text-white/80 text-xs flex items-center gap-1"><CloudRain className="w-3.5 h-3.5" /> {language === 'en' ? 'Rain' : 'बारिश'}</div>
                  <div className="font-bold tabular-nums">{weather.current.precipitation_mm ?? '—'} mm</div>
                </div>
                <div>
                  <div className="text-white/80 text-xs">{language === 'en' ? 'Water evaporation (ET₀)' : 'पानी का वाष्पीकरण (ET₀)'}</div>
                  <div className="font-bold tabular-nums">{weather.current.et0_mm_today ?? '—'} mm</div>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs space-y-3">
            <h2 className="text-lg font-extrabold text-[#0C2D17]">
              {language === 'en' ? '7-Day Forecast' : '7 दिन का पूर्वानुमान'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {weather.daily.map((d) => (
                <div key={d.date} className="rounded-2xl border border-[#E4EDE1] bg-[#F8FAF7] p-3 text-center space-y-1">
                  <div className="text-xs font-bold text-[#2E4F37]">{new Date(d.date+'T12:00:00').toLocaleDateString(language === 'en' ? 'en-IN' : 'hi-IN',{weekday:'short',day:'numeric',month:'short'})}</div>
                  <WeatherIcon type={d.icon} className="w-10 h-10 mx-auto" />
                  <div className="text-sm font-extrabold tabular-nums text-[#0C2D17]">
                    {d.temp_max_c ?? '—'}° / {d.temp_min_c ?? '—'}°
                  </div>
                  <div className="text-[11px] text-[#3B668D] tabular-nums">
                    {language === 'en' ? 'Rain' : 'बारिश'}: {d.precipitation_mm ?? '—'} mm
                  </div>
                  {d.precipitation_prob_pct != null && <div className="text-xs font-semibold text-[#174D76]">{language === 'en' ? 'Rain chance' : 'बारिश की संभावना'} {d.precipitation_prob_pct}%</div>}
                </div>
              ))}
            </div>
          </section>

          <div className="flex justify-center">
            <button
              type="button"
              disabled={weather.is_stale}
              onClick={() =>
                onAskAI(
                  `Current weather is ${weather.current.temp_c}°C, ${weather.current.humidity_pct}% humidity, ${weather.current.wind_kmh} km/h wind, ${weather.current.precipitation_mm} mm rain. What farm tasks should I prioritize today?`
                )
              }
              className="inline-flex items-center gap-2 rounded-full bg-[#0D7326] px-6 py-3 text-sm font-bold text-white shadow-md cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{language === 'en' ? 'Ask Kisan AI about today’s weather' : 'आज के मौसम पर AI से सलाह लें'}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};
