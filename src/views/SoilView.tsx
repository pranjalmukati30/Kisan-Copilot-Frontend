import React, { useEffect, useState } from 'react';
import { FlaskConical, Info, Loader2, Trash2 } from 'lucide-react';
import { api, ApiError } from '../services/api';
import type { Farm, Language, SoilTestItem } from '../types';

interface SoilViewProps {
  language: Language;
  activeFarm: Farm | null;
}

export const SoilView: React.FC<SoilViewProps> = ({ language, activeFarm }) => {
  const [tests, setTests] = useState<SoilTestItem[]>([]);
  const [form, setForm] = useState({ n: '', p: '', k: '', ph: '', crop: '', units_note: '', test_date: '' });
  const [saving, setSaving] = useState(false);
  const [guidance, setGuidance] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    api.listSoilTests().then(setTests).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const saved = await api.createSoilTest({
        farm_id: activeFarm?.id || null,
        n: Number(form.n),
        p: Number(form.p),
        k: Number(form.k),
        ph: Number(form.ph),
        crop: form.crop || null,
        units_note: form.units_note || null,
        test_date: form.test_date || null,
      });
      setTests((prev) => [saved, ...prev]);
      setForm({ n: '', p: '', k: '', ph: '', crop: '', units_note: '', test_date: '' });
      const g = await api.getFertilizerGuidance({ soil_test_id: saved.id });
      setGuidance(g);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save soil test.');
    } finally {
      setSaving(false);
    }
  };

  const handleGuidance = async (id: string) => {
    try {
      setGuidance(await api.getFertilizerGuidance({ soil_test_id: id }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not fetch guidance.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(language === 'en' ? 'Delete this soil test?' : 'यह मिट्टी जांच हटाएँ?')) return;
    try { await api.deleteSoilTest(id); } catch (err) { setError(err instanceof ApiError ? err.getLocalized(language) : (language === 'en' ? 'Could not delete test.' : 'जांच रिकॉर्ड नहीं हटा।')); return; }
    setTests((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[#FFF6DA] border border-[#F2E0A2] flex items-center justify-center text-[#B87D00] shrink-0">
          <FlaskConical className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#073318]">
            {language === 'en' ? 'Soil Tests & Fertilizer Guidance' : 'मृदा परीक्षण और उर्वरक मार्गदर्शन'}
          </h1>
          <p className="text-sm text-[#43684C]">
            {language === 'en'
              ? 'Store lab reports and view safe pH observations. No unverified chemical doses are invented.'
              : 'अपनी मिट्टी जांच रिपोर्ट सहेजें और सुरक्षित मार्गदर्शन देखें।'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form onSubmit={handleSave} className="lg:col-span-5 rounded-2xl border border-[#DCECD8] bg-white p-5 space-y-3 shadow-xs">
          <h2 className="text-base font-extrabold text-[#0C2D17]">
            {language === 'en' ? 'Record Soil Test' : 'नई मिट्टी जांच जोड़ें'}
          </h2>
          <div className="rounded-xl bg-[#FFF8E7] p-3 text-xs text-[#715921]">{language === 'en' ? 'Enter values from an actual lab report, including its units. No soil test? Do not guess; contact a soil testing centre or agricultural expert.' : 'असली मिट्टी जांच रिपोर्ट के मान और इकाई भरें। रिपोर्ट नहीं है तो अनुमान न लगाएँ; मिट्टी जांच केंद्र या कृषि विशेषज्ञ से पूछें।'} <a className="font-bold underline" href="https://soilhealth.dac.gov.in/" target="_blank" rel="noreferrer">{language === 'en' ? 'Soil Health Card portal' : 'मिट्टी जांच पोर्टल'}</a></div>
          <div className="grid grid-cols-2 gap-3">
            <input required type="number" min="0" step="any" aria-label={language === 'en' ? 'Nitrogen (N)' : 'नाइट्रोजन (N)'} placeholder="N" value={form.n} onChange={(e) => setForm({ ...form, n: e.target.value })} className="rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
            <input required type="number" min="0" step="any" aria-label={language === 'en' ? 'Phosphorus (P)' : 'फास्फोरस (P)'} placeholder="P" value={form.p} onChange={(e) => setForm({ ...form, p: e.target.value })} className="rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
            <input required type="number" min="0" step="any" aria-label={language === 'en' ? 'Potassium (K)' : 'पोटाश (K)'} placeholder="K" value={form.k} onChange={(e) => setForm({ ...form, k: e.target.value })} className="rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
            <input required type="number" step="0.1" min="0" max="14" placeholder="pH" value={form.ph} onChange={(e) => setForm({ ...form, ph: e.target.value })} className="rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
            <input type="text" placeholder="Crop (optional)" value={form.crop} onChange={(e) => setForm({ ...form, crop: e.target.value })} className="rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
            <input required type="text" placeholder={language === 'en' ? 'Report units (e.g. kg/ha)' : 'रिपोर्ट की इकाई (kg/ha)'} value={form.units_note} onChange={(e) => setForm({ ...form, units_note: e.target.value })} className="rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
          </div>
          <input type="date" value={form.test_date} onChange={(e) => setForm({ ...form, test_date: e.target.value })} className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
          {error && <div className="rounded-xl bg-[#FEF2F2] p-2.5 text-xs text-[#991B1B]">{error}</div>}
          <button disabled={saving} type="submit" className="w-full rounded-xl bg-[#0A6C26] py-2.5 text-sm font-bold text-white cursor-pointer inline-flex items-center justify-center gap-2">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{language === 'en' ? 'Save & Inspect Soil' : 'सहेजें और जांचें'}</span>
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {guidance && (
            <section className="rounded-2xl border border-[#F2E0A2] bg-[#FFFBEB] p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#78350F]">
                <Info className="w-4 h-4" />
                <span>{language === 'en' ? 'General Soil Guidance' : 'सामान्य मृदा मार्गदर्शन'}</span>
              </div>
              <ul className="list-disc list-inside text-sm text-[#451A03] space-y-1">
                {((language === 'en' ? guidance.observations_en : guidance.observations_hi) as string[] || []).map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
              <p className="text-xs text-[#78350F]">
                No chemical dosage is generated. Confirm fertilizer schedules via your official{' '}
                <a href="https://soilhealth.dac.gov.in/" target="_blank" rel="noreferrer" className="underline font-bold">
                  Soil Health Card
                </a>{' '}
                or local KVK.
              </p>
            </section>
          )}

          <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 space-y-3 shadow-xs">
            <h2 className="text-base font-extrabold text-[#0C2D17]">
              {language === 'en' ? 'Saved Soil Tests' : 'सहेजे गए मृदा परीक्षण'}
            </h2>
            {tests.length === 0 ? (
              <p className="text-xs text-[#5B7762]">No soil tests recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {tests.map((t) => (
                  <div key={t.id} className="rounded-xl border border-[#E4EFE1] p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-[#0C2D17]">
                        N:{t.n} · P:{t.p} · K:{t.k} · pH:{t.ph}{' '}
                        {t.units_note && <span className="text-xs font-normal text-[#54725B]">({t.units_note})</span>}
                      </div>
                      <div className="text-xs text-[#54725B]">{t.crop || 'General'} · {t.test_date || new Date(t.created_at).toLocaleDateString()}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleGuidance(t.id)}
                        className="rounded-lg bg-[#EAF7E2] px-3 py-1.5 text-xs font-bold text-[#0A6C26] cursor-pointer"
                      >
                        Guidance
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(t.id)}
                        aria-label="Delete soil test"
                        className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
