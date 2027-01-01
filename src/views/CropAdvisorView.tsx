import React, { useEffect, useState } from 'react';
import { History, Info, Loader2, Sparkles, Sprout } from 'lucide-react';
import { api, ApiError } from '../services/api';
import type { CropRecommendationResult, Farm, Language } from '../types';

interface CropAdvisorViewProps {
  language: Language;
  activeFarm: Farm | null;
}

export const CropAdvisorView: React.FC<CropAdvisorViewProps> = ({ language, activeFarm }) => {
  const [form, setForm] = useState({
    N: '',
    P: '',
    K: '',
    temperature: '',
    humidity: '',
    ph: '',
    rainfall: '',
  });
  const [ranges, setRanges] = useState<Record<string, [number, number]>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CropRecommendationResult | null>(null);
  const [history, setHistory] = useState<CropRecommendationResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getCropInputsMeta().then((m) => setRanges(m.training_range)).catch(() => {});
    api.getCropHistory().then((h) => setHistory(h.items)).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const keys = Object.keys(form) as (keyof typeof form)[];
    if (keys.some(k => !form[k].trim() || !Number.isFinite(Number(form[k])))) {
      setError(language === 'en' ? 'Enter measured soil and climate values; do not guess.' : 'मिट्टी और मौसम की वास्तविक जानकारी भरें, अनुमान न लगाएं।'); return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const payload = {
        N: Number(form.N),
        P: Number(form.P),
        K: Number(form.K),
        temperature: Number(form.temperature),
        humidity: Number(form.humidity),
        ph: Number(form.ph),
        rainfall: Number(form.rainfall),
        farm_id: activeFarm?.id || null,
      };
      const res = await api.recommendCrop(payload);
      setResult(res);
      setHistory((prev) => [res, ...prev.slice(0, 19)]);
    } catch (err) {
      setError(err instanceof ApiError ? err.getLocalized(language) : (language === 'en' ? 'Could not get recommendations. Please retry.' : 'सुझाव नहीं मिल सके। फिर कोशिश करें।'));
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: 'N', label: language === 'en' ? 'Nitrogen (N)' : 'नाइट्रोजन (N)' },
    { key: 'P', label: language === 'en' ? 'Phosphorus (P)' : 'फास्फोरस (P)' },
    { key: 'K', label: language === 'en' ? 'Potassium (K)' : 'पोटाश (K)' },
    { key: 'temperature', label: language === 'en' ? 'Temperature (°C)' : 'तापमान (°C)' },
    { key: 'humidity', label: language === 'en' ? 'Humidity (%)' : 'आर्द्रता (%)' },
    { key: 'ph', label: language === 'en' ? 'Soil pH' : 'मिट्टी pH' },
    { key: 'rainfall', label: language === 'en' ? 'Rainfall (mm, seasonal model input)' : 'मौसमी वर्षा (मिमी)' },
  ] as const;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[#E1F5D6] border border-[#C3E9B2] flex items-center justify-center text-[#16802C] shrink-0">
          <Sprout className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#073318]">
            {language === 'en' ? 'Crop Advisor' : 'फसल सुझाव'}
          </h1>
          <p className="text-sm text-[#43684C]">
            {language === 'en'
              ? 'Find suitable crops based on your soil nutrients and local climate.'
              : 'अपनी मिट्टी और मौसम के अनुसार उपयुक्त फसल जानें।'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-6 rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs space-y-4">
          <h2 className="text-base font-extrabold text-[#0C2D17]">
            {language === 'en' ? 'Enter Soil & Climate Inputs' : 'मिट्टी और मौसम के मान भरें'}
          </h2>
          <p className="rounded-xl bg-[#F2FAEC] px-3 py-2 text-xs text-[#234A2D]">{language === 'en' ? 'Use actual soil test values in the model’s required units and seasonal climate data. If you do not know N, P, K or pH, obtain a soil test or ask an agricultural expert first.' : 'मिट्टी की जांच रिपोर्ट और मौसम के सही मौसमी मान भरें। N, P, K या pH नहीं पता है तो मिट्टी की जांच कराएं या कृषि विशेषज्ञ से पूछें।'}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {fields.map(({ key, label }) => {
              const r = ranges[key];
              return (
                <div key={key} className="space-y-1">
                  <label htmlFor={`crop-in-${key}`} className="block text-xs font-bold text-[#234A2D]">
                    {label}
                  </label>
                  <input
                    id={`crop-in-${key}`}
                    type="number"
                    step="any"
                    required
                    min={key === 'temperature' ? undefined : 0}
                    max={key === 'humidity' ? 100 : key === 'ph' ? 14 : undefined}
                    inputMode="decimal"
                    placeholder={language === 'en' ? 'Measured value' : 'वास्तविक मान'}
                    value={form[key]}
                    onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                    className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#16802C]"
                  />
                  {r && (
                    <p className="text-[11px] text-[#5B7762] tabular-nums">
                      {language === 'en' ? 'Training range' : 'प्रशिक्षण डेटा की सीमा'}: {r[0].toFixed(1)} – {r[1].toFixed(1)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {error && (
            <div role="alert" className="rounded-xl bg-[#FEF2F2] border border-[#F5C6C6] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A6C26] hover:bg-[#08541E] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{language === 'en' ? 'Get Crop Recommendations' : 'फसल सुझाव पाएँ'}</span>
          </button>

          <p className="text-[11px] text-[#54725B] flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#16802C]" />
            <span>
              {language === 'en'
                ? 'Model scores reflect dataset class match, not guaranteed yield or profit. Do not substitute daily rain for seasonal rainfall input.'
                : 'मॉडल स्कोर केवल डेटासेट मिलान दर्शाता है, उपज या मुनाफे की गारंटी नहीं। आज की बारिश को मौसमी वर्षा की जगह न भरें।'}
            </span>
          </p>
        </form>

        <div className="lg:col-span-6 space-y-4">
          {result ? (
            <section className="rounded-2xl border border-[#CBE6B8] bg-gradient-to-br from-[#F2FAEC] to-[#E2F3D6] p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-bold text-[#1A5D24]">
                {language === 'en' ? 'Top Recommended Crop' : 'प्रमुख सुझाई गई फसल'}
              </h2>
              <div className="flex items-baseline justify-between gap-2">
                <div className="text-3xl font-extrabold capitalize text-[#073318]">{result.recommended_crop}</div>
                <div className="text-xl font-extrabold text-[#0A6C26] tabular-nums">{result.model_score}%</div>
              </div>
              <div className="space-y-2 pt-2">
                {result.top_recommendations.map((item) => (
                  <div key={item.crop} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-[#174823]">
                      <span className="capitalize">{item.crop}</span>
                      <span className="tabular-nums">{item.model_score}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/80 overflow-hidden">
                      <div className="h-full rounded-full bg-[#199E30]" style={{ width: `${item.model_score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#355A3E] pt-1">{result.note}</p>
            </section>
          ) : (
            <section className="rounded-2xl border border-[#DCECD8] bg-white p-8 text-center text-sm text-[#4C6D55]">
              {language === 'en'
                ? 'Submit soil and climate values to view ranked crop recommendations.'
                : 'सुझाव देखने के लिए मिट्टी और मौसम के मान दर्ज करें।'}
            </section>
          )}

          <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs space-y-3">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0C2D17]">
              <History className="w-4.5 h-4.5 text-[#16802C]" />
              <span>{language === 'en' ? 'Recommendation History' : 'पिछले सुझाव'}</span>
            </h2>
            {history.length === 0 ? (
              <p className="text-xs text-[#5B7762]">{language === 'en' ? 'No saved recommendations yet.' : 'अभी कोई इतिहास नहीं है।'}</p>
            ) : (
              <div className="divide-y divide-[#ECF3EA] max-h-64 overflow-y-auto">
                {history.map((h) => (
                  <div key={h.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-bold capitalize text-[#0C2D17]">{h.recommended_crop}</div>
                      <div className="text-[11px] text-[#54725B]">
                        {new Date(h.created_at).toLocaleDateString()} · N:{h.input_summary.N} P:{h.input_summary.P} K:{h.input_summary.K}
                      </div>
                    </div>
                    <span className="font-bold text-[#0A6C26] tabular-nums">{h.model_score}%</span>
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
