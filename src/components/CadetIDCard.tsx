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
  CheckCircle2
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

  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [isSavingDetails, setIsSavingDetails] = useState(false);
  const [detailSuccess, setDetailSuccess] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editFirstName, setEditFirstName] = useState('');
  const [editMiddleName, setEditMiddleName] = useState('');
  const [editSuffix, setEditSuffix] = useState('');
  const [editAge, setEditAge] = useState<number | ''>('');
  const [editAddress, setEditAddress] = useState('');
  const [editDob, setEditDob] = useState('');
  const [editPob, setEditPob] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editBloodType, setEditBloodType] = useState('');
  const [editCommandant, setEditCommandant] = useState('');
  const [editCardStatus, setEditCardStatus] = useState('');
  const [editEmergencyContactName, setEditEmergencyContactName] = useState('');
  const [editEmergencyContactPhone, setEditEmergencyContactPhone] = useState('');
  const [editBackNote, setEditBackNote] = useState('');

  const frontBloodType = activeCadet?.blood_type || 'O+';
  const frontCommandant = activeCadet?.commandant || 'MAJ. C. REYES';
  const frontCardStatus = activeCadet?.card_status || 'ACTIVE CADET';
  const backEmergencyContactName = activeCadet?.emergency_contact_name || 'DMST TACTICAL COMMAND';
  const backEmergencyContactPhone = activeCadet?.emergency_contact_phone || '+63 (2) 8888-ROTC';
  const backNote = activeCadet?.back_note || 'This ID confirms the bearer is a registered ZDSPGC ROTC Unit cadet for attendance verification.';

  const handlePrint = () => {
    window.print();
  };

  const handleStartEdit = () => {
    if (!activeCadet) return;
    setEditLastName(activeCadet.last_name);
    setEditFirstName(activeCadet.first_name);
    setEditMiddleName(activeCadet.middle_name);
    setEditSuffix(activeCadet.suffix);
    setEditAge(activeCadet.age);
    setEditAddress(activeCadet.address);
    setEditDob(activeCadet.dob);
    setEditPob(activeCadet.pob);
    setEditPhone(activeCadet.phone);
    setEditBloodType(activeCadet.blood_type || 'O+');
    setEditCommandant(activeCadet.commandant || 'MAJ. C. REYES');
    setEditCardStatus(activeCadet.card_status || 'ACTIVE CADET');
    setEditEmergencyContactName(activeCadet.emergency_contact_name || 'DMST TACTICAL COMMAND');
    setEditEmergencyContactPhone(activeCadet.emergency_contact_phone || '+63 (2) 8888-ROTC');
    setEditBackNote(activeCadet.back_note || 'This ID confirms the bearer is a registered ZDSPGC ROTC Unit cadet for attendance verification.');
    setDetailSuccess('');
    setIsEditingDetails(true);
  };

  const handleCancelEdit = () => {
    setIsEditingDetails(false);
    setDetailSuccess('');
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCadet) return;

    if (!editLastName.trim() || !editFirstName.trim() || !editMiddleName.trim() || !editAge || !editAddress.trim() || !editDob || !editPob.trim() || !editPhone.trim() || !editBloodType.trim() || !editCommandant.trim() || !editCardStatus.trim() || !editEmergencyContactName.trim() || !editEmergencyContactPhone.trim()) {
      alert('Please complete all required cadet detail fields before saving.');
      return;
    }

    setIsSavingDetails(true);
    try {
      await DatabaseService.updateCadetDetails(activeCadet.id, {
        last_name: editLastName.trim(),
        first_name: editFirstName.trim(),
        middle_name: editMiddleName.trim(),
        suffix: editSuffix.trim(),
        age: Number(editAge),
        address: editAddress.trim(),
        dob: editDob,
        pob: editPob.trim(),
        phone: editPhone.trim(),
        blood_type: editBloodType.trim(),
        commandant: editCommandant.trim(),
        card_status: editCardStatus.trim(),
        emergency_contact_name: editEmergencyContactName.trim(),
        emergency_contact_phone: editEmergencyContactPhone.trim(),
        back_note: editBackNote.trim()
      });

      setIsEditingDetails(false);
      setDetailSuccess('Front and back ID card details updated. Preview, printable card, and QR name payload were refreshed.');
      setRefreshKey(prev => prev + 1);
      setTimeout(() => setDetailSuccess(''), 4000);
    } catch (error) {
      console.error('Unable to update cadet details', error);
      alert('Unable to update cadet details. Please try again.');
    } finally {
      setIsSavingDetails(false);
    }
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

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      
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
            onChange={(e) => {
              setSelectedCadetId(e.target.value);
              setIsEditingDetails(false);
              setDetailSuccess('');
            }}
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

          <div className="flex items-center space-x-2">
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
          
          {activeCadet ? (
            <div className="w-full max-w-5xl grid grid-cols-1 xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] gap-6 items-start">
              <div className="space-y-6">
              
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
                        ROTC CADET CORPS
                      </span>
                    </div>
                  </div>

                  <span className="text-[7px] font-mono tracking-widest text-slate-400 border border-slate-800 px-1 py-0.5 rounded">
                    TACTICAL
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
                      <span className="text-[8px] font-bold text-slate-400 block uppercase leading-none">
                        FULL NAME
                      </span>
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
                        <span className="font-mono font-bold text-slate-800">{frontBloodType}</span>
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
                        <span className="text-[8px] font-bold text-slate-900 block font-mono">{frontCommandant}</span>
                      </div>

                      <div className="text-right">
                        <span className="text-[6px] text-slate-400 block uppercase">STATUS</span>
                        <span className="text-[8px] font-black text-emerald-600 block uppercase">{frontCardStatus}</span>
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
                    <li>{backNote}</li>
                  </ol>
                </div>

                {/* Emergency Contact block */}
                <div className="bg-white p-2 rounded border border-slate-200">
                  <span className="text-[7px] font-bold text-slate-400 uppercase block">
                    IN CASE OF EMERGENCY, PLEASE NOTIFY:
                  </span>
                  <div className="flex justify-between items-center mt-0.5">
                    <span className="text-[9px] font-bold text-slate-900">
                      {backEmergencyContactName}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-rose-600">
                      {backEmergencyContactPhone}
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

              <div className="bg-slate-950 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
                <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-white">Review / Edit Cadet Details</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Check spelling, contact data, birth details, and address before printing the ID card.
                    </p>
                  </div>

                  {isEditingDetails ? (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-lg border border-slate-700 transition-colors flex items-center space-x-1.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStartEdit}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit Details</span>
                    </button>
                  )}
                </div>

                {detailSuccess && (
                  <div className="m-5 mb-0 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-xs font-medium flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{detailSuccess}</span>
                  </div>
                )}

                {!isEditingDetails ? (
                  <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Last Name</span>
                      <span className="text-slate-100 font-semibold">{activeCadet.last_name}</span>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">First Name</span>
                      <span className="text-slate-100 font-semibold">{activeCadet.first_name}</span>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Middle Name</span>
                      <span className="text-slate-100 font-semibold">{activeCadet.middle_name || 'Not set'}</span>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Suffix</span>
                      <span className="text-slate-100 font-semibold">{activeCadet.suffix || 'None'}</span>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Age</span>
                      <span className="text-slate-100 font-semibold">{activeCadet.age}</span>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Date of Birth</span>
                      <span className="text-slate-100 font-mono font-semibold">{activeCadet.dob}</span>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Place of Birth</span>
                      <span className="text-slate-100 font-semibold">{activeCadet.pob}</span>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Cellphone Number</span>
                      <span className="text-slate-100 font-mono font-semibold">{activeCadet.phone}</span>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 sm:col-span-2">
                      <span className="text-[10px] text-slate-500 font-bold uppercase block">Address</span>
                      <span className="text-slate-100 font-semibold">{activeCadet.address}</span>
                    </div>
                    <div className="p-3 bg-amber-500/5 rounded-lg border border-amber-500/20 sm:col-span-2">
                      <span className="text-[10px] text-amber-400 font-bold uppercase block mb-2">Front ID Card Details</span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold uppercase block">Blood Type</span>
                          <span className="text-slate-100 font-mono font-semibold">{frontBloodType}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold uppercase block">Commandant</span>
                          <span className="text-slate-100 font-mono font-semibold">{frontCommandant}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold uppercase block">Card Status</span>
                          <span className="text-emerald-400 font-mono font-semibold">{frontCardStatus}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-3 bg-cyan-500/5 rounded-lg border border-cyan-500/20 sm:col-span-2">
                      <span className="text-[10px] text-cyan-400 font-bold uppercase block mb-2">Back ID Card Details</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold uppercase block">Emergency Contact</span>
                          <span className="text-slate-100 font-semibold">{backEmergencyContactName}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold uppercase block">Emergency Phone</span>
                          <span className="text-slate-100 font-mono font-semibold">{backEmergencyContactPhone}</span>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-[10px] text-slate-500 font-bold uppercase block">Back Note / Clarification</span>
                          <span className="text-slate-100 font-semibold">{backNote}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSaveDetails} className="p-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Last Name</label>
                        <input value={editLastName} onChange={(e) => setEditLastName(e.target.value)} className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500" />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">First Name</label>
                        <input value={editFirstName} onChange={(e) => setEditFirstName(e.target.value)} className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500" />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Middle Name</label>
                        <input value={editMiddleName} onChange={(e) => setEditMiddleName(e.target.value)} className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500" />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Suffix</label>
                        <input value={editSuffix} onChange={(e) => setEditSuffix(e.target.value)} placeholder="Jr, III, etc." className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500" />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Age</label>
                        <input type="number" min="16" max="45" value={editAge} onChange={(e) => setEditAge(e.target.value ? Number(e.target.value) : '')} className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500" />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Date of Birth</label>
                        <input type="date" value={editDob} onChange={(e) => setEditDob(e.target.value)} className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 font-mono" />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Place of Birth</label>
                        <input value={editPob} onChange={(e) => setEditPob(e.target.value)} className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500" />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Cellphone Number</label>
                        <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 font-mono" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Address</label>
                        <textarea rows={3} value={editAddress} onChange={(e) => setEditAddress(e.target.value)} className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 resize-none" />
                      </div>
                      <div className="sm:col-span-2 pt-3 border-t border-slate-800">
                        <span className="text-[10px] text-amber-400 font-bold uppercase block mb-3">Front ID Card Details</span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Blood Type</label>
                            <input value={editBloodType} onChange={(e) => setEditBloodType(e.target.value)} placeholder="O+" className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 font-mono" />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Commandant</label>
                            <input value={editCommandant} onChange={(e) => setEditCommandant(e.target.value)} placeholder="MAJ. C. REYES" className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 font-mono" />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Card Status</label>
                            <input value={editCardStatus} onChange={(e) => setEditCardStatus(e.target.value)} placeholder="ACTIVE CADET" className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 font-mono" />
                          </div>
                        </div>
                      </div>
                      <div className="sm:col-span-2 pt-3 border-t border-slate-800">
                        <span className="text-[10px] text-cyan-400 font-bold uppercase block mb-3">Back ID Card Details</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Emergency Contact Name</label>
                            <input value={editEmergencyContactName} onChange={(e) => setEditEmergencyContactName(e.target.value)} placeholder="DMST TACTICAL COMMAND" className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500" />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Emergency Contact Phone</label>
                            <input value={editEmergencyContactPhone} onChange={(e) => setEditEmergencyContactPhone(e.target.value)} placeholder="+63 (2) 8888-ROTC" className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 font-mono" />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Back Note / Clarification</label>
                            <textarea rows={3} value={editBackNote} onChange={(e) => setEditBackNote(e.target.value)} className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 resize-none" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingDetails}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center space-x-1.5 disabled:opacity-60"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{isSavingDetails ? 'Saving...' : 'Save Corrected Details'}</span>
                      </button>
                    </div>
                  </form>
                )}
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
                      ROTC CADET CORPS
                    </span>
                  </div>
                </div>

                <span className="text-[6px] font-mono tracking-widest text-slate-400 border border-slate-800 px-1 py-0.5 rounded">
                  TACTICAL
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
                    <span className="text-[7px] font-bold text-slate-400 block uppercase leading-none">
                      FULL NAME
                    </span>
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
                      <span className="font-mono font-bold text-slate-800">{frontBloodType}</span>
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
                      <span className="text-[7px] font-bold text-slate-900 block font-mono">{frontCommandant}</span>
                    </div>

                    <div className="text-right">
                      <span className="text-[5px] text-slate-400 block uppercase">STATUS</span>
                      <span className="text-[7px] font-black text-emerald-600 block uppercase">{frontCardStatus}</span>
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
                  <li>{backNote}</li>
                </ol>
              </div>

              <div className="bg-white p-1.5 rounded border border-slate-200">
                <span className="text-[6px] font-bold text-slate-400 uppercase block">
                  IN CASE OF EMERGENCY, PLEASE NOTIFY:
                </span>
                <div className="flex justify-between items-center">
                  <span className="text-[8px] font-bold text-slate-900">
                    {backEmergencyContactName}
                  </span>
                  <span className="text-[8px] font-mono font-bold text-rose-600">
                    {backEmergencyContactPhone}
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
