import React, { useState, useMemo } from 'react';
import { DatabaseService } from '../services/db';
import { 
  Users, 
  Clock, 
  FileSpreadsheet, 
  Printer, 
  Search, 
  Filter, 
  Trash2, 
  CheckCircle, 
  AlertCircle, 
  Calendar,
  Layers,
  CloudLightning,
  Eye
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigateToAddCadet: () => void;
  onNavigateToIDCard: (cadetId: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigateToAddCadet,
  onNavigateToIDCard
}) => {
  const [activeTab, setActiveTab] = useState<'attendance' | 'cadets'>('attendance');
  
  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');

  // Fetch reactive state directly
  const cadets = DatabaseService.getCadets();
  const attendanceLogs = DatabaseService.getAttendanceLogs();

  // Statistics
  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayLogs = attendanceLogs.filter(l => l.date === today);
    const totalCadets = cadets.length;
    
    const uniqueCadetsToday = new Set(todayLogs.map(l => l.cadet_id)).size;
    const attendanceRate = totalCadets > 0 ? Math.round((uniqueCadetsToday / totalCadets) * 100) : 0;
    
    const onTimeCount = todayLogs.filter(l => l.status === 'On Time').length;
    
    const unsyncedCount = cadets.filter(c => !c.synced).length + attendanceLogs.filter(l => !l.synced).length;

    return {
      totalCadets,
      todayCheckins: uniqueCadetsToday,
      attendanceRate,
      onTimeCount,
      unsyncedCount
    };
  }, [cadets, attendanceLogs]);

  // Filtered Logs
  const filteredLogs = useMemo(() => {
    return attendanceLogs.filter(log => {
      // Cadet info
      const cadet = cadets.find(c => c.id === log.cadet_id);
      const fullName = cadet ? `${cadet.first_name} ${cadet.last_name}`.toLowerCase() : '';
      const cadetId = log.cadet_id.toLowerCase();
      
      // Search match
      const matchesSearch = searchQuery === '' || 
        fullName.includes(searchQuery.toLowerCase()) || 
        cadetId.includes(searchQuery.toLowerCase());
        
      // Status match
      const matchesStatus = statusFilter === 'all' || log.status.toLowerCase() === statusFilter.toLowerCase();
      
      // Date match
      const matchesDate = dateFilter === '' || log.date === dateFilter;

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [attendanceLogs, cadets, searchQuery, statusFilter, dateFilter]);

  // Filtered Cadets
  const filteredCadets = useMemo(() => {
    return cadets.filter(c => {
      const fullName = `${c.first_name} ${c.last_name} ${c.middle_name}`.toLowerCase();
      return searchQuery === '' || fullName.includes(searchQuery.toLowerCase()) || c.id.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [cadets, searchQuery]);

  // Handle Manual delete cadet
  const handleDeleteCadet = (id: string, name: string) => {
    if (window.confirm(`Are you strictly sure you want to remove Cadet ${name}? This action will wipe their local training database registry.`)) {
      DatabaseService.deleteCadet(id);
      // Force reactivity reload
      setSearchQuery(searchQuery + ' ');
      setTimeout(() => setSearchQuery(searchQuery.trim()), 10);
    }
  };

  // Export to Excel / CSV client-side generator
  const exportToCSV = () => {
    if (filteredLogs.length === 0) {
      alert("No logs to export based on current filter criteria.");
      return;
    }

    const headers = ["Log ID", "Cadet ID", "Cadet Name", "Date", "Time In", "Time Out", "Status", "Cloud Synced"];
    
    const rows = filteredLogs.map(log => {
      const cadet = cadets.find(c => c.id === log.cadet_id);
      const name = cadet ? `${cadet.last_name}, ${cadet.first_name}` : "Unknown";
      return [
        log.id,
        log.cadet_id,
        `"${name}"`,
        log.date,
        log.time_in || "N/A",
        log.time_out || "N/A",
        log.status,
        log.synced ? "Yes" : "No"
      ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `rotc_attendance_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Prepare custom PDF Printout format
  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      
      {/* Top Banner Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Total Active Cadets</span>
            <span className="text-2xl font-bold text-white block mt-0.5">{stats.totalCadets}</span>
            <span className="text-[10px] text-slate-500 block font-mono">SQLite Protected</span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Today's Active Turnout</span>
            <span className="text-2xl font-bold text-white block mt-0.5">{stats.todayCheckins}</span>
            <span className="text-[10px] text-emerald-500 block font-mono">
              {stats.attendanceRate}% Participation
            </span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-xl">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Punctuality Rating</span>
            <span className="text-2xl font-bold text-white block mt-0.5">
              {stats.todayCheckins > 0 ? Math.round((stats.onTimeCount / stats.todayCheckins) * 100) : 100}%
            </span>
            <span className="text-[10px] text-slate-500 block font-mono">
              {stats.onTimeCount} On Time Today
            </span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <CloudLightning className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Cloud Integrity State</span>
            <span className="text-2xl font-bold text-white block mt-0.5">
              {stats.unsyncedCount === 0 ? 'Optimal' : `${stats.unsyncedCount} Pending`}
            </span>
            <span className="text-[10px] text-slate-500 block font-mono">
              {stats.unsyncedCount === 0 ? '100% Fully Synced' : 'Awaiting Cloud Broadcast'}
            </span>
          </div>
        </div>

      </div>

      {/* Main Control Console */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        
        {/* Navigation Head */}
        <div className="border-b border-slate-800 px-6 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          
          {/* Tab buttons */}
          <div className="flex space-x-4">
            <button
              onClick={() => setActiveTab('attendance')}
              className={`pb-4 text-sm font-bold transition-all relative ${
                activeTab === 'attendance'
                  ? 'text-amber-400 border-b-2 border-amber-500'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="flex items-center space-x-2">
                <Layers className="w-4 h-4" />
                <span>Attendance Logs ({filteredLogs.length})</span>
              </span>
            </button>

            <button
              onClick={() => setActiveTab('cadets')}
              className={`pb-4 text-sm font-bold transition-all relative ${
                activeTab === 'cadets'
                  ? 'text-amber-400 border-b-2 border-amber-500'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="flex items-center space-x-2">
                <Users className="w-4 h-4" />
                <span>Registered Cadets ({filteredCadets.length})</span>
              </span>
            </button>
          </div>

          {/* Quick Action Buttons */}
          <div className="pb-4 flex items-center space-x-2 w-full sm:w-auto justify-end">
            {activeTab === 'attendance' ? (
              <>
                <button
                  onClick={exportToCSV}
                  title="Export Data to Excel / CSV"
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Export CSV</span>
                </button>

                <button
                  onClick={handlePrintPdf}
                  title="Format optimized table layout for PDF/Printer"
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors flex items-center space-x-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-400" />
                  <span>Print PDF Layout</span>
                </button>
              </>
            ) : (
              <button
                onClick={onNavigateToAddCadet}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition-colors shadow-sm cursor-pointer"
              >
                + Enlist New Cadet
              </button>
            )}
          </div>

        </div>

        {/* Filter Controls Row */}
        <div className="p-6 bg-slate-950/40 border-b border-slate-800/60 grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Universal Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Cadet Name or ID..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Status Filter (Attendance only) */}
          {activeTab === 'attendance' ? (
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-slate-500 shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-500"
              >
                <option value="all">All Attendance Statuses</option>
                <option value="On Time">On Time</option>
                <option value="Late">Late</option>
                <option value="In Progress">In Progress (No Time Out)</option>
              </select>
            </div>
          ) : (
            <div className="flex items-center text-xs text-slate-500">
              <span>Showing all offline cache validated records</span>
            </div>
          )}

          {/* Date Filter (Attendance only) */}
          {activeTab === 'attendance' ? (
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
              />
              {dateFilter && (
                <button
                  onClick={() => setDateFilter('')}
                  className="text-xs text-slate-400 hover:text-white px-1.5 py-1 bg-slate-800 rounded"
                >
                  Clear
                </button>
              )}
            </div>
          ) : (
            <div className="flex justify-end items-center">
              <span className="text-[11px] font-mono text-slate-400 bg-slate-950 px-2 py-1 rounded border border-slate-800">
                Sorted by latest enlistment
              </span>
            </div>
          )}

        </div>

        {/* Tab Contents */}
        <div className="p-0">

          {/* ATTENDANCE LOGS TABLE */}
          {activeTab === 'attendance' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3 px-6">Cadet ID</th>
                    <th className="py-3 px-6">Cadet Profile</th>
                    <th className="py-3 px-6">Date</th>
                    <th className="py-3 px-6">Time In</th>
                    <th className="py-3 px-6">Time Out</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6 text-center">Sync State</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500">
                        <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                        <p className="text-sm font-medium">No attendance records found matching criteria.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map(log => {
                      const cadet = cadets.find(c => c.id === log.cadet_id);
                      return (
                        <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-3 px-6 font-mono font-semibold text-amber-400">
                            {log.cadet_id}
                          </td>
                          
                          <td className="py-3 px-6">
                            {cadet ? (
                              <div>
                                <span className="font-bold text-slate-200 block">
                                  {cadet.last_name}, {cadet.first_name} {cadet.suffix}
                                </span>
                                <span className="text-[10px] text-slate-500 block">
                                  {cadet.address}
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-500 italic">Unlinked Profile</span>
                            )}
                          </td>

                          <td className="py-3 px-6 font-mono text-slate-300">
                            {log.date}
                          </td>

                          <td className="py-3 px-6 font-mono text-slate-100">
                            {log.time_in ? (
                              <span className="px-2 py-0.5 bg-slate-950 rounded border border-slate-800">
                                {log.time_in}
                              </span>
                            ) : '--'}
                          </td>

                          <td className="py-3 px-6 font-mono text-slate-100">
                            {log.time_out ? (
                              <span className="px-2 py-0.5 bg-slate-950 rounded border border-slate-800">
                                {log.time_out}
                              </span>
                            ) : (
                              <span className="text-[10px] text-amber-400 animate-pulse">Awaiting Out Scan</span>
                            )}
                          </td>

                          <td className="py-3 px-6">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.status === 'On Time' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              log.status === 'Late' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                              'bg-slate-800 text-slate-400'
                            }`}>
                              {log.status}
                            </span>
                          </td>

                          <td className="py-3 px-6 text-center">
                            {log.synced ? (
                              <span className="inline-flex items-center text-emerald-400 text-[10px] font-mono" title="Saved to Firebase Cloud">
                                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full mr-1"></span>
                                Synced
                              </span>
                            ) : (
                              <span className="inline-flex items-center text-amber-400 text-[10px] font-mono" title="Buffered in Local SQLite">
                                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full mr-1 animate-ping"></span>
                                Local Cache
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* REGISTERED CADETS LIST */}
          {activeTab === 'cadets' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3 px-6">Cadet Details</th>
                    <th className="py-3 px-4">Demographics</th>
                    <th className="py-3 px-4">Birth Identity</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4 text-center">Sync</th>
                    <th className="py-3 px-6 text-right">Registry Operations</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {filteredCadets.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500">
                        <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                        <p className="text-sm font-medium">No active cadets match your search filters.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredCadets.map(cadet => (
                      <tr key={cadet.id} className="hover:bg-slate-800/30 transition-colors">
                        
                        {/* Name & Roster ID */}
                        <td className="py-3 px-6">
                          <div className="flex items-center space-x-3">
                            {/* Photo thumbnail */}
                            {cadet.photo ? (
                              <img
                                src={cadet.photo}
                                alt="Cadet"
                                className="w-10 h-12 rounded object-cover shrink-0 border border-slate-700"
                              />
                            ) : (
                              <div className="w-10 h-12 rounded bg-slate-800 flex items-center justify-center text-slate-500 shrink-0 text-[10px] font-bold">
                                {cadet.first_name[0]}{cadet.last_name[0]}
                              </div>
                            )}

                            {cadet.qr_code ? (
                              <img 
                                src={cadet.qr_code} 
                                alt="QR" 
                                className="w-10 h-10 rounded bg-white p-0.5 shrink-0 border border-slate-700" 
                              />
                            ) : (
                              <div className="w-10 h-10 rounded bg-slate-800 flex items-center justify-center text-slate-600">
                                QR
                              </div>
                            )}

                            <div>
                              <span className="font-bold text-slate-100 block text-sm flex items-center gap-1.5 flex-wrap">
                                {cadet.last_name}, {cadet.first_name} {cadet.middle_name} {cadet.suffix}
                                {cadet.rank && (
                                  <span className="inline-block text-[9px] font-black bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded uppercase tracking-wider">
                                    {cadet.rank}
                                  </span>
                                )}
                              </span>
                              <span className="text-[11px] font-mono text-amber-400 block">
                                {cadet.id}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Demographics */}
                        <td className="py-3 px-4">
                          <span className="text-slate-300 block">Age: {cadet.age} yrs</span>
                          <span className="text-[10px] text-slate-500 block max-w-xs truncate" title={cadet.address}>
                            {cadet.address}
                          </span>
                        </td>

                        {/* Birth Identity */}
                        <td className="py-3 px-4">
                          <span className="text-slate-300 block font-mono">{cadet.dob}</span>
                          <span className="text-[10px] text-slate-500 block">
                            {cadet.pob}
                          </span>
                        </td>

                        {/* Contact */}
                        <td className="py-3 px-4">
                          <span className="text-slate-200 block font-mono">{cadet.phone}</span>
                        </td>

                        {/* Sync state */}
                        <td className="py-3 px-4 text-center">
                          {cadet.synced ? (
                            <span className="text-emerald-400 text-[10px] font-mono">Synced</span>
                          ) : (
                            <span className="text-amber-400 text-[10px] font-mono animate-pulse">Local</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-6 text-right space-x-2">
                          <button
                            onClick={() => onNavigateToIDCard(cadet.id)}
                            title="Open E-ID Card Design Studio"
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded transition-colors inline-flex items-center cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDeleteCadet(cadet.id, `${cadet.first_name} ${cadet.last_name}`)}
                            title="Revoke and delete Cadet record"
                            className="p-1.5 bg-slate-800 hover:bg-rose-950 hover:text-rose-400 text-slate-400 rounded transition-colors inline-flex items-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>

                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

        </div>

        {/* Footer hints */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 text-[11px] text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>
            <b>Tip:</b> You can directly scan cadet matrices from mobile phones. Offline data safely mounts to the virtual SQLite engine.
          </span>
          <span className="font-mono">
            {activeTab === 'attendance' ? `Total Logs: ${attendanceLogs.length}` : `Total Roster: ${cadets.length}`}
          </span>
        </div>

      </div>

    </div>
  );
};
