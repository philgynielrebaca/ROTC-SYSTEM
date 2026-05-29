import React from 'react';
import { DatabaseService } from '../services/db';
import { 
  CloudLightning, 
  HardDrive, 
  RefreshCw, 
  CheckCircle2, 
  Clock, 
  Wifi, 
  WifiOff 
} from 'lucide-react';

interface CloudSyncMonitorProps {
  isOnline: boolean;
  onTriggerSync: () => void;
}

export const CloudSyncMonitor: React.FC<CloudSyncMonitorProps> = ({
  isOnline,
  onTriggerSync
}) => {
  const syncLogs = DatabaseService.getSyncLogs();
  const cadets = DatabaseService.getCadets();
  const attendance = DatabaseService.getAttendanceLogs();

  const unsyncedCadets = cadets.filter(c => !c.synced).length;
  const unsyncedAttendance = attendance.filter(a => !a.synced).length;
  const totalUnsynced = unsyncedCadets + unsyncedAttendance;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
          <CloudLightning className="w-6 h-6 text-amber-500" />
          <span>Dual-State Network & Synchronization Engine</span>
        </h1>
        <p className="text-sm text-slate-400">
          Provides absolute transparency over local SQLite caching buffers and Cloud Database handshakes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* State Status Panel */}
        <div className="space-y-6">
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-center">
            
            <div className="inline-flex items-center justify-center p-3 rounded-full bg-slate-950 border border-slate-800 mb-3">
              {isOnline ? (
                <Wifi className="w-8 h-8 text-emerald-400 animate-pulse" />
              ) : (
                <WifiOff className="w-8 h-8 text-rose-400" />
              )}
            </div>

            <span className="text-[10px] font-mono text-slate-500 block uppercase tracking-wider">
              Current Simulated Carrier
            </span>
            
            <h3 className={`text-lg font-bold mt-0.5 ${isOnline ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isOnline ? 'ONLINE (Firebase Active)' : 'OFFLINE (SQLite Local Only)'}
            </h3>

            <p className="text-xs text-slate-400 mt-2 leading-relaxed text-left">
              {isOnline ? (
                "The system is currently authorized to transmit real-time attendance telemetry directly to cloud replicas."
              ) : (
                "Network carrier broken. New registration and tactical check-in matrices are securely parked in the local database until connectivity resumes."
              )}
            </p>

            {/* Sync Trigger button */}
            <div className="mt-6 pt-4 border-t border-slate-800/80">
              <span className="text-xs font-bold text-slate-200 block mb-2">
                Unsynced Data Pool: <span className="text-amber-400 font-mono">{totalUnsynced}</span>
              </span>

              <button
                onClick={onTriggerSync}
                disabled={!isOnline || totalUnsynced === 0}
                className={`w-full py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                  !isOnline 
                    ? 'bg-slate-950 text-slate-600 border border-slate-800 cursor-not-allowed' 
                    : totalUnsynced > 0 
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md cursor-pointer animate-pulse' 
                      : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{totalUnsynced > 0 ? 'Force Upload Buffer Cache' : 'Cloud Sync Balanced'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2 mt-3 text-[10px] font-mono text-slate-400">
                <div className="p-1.5 bg-slate-950 rounded border border-slate-800">
                  <span>Cadets: {unsyncedCadets}</span>
                </div>
                <div className="p-1.5 bg-slate-950 rounded border border-slate-800">
                  <span>Logs: {unsyncedAttendance}</span>
                </div>
              </div>

            </div>

          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-400 space-y-2">
            <span className="font-bold text-slate-300 block flex items-center space-x-1">
              <HardDrive className="w-3.5 h-3.5 text-amber-500" />
              <span>Offline Architecture Proof:</span>
            </span>
            <p>
              To observe perfect offline capability, toggle the Top Bar switch to <b>Offline</b>. Add a Cadet or scan an attendance matrix. Watch the counter increment locally while remaining securely protected in localStorage!
            </p>
          </div>

        </div>

        {/* Sync Trace Pipeline logs */}
        <div className="lg:col-span-2">
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
            
            <div className="p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Synchronization Handshake Audit</h3>
              <span className="text-[10px] text-slate-400 font-mono">
                Real-time Handshake Telemetry
              </span>
            </div>

            <div className="divide-y divide-slate-800/60 max-h-[460px] overflow-y-auto">
              {syncLogs.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  No replication handshakes logged in the session yet.
                </div>
              ) : (
                syncLogs.map(log => (
                  <div key={log.id} className="p-4 hover:bg-slate-850/40 transition-colors text-xs">
                    
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center space-x-2">
                        <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase font-mono ${
                          log.status === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          log.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {log.status}
                        </span>

                        <span className="text-slate-300 font-mono text-[11px]">
                          Packet Output: <b>{log.recordsCount} record(s)</b>
                        </span>
                      </div>

                      <span className="text-[10px] font-mono text-slate-500 flex items-center space-x-1">
                        <Clock className="w-2.5 h-2.5" />
                        <span>{log.timestamp}</span>
                      </span>
                    </div>

                    <p className="text-slate-300 mt-1">
                      {log.message}
                    </p>

                    {log.status === 'success' && (
                      <div className="mt-1 flex items-center space-x-1 text-[9px] text-emerald-500/80 font-mono">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        <span>Replication payload validated by cloud backend instances</span>
                      </div>
                    )}

                  </div>
                ))
              )}
            </div>

            <div className="p-3 bg-slate-950 border-t border-slate-800 text-center text-[10px] text-slate-500 font-mono">
              ★ Cloud Handshake Engine directly syncs via secure REST/GraphQL proxies.
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
