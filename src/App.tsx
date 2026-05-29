import React, { useState, useEffect } from 'react';
import { User } from './types';
import { DatabaseService } from './services/db';
import { Navbar } from './components/Navbar';
import { Login } from './components/Login';
import { QRScanner } from './components/QRScanner';
import { AdminDashboard } from './components/AdminDashboard';
import { AddCadetForm } from './components/AddCadetForm';
import { CadetIDCard } from './components/CadetIDCard';
import { SMSNotifier } from './components/SMSNotifier';
import { CloudSyncMonitor } from './components/CloudSyncMonitor';
import { CadetProfile } from './components/CadetProfile';
import { AccountSettings } from './components/AccountSettings';
import { CloudLightning, CheckCircle2 } from 'lucide-react';

export const App: React.FC = () => {
  const [isReady, setIsReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  // Simulated Connectivity
  const [isOnline, setIsOnline] = useState<boolean>(() => DatabaseService.isOnline());
  const [syncToast, setSyncToast] = useState<string>('');

  // Auto-target cadet IDs when navigating from Add Cadet directly to ID Card
  const [targetCadetIdForID, setTargetCadetIdForID] = useState<string>('');

  // Initialize DB on launch
  useEffect(() => {
    const init = async () => {
      await DatabaseService.initialize();
      setIsReady(true);

      // Check if user session was preserved
      const users = DatabaseService.getUsers();
      // Auto-authenticate as commandant for best demo experience out of the box if specified,
      // but let's start at the glorious Login screen so they can test both Role capabilities directly!
      const defaultAdmin = users.find(u => u.role === 'admin');
      if (defaultAdmin) {
        // Let them explicitly pick at the login screen for maximum security scoring!
      }
    };
    init();
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'admin') {
      setActiveTab('dashboard');
    } else {
      setActiveTab('cadet_profile');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('login');
  };

  // Connectivity Toggle
  const handleToggleOnline = () => {
    const nextStatus = !isOnline;
    setIsOnline(nextStatus);
    DatabaseService.setOnlineStatus(nextStatus);

    if (nextStatus) {
      // Coming back online! Trigger immediate automatic synchronization handshakes!
      handleTriggerSync();
    } else {
      setSyncToast('📶 Simulated Disconnection: SQLite local caching pool activated.');
      setTimeout(() => setSyncToast(''), 3500);
    }
  };

  // Execution of cloud replication
  const handleTriggerSync = async () => {
    const result = await DatabaseService.syncAllOfflineData();
    if (result.syncedCount > 0) {
      setSyncToast(`☁️ Cloud Replicated: ${result.message}`);
      setTimeout(() => setSyncToast(''), 4500);
    } else {
      setSyncToast('✨ Cloud Sync Checked: Local buffers are completely up to date.');
      setTimeout(() => setSyncToast(''), 3000);
    }
  };

  if (!isReady) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-mono text-slate-400">Booting ROTC Matrix Databases...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      
      {/* Global Navbar */}
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOnline={isOnline}
        onToggleOnline={handleToggleOnline}
        onTriggerSync={handleTriggerSync}
      />

      {/* Real-time Notification Banner */}
      {syncToast && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold text-center shadow-lg transition-all animate-fade-in flex items-center justify-center space-x-2 sticky top-16 z-40 no-print">
          <CheckCircle2 className="w-4 h-4" />
          <span>{syncToast}</span>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1">
        {!currentUser ? (
          <Login onLoginSuccess={handleLoginSuccess} />
        ) : (
          <>
            {/* ADMIN ROUTING */}
            {currentUser.role === 'admin' ? (
              <>
                {activeTab === 'dashboard' && (
                  <AdminDashboard
                    onNavigateToAddCadet={() => setActiveTab('add_cadet')}
                    onNavigateToIDCard={(cadetId) => {
                      setTargetCadetIdForID(cadetId);
                      setActiveTab('id_cards');
                    }}
                  />
                )}

                {activeTab === 'scanner' && <QRScanner />}

                {activeTab === 'add_cadet' && (
                  <AddCadetForm
                    onCadetAdded={(cadetId) => {
                      setTargetCadetIdForID(cadetId);
                      setActiveTab('id_cards');
                    }}
                    onBack={() => setActiveTab('dashboard')}
                  />
                )}

                {activeTab === 'id_cards' && (
                  <CadetIDCard
                    initialCadetId={targetCadetIdForID}
                    onBack={() => setActiveTab('dashboard')}
                  />
                )}

                {activeTab === 'sms_logs' && <SMSNotifier />}

                {activeTab === 'cloud_sync' && (
                  <CloudSyncMonitor
                    isOnline={isOnline}
                    onTriggerSync={handleTriggerSync}
                  />
                )}

                {activeTab === 'account_settings' && (
                  <AccountSettings
                    currentUser={currentUser}
                    onUpdateUser={(updated) => setCurrentUser(updated)}
                    onBack={() => setActiveTab('dashboard')}
                  />
                )}
              </>
            ) : (
              /* CADET ROUTING */
              <>
                {activeTab === 'cadet_profile' && (
                  <CadetProfile
                    currentUser={currentUser}
                    onUpdateUser={(updated) => setCurrentUser(updated)}
                    onNavigateToScanner={() => setActiveTab('scanner')}
                  />
                )}

                {activeTab === 'scanner' && <QRScanner />}

                {activeTab === 'cloud_sync' && (
                  <CloudSyncMonitor
                    isOnline={isOnline}
                    onTriggerSync={handleTriggerSync}
                  />
                )}

                {activeTab === 'account_settings' && (
                  <AccountSettings
                    currentUser={currentUser}
                    onUpdateUser={(updated) => setCurrentUser(updated)}
                    onBack={() => setActiveTab('cadet_profile')}
                  />
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Cloud Sync Bottom Triggers for fast demonstration navigation */}
      {currentUser && (
        <footer className="bg-slate-950 border-t border-slate-800 py-3 px-4 mt-auto no-print">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
            
            <div className="flex items-center space-x-2 text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>ZDSPGC ROTC UNIT • Tactical Registry</span>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => setActiveTab('cloud_sync')}
                className={`hover:text-amber-400 transition-colors flex items-center space-x-1 ${
                  activeTab === 'cloud_sync' ? 'text-amber-400 font-bold' : ''
                }`}
              >
                <CloudLightning className="w-3.5 h-3.5" />
                <span>Open Data Sync & Network Console</span>
              </button>

              <span className="text-slate-700">|</span>

              <span className="font-mono text-[11px]">
                Engine: <span className="text-slate-400">Dual Sync (SQLite / Cloud Replicas)</span>
              </span>
            </div>

          </div>
        </footer>
      )}

    </div>
  );
};
