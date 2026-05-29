import React, { useState, useEffect, useRef } from 'react';
import { DatabaseService } from '../services/db';
import { AttendanceLog } from '../types';
import { Html5Qrcode } from 'html5-qrcode';
import { 
  Camera, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  User, 
  Maximize, 
  Volume2, 
  Smartphone,
  RefreshCw,
  QrCode
} from 'lucide-react';

export const QRScanner: React.FC = () => {
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    message: string;
    action?: 'TIME_IN' | 'TIME_OUT';
    log?: AttendanceLog;
    cadetName?: string;
  } | null>(null);

  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  // Simulation Helpers
  const [selectedSimCadetId, setSelectedSimCadetId] = useState('');
  
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const qrcodeRegionId = "html5qr-code-full-region";

  const cadets = DatabaseService.getCadets();

  // Play synthetic Audio beep using pure Web Audio API
  const playBeep = (type: 'success' | 'error') => {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type === 'success' ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(type === 'success' ? 880 : 300, ctx.currentTime);
      if (type === 'success') {
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);
      }
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {
      // Audio context might be blocked if no prior interaction
    }
  };

  // Process a raw scanned payload
  const handleDecodedText = (decodedText: string) => {
    try {
      // Clean up whitespace or extra artifacts
      const cleanJsonText = decodedText.trim();
      const payload = JSON.parse(cleanJsonText);

      if (!payload.cadet_id) {
        throw new Error("Invalid QR Code: Missing cadet_id parameter.");
      }

      // Mark Attendance
      const result = DatabaseService.markAttendance(payload.cadet_id);
      
      playBeep('success');
      setScanResult({
        success: true,
        message: result.action === 'TIME_IN' 
          ? `TIME IN successfully marked for ${result.cadet.first_name} ${result.cadet.last_name}.`
          : `TIME OUT successfully marked. Training hours compiled for today.`,
        action: result.action,
        log: result.log,
        cadetName: `${result.cadet.first_name} ${result.cadet.last_name}`
      });

      // Pause real scanner temporarily to let user read
      if (isScanning && scannerRef.current) {
        scannerRef.current.pause();
      }

    } catch (err: unknown) {
      playBeep('error');
      const errorMessage = err instanceof Error ? err.message : "Malformed QR Code. Please ensure you are scanning a valid ROTC Cadet Badge.";
      setScanResult({
        success: false,
        message: errorMessage
      });
    }
  };

  // Start Real Hardware Camera Scan
  const startCamera = async () => {
    setCameraError('');
    setScanResult(null);

    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode(qrcodeRegionId);
      }

      await scannerRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 260, height: 260 },
          aspectRatio: 1.0
        },
        (decodedText) => {
          handleDecodedText(decodedText);
        },
        () => {
          // Ignore general frame errors
        }
      );
      setIsScanning(true);
    } catch (err) {
      console.error("Camera access failed", err);
      setCameraError(
        "Could not directly access the physical device camera. Please grant camera permissions, or seamlessly test using the built-in Interactive QR Simulator below!"
      );
      setIsScanning(false);
    }
  };

  const stopCamera = async () => {
    if (scannerRef.current && isScanning) {
      try {
        await scannerRef.current.stop();
      } catch {
        // safe pass
      }
      setIsScanning(false);
    }
  };

  const resumeCamera = () => {
    setScanResult(null);
    if (scannerRef.current && isScanning) {
      scannerRef.current.resume();
    } else {
      startCamera();
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  // Simulator Execute
  const handleSimulateScan = () => {
    if (!selectedSimCadetId) return;
    const target = cadets.find(c => c.id === selectedSimCadetId);
    if (!target) return;

    const dummyPayload = JSON.stringify({
      cadet_id: target.id,
      name: `${target.first_name} ${target.last_name}`
    });

    handleDecodedText(dummyPayload);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      
      {/* View Header */}
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
            <Camera className="w-6 h-6 text-amber-500" />
            <span>Tactical QR Checkpoint</span>
          </h1>
          <p className="text-sm text-slate-400">
            Scan physical cadet badges to automatically record synchronized TIME IN and TIME OUT attendance.
          </p>
        </div>

        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
            soundEnabled 
              ? 'bg-slate-800 border-slate-700 text-amber-400' 
              : 'bg-slate-900 border-slate-800 text-slate-500'
          }`}
        >
          <Volume2 className="w-4 h-4" />
          <span>Sound Alerts: {soundEnabled ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Camera / Scanner Widget */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl relative">
            
            {/* Live Scanner Display */}
            <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className={`w-2.5 h-2.5 rounded-full ${isScanning ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                <span className="text-xs font-mono text-slate-300 font-semibold">
                  {isScanning ? 'Live Viewfinder Active' : 'Camera Idle'}
                </span>
              </div>
              
              {isScanning && (
                <button
                  onClick={stopCamera}
                  className="text-[11px] text-slate-400 hover:text-rose-400 transition-colors"
                >
                  Deactivate Viewfinder
                </button>
              )}
            </div>

            {/* Video container */}
            <div className="relative min-h-[320px] bg-slate-950 flex flex-col items-center justify-center">
              
              {/* HTML5 QR region */}
              <div id={qrcodeRegionId} className="w-full max-w-md overflow-hidden"></div>

              {!isScanning && !scanResult && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10 bg-slate-950/90 backdrop-blur-xs">
                  <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 mb-3">
                    <Maximize className="w-8 h-8 text-amber-500 animate-pulse" />
                  </div>
                  <h3 className="text-base font-bold text-slate-200">Ready for Deployment</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs">
                    Activate the hardware stream to detect ROTC encoded matrix tags via mobile or desktop webcams.
                  </p>
                  
                  <button
                    onClick={startCamera}
                    className="mt-4 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg shadow-lg transition-all cursor-pointer flex items-center space-x-2"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Launch Device Camera</span>
                  </button>
                </div>
              )}

              {/* Custom scanner crosshair animation */}
              {isScanning && !scanResult && (
                <div className="absolute inset-0 pointer-events-none border-[24px] border-slate-950/60 flex items-center justify-center">
                  <div className="w-56 h-56 border-2 border-amber-500/80 rounded-xl relative">
                    {/* Laser scanline */}
                    <div className="absolute left-0 right-0 h-0.5 bg-amber-400 shadow-md shadow-amber-400 animate-scanner-laser"></div>
                    {/* Corner accents */}
                    <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-amber-400"></div>
                    <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-amber-400"></div>
                    <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-amber-400"></div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-amber-400"></div>
                  </div>
                </div>
              )}

            </div>

            {/* Error notifications */}
            {cameraError && (
              <div className="p-4 bg-rose-950/40 border-t border-rose-900/50 text-rose-300 text-xs leading-relaxed flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Hardware Access Notice:</p>
                  <p>{cameraError}</p>
                </div>
              </div>
            )}

          </div>

          {/* Scan Result Overlay */}
          {scanResult && (
            <div className={`p-6 rounded-2xl border transition-all animate-fade-in shadow-xl ${
              scanResult.success 
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-100' 
                : 'bg-rose-950/40 border-rose-500/40 text-rose-100'
            }`}>
              
              <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-xl shrink-0 ${
                  scanResult.success ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-slate-950'
                }`}>
                  {scanResult.success ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : (
                    <AlertTriangle className="w-6 h-6" />
                  )}
                </div>

                <div className="flex-1">
                  <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                    scanResult.success ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                  }`}>
                    {scanResult.success ? 'Decoded & Verified' : 'Scan Refusal'}
                  </span>

                  <h3 className="text-lg font-bold mt-1 text-white">
                    {scanResult.cadetName || "System Response"}
                  </h3>
                  
                  <p className="text-sm mt-1 text-slate-200">
                    {scanResult.message}
                  </p>

                  {scanResult.success && scanResult.log && (
                    <div className="mt-4 grid grid-cols-2 gap-3 pt-3 border-t border-emerald-500/20 text-xs">
                      <div>
                        <span className="text-slate-400 block font-mono">ACTION TYPE:</span>
                        <span className="font-bold text-amber-400">{scanResult.action?.replace('_', ' ')}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-mono">LOG STATUS:</span>
                        <span className="font-bold text-white">{scanResult.log.status}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-mono">TIME IN RECORD:</span>
                        <span className="font-mono text-slate-200">{scanResult.log.time_in || '--'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-mono">TIME OUT RECORD:</span>
                        <span className="font-mono text-slate-200">{scanResult.log.time_out || '--'}</span>
                      </div>
                    </div>
                  )}

                  <div className="mt-5 flex space-x-3">
                    <button
                      onClick={resumeCamera}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        scanResult.success
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                          : 'bg-rose-500 hover:bg-rose-400 text-slate-950'
                      }`}
                    >
                      Scan Next Cadet
                    </button>
                  </div>

                </div>

              </div>

            </div>
          )}

        </div>

        {/* Right Sidebar: Interactive QR Simulator Drawer */}
        <div className="space-y-6">
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
              <Smartphone className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-sm text-white">Interactive QR Simulator</h3>
            </div>

            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              No webcam? You can instantly simulate the action of holding a cadet badge up to the checkpoint scanner.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Select Registered Cadet:
                </label>
                <select
                  value={selectedSimCadetId}
                  onChange={(e) => setSelectedSimCadetId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="">-- Choose a Cadet to simulate --</option>
                  {cadets.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.id} - {c.last_name}, {c.first_name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleSimulateScan}
                disabled={!selectedSimCadetId}
                className={`w-full py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                  selectedSimCadetId 
                    ? 'bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 cursor-pointer' 
                    : 'bg-slate-950 text-slate-600 border border-slate-900 cursor-not-allowed'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>Simulate Instant QR Scan</span>
              </button>

              {selectedSimCadetId && (
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block font-mono">DECODED QR PAYLOAD:</span>
                  <code className="text-[10px] text-amber-400 font-mono block mt-0.5 break-all">
                    {`{"cadet_id":"${selectedSimCadetId}","name":"${cadets.find(c => c.id === selectedSimCadetId)?.first_name} ${cadets.find(c => c.id === selectedSimCadetId)?.last_name}"}`}
                  </code>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-500 space-y-1.5">
              <p className="flex items-center space-x-1">
                <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                <span>First detection appends <b>TIME IN</b></span>
              </p>
              <p className="flex items-center space-x-1">
                <RefreshCw className="w-3 h-3 text-slate-400 shrink-0" />
                <span>Second detection appends <b>TIME OUT</b></span>
              </p>
            </div>

          </div>

          {/* Quick Active Roster Overview */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
              <User className="w-5 h-5 text-slate-400" />
              <h3 className="font-bold text-sm text-white">Today's Fast Registry</h3>
            </div>

            <div className="mt-3 space-y-2 max-h-48 overflow-y-auto pr-1">
              {DatabaseService.getTodayLogs().length === 0 ? (
                <p className="text-xs text-slate-500 italic py-2 text-center">No attendance recorded today yet.</p>
              ) : (
                DatabaseService.getTodayLogs().map((log) => {
                  const c = cadets.find(cad => cad.id === log.cadet_id);
                  return (
                    <div key={log.id} className="flex items-center justify-between p-2 rounded bg-slate-950 text-xs border border-slate-800/50">
                      <div>
                        <span className="font-bold text-slate-200 block">
                          {c ? `${c.last_name}, ${c.first_name}` : log.cadet_id}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          IN: {log.time_in} {log.time_out ? `• OUT: ${log.time_out}` : ''}
                        </span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        log.status === 'On Time' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        log.status === 'Late' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {log.status}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
