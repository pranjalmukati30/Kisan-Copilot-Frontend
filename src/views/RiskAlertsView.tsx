import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, RefreshCw, Trash2 } from 'lucide-react';
import { api, ApiError } from '../services/api';
import type { AlertItem, Language } from '../types';

interface RiskAlertsViewProps {
  language: Language;
  onUnreadChanged: (count: number) => void;
}

export const RiskAlertsView: React.FC<RiskAlertsViewProps> = ({ language, onUnreadChanged }) => {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const list = await api.listAlerts();
      setAlerts(list);
      onUnreadChanged(list.filter((a) => !a.is_read).length);
      setLoadFailed(false);
    } catch { setLoadFailed(true); } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    setNotice(null);
    try {
      const res = await api.syncWeatherAlerts();
      setNotice(res.notice);
      await load();
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not refresh weather advisories.');
    } finally {
      setSyncing(false);
    }
  };

  const handleMarkRead = async (id: string, resolved?: boolean) => {
    const upd = await api.markAlertRead(id, resolved);
    setAlerts((prev) => {
      const next = prev.map((a) => (a.id === id ? upd : a));
      onUnreadChanged(next.filter((a) => !a.is_read).length);
      return next;
    });
  };

  const handleMarkAll = async () => {
    await api.markAllAlertsRead();
    await load();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(language === 'en' ? 'Delete this alert?' : 'यह चेतावनी हटाएँ?')) return;
    try { await api.deleteAlert(id); } catch (err) { setNotice(err instanceof ApiError ? err.getLocalized(language) : (language === 'en' ? 'Could not delete alert.' : 'चेतावनी नहीं हटी।')); return; }
    setAlerts((prev) => {
      const next = prev.filter((a) => a.id !== id);
      onUnreadChanged(next.filter((a) => !a.is_read).length);
      return next;
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#E1F5D6] border border-[#C3E9B2] flex items-center justify-center text-[#0C3E1C] shrink-0">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#073318]">
              {language === 'en' ? 'Risk Alerts & Notifications' : 'जोखिम अलर्ट और सूचनाएँ'}
            </h1>
            <p className="text-sm text-[#43684C]">
              {language === 'en'
                ? 'Stay informed about weather and crop risks for your farm.'
                : 'अपनी फसल और मौसम से जुड़े जोखिमों की जानकारी रखें।'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void handleSync()}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A6C26] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            <span>{language === 'en' ? 'Check Weather Risks' : 'मौसम जोखिम जांचें'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleMarkAll()}
            className="rounded-xl border border-[#C6E0C1] bg-white px-3 py-2 text-xs font-semibold text-[#0C4F1F] cursor-pointer"
          >
            {language === 'en' ? 'Mark all read' : 'सभी पढ़े गए'}
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl bg-[#FFFBEB] border border-[#F2E0A2] px-4 py-2.5 text-xs font-medium text-[#78350F]">
          {notice}
        </div>
      )}

      {loadFailed && <div role="alert" className="rounded-xl bg-[#FFF4D7] p-3 text-sm text-[#715921]">{language === 'en' ? 'Alerts could not load.' : 'चेतावनी नहीं मिल सकी।'} <button type="button" className="underline font-bold" onClick={() => void load()}>{language === 'en' ? 'Retry' : 'फिर कोशिश करें'}</button></div>}
      {loading ? (
        <div className="rounded-2xl border border-[#DCECD8] bg-white p-8 text-center text-sm text-[#43684C]">{language === 'en' ? 'Loading alerts...' : 'चेतावनियाँ लोड हो रही हैं...'}</div>
      ) : loadFailed && alerts.length === 0 ? null : alerts.length === 0 ? (
        <div className="rounded-2xl border border-[#DCECD8] bg-white p-10 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-[#199E30] mx-auto" />
          <p className="text-sm font-bold text-[#0C2D17]">
            {language === 'en' ? 'No alerts right now.' : 'अभी कोई अलर्ट नहीं है।'}
          </p>
          <p className="text-xs text-[#54725B]">
            {language === 'en'
              ? 'Click "Check Weather Risks" to generate advisories for your active farm location.'
              : 'अपने खेत के मौसम जोखिम जांचने के लिए ऊपर बटन दबाएँ।'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((a) => (
            <article
              key={a.id}
              className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                a.is_resolved
                  ? 'bg-[#F4F8F4] border-[#DCECD8]'
                  : a.severity === 'high'
                    ? 'bg-[#FFF5F5] border-[#EB6A6A]'
                    : 'bg-[#FFFBEA] border-[#E7C64E]'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-full bg-white/80 text-[#0C2D17]">
                    {a.type} · {a.severity}
                  </span>
                  {!a.is_read && <span className="text-[10px] font-bold text-white bg-[#DC2626] px-2 py-0.5 rounded-full">{language === 'en' ? 'NEW' : 'नई'}</span>}
                </div>
                <h3 className="text-base font-extrabold text-[#0C2D17]">{language === 'en' ? a.title_en : a.title_hi}</h3>
                <p className="text-xs sm:text-sm text-[#355A3E]">{language === 'en' ? a.message_en : a.message_hi}</p>
                <p className="text-[11px] text-[#5B7762]">{new Date(a.created_at).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!a.is_resolved && (
                  <button
                    type="button"
                    onClick={() => void handleMarkRead(a.id, true)}
                    className="rounded-xl bg-[#0A6C26] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    {language === 'en' ? 'Resolve' : 'समस्या हल हुई'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleDelete(a.id)}
                  aria-label="Delete alert"
                  className="p-2 rounded-xl text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
