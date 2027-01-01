import { useSyncExternalStore } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const standalone = () => window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;
let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
let state = {
  isInstallable: false,
  isInstalled: standalone(),
  isIOS: /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  isSecure: window.isSecureContext,
};
function publish(next: Partial<typeof state>) {
  state = { ...state, ...next };
  listeners.forEach(fn => fn());
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
const getSnapshot = () => state;

// Listen at module evaluation, before authentication or Settings mounts.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferred = event as BeforeInstallPromptEvent;
  publish({ isInstallable: !state.isInstalled });
});
window.addEventListener('appinstalled', () => {
  deferred = null;
  publish({ isInstalled: true, isInstallable: false });
});
window.matchMedia('(display-mode: standalone)').addEventListener('change', () => {
  publish({ isInstalled: standalone(), isInstallable: !!deferred && !standalone() });
});
async function install() {
  if (!deferred) return false;
  const event = deferred;
  deferred = null;
  publish({ isInstallable: false });
  try {
    await event.prompt();
    const result = await event.userChoice;
    // appinstalled confirms installation, not merely clicking Accept.
    return result.outcome === 'accepted';
  } catch {
    return false;
  }
}
export function usePWAInstall() {
  return { ...useSyncExternalStore(subscribe, getSnapshot), install };
}
