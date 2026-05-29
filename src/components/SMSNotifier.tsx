import React, { useState } from 'react';
import { DatabaseService } from '../services/db';
import { 
  MessageSquare, 
  Send, 
  Trash2, 
  Clock, 
  Smartphone,
  CheckCircle2
} from 'lucide-react';

export const SMSNotifier: React.FC = () => {
  const [logs, setLogs] = useState(() => DatabaseService.getSMSLogs());
  const [customMsg, setCustomMsg] = useState('');
  const [broadcastType, setBroadcastType] = useState<'all' | 'late' | 'absent'>('all');
  
  const [notification, setNotification] = useState('');

  const cadets = DatabaseService.getCadets();

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customMsg.trim()) return;

    let targets = cadets;
    const today = new Date().toISOString().split('T')[0];
    const attendance = DatabaseService.getAttendanceLogs().filter(a => a.date === today);

    if (broadcastType === 'late') {
      const lateIds = new Set(attendance.filter(a => a.status === 'Late').map(a => a.cadet_id));
      targets = cadets.filter(c => lateIds.has(c.id));
    } else if (broadcastType === 'absent') {
      const presentIds = new Set(attendance.map(a => a.cadet_id));
      targets = cadets.filter(c => !presentIds.has(c.id));
    }

    if (targets.length === 0) {
      alert("No target cadets match the selected filter.");
      return;
    }

    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

    targets.forEach(c => {
      DatabaseService.addSMS({
        id: 'sms-custom-' + Math.random(),
        phone: c.phone,
        cadetName: `${c.first_name} ${c.last_name}`,
        content: `ROTC Tactical Command: ${customMsg.trim()}`,
        timestamp: timeStr,
        type: 'warning'
      });
    });

    setLogs(DatabaseService.getSMSLogs());
    setCustomMsg('');
    
    setNotification(`Successfully dispatched virtual SMS broadcast to ${targets.length} cadet recipient(s).`);
    setTimeout(() => setNotification(''), 4000);
  };

  const handleClear = () => {
    DatabaseService.clearSMSLogs();
    setLogs([]);
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      
      {/* View Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
          <MessageSquare className="w-6 h-6 text-amber-500" />
          <span>Tactical SMS Notification Dispatcher</span>
        </h1>
        <p className="text-sm text-slate-400">
          Simulates live outgoing SMS telemetry dispatches sent directly to cadets' registered smartphones for attendance verifications.
        </p>
      </div>

      {notification && (
        <div className="mb-6 p-4 bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs rounded-xl flex items-center space-x-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left column: Manual Broadcast console */}
        <div className="space-y-6">
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2 mb-3">
              <Send className="w-4 h-4 text-amber-500" />
              <span>Broadcast Command Message</span>
            </h3>

            <p className="text-xs text-slate-400 mb-4">
              Instantly push mass tactical warnings or briefings to specific cadet categories.
            </p>

            <form onSubmit={handleSendBroadcast} className="space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Target Demographics:
                </label>
                <select
                  value={broadcastType}
                  onChange={(e) => setBroadcastType(e.target.value as 'all' | 'late' | 'absent')}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="all">All Registered Cadets ({cadets.length})</option>
                  <option value="late">Today's Late Trainees Only</option>
                  <option value="absent">Today's Unaccounted / Absent Trainees</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Message Payload:
                </label>
                <textarea
                  rows={4}
                  required
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  placeholder="e.g. Warning: You have incurred an unexcused formation delay today. Report immediately to the Battalion staff."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500 resize-none font-sans"
                ></textarea>
                <div className="flex justify-between items-center mt-1 text-[10px] text-slate-500">
                  <span>Prefix: ROTC Tactical Command:</span>
                  <span>{customMsg.length} chars</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-md cursor-pointer flex items-center justify-center space-x-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Dispatch Broadcast SMS</span>
              </button>

            </form>

            <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-500 space-y-2">
              <p className="flex items-start space-x-1.5">
                <Smartphone className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>Real-time simulations guarantee high visibility for evaluating automated notification paths.</span>
              </p>
            </div>

          </div>

        </div>

        {/* Right columns: SMS Outbox Trace */}
        <div className="lg:col-span-2">
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
            
            <div className="p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Virtual SMS Gateway Log</h3>
                <span className="text-[10px] text-slate-400 font-mono">
                  Showing real-time simulated dispatches
                </span>
              </div>

              {logs.length > 0 && (
                <button
                  onClick={handleClear}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-rose-950 hover:text-rose-400 text-slate-400 rounded text-[11px] font-semibold transition-colors flex items-center space-x-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear Registry</span>
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-800/60 max-h-[500px] overflow-y-auto">
              {logs.length === 0 ? (
                <div className="p-12 text-center text-slate-500">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 text-slate-700" />
                  <p className="text-xs">The SMS Outbox buffer is currently completely empty.</p>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Scan cadets in the QR Checkpoint or push a manual broadcast above to generate traces.
                  </p>
                </div>
              ) : (
                logs.map(sms => (
                  <div key={sms.id} className="p-4 hover:bg-slate-850/40 transition-colors">
                    
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center space-x-2">
                        <span className={`w-2 h-2 rounded-full ${
                          sms.type === 'time_in' ? 'bg-emerald-400' :
                          sms.type === 'time_out' ? 'bg-cyan-400' : 'bg-amber-400'
                        }`}></span>
                        
                        <span className="text-xs font-bold text-slate-200">
                          {sms.cadetName}
                        </span>

                        <span className="text-[10px] bg-slate-950 text-slate-400 border border-slate-800 px-1.5 py-0.2 rounded font-mono">
                          {sms.phone}
                        </span>
                      </div>

                      <span className="text-[10px] font-mono text-slate-500 flex items-center space-x-1">
                        <Clock className="w-2.5 h-2.5" />
                        <span>{sms.timestamp}</span>
                      </span>
                    </div>

                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 mt-1">
                      <p className="text-xs text-slate-300 font-mono font-medium leading-relaxed">
                        {sms.content}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-1.5 text-[9px] text-slate-500">
                      <span className="uppercase tracking-wider font-bold">
                        STATUS: <span className="text-emerald-500 font-mono">DELIVERED</span>
                      </span>
                      <span>
                        Simulated SMS Carrier API
                      </span>
                    </div>

                  </div>
                ))
              )}
            </div>

            <div className="p-3 bg-slate-950 border-t border-slate-800 text-center">
              <span className="text-[10px] text-slate-500">
                ★ Telemetry sync paths automatically buffer outgoing SMS notifications asynchronously.
              </span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
