import type { Language } from '../types';

export function speakText(text: string, language: Language, onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language === 'en' ? 'en-IN' : 'hi-IN';
  utterance.rate = 0.94;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export interface SpeechRecognitionHandle {
  stop: () => void;
}

export function startSpeechRecognition(
  language: Language,
  onResult: (transcript: string) => void,
  onError: (msg: string) => void,
  onEnd: () => void
): SpeechRecognitionHandle | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: ((e: { error: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };
    webkitSpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: ((e: { error: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };
  };

  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Ctor) {
    onError(language === 'en' ? 'Voice input is not supported in this browser. Please type your question.' : 'इस ब्राउज़र में बोलकर सवाल पूछना उपलब्ध नहीं है। अपना सवाल लिखें।');
    return null;
  }

  const rec = new Ctor();
  rec.lang = language === 'en' ? 'en-IN' : 'hi-IN';
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  rec.onresult = (event) => {
    const text = event.results?.[0]?.[0]?.transcript;
    if (text) onResult(text);
  };
  rec.onerror = (event) => {
    if (event.error === 'not-allowed') {
      onError(language === 'en' ? 'Microphone permission denied. Please allow access or type your question.' : 'माइक की अनुमति दें या सवाल लिखें।');
    } else if (event.error !== 'no-speech') {
      onError(`Voice error: ${event.error}`);
    }
  };
  rec.onend = () => onEnd();

  try {
    rec.start();
  } catch {
    onError(language === 'en' ? 'Could not start microphone.' : 'माइक शुरू नहीं हो सका।');
    return null;
  }

  return {
    stop: () => {
      try {
        rec.stop();
      } catch {
        // Ignore stop errors
      }
    },
  };
}
