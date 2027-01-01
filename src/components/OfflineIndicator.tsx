import React from 'react';
import { WifiOff } from 'lucide-react';
import type { Language } from '../types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC<{language?: Language}> = ({language = 'en'}) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#B45309] px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>{language === 'en' ? 'Offline — reconnect to use live farm services' : 'इंटरनेट नहीं है — सेवाओं के लिए फिर कनेक्ट करें।'}</span>
    </div>
  );
};
