import React, { useState } from 'react';
import { DatabaseService } from '../services/db';
import { 
  UserPlus, 
  User, 
  MapPin, 
  Calendar, 
  Phone, 
  CheckCircle, 
  Sparkles,
  ArrowLeft,
  QrCode,
  Camera,
  Upload,
  X
} from 'lucide-react';

interface AddCadetFormProps {
  onCadetAdded: (cadetId: string) => void;
  onBack: () => void;
}

export const AddCadetForm: React.FC<AddCadetFormProps> = ({ onCadetAdded, onBack }) => {
  // Form fields
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [suffix, setSuffix] = useState('');
  const [age, setAge] = useState<number | ''>('');
  const [address, setAddress] = useState('');
  const [dob, setDob] = useState('');
  const [pob, setPob] = useState('');
  const [phone, setPhone] = useState('');
  const [rank, setRank] = useState('');
  const [photo, setPhoto] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successCadetId, setSuccessCadetId] = useState('');

  // Handle photo file selection and convert to Base64
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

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
      setPhoto(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Preset auto-fills for lightning assessment
  const sampleProfiles = [
    {
      lastName: 'Rizal',
      firstName: 'Jose',
      middleName: 'Mercado',
      suffix: '',
      age: 21,
      address: 'Calamba, Laguna',
      dob: '2005-06-19',
      pob: 'Calamba, Laguna',
      phone: '+63 917 888 1861'
    },
    {
      lastName: 'Bonifacio',
      firstName: 'Andres',
      middleName: 'Castro',
      suffix: '',
      age: 22,
      address: 'Tondo, Manila',
      dob: '2004-11-30',
      pob: 'Tondo, Manila',
      phone: '+63 918 123 1896'
    },
    {
      lastName: 'Jacinto',
      firstName: 'Emilio',
      middleName: 'Dizon',
      suffix: '',
      age: 19,
      address: 'Trozo, Manila',
      dob: '2006-12-15',
      pob: 'Manila',
      phone: '+63 922 999 1897'
    }
  ];

  const handleAutoFill = () => {
    const random = sampleProfiles[Math.floor(Math.random() * sampleProfiles.length)];
    setLastName(random.lastName);
    setFirstName(random.firstName);
    setMiddleName(random.middleName);
    setSuffix(random.suffix);
    setAge(random.age);
    setAddress(random.address);
    setDob(random.dob);
    setPob(random.pob);
    setPhone(random.phone);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lastName || !firstName || !middleName || !age || !address || !dob || !pob || !phone) {
      alert("Please complete all primary core fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const newCadet = await DatabaseService.addCadet({
        last_name: lastName.trim(),
        first_name: firstName.trim(),
        middle_name: middleName.trim(),
        suffix: suffix.trim(),
        age: Number(age),
        address: address.trim(),
        dob,
        pob: pob.trim(),
        phone: phone.trim(),
        photo: photo || undefined,
        rank: rank || undefined
      });

      setSuccessCadetId(newCadet.id);
      setIsSubmitting(false);

    } catch (err) {
      console.error("Error committing cadet", err);
      alert("An unexpected local write error occurred. Please clear workspace variables.");
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setLastName('');
    setFirstName('');
    setMiddleName('');
    setSuffix('');
    setAge('');
    setAddress('');
    setDob('');
    setPob('');
    setPhone('');
    setRank('');
    setPhoto('');
    setSuccessCadetId('');
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      
      {/* Back & Heading */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Administration Console</span>
        </button>

        <button
          type="button"
          onClick={handleAutoFill}
          title="Instantly pre-fill legitimate evaluation data"
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold rounded-lg border border-slate-700 transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Auto-Fill Fast Sample Data</span>
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        
        {/* Card Heading */}
        <div className="p-6 bg-slate-950 border-b border-slate-800 flex items-center space-x-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Enlistment & Matrix Automation</h2>
            <p className="text-xs text-slate-400">
              Register active service trainees. Embedded algorithms instantaneously provision individual offline JSON QR structures.
            </p>
          </div>
        </div>

        {successCadetId ? (
          /* SUCCESS STATE */
          <div className="p-8 text-center space-y-6">
            
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
              <CheckCircle className="w-8 h-8 animate-bounce" />
            </div>

            <div>
              <span className="text-xs font-mono uppercase bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded font-bold">
                Cadet Registry Provisioned
              </span>
              <h3 className="text-xl font-bold text-white mt-2">
                {firstName} {lastName} {suffix}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Assigned ROTC Matrix Service Identifier: <span className="text-amber-400 font-mono font-bold">{successCadetId}</span>
              </p>
            </div>

            {/* Generated payload view */}
            <div className="max-w-xs mx-auto p-4 bg-slate-950 rounded-xl border border-slate-800">
              <div className="flex items-center justify-center space-x-2 text-xs text-slate-400 mb-2">
                <QrCode className="w-4 h-4 text-amber-500" />
                <span>Generated Matrix Data</span>
              </div>
              <code className="text-[10px] text-amber-400 font-mono block text-left bg-slate-900 p-2 rounded break-all">
                {`{\n  "cadet_id": "${successCadetId}",\n  "name": "${firstName} ${lastName}"\n}`}
              </code>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                onClick={() => onCadetAdded(successCadetId)}
                className="w-full sm:w-auto px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Open Real E-ID Card Studio
              </button>

              <button
                onClick={handleReset}
                className="w-full sm:w-auto px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Enlist Another Cadet
              </button>
            </div>

          </div>
        ) : (
          /* FORM STATE */
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">

            {/* Section 0: Official Photo Upload */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                <Camera className="w-3.5 h-3.5 text-amber-500" />
                <span>Official ID Photo</span>
              </label>

              <div className="flex items-center space-x-4">
                {/* Photo Preview */}
                <div className="relative w-24 h-28 rounded-lg border-2 border-dashed border-slate-700 bg-slate-950 overflow-hidden shrink-0 flex items-center justify-center">
                  {photo ? (
                    <>
                      <img src={photo} alt="Cadet" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPhoto('')}
                        title="Remove photo"
                        className="absolute top-1 right-1 p-0.5 bg-rose-500 hover:bg-rose-400 text-white rounded-full cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </>
                  ) : (
                    <div className="text-center text-slate-600">
                      <User className="w-7 h-7 mx-auto" />
                      <span className="text-[8px] font-mono block mt-1">NO PHOTO</span>
                    </div>
                  )}
                </div>

                {/* Upload Control */}
                <div className="flex-1">
                  <label className="inline-flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold rounded-lg border border-slate-700 transition-colors cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{photo ? 'Change Photo' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/jpg"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[11px] text-slate-500 mt-2">
                    Upload a clear portrait (JPG/PNG, max 3MB). It will appear on the cadet's E-ID card.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 1: Core Name Identity */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                <User className="w-3.5 h-3.5 text-amber-500" />
                <span>Primary Identity</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">
                    Last Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="e.g. Dela Cruz"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">
                    First Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g. Juan"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">
                    Middle Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={middleName}
                    onChange={(e) => setMiddleName(e.target.value)}
                    placeholder="e.g. Bautista"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">
                    Suffix
                  </label>
                  <input
                    type="text"
                    value={suffix}
                    onChange={(e) => setSuffix(e.target.value)}
                    placeholder="e.g. Jr, III"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

              </div>

              {/* Rank Row */}
              <div className="mt-3">
                <label className="block text-xs text-slate-300 mb-1 font-medium flex items-center space-x-1">
                  <span>⭐</span>
                  <span>Rank</span>
                </label>
                <select
                  value={rank}
                  onChange={(e) => setRank(e.target.value)}
                  className="w-full sm:w-48 px-3 py-2 bg-slate-950 border border-amber-500/30 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 font-bold"
                >
                  <option value="">-- Select Rank --</option>
                  <option value="GMA">GMA — Group Master of Arms</option>
                  <option value="1CL">1CL — First Class</option>
                  <option value="2CL">2CL — Second Class</option>
                  <option value="3CL">3CL — Third Class</option>
                  <option value="4CL">4CL — Fourth Class</option>
                </select>
              </div>

            </div>


            {/* Section 2: Personal Registry */}
            <div className="pt-4 border-t border-slate-800">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span>Demographics & Birth Records</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">
                    Age <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="16"
                    max="45"
                    required
                    value={age}
                    onChange={(e) => setAge(e.target.value ? Number(e.target.value) : '')}
                    placeholder="e.g. 21"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">
                    Date of Birth <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">
                    Place of Birth <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={pob}
                    onChange={(e) => setPob(e.target.value)}
                    placeholder="City / Province"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

              </div>
            </div>

            {/* Section 3: Contact & Domicile */}
            <div className="pt-4 border-t border-slate-800">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                <span>Contact & Permanent Domicile</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium flex items-center space-x-1">
                    <Phone className="w-3 h-3 text-slate-500" />
                    <span>Cellphone Number <span className="text-rose-500">*</span></span>
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+63 917 000 0000"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 font-mono"
                  />
                  <span className="text-[10px] text-slate-500 block mt-1">
                    Used to trigger auto SMS simulation updates.
                  </span>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">
                    Address <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House/Unit No., Street Name, Barangay, City/Municipality"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 resize-none"
                  ></textarea>
                </div>

              </div>
            </div>

            {/* Actions */}
            <div className="pt-6 border-t border-slate-800 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={onBack}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-md cursor-pointer flex items-center space-x-2"
              >
                <span>{isSubmitting ? 'Encoding Matrix...' : 'Commit Cadet & Generate QR'}</span>
              </button>
            </div>

          </form>
        )}

      </div>

    </div>
  );
};
