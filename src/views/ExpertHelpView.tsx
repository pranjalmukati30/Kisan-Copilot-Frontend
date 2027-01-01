import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, HelpCircle, MessageSquare, PhoneCall, Send, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import type { AgriculturalResources, Language } from '../types';

interface ExpertHelpViewProps {
  language: Language;
}

export const ExpertHelpView: React.FC<ExpertHelpViewProps> = ({ language }) => {
  const [resources, setResources] = useState<AgriculturalResources | null>(null);
  const [feature, setFeature] = useState('general');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getResources().then(setResources).catch(() => {});
  }, []);

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSent(false);
    try {
      await api.submitFeedback({ feature, rating, comment: comment.trim() || undefined });
      setSent(true);
      setComment('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit feedback.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Hero Banner matching Tripti's design */}
      <section className="rounded-2xl border border-[#CBE6C0] bg-gradient-to-r from-[#DCEFC7] via-[#EBF6DB] to-[#CFE9B8] p-5 flex items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-white shadow-md shrink-0">
            <img src="/assets/images/expert_banner_farmer.png" alt="Farmer" className="w-full h-full object-cover object-top" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#073318]">
              {language === 'en' ? 'Agricultural Help & Resources' : 'कृषि सहायता एवं आधिकारिक संसाधन'}
            </h1>
            <p className="text-sm text-[#2A5334]">
              {language === 'en'
                ? 'Verified government helplines, KVK directories, portals, and FAQs.'
                : 'सत्यापित सरकारी हेल्पलाइन, KVK केंद्र, पोर्टल और सामान्य प्रश्न।'}
            </p>
          </div>
        </div>
        <div className="hidden md:block w-48 h-20 rounded-xl overflow-hidden border border-white/70 shrink-0">
          <img src="/assets/images/expert_cottage.png" alt="Indian farm" className="w-full h-full object-cover" />
        </div>
      </section>

      {/* Honest Helpline Card */}
      {resources && (
        <section className="rounded-2xl border border-[#9AD88E] bg-[#EEF8E8] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#146522] bg-[#DCF5D3] px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'Official Free Service' : 'आधिकारिक निःशुल्क सेवा'}</span>
            </div>
            <h2 className="text-xl font-extrabold text-[#073318]">
              {language === 'en' ? resources.helpline.name_en : resources.helpline.name_hi}
            </h2>
            <p className="text-sm text-[#2A5334]">
              {language === 'en' ? resources.helpline.description_en : resources.helpline.description_hi}
            </p>
            <p className="text-xs font-medium text-[#43684C]">{resources.helpline.hours}</p>
          </div>
          <a
            href={`tel:${resources.helpline.phone}`}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#075C22] hover:bg-[#05481A] px-6 py-3.5 text-base font-extrabold text-white shadow-md whitespace-nowrap shrink-0"
          >
            <PhoneCall className="w-5 h-5" />
            <span>{resources.helpline.phone}</span>
          </a>
        </section>
      )}

      {/* Official Portals */}
      {resources && (
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-[#0C2D17]">
            {language === 'en' ? 'Official Government & ICAR Portals' : 'आधिकारिक सरकारी एवं ICAR पोर्टल'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {resources.portals.map((p) => (
              <a
                key={p.id}
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl border border-[#DCECD8] bg-white p-4 hover:border-[#16802C] hover:shadow-sm transition flex flex-col justify-between gap-3"
              >
                <div>
                  <h3 className="text-base font-bold text-[#0C2D17] flex items-start justify-between gap-2">
                    <span>{language === 'en' ? p.title_en : p.title_hi}</span>
                    <ExternalLink className="w-4 h-4 text-[#16802C] shrink-0 mt-0.5" />
                  </h3>
                  <p className="text-xs text-[#43684C] mt-1.5 leading-relaxed">
                    {language === 'en' ? p.description_en : p.description_hi}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#0A6C26] truncate">{p.url}</span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* FAQs */}
      {resources && (
        <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 space-y-3 shadow-xs">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0C2D17]">
            <HelpCircle className="w-5 h-5 text-[#16802C]" />
            <span>{language === 'en' ? 'Frequently Asked Questions' : 'अक्सर पूछे जाने वाले प्रश्न'}</span>
          </h2>
          <div className="divide-y divide-[#ECF3EA]">
            {resources.faqs.map((faq) => (
              <div key={faq.id} className="py-3 space-y-1">
                <h3 className="text-sm font-bold text-[#0C2D17]">
                  {language === 'en' ? faq.question_en : faq.question_hi}
                </h3>
                <p className="text-xs sm:text-sm text-[#355A3E] leading-relaxed">
                  {language === 'en' ? faq.answer_en : faq.answer_hi}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Real Feedback Form */}
      <form onSubmit={handleFeedback} className="rounded-2xl border border-[#DCECD8] bg-white p-5 space-y-3 shadow-xs max-w-2xl">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0C2D17]">
          <MessageSquare className="w-5 h-5 text-[#16802C]" />
          <span>{language === 'en' ? 'Share App Feedback' : 'ऐप के बारे में अपनी राय दें'}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={feature}
            onChange={(e) => setFeature(e.target.value)}
            className="rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm bg-white"
          >
            <option value="general">General Application</option>
            <option value="disease">Disease Screening</option>
            <option value="crop_recommendation">Crop Recommendation</option>
            <option value="weather">Weather Advisory</option>
            <option value="irrigation">Irrigation Advisor</option>
            <option value="chat">AI Farming Assistant</option>
          </select>
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm bg-white"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} / 5 Stars</option>
            ))}
          </select>
        </div>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={language === 'en' ? 'Optional comment or suggestion...' : 'सुझाव या टिप्पणी लिखें...'}
          className="w-full rounded-xl border border-[#C6E0C1] p-3 text-sm"
        />
        {sent && (
          <div className="rounded-xl bg-[#DCF5D3] px-3.5 py-2 text-xs font-semibold text-[#0B5A1F] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>{language === 'en' ? 'Thank you! Your feedback has been saved.' : 'धन्यवाद! आपकी राय सहेज ली गई है।'}</span>
          </div>
        )}
        {error && <div className="rounded-xl bg-[#FEF2F2] px-3.5 py-2 text-xs font-semibold text-[#991B1B]">{error}</div>}
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#0A6C26] px-5 py-2.5 text-sm font-bold text-white cursor-pointer">
          <Send className="w-4 h-4" />
          <span>{language === 'en' ? 'Submit Feedback' : 'राय भेजें'}</span>
        </button>
      </form>
    </div>
  );
};
