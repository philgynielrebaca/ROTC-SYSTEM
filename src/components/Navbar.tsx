import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { DatabaseService } from '../services/db';
import { 
  ShieldCheck, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  LogOut, 
  QrCode, 
  LayoutDashboard, 
  UserPlus, 
  CreditCard, 
  MessageSquare,
  HardDrive,
  Settings
} from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOnline: boolean;
  onToggleOnline: () => void;
  onTriggerSync: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onLogout,
  activeTab,
  setActiveTab,
  isOnline,
  onToggleOnline,
  onTriggerSync
}) => {
  const [unsyncedCount, setUnsyncedCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  const checkUnsynced = () => {
    const cadets = DatabaseService.getCadets();
    const logs = DatabaseService.getAttendanceLogs();
    const uCadets = cadets.filter(c => !c.synced).length;
    const uLogs = logs.filter(l => !l.synced).length;
    setUnsyncedCount(uCadets + uLogs);
  };

  // Frequently poll or update unsynced count
  useEffect(() => {
    checkUnsynced();
    const interval = setInterval(checkUnsynced, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleSyncClick = async () => {
    if (!isOnline) return;
    setIsSyncing(true);
    await onTriggerSync();
    checkUnsynced();
    setTimeout(() => setIsSyncing(false), 800);
  };

  return (
    <header className="bg-slate-950 border-b border-slate-800 sticky top-0 z-50 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3">
            <div className="bg-amber-500 text-slate-950 p-2 rounded-lg font-bold shadow-md shadow-amber-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
                    <span className="font-extrabold text-lg tracking-tight text-white block">
                      ZDSPGC<span className="text-amber-500"> ROTC</span>
                    </span>
                    <span className="text-xs text-amber-400 block -mt-1 font-mono font-semibold">ATTENDANCE SYSTEM 2026-2027</span>
            </div>
          </div>

          {/* Core App Navigation Tabs */}
          {currentUser && (
            <nav className="hidden md:flex space-x-1">
              {currentUser.role === 'admin' ? (
                <>
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === 'dashboard' 
                        ? 'bg-slate-800 text-amber-400 font-semibold' 
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('scanner')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === 'scanner' 
                        ? 'bg-slate-800 text-amber-400 font-semibold' 
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>QR Scanner</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('add_cadet')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === 'add_cadet' 
                        ? 'bg-slate-800 text-amber-400 font-semibold' 
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Add Cadet</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('id_cards')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === 'id_cards' 
                        ? 'bg-slate-800 text-amber-400 font-semibold' 
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>ID Studio</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('sms_logs')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === 'sms_logs' 
                        ? 'bg-slate-800 text-amber-400 font-semibold' 
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>SMS Triggers</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setActiveTab('cadet_profile')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === 'cadet_profile' 
                        ? 'bg-slate-800 text-amber-400 font-semibold' 
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>My E-ID & QR</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('scanner')}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === 'scanner' 
                        ? 'bg-slate-800 text-amber-400 font-semibold' 
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Self-Scan Kiosk</span>
                  </button>
                </>
              )}
            </nav>
          )}

          {/* Status Controls & User Info */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            
            {/* Network Toggle Simulator */}
            <div className="flex items-center bg-slate-900 border border-slate-700/60 rounded-full p-1 shadow-inner">
              <button
                onClick={onToggleOnline}
                title={isOnline ? "Simulate Disconnection (Offline mode)" : "Simulate Connection (Online Mode)"}
                className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
                  isOnline 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' 
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                }`}
              >
                {isOnline ? (
                  <>
                    <Wifi className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
                    <span className="hidden sm:inline">Online (Sync Active)</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-rose-400" />
                    <span className="hidden sm:inline">Offline (SQLite Local)</span>
                  </>
                )}
              </button>
            </div>

            {/* Unsynced Badge & Sync Trigger */}
            {currentUser && (
              <div className="flex items-center">
                {unsyncedCount > 0 ? (
                  <button
                    onClick={handleSyncClick}
                    disabled={!isOnline || isSyncing}
                    title={isOnline ? "Sync Local Storage to Cloud" : "Go Online to Sync"}
                    className={`flex items-center space-x-1 text-xs font-bold px-2.5 py-1 rounded-md transition-all ${
                      isOnline
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer animate-bounce'
                        : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>{unsyncedCount} Pending</span>
                  </button>
                ) : (
                  <span className="flex items-center space-x-1 bg-slate-900 text-slate-400 border border-slate-800 px-2 py-1 rounded text-xs font-mono">
                    <HardDrive className="w-3 h-3 text-emerald-500" />
                    <span className="hidden lg:inline">Cloud Synced</span>
                  </span>
                )}
              </div>
            )}

            {/* User Profile Info & Logout */}
            {currentUser ? (
              <div className="flex items-center space-x-2 pl-2 border-l border-slate-800">
                <div className="hidden sm:block text-right">
                  <span className="text-xs font-bold text-slate-200 block max-w-[120px] truncate">
                    {currentUser.name}
                  </span>
                  <span className="text-[10px] uppercase font-mono px-1 py-0.2 bg-slate-800 text-amber-400 rounded inline-block">
                    {currentUser.role}
                  </span>
                </div>

                <button
                  onClick={() => setActiveTab('account_settings')}
                  title="Account Settings"
                  className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-900 rounded-lg transition-colors"
                >
                  <Settings className="w-5 h-5" />
                </button>

                <button
                  onClick={onLogout}
                  title="Sign Out"
                  className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-500 font-mono">Authentication Required</span>
            )}

          </div>

        </div>

        {/* Mobile secondary bar for navigation */}
        {currentUser && (
          <div className="flex md:hidden overflow-x-auto py-2 space-x-1 border-t border-slate-900">
            {currentUser.role === 'admin' ? (
              <>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                    activeTab === 'dashboard' ? 'bg-slate-800 text-amber-400' : 'text-slate-400'
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setActiveTab('scanner')}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                    activeTab === 'scanner' ? 'bg-slate-800 text-amber-400' : 'text-slate-400'
                  }`}
                >
                  Scanner
                </button>
                <button
                  onClick={() => setActiveTab('add_cadet')}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                    activeTab === 'add_cadet' ? 'bg-slate-800 text-amber-400' : 'text-slate-400'
                  }`}
                >
                  Add Cadet
                </button>
                <button
                  onClick={() => setActiveTab('id_cards')}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                    activeTab === 'id_cards' ? 'bg-slate-800 text-amber-400' : 'text-slate-400'
                  }`}
                >
                  ID Studio
                </button>
                <button
                  onClick={() => setActiveTab('sms_logs')}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                    activeTab === 'sms_logs' ? 'bg-slate-800 text-amber-400' : 'text-slate-400'
                  }`}
                >
                  SMS
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setActiveTab('cadet_profile')}
                  className={`px-3 py-1 rounded text-xs font-medium whitespace-nowrap ${
                    activeTab === 'cadet_profile' ? 'bg-slate-800 text-amber-400' : 'text-slate-400'
                  }`}
                >
                  My E-ID & QR
                </button>
                <button
                  onClick={() => setActiveTab('scanner')}
                  className={`px-3 py-1 rounded text-xs font-medium whitespace-nowrap ${
                    activeTab === 'scanner' ? 'bg-slate-800 text-amber-400' : 'text-slate-400'
                  }`}
                >
                  Self-Scan Kiosk
                </button>
              </>
            )}
          </div>
        )}

      </div>
    </header>
  );
};
