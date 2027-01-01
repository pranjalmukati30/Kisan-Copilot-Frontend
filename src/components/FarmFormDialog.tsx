import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, ChevronDown, Loader2, MapPin, Search, X } from 'lucide-react';
import type { AreaUnit, Farm, Language, LocationResult, UserProfile } from '../types';
import { api, ApiError } from '../services/api';

type Props = {
  language: Language;
  profile: UserProfile | null;
  farm: Farm | null;
  firstFarm: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
};
const field = 'w-full min-w-0 min-h-[46px] rounded-xl border border-[#C6E0C1] bg-white px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-[#16802C]/30';
const labelStyle = 'block text-sm font-bold text-[#173E24] mb-1.5';
const soilOptions = [
  ['black_cotton', 'Black soil', 'काली मिट्टी'], ['sandy', 'Sandy soil', 'रेतीली मिट्टी'],
  ['clay', 'Sticky clay soil', 'चिकनी मिट्टी'], ['loam', 'Loamy soil', 'दोमट मिट्टी'],
  ['sandy_loam', 'Sandy loam', 'बलुई दोमट'], ['clay_loam', 'Clay loam', 'चिकनी दोमट'],
  ['alluvial', 'Alluvial soil', 'जलोढ़ मिट्टी'], ['other', 'Other', 'अन्य'],
];
const irrigationOptions = [
  ['rainfed', 'Rain only', 'बारिश पर निर्भर'], ['flood', 'Flood / channel', 'भराव / नाली से पानी'],
  ['furrow', 'Furrow / rows', 'मेड़ / कतारों में पानी'], ['drip', 'Drip (drops)', 'टपक सिंचाई'],
  ['sprinkler', 'Sprinkler', 'फव्वारा'],
];
function coordsValid(lat: number | null | undefined, lon: number | null | undefined) {
  return typeof lat === 'number' && Number.isFinite(lat) && Math.abs(lat) <= 90 &&
    typeof lon === 'number' && Number.isFinite(lon) && Math.abs(lon) <= 180;
}

export function FarmFormDialog({ language, profile, farm, firstFarm, onClose, onSaved }: Props) {
  const t = (en: string, hi: string, bho = hi) => language === 'en' ? en : language === 'bho' ? bho : hi;
  const [name, setName] = useState(farm?.name || '');
  const [area, setArea] = useState(farm ? String(farm.area_value) : '');
  const [unit, setUnit] = useState<AreaUnit>(farm?.area_unit || 'acres');
  const [bigha, setBigha] = useState(farm?.area_unit === 'bigha' ? String(Number((farm.area_acres / farm.area_value).toFixed(5))) : '');
  const [place, setPlace] = useState(farm?.location_label || '');
  const [coordinate, setCoordinate] = useState<{ lat: number; lon: number } | null>(
    farm && coordsValid(farm.lat, farm.lon) ? { lat: farm.lat!, lon: farm.lon! } : null
  );
  const [soil, setSoil] = useState(farm?.soil_type || '');
  const [irrigation, setIrrigation] = useState(farm?.irrigation_method || '');
  const [pump, setPump] = useState(farm?.pump_flow_lph != null ? String(farm.pump_flow_lph) : '');
  const [results, setResults] = useState<LocationResult[]>([]);
  const [finding, setFinding] = useState(false);
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const submitting = useRef(false);
  const locationRequest = useRef(0);
  const alive = useRef(true);
  const profileLabel = [profile?.village_or_city, profile?.district, profile?.state].filter(Boolean).filter((p, i, arr) => arr.indexOf(p) === i).join(', ');
  const profileHasCoords = coordsValid(profile?.latitude, profile?.longitude);
  useEffect(() => {
    alive.current = true;
    closeRef.current?.focus();
    return () => { alive.current = false; locationRequest.current += 1; };
  }, []);
  useEffect(() => {
    function keys(event: KeyboardEvent) {
      if (event.key === 'Escape' && !saving) { event.preventDefault(); onClose(); }
      if (event.key === 'Tab') {
        const nodes = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select:not([disabled]),summary,[tabindex="0"]') || []).filter(el => el.getClientRects().length > 0);
        if (!nodes.length) return;
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', keys);
    return () => document.removeEventListener('keydown', keys);
  }, [onClose, saving]);

  const changePlace = (value: string) => {
    locationRequest.current += 1;
    setPlace(value); setCoordinate(null); setResults([]); setNotice(''); setFinding(false);
  };
  const choose = (result: LocationResult) => {
    locationRequest.current += 1;
    setPlace(result.label.slice(0, 200));
    setCoordinate(coordsValid(result.latitude, result.longitude) ? { lat: result.latitude, lon: result.longitude } : null);
    setResults([]); setNotice(''); setFinding(false);
  };
  const search = async () => {
    if (place.trim().length < 2) {
      setNotice(t('Enter your village or town first.', 'पहले गाँव या शहर का नाम लिखें।')); return;
    }
    const id = ++locationRequest.current;
    setFinding(true); setResults([]); setNotice('');
    try {
      const response = await api.searchLocations(place.trim(), language);
      if (!alive.current || id !== locationRequest.current) return;
      setResults(response.results || []);
      if (!response.results?.length) setNotice(t('Village not found. Search a nearby town or save the name only.', 'गाँव नहीं मिला। पास का शहर खोजें या केवल गाँव का नाम रखकर आगे बढ़ें।'));
    } catch {
      if (alive.current && id === locationRequest.current) setNotice(t('Search is unavailable. You can still save the village name.', 'अभी खोज नहीं हो पा रही। गाँव का नाम रखकर आगे बढ़ें।'));
    } finally {
      if (alive.current && id === locationRequest.current) setFinding(false);
    }
  };
  const locate = () => {
    if (!window.isSecureContext || !navigator.geolocation) {
      setNotice(t('Phone location is unavailable here. Search or type your village instead.', 'यहाँ फोन से स्थान नहीं मिल सकता। गाँव का नाम लिखें या खोजें।')); return;
    }
    const id = ++locationRequest.current;
    setFinding(true); setResults([]); setNotice('');
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      if (!alive.current || id !== locationRequest.current) return;
      const point = { lat: coords.latitude, lon: coords.longitude };
      try {
        const result = await api.reverseGeocode(point.lat, point.lon);
        if (!alive.current || id !== locationRequest.current) return;
        setPlace(result.label?.slice(0, 200) || t('Current location', 'वर्तमान स्थान'));
      } catch {
        if (!alive.current || id !== locationRequest.current) return;
        setPlace(t('Current location', 'वर्तमान स्थान'));
      } finally {
        if (alive.current && id === locationRequest.current) {
          setCoordinate(point); setFinding(false);
        }
      }
    }, () => {
      if (!alive.current || id !== locationRequest.current) return;
      setFinding(false);
      setNotice(t('Could not get your location. Search or type your village instead.', 'फोन से स्थान नहीं मिला। गाँव का नाम लिखें या खोजें।'));
    }, { timeout: 10000, enableHighAccuracy: false });
  };

  const useProfile = () => {
    locationRequest.current += 1;
    setPlace((profileLabel || t('My saved location', 'मेरा सहेजा स्थान')).slice(0, 200));
    setCoordinate(profileHasCoords ? { lat: profile!.latitude!, lon: profile!.longitude! } : null);
    setResults([]); setNotice(''); setFinding(false);
  };
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (submitting.current || finding) return;
    setError('');
    if (!name.trim() || !Number.isFinite(Number(area)) || Number(area) <= 0) {
      setError(t('Enter your farm name and a valid area.', 'खेत का नाम और सही क्षेत्रफल भरें।')); return;
    }
    if (unit === 'bigha' && (!bigha.trim() || Number(bigha) <= 0 || Number(bigha) > 5)) {
      setError(t('Confirm how many acres one bigha is in your village, or choose acres/hectares.', 'अपने गाँव में एक बीघा कितने एकड़ है, यह पुष्टि करें या एकड़/हेक्टेयर चुनें।')); return;
    }
    const payload: Record<string, unknown> = {
      name: name.trim(), location_label: place.trim() || null,
      lat: coordinate?.lat ?? null, lon: coordinate?.lon ?? null,
      soil_type: soil || null, irrigation_method: irrigation || null,
      pump_flow_value: pump.trim() ? Number(pump) : null, pump_flow_unit: 'lph',
    };
    if (!farm || Number(area) !== farm.area_value || unit !== farm.area_unit ||
      (unit === 'bigha' && Number(bigha) !== Number((farm.area_acres / farm.area_value).toFixed(5)))) {
      Object.assign(payload, { area_value: Number(area), area_unit: unit, bigha_to_acres: unit === 'bigha' ? Number(bigha) : null });
    }
    submitting.current = true; setSaving(true);
    try {
      if (farm) await api.updateFarm(farm.id, payload);
      else await api.createFarm({ ...payload, is_default: firstFarm });
    } catch (e) {
      setError(e instanceof ApiError ? e.getLocalized(language) : t('Could not save your farm. Please try again.', 'खेत नहीं जुड़ पाया। फिर कोशिश करें।'));
      return;
    } finally {
      submitting.current = false; setSaving(false);
    }
    onClose();
    await onSaved();
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-[#062511]/55 flex items-end sm:items-center justify-center sm:p-4" onClick={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="farm-dialog-title" className="bg-[#F9FCF7] w-full max-w-lg max-h-[96dvh] sm:max-h-[90dvh] rounded-t-[25px] sm:rounded-[25px] flex flex-col shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between shrink-0 px-5 py-4 border-b border-[#DCECD8] bg-white" >
          <div>
            <h2 id="farm-dialog-title" className="font-extrabold text-xl text-[#073318]">{farm ? t('Edit farm', 'खेत की जानकारी बदलें') : t('Add your farm', 'अपना खेत जोड़ें', 'आपन खेत जोड़ीं')}</h2>
            <p className="text-xs mt-1 text-[#43684C]">{t('Just name and size are required.', 'बस खेत का नाम और क्षेत्रफल जरूरी है।')}</p>
          </div>
          <button ref={closeRef} type="button" aria-label={t('Close', 'बंद करें')} disabled={saving} onClick={onClose} className="p-3 rounded-xl bg-[#F0F7ED] min-w-[44px]"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={save} className="flex flex-col min-h-0">
          <div className="overflow-y-auto px-5 py-4 space-y-5">
            <div><label htmlFor="farm-name" className={labelStyle}>{t('What do you call your farm?', 'आपके खेत का नाम क्या है?')}</label><input id="farm-name" required maxLength={120} value={name} onChange={e => setName(e.target.value)} placeholder={t('e.g. My wheat field', 'जैसे: घर के पास वाला खेत')} className={field} /></div>
            <div>
              <label htmlFor="farm-area" className={labelStyle}>{t('How big is your farm?', 'आपका खेत कितना बड़ा है?')}</label>
              <div className="grid grid-cols-[1fr_1fr] gap-2">
                <input id="farm-area" required type="number" inputMode="decimal" step="any" min="0.0001" max="10000" value={area} placeholder={t('e.g. 2', 'जैसे: 2')} onChange={e => setArea(e.target.value)} className={field} />
                <select aria-label={t('Land unit', 'जमीन की इकाई')} value={unit} onChange={e => setUnit(e.target.value as AreaUnit)} className={field}><option value="acres">{t('Acre', 'एकड़')}</option><option value="hectares">{t('Hectare', 'हेक्टेयर')}</option><option value="bigha">{t('Bigha', 'बीघा')}</option></select>
              </div>
              {unit === 'bigha' && <div className="mt-3 p-3 bg-[#FFF8E7] rounded-xl">
                <p className="text-xs text-[#715921] mb-2">{t('Bigha differs from village to village. Check your land papers or ask locally; do not guess.', 'बीघा का मान जगह के हिसाब से बदलता है। जमीन के कागज देखकर या स्थानीय जानकारी से ही भरें।')}</p>
                <label htmlFor="bigha-acres" className={labelStyle}>{t('1 bigha = how many acres?', '1 बीघा = कितने एकड़?')}</label>
                <input id="bigha-acres" required type="number" inputMode="decimal" step="any" min="0.0001" max="5" value={bigha} onChange={e => setBigha(e.target.value)} className={field} />
              </div>}
            </div>
            <div className="rounded-2xl border border-[#DCECD8] p-3.5 bg-white space-y-3">
              <div><label htmlFor="farm-place" className={labelStyle}>{t('Where is your farm? (optional)', 'आपका खेत कहाँ है? (वैकल्पिक)')}</label><p className="text-xs text-[#43684C]">{t('Choose a nearby village or town for local weather.', 'स्थानीय मौसम के लिए पास का गाँव या शहर चुनें।')}</p></div>
              <div className="flex gap-2">
                <input id="farm-place" value={place} maxLength={200} onChange={e => changePlace(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void search(); } }} placeholder={t('Village or town', 'गाँव या शहर')} className={field} />
                <button type="button" aria-label={t('Search village', 'गाँव खोजें')} disabled={finding || saving} onClick={() => void search()} className="shrink-0 min-w-[46px] rounded-xl bg-[#0A6C26] text-white px-2.5 flex items-center gap-1.5 justify-center text-sm font-semibold" >{finding ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Search className="w-4 h-4" />{t('Search', 'खोजें')}</>}</button>
              </div>
              <button type="button" onClick={locate} disabled={finding || saving} className="w-full min-h-[44px] rounded-xl border border-[#9BD690] bg-[#ECF8E6] text-[#0A6C26] flex items-center justify-center gap-2 font-bold text-sm"><MapPin className="w-4 h-4"/>{t('Use my current location', 'फोन से मेरा स्थान लें')}</button>
              <p className="text-xs text-[#526A55]">{t('Use your phone location only when you are at the farm. Use your saved home location only if it matches your field.', 'खेत पर हों तभी फोन से स्थान लें। घर का स्थान तभी चुनें जब खेत उसी जगह हो।')}</p>
              {(profileHasCoords || profileLabel) && <button type="button" onClick={useProfile} disabled={saving} className="w-full min-h-[44px] bg-[#F1F7EE] rounded-xl text-[#0A6C26] font-semibold text-sm px-3">{t('Use my saved home location', 'मेरा सहेजा घर का स्थान लें')}</button>}
              {!!results.length && <ul className="max-h-44 overflow-y-auto rounded-xl border border-[#DCECD8] divide-y">
                {results.map((r, i) => <li key={i}><button type="button" onClick={() => choose(r)} className="w-full text-left p-3 min-h-[44px] font-semibold text-sm text-[#173E24]">{r.label}</button></li>)}
              </ul>}
              {coordinate ? <p role="status" className="flex gap-2 items-center text-xs text-[#09672B]"><CheckCircle2 className="w-4 shrink-0"/>{t('Location saved for local weather.', 'स्थानीय मौसम के लिए स्थान मिल गया।')}</p> : <p className="text-xs text-[#526A55]">{t('You can skip this. Without a selected location, farm-specific weather may not be available.', 'अभी छोड़ सकते हैं। स्थान चुने बिना खेत का सटीक मौसम नहीं मिल पाएगा।')}</p>}
              {notice && <p role="status" className="text-xs text-[#715921] bg-[#FFF8E7] p-2 rounded-lg">{notice}</p>}
            </div>
            <details className="rounded-2xl border border-[#DCECD8] bg-white p-3.5">
              <summary className="list-none cursor-pointer flex items-center justify-between font-bold text-sm text-[#173E24] min-h-[36px]">{t('More details (optional)', 'और जानकारी (वैकल्पिक)')}<ChevronDown className="w-5 h-5"/></summary>
              <div className="space-y-3 pt-3">
                <div><label htmlFor="farm-soil" className={labelStyle}>{t('Soil type', 'मिट्टी का प्रकार')}</label><select id="farm-soil" value={soil} onChange={e => setSoil(e.target.value)} className={field}><option value="">{t('Not sure', 'पता नहीं')}</option>{soilOptions.map(([v,en,hi]) => <option key={v} value={v}>{t(en,hi)}</option>)}</select></div>
                <div><label htmlFor="farm-irrigation" className={labelStyle}>{t('How do you water your farm?', 'खेत में पानी कैसे देते हैं?')}</label><select id="farm-irrigation" value={irrigation} onChange={e => setIrrigation(e.target.value)} className={field}><option value="">{t('Not sure', 'पता नहीं')}</option>{irrigationOptions.map(([v,en,hi]) => <option key={v} value={v}>{t(en,hi)}</option>)}</select></div>
                <div><label htmlFor="farm-pump" className={labelStyle}>{t('Pump output (litres per hour, if known)', 'पंप से प्रति घंटे कितने लीटर पानी (अगर पता हो)')}</label><input id="farm-pump" type="number" inputMode="decimal" min="0.01" max="500000" step="any" value={pump} onChange={e => setPump(e.target.value)} className={field} placeholder={t('Leave blank if unknown', 'पता न हो तो खाली छोड़ें')}/></div>
              </div>
            </details>
          </div>
          <div className="shrink-0 bg-white border-t border-[#DCECD8] px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] space-y-2">
            {error && <p role="alert" className="text-sm text-[#991B1B] bg-[#FEF2F2] rounded-xl p-2.5">{error}</p>}
            <button type="submit" disabled={saving || finding} className="w-full min-h-[48px] rounded-xl bg-[#0A6C26] text-white font-bold flex items-center justify-center gap-2 disabled:opacity-60">{saving && <Loader2 className="w-4 h-4 animate-spin"/>}{saving ? t('Saving…', 'सहेज रहे हैं…') : t('Save farm', 'खेत सहेजें')}</button>
          </div>
        </form>
      </div>
    </div>, document.body
  );
}
