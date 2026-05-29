import React, { useState } from 'react';
import { DatabaseService } from '../services/db';
import { 
  CreditCard, 
  Printer, 
  ArrowLeft,
  Upload,
  Pencil,
  Save,
  X,
  CheckCircle,
  ClipboardCheck
} from 'lucide-react';

interface CadetIDCardProps {
  initialCadetId?: string;
  onBack: () => void;
}

export const CadetIDCard: React.FC<CadetIDCardProps> = ({ initialCadetId, onBack }) => {
  const cadets = DatabaseService.getCadets();
  
  const [selectedCadetId, setSelectedCadetId] = useState<string>(
    initialCadetId || (cadets.length > 0 ? cadets[0].id : '')
  );

  // Refresh trigger to re-render after photo updates
  const [refreshKey, setRefreshKey] = useState(0);

  const allCadets = DatabaseService.getCadets();
  const activeCadet = allCadets.find(c => c.id === selectedCadetId);

  const handlePrint = () => {
    window.print();
  };

  // Handle photo upload for an existing cadet
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeCadet) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (JPG or PNG).');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      alert('Photo is too large. Please choose an image under 3MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      DatabaseService.updateCadetPhoto(activeCadet.id, ev.target?.result as string);
      setRefreshKey(prev => prev + 1);
    };
    reader.readAsDataURL(file);
  };

  // reference refreshKey so it participates in render
  void refreshKey;

  // ===== Edit Details state =====
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [form, setForm] = useState({
    last_name: '',
    first_name: '',
    middle_name: '',
    suffix: '',
    age: '' as number | '',
    address: '',
    dob: '',
    pob: '',
    phone: '',
    blood_type: '',
    cadet_status: '',
    commandant: '',
    emergency_name: '',
    emergency_phone: '',
    corps_name: '',
    card_tag: '',
    rank: ''
  });

  const startEditing = () => {
    if (!activeCadet) return;
    setForm({
      last_name: activeCadet.last_name,
      first_name: activeCadet.first_name,
      middle_name: activeCadet.middle_name,
      suffix: activeCadet.suffix,
      age: activeCadet.age,
      address: activeCadet.address,
      dob: activeCadet.dob,
      pob: activeCadet.pob,
      phone: activeCadet.phone,
      blood_type: activeCadet.blood_type || 'O+',
      cadet_status: activeCadet.cadet_status || 'ACTIVE CADET',
      commandant: activeCadet.commandant || 'MAJ. C. REYES',
      emergency_name: activeCadet.emergency_name || 'DMST TACTICAL COMMAND',
      emergency_phone: activeCadet.emergency_phone || '+63 (2) 8888-ROTC',
      corps_name: activeCadet.corps_name || 'ZDSPGC ROTC UNIT',
      card_tag: activeCadet.card_tag || 'TACTICAL',
      rank: activeCadet.rank || ''
    });
    setSavedMsg('');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const handleFormChange = (field: keyof typeof form, value: string) => {
    setForm(prev => ({
      ...prev,
      [field]: field === 'age' ? (value ? Number(value) : '') : value
    }));
  };

  const handleSaveDetails = async () => {
    if (!activeCadet) return;
    if (!form.last_name || !form.first_name || !form.middle_name || !form.age || !form.address || !form.dob || !form.pob || !form.phone) {
      alert('Please complete all required fields before saving.');
      return;
    }

    setIsSaving(true);
    await DatabaseService.updateCadetDetails(activeCadet.id, {
      last_name: form.last_name.trim(),
      first_name: form.first_name.trim(),
      middle_name: form.middle_name.trim(),
      suffix: form.suffix.trim(),
      age: Number(form.age),
      address: form.address.trim(),
      dob: form.dob,
      pob: form.pob.trim(),
      phone: form.phone.trim(),
      blood_type: form.blood_type.trim(),
      cadet_status: form.cadet_status.trim(),
      commandant: form.commandant.trim(),
      emergency_name: form.emergency_name.trim(),
      emergency_phone: form.emergency_phone.trim(),
      corps_name: form.corps_name.trim(),
      card_tag: form.card_tag.trim(),
      rank: form.rank.trim()
    });
    setIsSaving(false);
    setIsEditing(false);
    setRefreshKey(prev => prev + 1);
    setSavedMsg('Cadet details verified and updated successfully!');
    setTimeout(() => setSavedMsg(''), 4000);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      
      {/* Upper Navigation & Controls (Hidden in Print) */}
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 no-print">
        
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Operations</span>
        </button>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <label className="text-xs text-slate-400 font-medium shrink-0">
            Select Roster:
          </label>
          <select
            value={selectedCadetId}
            onChange={(e) => setSelectedCadetId(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono w-full sm:w-64"
          >
            {cadets.map(c => (
              <option key={c.id} value={c.id}>
                {c.id} - {c.last_name}, {c.first_name}
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* Primary Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden no-print">
        
        <div className="p-6 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">E-ID Tactical Badge Studio</h2>
              <p className="text-xs text-slate-400">
                CR80 size tactical identification passes embedded with scan-ready JSON encoded QR logic.
              </p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            {/* Edit / Verify Details */}
            <button
              onClick={startEditing}
              disabled={!activeCadet || isEditing}
              className={`px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 font-bold text-xs rounded-lg transition-colors border border-slate-700 flex items-center space-x-2 ${
                !activeCadet || isEditing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <Pencil className="w-4 h-4" />
              <span>Edit / Verify Details</span>
            </button>

            {/* Upload / Change Photo */}
            <label className={`px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs rounded-lg transition-colors border border-slate-700 flex items-center space-x-2 ${
              !activeCadet ? 'opacity-50 cursor-not-allowed pointer-events-none' : 'cursor-pointer'
            }`}>
              <Upload className="w-4 h-4" />
              <span>{activeCadet?.photo ? 'Change Photo' : 'Add Photo'}</span>
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg"
                onChange={handlePhotoUpload}
                disabled={!activeCadet}
                className="hidden"
              />
            </label>

            <button
              onClick={handlePrint}
              disabled={!activeCadet}
              className={`px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-md flex items-center space-x-2 cursor-pointer ${
                !activeCadet ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <Printer className="w-4 h-4" />
              <span>Print ID Card</span>
            </button>
          </div>
        </div>

        <div className="p-8 bg-slate-950/40 flex flex-col items-center justify-center">

          {/* Success confirmation banner */}
          {savedMsg && (
            <div className="w-full max-w-2xl mb-6 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-xs font-medium flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{savedMsg}</span>
            </div>
          )}

          {/* Edit / Verify Details Panel */}
          {activeCadet && isEditing && (
            <div className="w-full max-w-2xl mb-8 bg-slate-900 border border-cyan-500/30 rounded-2xl shadow-xl overflow-hidden">
              <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ClipboardCheck className="w-5 h-5 text-cyan-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white">Review & Correct Cadet Details (Front & Back)</h3>
                    <p className="text-[11px] text-slate-400">
                      Verify every field shown on both sides of the ID card. Editing the name will regenerate the QR code.
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-cyan-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  {activeCadet.id}
                </span>
              </div>

              <div className="p-5 space-y-4">
                {/* Personal Details Section */}
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Personal Identity (Front of Card)</span>
                </span>

                {/* Name Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1 font-medium">Last Name <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      value={form.last_name}
                      onChange={(e) => handleFormChange('last_name', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1 font-medium">First Name <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      value={form.first_name}
                      onChange={(e) => handleFormChange('first_name', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1 font-medium">Middle Name <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      value={form.middle_name}
                      onChange={(e) => handleFormChange('middle_name', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1 font-medium">Suffix</label>
                    <input
                      type="text"
                      value={form.suffix}
                      onChange={(e) => handleFormChange('suffix', e.target.value)}
                      placeholder="Jr, III"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                {/* Demographics Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1 font-medium">Age <span className="text-rose-500">*</span></label>
                    <input
                      type="number"
                      min="16"
                      max="45"
                      value={form.age}
                      onChange={(e) => handleFormChange('age', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1 font-medium">Date of Birth <span className="text-rose-500">*</span></label>
                    <input
                      type="date"
                      value={form.dob}
                      onChange={(e) => handleFormChange('dob', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1 font-medium">Place of Birth <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      value={form.pob}
                      onChange={(e) => handleFormChange('pob', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                {/* Contact Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1 font-medium">Cellphone Number <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => handleFormChange('phone', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1 font-medium">Address <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => handleFormChange('address', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                {/* CARD HEADER BANNER (top strip) */}
                <div className="pt-3 border-t border-slate-800">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5 mb-2">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Card Header Banner (Top Strip of ID)</span>
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-300 mb-1 font-medium">Unit / Corps Name</label>
                      <input
                        type="text"
                        value={form.corps_name}
                        onChange={(e) => handleFormChange('corps_name', e.target.value)}
                        placeholder="e.g. ZDSPGC ROTC UNIT"
                        className="w-full px-3 py-2 bg-slate-950 border border-amber-500/40 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                      <p className="text-[10px] text-slate-500 mt-0.5">Appears in amber text on the top header of the card.</p>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-300 mb-1 font-medium">Card Badge Tag</label>
                      <input
                        type="text"
                        value={form.card_tag}
                        onChange={(e) => handleFormChange('card_tag', e.target.value)}
                        placeholder="e.g. TACTICAL"
                        className="w-full px-3 py-2 bg-slate-950 border border-amber-500/40 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                      <p className="text-[10px] text-slate-500 mt-0.5">Small tag badge shown on the top-right corner.</p>
                    </div>
                  </div>
                </div>

                {/* FRONT OF CARD additional fields */}
                <div className="pt-3 border-t border-slate-800">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider flex items-center space-x-1.5 mb-2">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Front of Card Fields</span>
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {/* RANK dropdown */}
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-[11px] text-slate-300 mb-1 font-medium flex items-center space-x-1">
                        <span>⭐</span>
                        <span>Rank <span className="text-rose-500">*</span></span>
                      </label>
                      <select
                        value={form.rank}
                        onChange={(e) => handleFormChange('rank', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-950 border border-amber-500/40 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 font-bold"
                      >
                        <option value="">-- Select Rank --</option>
                        <option value="GMA">GMA — Group Master of Arms</option>
                        <option value="1CL">1CL — First Class</option>
                        <option value="2CL">2CL — Second Class</option>
                        <option value="3CL">3CL — Third Class</option>
                        <option value="4CL">4CL — Fourth Class</option>
                      </select>
                      <p className="text-[10px] text-slate-500 mt-0.5">Appears on the ID card beside the cadet's name.</p>
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-300 mb-1 font-medium">Blood Type</label>
                      <input
                        type="text"
                        value={form.blood_type}
                        onChange={(e) => handleFormChange('blood_type', e.target.value)}
                        placeholder="e.g. O+"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-300 mb-1 font-medium">Cadet Status</label>
                      <input
                        type="text"
                        value={form.cadet_status}
                        onChange={(e) => handleFormChange('cadet_status', e.target.value)}
                        placeholder="e.g. ACTIVE CADET"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-300 mb-1 font-medium">Commandant</label>
                      <input
                        type="text"
                        value={form.commandant}
                        onChange={(e) => handleFormChange('commandant', e.target.value)}
                        placeholder="e.g. MAJ. C. REYES"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>
                </div>

                {/* BACK OF CARD additional fields */}
                <div className="pt-3 border-t border-slate-800">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5 mb-2">
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    <span>Back of Card — Emergency Contact</span>
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-300 mb-1 font-medium">Emergency Contact Name</label>
                      <input
                        type="text"
                        value={form.emergency_name}
                        onChange={(e) => handleFormChange('emergency_name', e.target.value)}
                        placeholder="e.g. DMST TACTICAL COMMAND"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-300 mb-1 font-medium">Emergency Contact Number</label>
                      <input
                        type="text"
                        value={form.emergency_phone}
                        onChange={(e) => handleFormChange('emergency_phone', e.target.value)}
                        placeholder="e.g. +63 (2) 8888-ROTC"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyan-500 font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-800">
                  <button
                    onClick={cancelEditing}
                    disabled={isSaving}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-lg transition-colors cursor-pointer flex items-center space-x-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                  <button
                    onClick={handleSaveDetails}
                    disabled={isSaving}
                    className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-md cursor-pointer flex items-center space-x-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSaving ? 'Saving...' : 'Save Corrected Details'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeCadet ? (
            <div className="space-y-6 w-full max-w-md">
              
              {/* ID Card Front Frame */}
              <div className="w-full aspect-[1.58] bg-white text-slate-950 rounded-xl shadow-2xl relative overflow-hidden border border-slate-200 flex flex-col justify-between print-only sm:print-only print-break-inside-avoid">
                
                 {/* Header Strip */}
                 <div className="bg-slate-950 text-white p-3 flex items-center justify-between relative">
                   <div className="absolute top-0 right-0 bottom-0 w-2 bg-amber-500"></div>
                   
                   <div className="flex items-center space-x-2">
                     <div className="w-7 h-7 bg-amber-500 rounded-full flex items-center justify-center text-slate-950 font-bold text-xs shrink-0">
                       ★
                     </div>
                     <div>
                       <span className="text-[9px] font-black tracking-tighter block text-slate-300 uppercase leading-none">
                         REPUBLIC OF THE PHILIPPINES
                       </span>
                       <span className="text-xs font-black tracking-tight block text-amber-400 uppercase">
                         {activeCadet.corps_name || 'ZDSPGC ROTC UNIT'}
                       </span>
                     </div>
                   </div>

                   <span className="text-[7px] font-mono tracking-widest text-slate-400 border border-slate-800 px-1 py-0.5 rounded">
                     {activeCadet.card_tag || 'TACTICAL'}
                  </span>
                </div>

                {/* Body Content */}
                <div className="p-4 flex-1 flex items-stretch justify-between gap-3">
                  
                  {/* Photo & Roster Frame */}
                  <div className="w-24 flex flex-col justify-between shrink-0">
                    
                    {/* Portrait Photo */}
                    <div className="w-full aspect-[0.8] bg-slate-100 border-2 border-slate-300 rounded-lg overflow-hidden relative flex flex-col items-center justify-center text-slate-400">
                      {activeCadet.photo ? (
                        <img src={activeCadet.photo} alt="Cadet" className="absolute inset-0 w-full h-full object-cover" />
                      ) : (
                        <>
                          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center mb-1">
                            <span className="text-xs font-bold text-slate-600">
                              {activeCadet.first_name[0]}{activeCadet.last_name[0]}
                            </span>
                          </div>
                          <span className="text-[7px] font-mono tracking-tighter text-slate-500 uppercase">
                            OFFICIAL PHOTO
                          </span>
                        </>
                      )}

                      {/* Watermark flag */}
                      <div className="absolute bottom-0 inset-x-0 h-1 bg-amber-500"></div>
                    </div>

                    {/* Roster Badge */}
                    <div className="mt-2 text-center">
                      {activeCadet.rank && (
                        <span className="inline-block text-[7px] font-black bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded uppercase tracking-widest mb-0.5">
                          {activeCadet.rank}
                        </span>
                      )}
                      <span className="text-[8px] font-bold text-slate-400 uppercase block leading-none">
                        SERVICE ID
                      </span>
                      <span className="text-xs font-mono font-black text-slate-900 block tracking-tighter">
                        {activeCadet.id}
                      </span>
                    </div>

                  </div>

                  {/* Primary Metadata */}
                  <div className="flex-1 flex flex-col justify-between pl-1">
                    
                     <div>
                       <div className="flex items-center space-x-1.5 mb-0.5">
                         <span className="text-[8px] font-bold text-slate-400 uppercase leading-none">FULL NAME</span>
                         {activeCadet.rank && (
                           <span className="text-[7px] font-black bg-slate-950 text-amber-400 border border-amber-500/60 px-1 py-0.5 rounded uppercase tracking-widest leading-none">
                             {activeCadet.rank}
                           </span>
                         )}
                       </div>
                       <h4 className="text-sm font-black text-slate-950 uppercase tracking-tight leading-tight">
                         {activeCadet.last_name}, {activeCadet.first_name}
                       </h4>
                       {activeCadet.middle_name && (
                         <span className="text-[10px] font-bold text-slate-700 block uppercase -mt-0.5">
                           {activeCadet.middle_name} {activeCadet.suffix}
                         </span>
                       )}
                     </div>

                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[9px] mt-2">
                      <div>
                        <span className="text-slate-400 block text-[7px] uppercase font-bold">DATE OF BIRTH</span>
                        <span className="font-mono font-bold text-slate-800">{activeCadet.dob}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 block text-[7px] uppercase font-bold">BLOOD TYPE</span>
                        <span className="font-mono font-bold text-slate-800">{activeCadet.blood_type || 'O+'}</span>
                      </div>

                      <div className="col-span-2">
                        <span className="text-slate-400 block text-[7px] uppercase font-bold">DOMICILE</span>
                        <span className="font-bold text-slate-800 tracking-tight block truncate">
                          {activeCadet.address}
                        </span>
                      </div>
                    </div>

                    {/* Authorized signature */}
                    <div className="mt-2 pt-1 border-t border-slate-200 flex items-end justify-between">
                      <div>
                        <span className="text-[6px] text-slate-400 block uppercase">COMMANDANT</span>
                        <span className="text-[8px] font-bold text-slate-900 block font-mono">{activeCadet.commandant || 'MAJ. C. REYES'}</span>
                      </div>

                      <div className="text-right">
                        <span className="text-[6px] text-slate-400 block uppercase">STATUS</span>
                        <span className="text-[8px] font-black text-emerald-600 block uppercase">{activeCadet.cadet_status || 'ACTIVE CADET'}</span>
                      </div>
                    </div>

                  </div>

                  {/* High-fidelity QR Code Embed */}
                  <div className="w-20 flex flex-col items-center justify-center shrink-0 border-l border-slate-100 pl-2">
                    {activeCadet.qr_code ? (
                      <div className="p-0.5 bg-white border border-slate-300 rounded shadow-xs">
                        <img 
                          src={activeCadet.qr_code} 
                          alt="QR Code" 
                          className="w-full aspect-square"
                        />
                      </div>
                    ) : (
                      <div className="w-full aspect-square bg-slate-100 border border-slate-200 flex items-center justify-center text-[8px] text-slate-400">
                        NO QR
                      </div>
                    )}
                    <span className="text-[6px] text-slate-400 font-mono tracking-tighter mt-1 block text-center">
                      SCAN FOR ACCESS
                    </span>
                  </div>

                </div>

                {/* Bottom colored strip */}
                <div className="h-1.5 bg-amber-500 w-full"></div>

              </div>

              {/* Back of Card Frame */}
              <div className="w-full aspect-[1.58] bg-slate-50 text-slate-900 rounded-xl shadow-2xl p-4 flex flex-col justify-between border border-slate-300 print-only sm:print-only print-break-inside-avoid">
                
                <div>
                  <div className="border-b-2 border-slate-900 pb-1 mb-2">
                    <span className="text-[9px] font-black tracking-tight text-slate-950 block uppercase">
                      TERMS & CONDITIONS OF TACTICAL PASS
                    </span>
                  </div>

                  <ol className="list-decimal list-inside text-[8px] text-slate-700 space-y-1 leading-tight">
                    <li>This card is an official document of the ROTC Department and must be worn at all tactical formations.</li>
                    <li>If found, please surrender immediately to the nearest Department of Military Science & Tactics (DMST) headquarters.</li>
                    <li>Impersonation or unauthorized usage is subject to strict military and academic disciplinary board penalties.</li>
                  </ol>
                </div>

                {/* Emergency Contact block */}
                <div className="bg-white p-2 rounded border border-slate-200">
                  <span className="text-[7px] font-bold text-slate-400 uppercase block">
                    IN CASE OF EMERGENCY, PLEASE NOTIFY:
                  </span>
                  <div className="flex justify-between items-center mt-0.5">
                    <span className="text-[9px] font-bold text-slate-900">
                      {activeCadet.emergency_name || 'DMST TACTICAL COMMAND'}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-rose-600">
                      {activeCadet.emergency_phone || '+63 (2) 8888-ROTC'}
                    </span>
                  </div>
                  <div className="text-[8px] text-slate-500 mt-0.5">
                    Cadet Direct Phone: <span className="font-mono text-slate-800">{activeCadet.phone}</span>
                  </div>
                </div>

                {/* Barcode representation */}
                <div className="text-center pt-1">
                  <div className="font-mono text-xs tracking-widest text-slate-900 select-none block scale-y-125">
                    ||||| | |||| || | ||||| || |||
                  </div>
                  <span className="text-[6px] font-mono text-slate-400 tracking-widest block mt-0.5">
                    AUTH-TAG-{activeCadet.id}
                  </span>
                </div>

              </div>

            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-xs text-slate-500">No cadet profile available for ID Generation.</p>
            </div>
          )}

        </div>

      </div>

      {/* Print View Wrapper (Visible ONLY during Printing) */}
      <div className="hidden print:block">
        {activeCadet && (
          <div className="space-y-8 pt-4">
            
            <div className="text-center mb-4">
              <span className="text-xs font-mono text-slate-500 block">
                ROTC TACTICAL IDENTIFICATION BADGE • PRINT AUTHORIZED
              </span>
            </div>

            {/* Front of Card */}
            <div className="w-[337px] h-[212px] bg-white text-slate-950 rounded-xl relative overflow-hidden border-2 border-slate-900 flex flex-col justify-between mx-auto print-break-inside-avoid">
              
              {/* Header Strip */}
              <div className="bg-slate-950 text-white p-2.5 flex items-center justify-between relative">
                <div className="absolute top-0 right-0 bottom-0 w-2 bg-amber-500"></div>
                
                <div className="flex items-center space-x-2">
                   <div className="w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center text-slate-950 font-bold text-xs shrink-0">
                     ★
                   </div>
                   <div>
                     <span className="text-[8px] font-black tracking-tighter block text-slate-300 uppercase leading-none">
                       REPUBLIC OF THE PHILIPPINES
                     </span>
                     <span className="text-[11px] font-black tracking-tight block text-amber-400 uppercase">
                       {activeCadet.corps_name || 'ZDSPGC ROTC UNIT'}
                     </span>
                   </div>
                 </div>

                 <span className="text-[6px] font-mono tracking-widest text-slate-400 border border-slate-800 px-1 py-0.5 rounded">
                   {activeCadet.card_tag || 'TACTICAL'}
                 </span>
              </div>

              {/* Body Content */}
              <div className="p-3 flex-1 flex items-stretch justify-between gap-2">
                
                {/* Photo & Roster Frame */}
                <div className="w-20 flex flex-col justify-between shrink-0">
                  <div className="w-full aspect-[0.8] bg-slate-100 border border-slate-300 rounded overflow-hidden relative flex flex-col items-center justify-center text-slate-400">
                    {activeCadet.photo ? (
                      <img src={activeCadet.photo} alt="Cadet" className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-bold text-slate-600">
                        {activeCadet.first_name[0]}{activeCadet.last_name[0]}
                      </span>
                    )}
                    <div className="absolute bottom-0 inset-x-0 h-1 bg-amber-500"></div>
                  </div>

                  <div className="text-center">
                    {activeCadet.rank && (
                      <span className="inline-block text-[6px] font-black bg-amber-500 text-slate-950 px-1 py-0.5 rounded uppercase tracking-widest mb-0.5">
                        {activeCadet.rank}
                      </span>
                    )}
                    <span className="text-[7px] font-bold text-slate-400 uppercase block leading-none">
                      SERVICE ID
                    </span>
                    <span className="text-[10px] font-mono font-black text-slate-900 block tracking-tighter">
                      {activeCadet.id}
                    </span>
                  </div>
                </div>

                {/* Primary Metadata */}
                <div className="flex-1 flex flex-col justify-between pl-1">
                  <div>
                    <div className="flex items-center space-x-1.5 mb-0.5">
                      <span className="text-[7px] font-bold text-slate-400 uppercase leading-none">FULL NAME</span>
                      {activeCadet.rank && (
                        <span className="text-[6px] font-black bg-slate-950 text-amber-400 border border-amber-500/60 px-1 py-0.5 rounded uppercase tracking-widest leading-none">
                          {activeCadet.rank}
                        </span>
                      )}
                    </div>
                    <h4 className="text-xs font-black text-slate-950 uppercase tracking-tight leading-tight">
                      {activeCadet.last_name}, {activeCadet.first_name}
                    </h4>
                    {activeCadet.middle_name && (
                      <span className="text-[8px] font-bold text-slate-700 block uppercase -mt-0.5">
                        {activeCadet.middle_name} {activeCadet.suffix}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-x-1 gap-y-0.5 text-[8px] mt-1">
                    <div>
                      <span className="text-slate-400 block text-[6px] uppercase font-bold">DATE OF BIRTH</span>
                      <span className="font-mono font-bold text-slate-800">{activeCadet.dob}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 block text-[6px] uppercase font-bold">BLOOD TYPE</span>
                      <span className="font-mono font-bold text-slate-800">{activeCadet.blood_type || 'O+'}</span>
                    </div>

                    <div className="col-span-2">
                      <span className="text-slate-400 block text-[6px] uppercase font-bold">DOMICILE</span>
                      <span className="font-bold text-slate-800 tracking-tight block truncate text-[7px]">
                        {activeCadet.address}
                      </span>
                    </div>
                  </div>

                  <div className="mt-1 pt-0.5 border-t border-slate-200 flex items-end justify-between">
                    <div>
                      <span className="text-[5px] text-slate-400 block uppercase">COMMANDANT</span>
                      <span className="text-[7px] font-bold text-slate-900 block font-mono">{activeCadet.commandant || 'MAJ. C. REYES'}</span>
                    </div>

                    <div className="text-right">
                      <span className="text-[5px] text-slate-400 block uppercase">STATUS</span>
                      <span className="text-[7px] font-black text-emerald-600 block uppercase">{activeCadet.cadet_status || 'ACTIVE CADET'}</span>
                    </div>
                  </div>
                </div>

                {/* QR Code Embed */}
                <div className="w-16 flex flex-col items-center justify-center shrink-0 border-l border-slate-100 pl-1">
                  {activeCadet.qr_code && (
                    <div className="p-0.5 bg-white border border-slate-300 rounded">
                      <img 
                        src={activeCadet.qr_code} 
                        alt="QR Code" 
                        className="w-full aspect-square"
                      />
                    </div>
                  )}
                  <span className="text-[5px] text-slate-400 font-mono tracking-tighter mt-0.5 block text-center">
                    SCAN FOR ACCESS
                  </span>
                </div>

              </div>

              <div className="h-1 bg-amber-500 w-full"></div>

            </div>

            {/* Back of Card */}
            <div className="w-[337px] h-[212px] bg-slate-50 text-slate-900 rounded-xl p-3 flex flex-col justify-between border-2 border-slate-900 mx-auto print-break-inside-avoid">
              
              <div>
                <div className="border-b border-slate-900 pb-0.5 mb-1">
                  <span className="text-[8px] font-black tracking-tight text-slate-950 block uppercase">
                    TERMS & CONDITIONS OF TACTICAL PASS
                  </span>
                </div>

                <ol className="list-decimal list-inside text-[7px] text-slate-700 space-y-0.5 leading-tight">
                  <li>This card is an official document of the ROTC Department and must be worn at all tactical formations.</li>
                  <li>If found, please surrender immediately to the nearest Department of Military Science & Tactics (DMST).</li>
                  <li>Impersonation or unauthorized usage is subject to strict penalties.</li>
                </ol>
              </div>

              <div className="bg-white p-1.5 rounded border border-slate-200">
                <span className="text-[6px] font-bold text-slate-400 uppercase block">
                  IN CASE OF EMERGENCY, PLEASE NOTIFY:
                </span>
                <div className="flex justify-between items-center">
                  <span className="text-[8px] font-bold text-slate-900">
                    {activeCadet.emergency_name || 'DMST TACTICAL COMMAND'}
                  </span>
                  <span className="text-[8px] font-mono font-bold text-rose-600">
                    {activeCadet.emergency_phone || '+63 (2) 8888-ROTC'}
                  </span>
                </div>
                <div className="text-[7px] text-slate-500">
                  Cadet Direct Phone: <span className="font-mono text-slate-800">{activeCadet.phone}</span>
                </div>
              </div>

              <div className="text-center">
                <div className="font-mono text-[10px] tracking-widest text-slate-900 select-none block">
                  ||||| | |||| || | ||||| || |||
                </div>
                <span className="text-[5px] font-mono text-slate-400 tracking-widest block">
                  AUTH-TAG-{activeCadet.id}
                </span>
              </div>

            </div>

          </div>
        )}
      </div>

    </div>
  );
};
