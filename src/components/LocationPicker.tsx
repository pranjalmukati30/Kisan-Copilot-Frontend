import React, { useEffect, useState } from 'react';
import { Loader2, MapPin, Search } from 'lucide-react';
import { api } from '../services/api';
import type { Language, LocationResult } from '../types';

interface LocationPickerProps {
  language: Language;
  value: {
    latitude: number | null;
    longitude: number | null;
    village_or_city: string;
    district: string;
    state: string;
    postal_code: string;
    country: string;
  };
  onChange: (next: LocationPickerProps['value']) => void;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({ language, value, onChange }) => {
  const [detecting, setDetecting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<LocationResult[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setNotice(null);
  }, [language]);

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      setNotice(
        language === 'en'
          ? 'Geolocation is not supported on this browser. Use manual village/city search below.'
          : 'यह ब्राउज़र स्थान पहचानने का समर्थन नहीं करता। नीचे शहर/गाँव खोजें।'
      );
      return;
    }
    setDetecting(true);
    setNotice(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        try {
          const rev = await api.reverseGeocode(lat, lon);
          onChange({
            latitude: lat,
            longitude: lon,
            village_or_city: rev.village_or_city || '',
            district: rev.district || '',
            state: rev.state || '',
            postal_code: rev.postal_code || '',
            country: rev.country || 'India',
          });
          setNotice(
            language === 'en'
              ? 'Location detected! You can change it by searching again.'
              : 'स्थान मिल गया! बदलने के लिए फिर खोजें।'
          );
        } catch {
          onChange({ ...value, latitude: lat, longitude: lon });
          setNotice(
            language === 'en'
              ? 'Location detected, but its name was unavailable. You can leave it as it is.'
              : 'स्थान मिल गया, लेकिन उसका नाम नहीं मिला। आप आगे बढ़ सकते हैं।'
          );
        } finally {
          setDetecting(false);
        }
      },
      () => {
        setDetecting(false);
        setNotice(
          language === 'en'
            ? 'Location permission was denied. No problem — you can search manually below or skip.'
            : 'स्थान की अनुमति नहीं मिली। कोई बात नहीं — नीचे खोजें या आगे बढ़ें।'
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const handleSearch = async () => {
    if (searchQuery.trim().length < 2) return;
    setSearching(true);
    setNotice(null);
    try {
      const resp = await api.searchLocations(searchQuery.trim(), language);
      setResults(resp.results);
      if (resp.results.length === 0) {
        setNotice(language === 'en' ? 'No matching places found.' : 'कोई स्थान नहीं मिला।');
      }
    } catch {
      setNotice(
        language === 'en'
          ? 'Location search is currently unavailable.'
          : 'स्थान खोज अभी उपलब्ध नहीं है।'
      );
    } finally {
      setSearching(false);
    }
  };

  const applyResult = (item: LocationResult) => {
    onChange({
      latitude: item.latitude,
      longitude: item.longitude,
      village_or_city: item.village_or_city || '',
      district: item.district || '',
      state: item.state || '',
      postal_code: item.postal_code || '',
      country: item.country || 'India',
    });
    setResults([]);
    setSearchQuery(item.label);
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-[#43684C]">
        {language === 'en'
          ? 'Location helps fetch accurate local weather and advisories. Optional — you can update anytime.'
          : 'स्थान से आपके क्षेत्र का सही मौसम और सलाह मिलती है। यह वैकल्पिक है।'}
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleDetectGPS}
          disabled={detecting}
          className="inline-flex items-center gap-2 rounded-xl bg-[#EAF7E2] border border-[#9AD88E] px-4 py-2 text-xs sm:text-sm font-bold text-[#07471C] hover:bg-[#DCF1D1] transition cursor-pointer disabled:opacity-60"
        >
          {detecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
          <span>{language === 'en' ? 'Detect My Location' : 'मेरा स्थान पहचानें'}</span>
        </button>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              void handleSearch();
            }
          }}
          placeholder={language === 'en' ? 'Search village, city or district...' : 'गाँव, शहर या जिला खोजें...'}
          className="flex-1 min-w-0 rounded-xl border border-[#C6E0C1] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#16802C]"
        />
        <button
          type="button"
          onClick={() => void handleSearch()}
          disabled={searching}
          className="rounded-xl bg-[#0A6C26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#08541E] transition cursor-pointer inline-flex items-center gap-1.5"
        >
          {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          <span>{language === 'en' ? 'Search' : 'खोजें'}</span>
        </button>
      </div>

      {results.length > 0 && (
        <ul className="rounded-xl border border-[#DCECD8] bg-white divide-y divide-[#EEF5EB] max-h-48 overflow-y-auto shadow-xs">
          {results.map((r, idx) => (
            <li key={`${r.latitude}-${r.longitude}-${idx}`}>
              <button
                type="button"
                onClick={() => applyResult(r)}
                className="w-full text-left px-3.5 py-2.5 text-sm hover:bg-[#F2FAEC] transition cursor-pointer"
              >
                <div className="font-semibold text-[#0C2D17]">{r.label}</div>

              </button>
            </li>
          ))}
        </ul>
      )}

      {notice && <p className="text-xs font-medium text-[#1D5F28] bg-[#EEF8E8] rounded-xl px-3 py-2">{notice}</p>}

      {(value.village_or_city || value.district || value.state || value.latitude != null) && (
        <div className="rounded-xl bg-[#EEF8E8] border border-[#CBE6C0] px-3 py-2 flex items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-[#174823]">{[value.village_or_city, value.district, value.state].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(', ') || (language === 'en' ? 'Location saved' : 'स्थान सहेजा गया')}</span>
          <button type="button" className="text-xs font-bold text-[#0A6C26] underline" onClick={() => { onChange({latitude:null,longitude:null,village_or_city:'',district:'',state:'',postal_code:'',country:'India'}); setSearchQuery('');setNotice(null); }}>{language === 'en' ? 'Clear' : 'हटाएँ'}</button>
        </div>
      )}
    </div>
  );
};
