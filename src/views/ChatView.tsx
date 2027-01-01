import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  History,
  Mic,
  MicOff,
  Plus,
  Send,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { KisanRobot } from '../components/KisanRobot';
import { api, ApiError } from '../services/api';
import type { ChatMessageItem, ChatSessionItem, Farm, Language } from '../types';
import { speakText, startSpeechRecognition, stopSpeaking, type SpeechRecognitionHandle } from '../utils/speech';

interface ChatViewProps {
  language: Language;
  activeFarm: Farm | null;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  language,
  activeFarm,
  pendingPrompt,
  onConsumePendingPrompt,
}) => {
  const [sessions, setSessions] = useState<ChatSessionItem[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [responseMood, setResponseMood] = useState(false);
  const happyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [showMobileHistory, setShowMobileHistory] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionHandle | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => {
    recognitionRef.current?.stop();
    stopSpeaking();
    if (happyTimer.current) clearTimeout(happyTimer.current);
  }, []);

  const loadSessions = async () => {
    try {
      const list = await api.listChatSessions();
      setSessions(list);
      if (list.length > 0 && !activeSessionId) {
        setActiveSessionId(list[0].id);
      }
    } catch {
      // handled gracefully
    }
  };

  useEffect(() => {
    void loadSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      return;
    }
    api.listChatMessages(activeSessionId).then(setMessages).catch(() => setMessages([]));
  }, [activeSessionId]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isSending]);

  const handleNewSession = async (): Promise<string | null> => {
    try {
      const created = await api.createChatSession({ language, farm_id: activeFarm?.id || null });
      setSessions((prev) => [created, ...prev]);
      setActiveSessionId(created.id);
      setMessages([]);
      setErrorMsg(null);
      setShowMobileHistory(false);
      return created.id;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not start chat session.');
      return null;
    }
  };

  const sendingRef = useRef(false);
  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sendingRef.current) return;
    sendingRef.current = true;
    setInputText(text);
    setErrorMsg(null);
    setIsSending(true);
    try {
      let sid = activeSessionId;
      if (!sid) {
        sid = await handleNewSession();
      }
      if (!sid) return;
      const resp = await api.sendChatMessage(sid, text, language, activeFarm?.id || null);
      setMessages((prev) => [...prev, resp.user_message, resp.assistant_message]);
      setResponseMood(true);
      if (happyTimer.current) clearTimeout(happyTimer.current);
      happyTimer.current = setTimeout(() => setResponseMood(false), 2600);
      setInputText(prev => prev.trim() === text ? '' : prev);
      void loadSessions();
    } catch (err) {
      setErrorMsg((err instanceof ApiError ? err.getLocalized(language) : (language === 'en' ? 'Could not send your message.' : 'सवाल नहीं भेज पाए।')) + (language === 'en' ? ' Your question is kept here; tap Send to retry.' : ' आपका सवाल यहीं है, भेजने के लिए फिर दबाएँ।'));
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && pendingPrompt.trim()) {
      const p = pendingPrompt.trim();
      onConsumePendingPrompt();
      void sendMessage(p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleDeleteSession = async (id: string) => {
    if (isSending || !window.confirm(language === 'en' ? 'Delete this conversation?' : 'यह बातचीत हटाएँ?')) return;
    try { await api.deleteChatSession(id); } catch (err) { setErrorMsg(err instanceof ApiError ? err.getLocalized(language) : (language === 'en' ? 'Could not delete conversation.' : 'बातचीत नहीं हट सकी।')); return; }
    const next = sessions.filter((s) => s.id !== id);
    setSessions(next);
    if (activeSessionId === id) {
      setActiveSessionId(next[0]?.id || null);
    }
  };

  const handleToggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const handle = startSpeechRecognition(
      language,
      (transcript) => setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript)),
      (err) => setErrorMsg(err),
      () => setIsListening(false)
    );
    if (handle) {
      recognitionRef.current = handle;
      setIsListening(true);
    }
  };

  const handleSpeak = (m: ChatMessageItem) => {
    if (speakingId === m.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    if (speakText(m.content, language, () => setSpeakingId(null))) {
      setSpeakingId(m.id);
    }
  };

  const robotMood = isSending ? "thinking" : isListening ? "listening" : speakingId ? "speaking" : responseMood ? "happy" : "idle";
  const lastAssistantId = [...messages].reverse().find(m => m.role === "assistant")?.id;
  const suggestedPrompts =
    language === 'en'
      ? [
          'Why are my tomato leaves yellow?',
          'How do I check soil moisture before watering?',
          'When should I inspect crops for fungal blight?',
        ]
      : language === 'hi'
        ? [
            'टमाटर के पत्ते पीले क्यों हो रहे हैं?',
            'सिंचाई से पहले मिट्टी की नमी कैसे जांचें?',
            'फफूंद रोग से फसल को कैसे बचाएं?',
          ]
        : [
            'टमाटर के पत्ता काहे पीला पड़ रहल बा?',
            'पटवन से पहिले माटी के नमी कइसे जाँचीं?',
            'फसल के रोग से कइसे बचाईं?',
          ];

  return (
    <div className="chat-view flex flex-1 flex-col min-h-0 min-w-0 gap-2.5">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <KisanRobot className="w-11 h-11" interactive mood={robotMood} greeting />
          <div className="min-w-0">
            <h1 className="text-base sm:text-2xl font-extrabold text-[#073318] leading-tight truncate">
              {language === 'en' ? 'AI Farmer Chat' : language === 'hi' ? 'किसान AI चैट' : 'किसान AI बातचीत'}
            </h1>
            <p className="text-[11px] sm:text-xs text-[#43684C]">
              {language === 'en'
                ? 'Your farming companion'
                : 'आपका खेती सहायक'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowMobileHistory(true)}
            aria-label="Chat history"
            className="xl:hidden inline-flex items-center gap-1 rounded-xl border border-[#DCECD8] bg-white px-3 min-h-[44px] text-xs font-semibold text-[#234A2D] cursor-pointer"
          >
            <History className="w-4 h-4" />
            <span className="hidden sm:inline">{language === 'en' ? 'History' : 'इतिहास'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleNewSession()}
            aria-label="New chat"
            disabled={isSending}
            className="inline-flex items-center gap-1 rounded-xl bg-[#0A6C26] px-3 min-h-[44px] text-xs font-bold text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">{language === 'en' ? 'New Chat' : 'नई चैट'}</span>
          </button>
        </div>
      </div>

      {/* Main Split View */}
      <div className="flex-1 min-h-0 grid grid-cols-1 grid-rows-[minmax(0,1fr)] xl:grid-cols-12 gap-3 min-w-0">
        {/* Desktop Sessions Sidebar */}
        <aside className="hidden xl:flex xl:col-span-3 flex-col rounded-2xl border border-[#DCECD8] bg-white p-3 shadow-xs min-h-0">
          <div className="text-xs font-bold text-[#234A2D] px-2 pb-2 border-b border-[#EEF5EB]">
            {language === 'en' ? 'Conversations' : 'बातचीत इतिहास'}
          </div>
          <div className="flex-1 overflow-y-auto pt-2 space-y-1">
            {sessions.length === 0 ? (
              <p className="text-xs text-[#5B7762] px-2 py-3">
                {language === 'en' ? 'No conversations yet.' : 'अभी कोई बातचीत नहीं है।'}
              </p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s.id}
                  onClick={() => setActiveSessionId(s.id)}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3 min-h-[44px] text-xs cursor-pointer transition ${
                    activeSessionId === s.id
                      ? 'bg-[#EEF8E8] border border-[#C6E0C1] font-bold text-[#073B17]'
                      : 'hover:bg-[#F5FAF2] text-[#234A2D]'
                  }`}
                >
                  <span className="truncate">{s.title}</span>
                  <button
                    type="button"
                    aria-label="Delete chat"
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleDeleteSession(s.id);
                    }}
                    className="text-[#991B1B] p-1 hover:bg-[#FEE2E2] rounded-lg shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Chat Thread */}
        <section className="xl:col-span-9 flex flex-col rounded-2xl border border-[#DCECD8] bg-white shadow-xs min-h-0 overflow-hidden">
          <div ref={containerRef} className="chat-thread flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-5 space-y-3.5">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center min-h-full text-center gap-3 py-4">
                <KisanRobot className="w-20 h-20 sm:w-24 sm:h-24" interactive mood={robotMood} greeting />
                <h2 className="text-lg font-extrabold text-[#073318]">{language === 'en' ? 'Namaste!' : 'नमस्ते!'}</h2>
                <p className="text-sm font-semibold text-[#234A2D] max-w-xs">
                  {language === 'en'
                    ? 'Ask a farming question in English, Hindi, or Bhojpuri.'
                    : 'अंग्रेजी, हिंदी या भोजपुरी में खेती से जुड़ा कोई भी सवाल पूछें।'}
                </p>
                <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center gap-2 w-full max-w-md px-2">
                  {suggestedPrompts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="rounded-xl border border-[#CBE6C0] bg-[#F4FBEF] px-3.5 py-2 text-xs font-semibold text-[#174823] hover:bg-[#E2F5D7] active:scale-[0.98] transition cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div key={m.id} className={`animate-msg-in flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} gap-2`}>
                {m.role === 'assistant' && (
                  <KisanRobot className="w-9 h-9 sm:w-10 sm:h-10 mt-0.5" interactive={m.id === lastAssistantId} animate={m.id === lastAssistantId || speakingId === m.id} mood={speakingId === m.id ? "speaking" : m.id === lastAssistantId && responseMood ? "happy" : "idle"} />
                )}
                <div className="max-w-[84%] min-w-0 space-y-1">
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                      m.role === 'user'
                        ? 'bg-[#E0F6D4] border border-[#CBEAB9] text-[#0B3318] rounded-tr-sm'
                        : 'bg-[#F1F5F1] border border-[#E2EAE2] text-[#112A19] rounded-tl-sm'
                    }`}
                  >
                    {m.content}
                    {m.role === 'assistant' && m.rag_used && (
                      <div className="mt-1.5">
                        <span className="rounded bg-[#DCF4CE] px-2 py-0.5 text-[10px] font-semibold text-[#175E24]">
                          Verified sources cited
                        </span>
                      </div>
                    )}
                  </div>
                  {m.role === 'assistant' && (
                    <button
                      type="button"
                      onClick={() => handleSpeak(m)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DCECD8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F3D1C] cursor-pointer"
                    >
                      {speakingId === m.id ? (
                        <VolumeX className="w-3 h-3 text-[#DC2626]" />
                      ) : (
                        <Volume2 className="w-3 h-3 text-[#16802C]" />
                      )}
                      <span>{speakingId === m.id ? 'Stop' : language === 'en' ? 'Listen' : 'सुनें'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex items-center gap-2 text-xs sm:text-sm text-[#31583A] py-1">
                <KisanRobot className="w-9 h-9" thinking /><span className="typing-dots"><i /><i /><i /></span>
                <span>{language === 'en' ? 'Thinking...' : 'जवाब तैयार हो रहा है...'}</span>
              </div>
            )}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mx-3 mb-2 rounded-xl bg-[#FEF2F2] border border-[#F5C6C6] px-3 py-2 text-xs text-[#991B1B] flex items-center gap-2 shrink-0"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}


          {isListening && <div role="status" className="mx-3 mb-1 px-3 py-1.5 rounded-xl bg-[#E7F5DC] text-[#0A6C26] text-xs font-semibold">{language === 'en' ? 'Listening… speak your question.' : 'सुन रहा हूँ… अपना सवाल बोलें।'}</div>}
          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(inputText);
            }}
            className="chat-composer p-2 sm:p-3 border-t border-[#EBF2E8] bg-[#FAFCF9] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              disabled={isSending}
              aria-label={language === 'en' ? 'Message' : 'संदेश'}
              enterKeyHint="send"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={language === 'en' ? 'Ask about your farm...' : 'अपना सवाल लिखें...'}
              className="flex-1 min-w-0 rounded-xl border border-[#C6E0C1] bg-white px-3 py-3 text-base focus:outline-none focus:border-[#16802C]"
            />
            <button
              type="button"
              onClick={handleToggleVoice}
              aria-label={language === 'en' ? 'Voice input' : 'बोलकर सवाल पूछें'} title={language === 'en' ? 'Speak your question' : 'बोलकर सवाल पूछें'}
              className={`w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer shrink-0 ${
                isListening ? 'bg-[#DC2626] text-white' : 'border border-[#DCECD8] bg-white text-[#2B5235]'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <button
              type="submit"
              disabled={isSending || !inputText.trim()}
              aria-label={language === 'en' ? 'Send message' : 'सवाल भेजें'}
              className="w-11 h-11 rounded-xl bg-[#0F7B27] text-white flex items-center justify-center cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>

      {/* Mobile History Drawer */}
      {showMobileHistory && (
        <div className="xl:hidden fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40" onClick={() => setShowMobileHistory(false)} />
          <div className="animate-slide-up relative z-10 w-[280px] max-w-[85vw] bg-white h-full shadow-2xl p-4 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#DCECD8]">
              <h2 className="font-extrabold text-sm text-[#073318]">
                {language === 'en' ? 'Chat History' : 'बातचीत इतिहास'}
              </h2>
              <button type="button" onClick={() => setShowMobileHistory(false)} aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pt-3 space-y-1.5">
              {sessions.length === 0 ? (
                <p className="text-xs text-[#5B7762]">No conversations yet.</p>
              ) : (
                sessions.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => {
                      if (isSending) return;
                      setActiveSessionId(s.id);
                      setShowMobileHistory(false);
                    }}
                    className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs cursor-pointer ${
                      activeSessionId === s.id ? 'bg-[#EEF8E8] font-bold text-[#073B17]' : 'bg-[#F8FAF7] text-[#234A2D]'
                    }`}
                  >
                    <span className="truncate">{s.title}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDeleteSession(s.id);
                      }}
                      className="text-[#991B1B] p-1 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
