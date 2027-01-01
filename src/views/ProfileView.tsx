import React, { useRef, useState } from 'react';
import { Camera, CheckCircle2, Loader2, LogOut, Save, ShieldCheck, Trash2, User } from 'lucide-react';
import { ImageCropDialog, isSupportedImage } from '../components/ImageCropDialog';
import { api } from '../services/api';
import type { AuthUser, Language } from '../types';
import { LanguageSaveFeedback, type LanguageSaveStatus } from '../components/LanguageSaveStatus';
import { LocationPicker } from '../components/LocationPicker';

interface ProfileViewProps {
  language: Language;
  user: AuthUser;
  avatarSrc: string;
  onUserUpdated: (user: AuthUser) => void;
  onChangeLanguage: (lang: Language) => void;
  languageSaveStatus: LanguageSaveStatus;
  onLoggedOut: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  language,
  user,
  avatarSrc,
  onUserUpdated,
  onChangeLanguage,
  languageSaveStatus,
  onLoggedOut,
}) => {
  const [fullName, setFullName] = useState(user.profile?.full_name || '');
  const [location, setLocation] = useState({
    latitude: user.profile?.latitude ?? null,
    longitude: user.profile?.longitude ?? null,
    village_or_city: user.profile?.village_or_city || '',
    district: user.profile?.district || '',
    state: user.profile?.state || '',
    postal_code: user.profile?.postal_code || '',
    country: user.profile?.country || 'India',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [avatarCropFile, setAvatarCropFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (languageSaveStatus === 'saving' || saving || uploading) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await api.updateProfile({
        full_name: fullName.trim(),
        latitude: location.latitude,
        longitude: location.longitude,
        village_or_city: location.village_or_city || null,
        district: location.district || null,
        state: location.state || null,
        postal_code: location.postal_code || null,
        country: location.country || 'India',
      });
      onUserUpdated(updated);
      setMessage(language === 'en' ? 'Profile saved successfully.' : 'प्रोफ़ाइल सहेजी गई।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!isSupportedImage(file)) { setError(language === 'en' ? 'Choose a JPG/PNG photo up to 5 MB.' : '5 MB तक की JPG/PNG फोटो चुनें।'); return; }
    setError(null);
    setAvatarCropFile(file);
  };

  const uploadCroppedAvatar = async (file: File) => {
    setAvatarCropFile(null);
    setUploading(true);
    setError(null);
    try {
      const updated = await api.uploadAvatar(file);
      onUserUpdated(updated);
      setMessage(language === 'en' ? 'Profile picture updated.' : 'प्रोफ़ाइल फोटो अपडेट हो गई।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload avatar.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setUploading(true);
    try {
      await api.deleteAvatar();
      const fresh = await api.getProfile();
      onUserUpdated(fresh);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove avatar.');
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } finally {
      onLoggedOut();
    }
  };

  const handleLogoutAll = async () => {
    try {
      await api.logoutAll();
    } finally {
      onLoggedOut();
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await api.deleteAccount();
      onLoggedOut();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete account.');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5 max-w-3xl">
      {avatarCropFile && <ImageCropDialog file={avatarCropFile} language={language} purpose="avatar" onConfirm={file => void uploadCroppedAvatar(file)} onCancel={() => setAvatarCropFile(null)} />} 
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[#E1F5D6] border border-[#C3E9B2] flex items-center justify-center text-[#16802C] shrink-0">
          <User className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#073318]">
            {language === 'en' ? 'My Profile' : 'मेरी प्रोफ़ाइल'}
          </h1>
          <p className="text-sm text-[#43684C]">
            {language === 'en'
              ? 'Manage your verified account, location, and preferences.'
              : 'अपना सत्यापित खाता, स्थान और भाषा प्रबंधित करें।'}
          </p>
        </div>
      </div>

      {/* Avatar & verified mobile */}
      <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs flex flex-col sm:flex-row items-center gap-4">
        <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-[#C7E7B8] bg-[#EAF7E2] shrink-0 flex items-center justify-center">
          <img
            src={avatarSrc || '/assets/images/farmer_avatar.png'}
            alt="Profile picture"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 text-center sm:text-left space-y-1">
          <h2 className="text-lg font-extrabold text-[#0C2D17]">{user.profile?.full_name || 'Farmer'}</h2>
          <p className="text-sm font-semibold text-[#16802C] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>{user.phone_number}</span>
            <span className="text-[11px] bg-[#DCF5D3] text-[#146522] px-2 py-0.5 rounded-full">
              {language === 'en' ? 'Verified' : 'सत्यापित'}
            </span>
          </p>
          <p className="text-xs text-[#54725B]">
            {language === 'en'
              ? 'Verified mobile numbers cannot be changed without re-verification.'
              : 'सत्यापित मोबाइल नंबर को बिना पुनः सत्यापन के नहीं बदला जा सकता।'}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png" className="hidden" onChange={handleAvatarChange} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#EAF7E2] border border-[#C6E0C1] px-3.5 py-2 text-xs font-bold text-[#0C4F1F] hover:bg-[#DCF1D1] cursor-pointer"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
            <span>{language === 'en' ? 'Upload Photo' : 'फोटो बदलें'}</span>
          </button>
          {user.profile?.avatar_url && (
            <button
              type="button"
              onClick={() => void handleRemoveAvatar()}
              className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
            >
              {language === 'en' ? 'Remove Photo' : 'फोटो हटाएँ'}
            </button>
          )}
        </div>
      </section>

      {message && (
        <div className="rounded-xl bg-[#DCF5D3] border border-[#96D788] px-4 py-2.5 text-sm font-semibold text-[#0B5A1F] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl bg-[#FEF2F2] border border-[#F5C6C6] px-4 py-2.5 text-sm font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="profile-name" className="block text-sm font-bold text-[#0C2D17]">
            {language === 'en' ? 'Full Name' : 'पूरा नाम'}
          </label>
          <input
            id="profile-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-[#C6E0C1] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#16802C]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-bold text-[#0C2D17]">
            {language === 'en' ? 'Preferred Language' : 'पसंदीदा भाषा'}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'hi', label: 'हिंदी' },
                { code: 'bho', label: 'भोजपुरी' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                disabled={languageSaveStatus === 'saving' || saving || uploading}
                aria-pressed={language === opt.code}
                className={`rounded-xl border-2 py-2 text-sm font-bold cursor-pointer ${
                  language === opt.code
                    ? 'bg-[#EEF8E8] border-[#16802C] text-[#073B17]'
                    : 'bg-[#F8FAF7] border-[#DCECD8] text-[#2B5235]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <LanguageSaveFeedback language={language} status={languageSaveStatus} />
        </div>

        <div className="rounded-xl bg-[#F5FAF2] border border-[#DCECD8] p-4 space-y-2">
          <h3 className="text-sm font-bold text-[#0C2D17]">
            {language === 'en' ? 'Personal Location (separate from farms)' : 'व्यक्तिगत स्थान (खेत से अलग)'}
          </h3>
          <LocationPicker language={language} value={location} onChange={setLocation} />
        </div>

        <button
          type="submit"
          disabled={saving || uploading || languageSaveStatus === 'saving'}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0A6C26] hover:bg-[#08541E] px-5 py-2.5 text-sm font-bold text-white cursor-pointer disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{language === 'en' ? 'Save Profile' : 'प्रोफ़ाइल सहेजें'}</span>
        </button>
      </form>

      {/* Session & Account actions */}
      <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 shadow-xs space-y-3">
        <h3 className="text-base font-extrabold text-[#0C2D17]">
          {language === 'en' ? 'Session & Account' : 'सत्र और खाता'}
        </h3>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#C6E0C1] bg-white px-4 py-2 text-sm font-semibold text-[#0C2D17] hover:bg-[#F2FAEC] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{language === 'en' ? 'Logout' : 'लॉगआउट'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleLogoutAll()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#C6E0C1] bg-white px-4 py-2 text-sm font-semibold text-[#0C2D17] hover:bg-[#F2FAEC] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{language === 'en' ? 'Logout All Devices' : 'सभी डिवाइस से लॉगआउट'}</span>
          </button>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#F2CCCC] bg-[#FFF5F5] px-4 py-2 text-sm font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{language === 'en' ? 'Delete Account' : 'खाता हटाएँ'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-[#FEF2F2] border border-[#F5C6C6] rounded-xl px-3 py-1.5">
              <span className="text-xs font-semibold text-[#991B1B]">
                {language === 'en' ? 'Delete all data permanently?' : 'सारा डेटा हमेशा के लिए हटाएँ?'}
              </span>
              <button
                type="button"
                onClick={() => void handleDeleteAccount()}
                className="rounded-lg bg-[#DC2626] px-3 py-1 text-xs font-bold text-white cursor-pointer"
              >
                {language === 'en' ? 'Confirm' : 'पुष्टि करें'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-lg bg-white border border-[#DCECD8] px-2.5 py-1 text-xs font-semibold cursor-pointer"
              >
                {language === 'en' ? 'Cancel' : 'रद्द'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
