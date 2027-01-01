import React, { useEffect, useState } from 'react';
import { CheckCircle2, Pencil, Plus, Sprout, Star, Trash2, X } from 'lucide-react';
import { api, ApiError } from '../services/api';
import type { Farm, FarmTaskItem, Language, UserProfile } from '../types';
import { FarmFormDialog } from '../components/FarmFormDialog';

interface MyFarmViewProps {
  language: Language;
  farms: Farm[];
  activeFarm: Farm | null;
  onFarmsChanged: () => Promise<void>;
  profile: UserProfile | null;
}

export const MyFarmView: React.FC<MyFarmViewProps> = ({
  language,
  farms,
  activeFarm,
  onFarmsChanged,
  profile,
}) => {
  const [tasks, setTasks] = useState<FarmTaskItem[]>([]);
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [cropForm, setCropForm] = useState({
    crop: '',
    sowing_date: '',
    growth_stage: '',
    expected_harvest_date: '',
    last_irrigation_date: '',
    notes: '',
  });

  const loadTasks = () => {
    api.listTasks().then(setTasks).catch(() => {});
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleSetActive = async (id: string) => {
    await api.setActiveFarm(id);
    await onFarmsChanged();
  };

  const handleDeleteFarm = async (id: string) => {
    if (!window.confirm(language === 'en' ? 'Delete this farm and its associated farm records?' : 'यह खेत और इससे जुड़े रिकॉर्ड हटाएँ?')) return;
    try { await api.deleteFarm(id); await onFarmsChanged(); } catch (e) { setError(e instanceof ApiError ? e.getLocalized(language) : (language === 'en' ? 'Could not delete farm.' : 'खेत नहीं हट सका।')); }
  };

  const handleAddCrop = async (e: React.FormEvent) => {
    if (!activeFarm) return;
    e.preventDefault();
    setError(null);
    try {
      await api.addCrop(activeFarm.id, {
        crop: ({ "गेहूँ":"wheat","गेहूं":"wheat","टमाटर":"tomato","आलू":"potato","मक्का":"maize","सरसों":"mustard","धान":"rice","सोयाबीन":"soybean" } as Record<string,string>)[cropForm.crop.trim()] || cropForm.crop.trim(),
        sowing_date: cropForm.sowing_date,
        growth_stage: cropForm.growth_stage.trim() || null,
        expected_harvest_date: cropForm.expected_harvest_date || null,
        last_irrigation_date: cropForm.last_irrigation_date || null,
        notes: cropForm.notes.trim() || null,
      });
      setShowCropModal(false);
      setCropForm({
        crop: '',
        sowing_date: '',
        growth_stage: '',
        expected_harvest_date: '',
        last_irrigation_date: '',
        notes: '',
      });
      await onFarmsChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add crop.');
    }
  };

  const handleDeleteCrop = async (cropId: string) => {
    if (!activeFarm) return;
    if (!window.confirm(language === 'en' ? 'Delete this crop?' : 'यह फसल हटाएँ?')) return;
    try { await api.deleteCrop(activeFarm.id, cropId); await onFarmsChanged(); } catch (e) { setError(e instanceof ApiError ? e.getLocalized(language) : (language === 'en' ? 'Could not delete crop.' : 'फसल नहीं हटी।')); }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await api.createTask({
      title: newTaskTitle.trim(),
      due_date: newTaskDue || null,
      farm_id: activeFarm?.id || null,
    });
    setNewTaskTitle('');
    setNewTaskDue('');
    loadTasks();
  };

  const handleToggleTask = async (t: FarmTaskItem) => {
    await api.updateTask(t.id, { completed: !t.completed });
    loadTasks();
  };

  const handleDeleteTask = async (id: string) => {
    if (!window.confirm(language === 'en' ? 'Delete this task?' : 'यह काम हटाएँ?')) return;
    try { await api.deleteTask(id); loadTasks(); } catch (e) { setError(e instanceof ApiError ? e.getLocalized(language) : (language === 'en' ? 'Could not delete task.' : 'काम नहीं हटा।')); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#E1F5D6] border border-[#C3E9B2] flex items-center justify-center text-[#16802C] shrink-0">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold text-[#073318]">
              {language === 'en' ? 'My Farms & Crops' : 'मेरे खेत और फसलें'}
            </h1>
            <p className="text-sm text-[#43684C]">
              {language === 'en'
                ? 'Manage multiple farms, active crops, and daily farm tasks.'
                : 'कई खेत, फसलें और दैनिक कार्य एक जगह प्रबंधित करें।'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => { setEditingFarm(null); setShowFarmModal(true); }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#065E22] px-4 py-2 text-sm font-bold text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'en' ? 'Add Farm' : 'खेत जोड़ें'}</span>
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-[#FEF2F2] border border-[#F5C6C6] px-4 py-2.5 text-xs font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {/* Farms Selector Grid */}
      {farms.length === 0 ? (
        <section className="rounded-2xl border-2 border-dashed border-[#BBDAB4] bg-white p-10 text-center space-y-3">
          <Sprout className="w-10 h-10 text-[#16802C] mx-auto" />
          <h2 className="text-lg font-extrabold text-[#0C2D17]">
            {language === 'en' ? 'No farms added yet' : 'अभी कोई खेत नहीं जोड़ा गया है'}
          </h2>
          <p className="text-sm text-[#4C6D55]">
            {language === 'en'
              ? 'Add a farm using its name and size. Choose a village for local weather.'
              : 'खेत का नाम और क्षेत्रफल भरें। मौसम के लिए अपना गाँव चुनें।'}
          </p>
          <button
            type="button"
            onClick={() => { setEditingFarm(null); setShowFarmModal(true); }}
            className="rounded-full bg-[#0A6C26] px-6 py-2.5 text-sm font-bold text-white cursor-pointer"
          >
            {language === 'en' ? 'Create First Farm' : 'पहला खेत जोड़ें'}
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {farms.map((f) => (
            <div
              key={f.id}
              className={`rounded-2xl border-2 p-4 space-y-2.5 bg-white transition ${
                activeFarm?.id === f.id ? 'border-[#16802C] shadow-sm' : 'border-[#DCECD8]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold text-[#0C2D17] flex items-center gap-1.5">
                    <span>{f.name}</span>
                    {activeFarm?.id === f.id && <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />}
                  </h3>
                  <p className="text-xs text-[#54725B]">
                    {f.location_label || 'Location not set'} · {f.area_value} {f.area_unit} ({f.area_acres.toFixed(2)} ac)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteFarm(f.id)}
                  aria-label="Delete farm"
                  className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-[#355A3E] flex flex-wrap gap-2">
                {f.soil_type && <span className="bg-[#EEF8E8] px-2 py-0.5 rounded-md capitalize">{f.soil_type.replace('_', ' ')}</span>}
                {f.irrigation_method && <span className="bg-[#EBF4FD] px-2 py-0.5 rounded-md capitalize">{f.irrigation_method}</span>}
                <span className="bg-[#F5FAF2] px-2 py-0.5 rounded-md">{f.crops.length} crop(s)</span>
              </div>
              <button type="button" onClick={() => { setEditingFarm(f); setShowFarmModal(true); }} className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-[#C6E0C1] bg-white text-sm font-semibold text-[#0A6C26]"><Pencil className="w-4 h-4" />{language === 'en' ? 'Edit farm' : 'खेत की जानकारी बदलें'}</button>
              {activeFarm?.id !== f.id && (
                <button
                  type="button"
                  onClick={() => void handleSetActive(f.id)}
                  className="w-full rounded-xl bg-[#EAF7E2] py-1.5 text-xs font-bold text-[#0A6C26] cursor-pointer"
                >
                  Set Active Farm
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Active Farm Crops */}
      {activeFarm && (
        <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#0C2D17]">
              {activeFarm.name} — {language === 'en' ? 'Crops' : 'फसलें'}
            </h2>
            <button
              type="button"
              onClick={() => setShowCropModal(true)}
              className="inline-flex items-center gap-1 rounded-xl bg-[#0A6C26] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'Add Crop' : 'फसल जोड़ें'}</span>
            </button>
          </div>
          {activeFarm.crops.length === 0 ? (
            <p className="text-xs text-[#5B7762]">No crops recorded for this farm yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeFarm.crops.map((c) => (
                <div key={c.id} className="rounded-xl border border-[#E4EFE1] p-3.5 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-[#0C2D17] capitalize">{c.crop}</div>
                    <div className="text-xs text-[#4C6D55]">
                      {c.growth_stage || 'Stage not set'} · Sown: {c.sowing_date}
                    </div>
                    {c.notes && <p className="text-xs text-[#5B7762] mt-1">{c.notes}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCrop(c.id)}
                    aria-label="Delete crop"
                    className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Persistent Farm Tasks */}
      <section className="rounded-2xl border border-[#DCECD8] bg-white p-5 space-y-3 shadow-xs">
        <h2 className="text-lg font-extrabold text-[#0C2D17]">
          {language === 'en' ? 'Farm Tasks' : 'खेत के कार्य'}
        </h2>
        <form onSubmit={handleAddTask} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder={language === 'en' ? 'Add a task (e.g., Check wheat irrigation)...' : 'नया कार्य जोड़ें...'}
            className="flex-1 min-w-[200px] rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={newTaskDue}
            onChange={(e) => setNewTaskDue(e.target.value)}
            className="rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-xl bg-[#0A6C26] px-4 py-2 text-sm font-bold text-white cursor-pointer">
            Add
          </button>
        </form>
        {tasks.length === 0 ? (
          <p className="text-xs text-[#5B7762]">No tasks saved yet.</p>
        ) : (
          <div className="space-y-2">
            {tasks.map((tk) => (
              <div key={tk.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#F6FBF3] px-3 py-2">
                <button
                  type="button"
                  onClick={() => void handleToggleTask(tk)}
                  className="flex items-center gap-2 text-sm text-left cursor-pointer"
                >
                  <CheckCircle2 className={`w-4.5 h-4.5 ${tk.completed ? 'text-[#199E30]' : 'text-[#9CB898]'}`} />
                  <span className={tk.completed ? 'line-through text-[#6C8873]' : 'font-semibold text-[#0C2D17]'}>{tk.title}</span>
                  {tk.due_date && <span className="text-xs text-[#C26700]">{tk.due_date}</span>}
                </button>
                <button type="button" onClick={() => void handleDeleteTask(tk.id)} aria-label="Delete task" className="p-1 text-[#B91C1C] cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {showFarmModal && <FarmFormDialog
        language={language} profile={profile} farm={editingFarm} firstFarm={!farms.length}
        onClose={() => setShowFarmModal(false)} onSaved={onFarmsChanged} />}

      {/* Add Crop Modal */}
      {showCropModal && activeFarm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form onSubmit={handleAddCrop} className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#0C2D17]">{language === 'en' ? 'Add crop to' : 'फसल जोड़ें:'} {activeFarm.name}</h3>
              <button type="button" onClick={() => setShowCropModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <datalist id="farm-crop-options"><option value="wheat"/><option value="tomato"/><option value="potato"/><option value="maize"/><option value="mustard"/><option value="rice"/><option value="soybean"/></datalist>
            <input required list="farm-crop-options" placeholder={language === 'en' ? 'Any crop name (e.g., Wheat, Tomato, Mustard)' : 'फसल का नाम (जैसे गेहूँ, टमाटर, सरसों)'} value={cropForm.crop} onChange={(e) => setCropForm({ ...cropForm, crop: e.target.value })} className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
            <div>
              <label className="block text-xs font-bold text-[#234A2D] mb-1">{language === 'en' ? 'Sowing Date' : 'बुवाई की तारीख'}</label>
              <input required type="date" value={cropForm.sowing_date} onChange={(e) => setCropForm({ ...cropForm, sowing_date: e.target.value })} className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
            </div>
            <input placeholder={language === 'en' ? 'Growth stage (optional)' : 'फसल की अवस्था (वैकल्पिक)'} value={cropForm.growth_stage} onChange={(e) => setCropForm({ ...cropForm, growth_stage: e.target.value })} className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-[#54725B]">{language === 'en' ? 'Last Irrigation' : 'पिछली सिंचाई'}</label>
                <input type="date" value={cropForm.last_irrigation_date} onChange={(e) => setCropForm({ ...cropForm, last_irrigation_date: e.target.value })} className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#54725B]">{language === 'en' ? 'Expected Harvest' : 'अनुमानित कटाई'}</label>
                <input type="date" value={cropForm.expected_harvest_date} onChange={(e) => setCropForm({ ...cropForm, expected_harvest_date: e.target.value })} className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
              </div>
            </div>
            <textarea rows={2} placeholder={language === 'en' ? 'Notes (optional)' : 'नोट (वैकल्पिक)'} value={cropForm.notes} onChange={(e) => setCropForm({ ...cropForm, notes: e.target.value })} className="w-full rounded-xl border border-[#C6E0C1] px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowCropModal(false)} className="rounded-xl border border-[#DCECD8] px-4 py-2 text-sm">{language === 'en' ? 'Cancel' : 'रद्द करें'}</button>
              <button type="submit" className="rounded-xl bg-[#0A6C26] px-5 py-2 text-sm font-bold text-white cursor-pointer">{language === 'en' ? 'Save Crop' : 'फसल सहेजें'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
