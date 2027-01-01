import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Crop,
  History,
  Info,
  Loader2,
  MessageSquareText,
  PhoneCall,
  ScanLine,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { ImageCropDialog, isSupportedImage } from '../components/ImageCropDialog';
import { api, ApiError, fetchAuthenticatedBlobUrl } from '../services/api';
import type { CropCatalogItem, DiseaseReport, Farm, Language } from '../types';

interface DiseaseDetectionViewProps {
  language: Language;
  activeFarm: Farm | null;
  onAskAI: (prompt: string) => void;
}

export const DiseaseDetectionView: React.FC<DiseaseDetectionViewProps> = ({
  language,
  activeFarm,
  onAskAI,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedCrop, setSelectedCrop] = useState<string>('');
  const [supportedCrops, setSupportedCrops] = useState<CropCatalogItem[]>([]);
  const [report, setReport] = useState<DiseaseReport | null>(null);
  const [history, setHistory] = useState<DiseaseReport[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.listCropCatalog()
      .then((res) => setSupportedCrops(res.crops.filter((c) => Boolean(c.image_prefix))))
      .catch(() => {});
    api.listDiseaseReports(15, 0)
      .then((res) => setHistory(res.items))
      .catch(() => {});
  }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (!isSupportedImage(file)) {
      setError(language === 'en' ? 'Choose a JPG/PNG photo up to 5 MB. Use your camera’s smaller image setting if needed.' : '5 MB तक की JPG/PNG फोटो चुनें। जरूरत हो तो कैमरे में छोटी फोटो का विकल्प चुनें।'); return;
    }
    setError(null);
    setCropFile(file);
  };

  const applyPhoto = (file: File) => {
    setOriginalFile(cropFile);
    setCropFile(null);
    setError(null);
    setReport(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };
  useEffect(() => () => { if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError(language === 'en' ? 'Please select or capture a JPG/PNG leaf photo first.' : 'कृपया पहले पत्ती की JPG/PNG फोटो चुनें।');
      return;
    }
    setAnalyzing(true);
    setError(null);
    try {
      const res = await api.predictDisease(selectedFile, {
        selected_crop: selectedCrop || undefined,
      });
      setReport(res);
      setHistory((prev) => [res, ...prev.filter((r) => r.id !== res.id)]);
    } catch (err) {
      setError(err instanceof ApiError ? err.getLocalized(language) : (language === 'en' ? 'Screening failed. Your photo is still selected; please retry.' : 'जांच नहीं हो सकी। फोटो चुनी हुई है, फिर कोशिश करें।'));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(language === 'en' ? 'Delete this saved screening?' : 'यह जांच रिपोर्ट हटाएँ?')) return;
    try { await api.deleteDiseaseReport(id); } catch (err) { setError(err instanceof ApiError ? err.getLocalized(language) : (language === 'en' ? 'Could not delete report.' : 'रिपोर्ट नहीं हटी।')); return; }
    setHistory((prev) => prev.filter((r) => r.id !== id));
    if (report?.id === id) setReport(null);
  };

  const handleSelectHistory = async (item: DiseaseReport) => {
    setReport(item);
    setSelectedFile(null);
    setOriginalFile(null);
    try {
      const blobUrl = await fetchAuthenticatedBlobUrl(item.image_endpoint);
      setPreviewUrl(blobUrl);
    } catch {
      // image may be unavailable offline
    }
  };

  return (
    <div className="space-y-5">
      {cropFile && <ImageCropDialog file={cropFile} language={language} purpose="leaf" onConfirm={applyPhoto} onCancel={() => setCropFile(null)} />} 
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[#E1F5D6] border border-[#C3E9B2] flex items-center justify-center text-[#16802C] shrink-0">
          <ScanLine className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#073318]">
            {language === 'en' ? 'Crop Disease Screening' : 'फसल रोग जांच'}
          </h1>
          <p className="text-sm text-[#43684C]">
            {language === 'en'
              ? 'Upload a clear leaf photo for preliminary screening. Always confirm with a local KVK expert.'
              : 'प्रारंभिक जांच के लिए साफ पत्ती की फोटो अपलोड करें। उपचार से पहले KVK विशेषज्ञ से पुष्टि करें।'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Upload Column */}
        <section className="lg:col-span-5 rounded-2xl border border-[#DCECD8] bg-white p-4 shadow-xs space-y-3.5">
          <div className="rounded-xl overflow-hidden border border-[#DCECD8] bg-[#EEF5EA] h-56 flex items-center justify-center">
            {previewUrl ? (
              <img src={previewUrl} alt="Selected leaf" className="w-full h-full object-contain" />
            ) : (
              <div className="text-center p-4 text-xs text-[#43684C]">
                <Camera className="w-8 h-8 mx-auto mb-2 text-[#16802C]" />
                {language === 'en' ? 'Select or take a clear JPG/PNG leaf photo (max 5 MB)' : 'साफ JPG/PNG पत्ती फोटो चुनें (अधिकतम 5 MB)'}
              </div>
            )}
          </div>

          <p className="text-xs text-[#43684C]">{language === 'en' ? 'Photograph one affected leaf clearly in daylight. Keep it in focus, without other objects.' : 'दिन की रोशनी में एक प्रभावित पत्ते की साफ फोटो लें। पत्ते पर ध्यान रखें, आसपास की चीजें न आएं।'}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <input ref={cameraRef} type="file" accept="image/jpeg,image/png" capture="environment" className="hidden" onChange={handleFile} />
            <input ref={uploadRef} type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleFile} />
            <button
              type="button"
              disabled={analyzing}
              onClick={() => cameraRef.current?.click()}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#C6E0C1] bg-white px-3 py-2 text-xs font-semibold text-[#0C3B1A] cursor-pointer"
            >
              <Camera className="w-4 h-4 text-[#16802C]" />
              <span>{language === 'en' ? 'Take Photo' : 'फोटो लें'}</span>
            </button>
            <button
              type="button"
              disabled={analyzing}
              onClick={() => uploadRef.current?.click()}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#C6E0C1] bg-white px-3 py-2 text-xs font-semibold text-[#0C3B1A] cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#16802C]" />
              <span>{language === 'en' ? 'Upload Image' : 'फोटो चुनें'}</span>
            </button>
          </div>
          {selectedFile && originalFile && <button type="button" disabled={analyzing} onClick={() => setCropFile(originalFile)} className="w-full min-h-[42px] flex items-center justify-center gap-2 rounded-xl bg-[#F1F8EC] border border-[#C6E0C1] text-[#0A6226] text-xs font-bold"><Crop className="w-4 h-4" />{language === "en" ? "Crop photo" : "फोटो क्रॉप करें"}</button>}

          <div>
            <label htmlFor="disease-crop-select" className="block text-xs font-bold text-[#234A2D] mb-1">
              {language === 'en' ? 'Optional: Select Planted Crop (to detect mismatches)' : 'वैकल्पिक: फसल चुनें'}
            </label>
            <select
              id="disease-crop-select"
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="w-full rounded-xl border border-[#C6E0C1] bg-white px-3 py-2 text-sm"
            >
              <option value="">{language === 'en' ? 'Auto-detect / Not specified' : 'स्वयं पहचानें'}</option>
              {supportedCrops.map((c) => (
                <option key={c.crop_id} value={c.crop_id}>
                  {c.display_name} ({c.image_scope.replace(/_/g, ' ')})
                </option>
              ))}
              {activeFarm?.crops.map((fc) => (
                <option key={fc.id} value={fc.crop}>
                  Farm crop: {fc.crop}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div role="alert" className="rounded-xl bg-[#FEF2F2] border border-[#F5C6C6] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleAnalyze()}
            disabled={analyzing || !selectedFile}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B7727] hover:bg-[#085E1E] disabled:opacity-60 text-white font-bold text-sm cursor-pointer"
          >
            {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{analyzing ? (language === 'en' ? 'Analyzing...' : 'जांच हो रही है...') : language === 'en' ? 'Screen Leaf Photo' : 'फोटो की जांच करें'}</span>
          </button>
        </section>

        {/* Result + History */}
        <div className="lg:col-span-7 space-y-4">
          {report ? (
            <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDE9B8] text-[#8F5300] px-3 py-1 text-xs font-bold mb-2">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{language === 'en' ? 'Possible finding · NOT a confirmed diagnosis' : 'संभावित नतीजा · पक्का निदान नहीं'}</span>
                  </span>
                  <h2 className="text-xl font-extrabold text-[#073318]">
                    {report.predicted_label ? report.predicted_label.replace('___', ' — ').replace(/_/g, ' ') : report.status.replace(/_/g, ' ')}
                  </h2>
                </div>
                {report.confidence != null && (
                  <div className="text-right">
                    <div className="text-2xl font-extrabold text-[#0A6C26] tabular-nums">
                      {(report.confidence * 100).toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-[#54725B]">{language === 'en' ? 'Model match, not certainty' : 'मॉडल का मिलान, पुष्टि नहीं'}</div>
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-[#FFF6DA] border border-[#F2E0A2] p-3.5 text-xs sm:text-sm font-medium text-[#5E4208]">
                {language === 'en' ? report.message_en : report.message_hi}
              </div>

              {report.top3.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#234A2D]">{language === 'en' ? 'Other model matches' : 'मॉडल के अन्य संभावित नतीजे'}</div>
                  {report.top3.map((t) => (
                    <div key={t.label} className="flex justify-between text-xs bg-[#F5FAF2] rounded-lg px-3 py-1.5">
                      <span>{t.label.replace('___', ' — ').replace(/_/g, ' ')}</span>
                      <span className="font-bold tabular-nums">{(t.score * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-xs text-[#43684C] flex items-start gap-1.5">
                <Info className="w-4 h-4 text-[#16802C] shrink-0 mt-0.5" />
                <span>{report.note}</span>
              </p>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onAskAI(
                      `My leaf screening returned "${report.predicted_label || report.status}" (NOT confirmed). What safe preventive steps and questions should I ask my local KVK?`
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-[#16802C] bg-white px-4 py-2 text-xs font-bold text-[#0B5E20] cursor-pointer"
                >
                  <MessageSquareText className="w-4 h-4" />
                  <span>Ask Kisan AI</span>
                </button>
                <a
                  href={`tel:${report.escalation.phone}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0A6C26] px-4 py-2 text-xs font-bold text-white"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Kisan Call Centre {report.escalation.phone}</span>
                </a>
              </div>
            </section>
          ) : (
            <section className="rounded-2xl border border-[#DCECD8] bg-white p-8 text-center text-sm text-[#4C6D55]">
              {language === 'en'
                ? 'Upload a leaf photo and click "Screen Leaf Photo" to inspect model output.'
                : 'जांच के लिए एक पत्ती की फोटो अपलोड करें।'}
            </section>
          )}

          {/* Report History */}
          <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs space-y-3">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0C2D17]">
              <History className="w-4.5 h-4.5 text-[#16802C]" />
              <span>{language === 'en' ? 'My Screening History' : 'पिछली जांच रिपोर्ट'}</span>
            </h2>
            {history.length === 0 ? (
              <p className="text-xs text-[#5B7762]">No disease reports saved yet.</p>
            ) : (
              <div className="divide-y divide-[#ECF3EA] max-h-64 overflow-y-auto">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-[#FAFDF8] rounded-lg px-2"
                    onClick={() => void handleSelectHistory(item)}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0C2D17] truncate">
                        {item.predicted_label ? item.predicted_label.replace('___', ' — ').replace(/_/g, ' ') : item.status}
                      </div>
                      <div className="text-[11px] text-[#54725B]">
                        {item.status} · {new Date(item.created_at).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Delete report"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDelete(item.id);
                      }}
                      className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
