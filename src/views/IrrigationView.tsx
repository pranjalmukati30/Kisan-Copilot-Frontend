import React, { useEffect, useState } from 'react';
import { Droplets, History, Info, Loader2 } from 'lucide-react';
import { api, ApiError } from '../services/api';
import type { Farm, Language } from '../types';

interface IrrigationViewProps {
  language: Language;
  activeFarm: Farm | null;
}

export const IrrigationView: React.FC<IrrigationViewProps> = ({ language, activeFarm }) => {
  const [form, setForm] = useState({
    crop: activeFarm?.crops[0]?.crop || '',
    growth_stage: activeFarm?.crops[0]?.growth_stage || '',
    area_acres: activeFarm ? String(activeFarm.area_acres) : '',
    irrigation_method: activeFarm?.irrigation_method || '',
    pump_flow_lph: activeFarm?.pump_flow_lph ? String(activeFarm.pump_flow_lph) : '',
    et0_mm_day: '',
    effective_rainfall_mm: '',
    last_irrigation_date: activeFarm?.crops[0]?.last_irrigation_date || '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [history, setHistory] = useState<Array<Record<string, unknown>>>([]);
  const [error, setError] = useState<string | null>(null);
  const [weatherDerived, setWeatherDerived] = useState(false);
  const en = language === 'en';

  useEffect(() => {
    api.getIrrigationHistory().then((h) => setHistory(h.items)).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setWeatherDerived(false);
    try {
      let et0 = form.et0_mm_day.trim() === '' ? null : Number(form.et0_mm_day);
      let rain = form.effective_rainfall_mm.trim() === '' ? null : Number(form.effective_rainfall_mm);
      if (!form.crop.trim() || !form.growth_stage || !form.irrigation_method || !Number.isFinite(Number(form.area_acres)) || Number(form.area_acres) <= 0) {
        throw new Error(en ? 'Choose the crop, actual stage, irrigation method and area first.' : 'पहले फसल, उसकी अवस्था, पानी देने का तरीका और खेत का क्षेत्रफल भरें।');
      }
      const needsWeather = et0 === null || rain === null;
      if (needsWeather) {
        if (!activeFarm || activeFarm.lat == null || activeFarm.lon == null) throw new Error(en ? 'Select your farm location or enter measured ET₀ and effective rain (0 only when known).' : 'खेत का स्थान चुनें या ET₀ और प्रभावी बारिश के वास्तविक मान भरें (शून्य केवल पता होने पर)।');
        const weather = await api.getWeatherForFarm(activeFarm.id);
        if (weather.is_stale) throw new Error(en ? 'Weather is outdated. Refresh weather or enter measured values.' : 'मौसम पुराना है। मौसम अपडेट करें या वास्तविक मान भरें।');
        const today = weather.daily?.[0];
        if (et0 === null) et0 = today?.et0_mm ?? weather.current.et0_mm_today ?? null;
        if (rain === null && today?.precipitation_mm != null) rain = today.precipitation_mm * 0.75;
        if (et0 === null || rain === null) throw new Error(en ? 'Weather is missing a required measurement. Please enter actual values.' : 'मौसम की जरूरी जानकारी नहीं मिली। वास्तविक मान भरें।');
        setWeatherDerived(true);
      }
      if (!Number.isFinite(et0) || !Number.isFinite(rain) || et0! < 0 || et0! > 30 || rain! < 0 || rain! > 500) throw new Error(en ? 'Check the measured weather values.' : 'मौसम के मान जांचें।');
      const cropNames: Record<string,string> = {"गेहूँ":"wheat","गेहूं":"wheat","टमाटर":"tomato","आलू":"potato","मक्का":"maize"};
      const payload: Record<string, unknown> = {
        farm_id: activeFarm?.id || null,
        crop: cropNames[form.crop.trim()] || form.crop.trim(),
        growth_stage: form.growth_stage || null,
        area_acres: form.area_acres ? Number(form.area_acres) : null,
        irrigation_method: form.irrigation_method || null,
        pump_flow_lph: form.pump_flow_lph ? Number(form.pump_flow_lph) : null,
        et0_mm_day: et0,
        effective_rainfall_mm: rain,
        last_irrigation_date: form.last_irrigation_date || null,
      };
      const res = await api.recommendIrrigation(payload);
      setResult(res);
      api.getIrrigationHistory().then(h => setHistory(h.items)).catch(() => {});
    } catch (err) {
      setError(err instanceof ApiError ? err.getLocalized(language) : err instanceof Error ? err.message : (en ? 'Failed to calculate irrigation advice.' : 'सिंचाई गणना नहीं हो सकी।'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[#E1F1FB] border border-[#B7D4F0] flex items-center justify-center text-[#1B76C5] shrink-0">
          <Droplets className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#073318]">
            {language === 'en' ? 'Irrigation Advisor' : 'सिंचाई सलाहकार'}
          </h1>
          <p className="text-sm text-[#43684C]">
            {language === 'en'
              ? 'Plan smart watering based on your crop, stage, and soil.'
              : 'अपनी फसल, अवस्था और मिट्टी के अनुसार सही सिंचाई योजना बनाएं।'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-6 rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs space-y-3.5">
          <p className="rounded-xl bg-[#F2FAEC] p-3 text-xs text-[#234A2D]">{en ? 'Choose actual crop and watering method. Leave weather values empty to use fresh farm weather. Enter 0 rain only if known.' : 'सही फसल और पानी का तरीका चुनें। मौसम के मान खाली छोड़ने पर ताजा मौसम से अनुमान लिया जाएगा। बारिश शून्य तभी भरें जब पता हो।'}</p>
          <datalist id="irrigation-crops"><option value="wheat"/><option value="tomato"/><option value="potato"/><option value="maize"/></datalist>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#234A2D] mb-1">{en ? 'Crop' : 'फसल'}</label>
              <input
                type="text"
                value={form.crop}
                onChange={(e) => setForm({ ...form, crop: e.target.value })}
                placeholder={en ? "tomato, potato, maize, wheat" : "टमाटर, आलू, मक्का, गेहूँ"}
                list="irrigation-crops"
                required
                className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#234A2D] mb-1">{en ? 'Growth Stage' : 'फसल की अवस्था'}</label>
              <select
                value={form.growth_stage}
                onChange={(e) => setForm({ ...form, growth_stage: e.target.value })}
                className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm bg-white"
              >
                <option value="">{en ? "Choose stage" : "अवस्था चुनें"}</option>
                <option value="initial">{en ? "Initial / Seedling" : "शुरुआती पौधा"}</option>
                <option value="mid">{en ? 'Mid-season / Flowering' : 'बीच की अवस्था / फूल'}</option>
                <option value="late">{en ? 'Late / Maturity' : 'पकने की अवस्था'}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#234A2D] mb-1">{en ? 'Area (Acres)' : 'क्षेत्रफल (एकड़)'}</label>
              <input
                type="number"
                step="0.01"
                value={form.area_acres}
                onChange={(e) => setForm({ ...form, area_acres: e.target.value })}
                className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#234A2D] mb-1">{en ? 'Irrigation Method' : 'पानी देने का तरीका'}</label>
              <select
                value={form.irrigation_method}
                onChange={(e) => setForm({ ...form, irrigation_method: e.target.value })}
                className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm bg-white"
              >
                <option value="">{en ? "Choose method" : "तरीका चुनें"}</option>
                <option value="drip">{en ? "Drip" : "टपक सिंचाई"}</option>
                <option value="sprinkler">{en ? 'Sprinkler' : 'फव्वारा'}</option>
                <option value="furrow">{en ? 'Furrow' : 'नाली / कतार'}</option>
                <option value="flood">{en ? 'Flood' : 'भराव / नाली से पानी'}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#234A2D] mb-1">{en ? 'ET₀ (mm/day, optional if farm has GPS)' : 'वाष्पीकरण ET₀ (मिमी/दिन, खेत का स्थान होने पर वैकल्पिक)'}</label>
              <input
                type="number"
                step="0.1"
                value={form.et0_mm_day}
                onChange={(e) => setForm({ ...form, et0_mm_day: e.target.value })}
                placeholder={en ? "Auto from fresh farm weather" : "खेत के ताजा मौसम से"}
                className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#234A2D] mb-1">{en ? 'Effective Rain (mm)' : 'प्रभावी बारिश (मिमी)'}</label>
              <input
                type="number"
                step="0.1"
                value={form.effective_rainfall_mm}
                onChange={(e) => setForm({ ...form, effective_rainfall_mm: e.target.value })}
                className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#234A2D] mb-1">{en ? 'Pump Flow (L/hr, optional)' : 'पंप से पानी का बहाव (लीटर/घंटा, वैकल्पिक)'}</label>
              <input
                type="number"
                value={form.pump_flow_lph}
                onChange={(e) => setForm({ ...form, pump_flow_lph: e.target.value })}
                placeholder={en ? "Only for runtime estimate" : "पता हो तभी भरें"}
                className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#234A2D] mb-1">{en ? 'Last Irrigation Date' : 'आखिरी बार पानी देने की तारीख'}</label>
              <input
                type="date"
                value={form.last_irrigation_date}
                onChange={(e) => setForm({ ...form, last_irrigation_date: e.target.value })}
                className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {error && <div className="rounded-xl bg-[#FEF2F2] border border-[#F5C6C6] p-3 text-xs text-[#991B1B]">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#0A6C26] hover:bg-[#08541E] py-2.5 text-sm font-bold text-white cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{language === 'en' ? 'Calculate Irrigation Plan' : 'सिंचाई गणना करें'}</span>
          </button>
        </form>

        <div className="lg:col-span-6 space-y-4">
          {result ? (
            <section className="rounded-2xl border border-[#CBE0F6] bg-[#EBF4FD] p-5 space-y-2.5">
              <h2 className="text-base font-extrabold text-[#0C3558]">
                {String(result.status) === 'calculated' ? (en ? 'Estimated Requirement' : 'पानी की अनुमानित जरूरत') : (en ? 'More Inputs Needed' : 'और जानकारी चाहिए')}
              </h2>
              {weatherDerived && <p className="text-xs rounded-lg bg-white/80 p-2 text-[#1E4B73]">{en ? 'Used current farm forecast; effective rain estimated at 75% of forecast rain when left blank. Check soil moisture before watering.' : 'खेत के मौसम का अनुमान इस्तेमाल हुआ; खाली होने पर प्रभावी बारिश अनुमानित बारिश का 75% मानी गई है। पानी देने से पहले मिट्टी की नमी जांचें।'}</p>}
              {result.water_liters != null && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white p-3">
                    <div className="text-xs text-[#4C6D55]">{en ? 'Estimated Water' : 'अनुमानित पानी'}</div>
                    <div className="text-2xl font-extrabold text-[#0C3558] tabular-nums">
                      {Number(result.water_liters).toLocaleString()} L
                    </div>
                  </div>
                  <div className="rounded-xl bg-white p-3">
                    <div className="text-xs text-[#4C6D55]">{en ? 'Pump Runtime' : 'पंप चलाने का समय'}</div>
                    <div className="text-2xl font-extrabold text-[#0C3558] tabular-nums">
                      {result.pump_hours != null ? `${result.pump_hours} hrs` : (en ? 'Add flow rate' : 'पंप का बहाव भरें')}
                    </div>
                  </div>
                </div>
              )}
              <p className="text-sm text-[#1E4B73]">
                {language === 'en' ? String(result.explanation_en || '') : String(result.explanation_hi || '')}
              </p>
              {Array.isArray(result.assumptions) && result.assumptions.length > 0 && (
                <ul className="text-xs text-[#366087] list-disc list-inside space-y-0.5">
                  {result.assumptions.map((a, i) => <li key={i}>{String(a)}</li>)}
                </ul>
              )}
              <p className="text-[11px] text-[#366087] flex items-start gap-1.5 pt-1">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{Array.isArray(result.limitations) ? String(result.limitations[0]) : ''}</span>
              </p>
            </section>
          ) : (
            <section className="rounded-2xl border border-[#DCECD8] bg-white p-8 text-center text-sm text-[#4C6D55]">
              {language === 'en'
                ? 'Fill in crop, area, irrigation method, and ET₀ (or link a farm with GPS) to calculate water requirement.'
                : 'सिंचाई मात्रा जानने के लिए विवरण भरें।'}
            </section>
          )}

          <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 space-y-2.5">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0C2D17]">
              <History className="w-4 h-4 text-[#16802C]" />
              <span>{language === 'en' ? 'Recent Irrigation Plans' : 'पिछली सिंचाई योजनाएँ'}</span>
            </h2>
            {history.length === 0 ? (
              <p className="text-xs text-[#5B7762]">No saved irrigation advice yet.</p>
            ) : (
              <div className="divide-y divide-[#ECF3EA] max-h-56 overflow-y-auto text-xs sm:text-sm">
                {history.map((item) => (
                  <div key={String(item.id)} className="py-2 flex justify-between gap-2">
                    <span className="font-semibold text-[#0C2D17] capitalize">{String(item.timing_label).replace(/_/g, ' ')}</span>
                    <span className="tabular-nums text-[#366087]">
                      {item.water_liters != null ? `${Number(item.water_liters).toLocaleString()} L` : 'incomplete'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
