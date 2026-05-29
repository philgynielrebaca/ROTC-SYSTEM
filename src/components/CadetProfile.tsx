import React, { useState } from 'react';
import { User } from '../types';
import { DatabaseService } from '../services/db';
import { 
  User as UserIcon, 
  QrCode, 
  Calendar, 
  MapPin, 
  Phone, 
  Clock, 
  Sparkles,
  CheckCircle,
  AlertCircle,
  LogIn,
  LogOut,
  BarChart3
} from 'lucide-react';

interface CadetProfileProps {
  currentUser: User;
  onUpdateUser: (updated: User) => void;
  onNavigateToScanner: () => void;
}

export const CadetProfile: React.FC<CadetProfileProps> = ({
  currentUser,
  onUpdateUser,
  onNavigateToScanner
}) => {
  const cadets = DatabaseService.getCadets();
  
  // Find linked cadet
  const linkedCadet = cadets.find(c => c.id === currentUser.cadet_id);
  
  const [selectedLink, setSelectedLink] = useState('');
  
  const handleLinkRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLink) return;

    const updated: User = {
      ...currentUser,
      cadet_id: selectedLink
    };

    DatabaseService.saveUser(updated);
    onUpdateUser(updated);
  };

  // Personal logs
  const personalLogs = DatabaseService.getAttendanceLogs().filter(
    l => l.cadet_id === currentUser.cadet_id
  );

  // Statistics calculation
  const todayStr = new Date().toISOString().split('T')[0];
  const todayLog = personalLogs.find(l => l.date === todayStr);
  const totalDays = personalLogs.length;
  const onTimeDays = personalLogs.filter(l => l.status === 'On Time').length;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      
      {/* Welcome Message */}
      <div className="mb-8">
        <span className="text-xs font-mono uppercase bg-amber-500/10 text-amber-400 px-2.5 py-1 rounded font-bold">
          Cadet Personal Headquarters
        </span>
        <h1 className="text-2xl font-bold text-white mt-2">
          Welcome, {currentUser.name}
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Review your training credentials, personal JSON Matrix Tag, and compiled formation telemetry.
        </p>
      </div>

      {linkedCadet ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Virtual ID Badge & QR Code */}
          <div className="lg:col-span-1 space-y-6">
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-center relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1.5 bg-amber-500"></div>

              <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-widest mb-1">
                Virtual E-ID Badge
              </span>

              {/* Cadet Photo */}
              <div className="flex justify-center mt-3 mb-3">
                {linkedCadet.photo ? (
                  <img
                    src={linkedCadet.photo}
                    alt="My Photo"
                    className="w-24 h-28 rounded-lg object-cover border-2 border-amber-500/40 shadow-lg"
                  />
                ) : (
                  <div className="w-24 h-28 rounded-lg bg-slate-950 border-2 border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-600">
                    <UserIcon className="w-7 h-7" />
                    <span className="text-[8px] font-mono mt-1">NO PHOTO</span>
                  </div>
                )}
              </div>

              <h3 className="text-lg font-bold text-white tracking-tight">
                {linkedCadet.first_name} {linkedCadet.last_name}
              </h3>
              
              <span className="text-xs font-mono font-bold text-amber-400 block mt-0.5">
                {linkedCadet.id}
              </span>

              {/* Directly displayed high fidelity QR code */}
              <div className="mt-6 mb-4 flex flex-col items-center justify-center">
                {linkedCadet.qr_code ? (
                  <div className="p-2 bg-white rounded-xl shadow-inner inline-block border border-slate-200">
                    <img 
                      src={linkedCadet.qr_code} 
                      alt="My Active QR" 
                      className="w-48 h-48 mx-auto"
                    />
                  </div>
                ) : (
                  <div className="w-48 h-48 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center text-xs text-slate-600">
                    Matrix Unavailable
                  </div>
                )}
                
                <span className="text-[10px] text-slate-400 font-mono tracking-tight mt-2 block">
                  Hold this up to the Tactical Checkpoint
                </span>
              </div>

              <div className="pt-4 border-t border-slate-800/80 text-left text-xs space-y-2">
                <div className="flex items-start space-x-2">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <span className="text-slate-300">{linkedCadet.address}</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-slate-300 font-mono">{linkedCadet.phone}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-slate-300 font-mono">DOB: {linkedCadet.dob}</span>
                </div>
              </div>

            </div>

            {/* Switch to scan button */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-400 mb-3">
                Assigned to physical checkpoint validation duty?
              </p>

              <button
                onClick={onNavigateToScanner}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold rounded-lg transition-colors border border-slate-700 cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <QrCode className="w-4 h-4" />
                <span>Open Self-Scan Kiosk</span>
              </button>
            </div>

          </div>

          {/* Attendance History List */}
          <div className="lg:col-span-2">
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
              
              {/* ⏱ TIME IN / TIME OUT Stats Card */}
              <div className="p-4 bg-slate-950/80 border-b border-slate-800">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  
                  {/* Today's Time In */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                    <div className="flex items-center space-x-1.5 text-emerald-400 mb-1">
                      <LogIn className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">TIME IN</span>
                    </div>
                    <span className="text-lg font-mono font-bold text-white block">
                      {todayLog?.time_in || <span className="text-slate-500 text-sm">-- : -- : --</span>}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                      {todayLog ? todayLog.date : 'No record today'}
                    </span>
                  </div>

                  {/* Today's Time Out */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                    <div className="flex items-center space-x-1.5 text-cyan-400 mb-1">
                      <LogOut className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">TIME OUT</span>
                    </div>
                    <span className="text-lg font-mono font-bold text-white block">
                      {todayLog?.time_out || <span className="text-amber-400 text-sm animate-pulse">Pending</span>}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                      {todayLog?.time_out ? 'Duty completed' : 'Awaiting scan'}
                    </span>
                  </div>

                  {/* Punctuality Rate */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                    <div className="flex items-center space-x-1.5 text-amber-400 mb-1">
                      <BarChart3 className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Punctuality</span>
                    </div>
                    <span className="text-lg font-mono font-bold text-white block">
                      {totalDays > 0 ? Math.round((onTimeDays / totalDays) * 100) : 100}%
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                      {onTimeDays} On Time / {totalDays} Total
                    </span>
                  </div>

                  {/* Today's Status */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                    <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Today's Status</span>
                    </div>
                    <span className={`text-lg font-mono font-bold block ${
                      !todayLog ? 'text-slate-500' :
                      todayLog.status === 'On Time' ? 'text-emerald-400' : 'text-amber-400'
                    }`}>
                      {todayLog?.status || 'No Record'}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                      {todayLog?.time_in && !todayLog?.time_out ? 'In Progress' : 
                       todayLog?.time_in && todayLog?.time_out ? 'Completed' : 'Not yet scanned'}
                    </span>
                  </div>

                </div>
              </div>

              <div className="p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>My Formation Check-In Logs</span>
                </h3>

                <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  Total Records: {personalLogs.length}
                </span>
              </div>

              <div className="divide-y divide-slate-800/60 max-h-[500px] overflow-y-auto">
                {personalLogs.length === 0 ? (
                  <div className="p-12 text-center text-slate-500">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-700" />
                    <p className="text-xs font-medium">No tactical attendance logs mapped to your ID yet.</p>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Present your digital QR matrix tag at the scanner to automatically append secure entries.
                    </p>
                  </div>
                ) : (
                  personalLogs.map(log => (
                    <div key={log.id} className="p-4 hover:bg-slate-850/40 transition-colors text-xs">
                      
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold text-slate-200 text-sm">
                            {log.date}
                          </span>
                          
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                            log.status === 'On Time' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            log.status === 'Late' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-slate-800 text-slate-400'
                          }`}>
                            {log.status}
                          </span>
                        </div>

                        <div className="text-right">
                          {log.synced ? (
                            <span className="text-[10px] text-emerald-400 font-mono flex items-center space-x-1">
                              <CheckCircle className="w-3 h-3" />
                              <span>Cloud Synced</span>
                            </span>
                          ) : (
                            <span className="text-[10px] text-amber-400 font-mono animate-pulse">
                              Local Storage Buffer
                            </span>
                          )}
                        </div>
                      </div>

                      {/* TIME IN / TIME OUT Badges */}
                      <div className="grid grid-cols-2 gap-3 mt-2">
                        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/60">
                          <div className="flex items-center space-x-1.5 text-emerald-400 mb-1">
                            <LogIn className="w-3 h-3" />
                            <span className="text-[9px] font-bold uppercase tracking-wider">Time In</span>
                          </div>
                          <span className="text-sm font-mono font-bold text-white">
                            {log.time_in || <span className="text-slate-500">-- : -- : --</span>}
                          </span>
                        </div>

                        <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/60">
                          <div className="flex items-center space-x-1.5 text-cyan-400 mb-1">
                            <LogOut className="w-3 h-3" />
                            <span className="text-[9px] font-bold uppercase tracking-wider">Time Out</span>
                          </div>
                          <span className="text-sm font-mono font-bold text-white">
                            {log.time_out || <span className="text-amber-400 text-[11px] animate-pulse">Pending</span>}
                          </span>
                        </div>
                      </div>

                    </div>
                  ))
                )}
              </div>

              <div className="p-3 bg-slate-950 border-t border-slate-800 text-center">
                <span className="text-[10px] text-slate-500">
                  ★ All timestamps automatically inherit synchronized absolute military tracking hours.
                </span>
              </div>

            </div>

          </div>

        </div>
      ) : (
        /* Account Unlinked State */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-lg mx-auto text-center shadow-xl">
          
          <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto mb-4 border border-amber-500/20">
            <UserIcon className="w-6 h-6" />
          </div>

          <h3 className="text-lg font-bold text-white">Unlinked Trainee Profile</h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Your web authentication access is fully active, but it is not currently tied to an explicit physical cadet matrix record.
          </p>

          <form onSubmit={handleLinkRecord} className="mt-6 space-y-4 text-left">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Claim Registered ROTC Identity:
              </label>
              <select
                value={selectedLink}
                onChange={(e) => setSelectedLink(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-500"
              >
                <option value="">-- Choose your cadet profile --</option>
                {cadets.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.id} - {c.last_name}, {c.first_name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={!selectedLink}
              className={`w-full py-2.5 rounded-lg text-xs font-bold transition-colors flex items-center justify-center space-x-2 ${
                selectedLink 
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer' 
                  : 'bg-slate-800 text-slate-600 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Map Identity & Unlock Features</span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-500">
            If your name does not appear, please ask your Commandant or Admin to enlist you via the <b>Add Cadet Form</b>.
          </div>

        </div>
      )}

    </div>
  );
};
