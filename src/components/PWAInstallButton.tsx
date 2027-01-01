import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, isSecure, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#16802C]">
          Installed on this device
        </span>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      if (!(await install())) setShowIOSGuide(true);
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      setShowIOSGuide(true);
    }
  };

  if (variant === 'compact') {
    if (!isInstallable && !isIOS && isSecure) return null;
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F6E2A] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0B5721] active:scale-[0.98] transition whitespace-nowrap shrink-0"
          aria-label="Install Kisan-Copilot app"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Install App</span>
        </button>
        {showIOSGuide && <InstallGuideModal isIOS={isIOS} isSecure={isSecure} onClose={() => setShowIOSGuide(false)} />}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A6C26] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#08541E] active:scale-[0.98] transition"
      >
        <Smartphone className="w-4 h-4" />
        <span>{isInstallable ? 'Install App Now' : 'How to Install App'}</span>
      </button>
      {showIOSGuide && <InstallGuideModal isIOS={isIOS} isSecure={isSecure} onClose={() => setShowIOSGuide(false)} />}
    </>
  );
};

const InstallGuideModal: React.FC<{ isIOS: boolean; isSecure: boolean; onClose: () => void }> = ({ isIOS, isSecure, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs animate-fade-in">
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Install Kisan-Copilot"
      className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-[#DCECD8] animate-slide-up"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold text-[#0C2D17]">
          {isIOS ? 'Install on iPhone / iPad' : 'Install Kisan-Copilot'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close install instructions"
          className="rounded-lg p-1 text-[#4A6B52] hover:bg-[#EAF7E2]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      {!isSecure ? (
        <div className="mt-3 space-y-2 text-sm text-[#2D4B35]">
          <p className="font-semibold text-[#9A3412]">This connection is not secure.</p>
          <p>Android installation requires HTTPS (or localhost on this device). An HTTP Wi-Fi/IP address cannot install the full PWA.</p>
          <p>Open the HTTPS deployed app or use a trusted local HTTPS development setup, then try again.</p>
        </div>
      ) : isIOS ? (
        <ol className="mt-3 space-y-2 text-sm text-[#2D4B35] list-decimal list-inside">
          <li>Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.</li>
          <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
          <li>Tap <strong>Add</strong> to launch Kisan-Copilot like a native app.</li>
        </ol>
      ) : (
        <ol className="mt-3 space-y-2 text-sm text-[#2D4B35] list-decimal list-inside">
          <li>Open your browser menu (three dots in the top corner).</li>
          <li>Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
          <li>Launch Kisan-Copilot directly from your phone or desktop.</li>
        </ol>
      )}
      <button
        type="button"
        onClick={onClose}
        className="mt-5 w-full rounded-xl bg-[#034620] py-2.5 text-sm font-semibold text-white hover:bg-[#055C2B] transition"
      >
        Got it
      </button>
    </div>
  </div>
);
