import React, { useState } from 'react';
import { User } from '../types';
import { DatabaseService } from '../services/db';
import { 
  Settings, 
  User as UserIcon, 
  Mail, 
  Lock, 
  Save, 
  Shield, 
  CheckCircle, 
  AlertTriangle,
  Eye,
  EyeOff 
} from 'lucide-react';

interface AccountSettingsProps {
  currentUser: User;
  onUpdateUser: (updated: User) => void;
  onBack: () => void;
}

export const AccountSettings: React.FC<AccountSettingsProps> = ({
  currentUser,
  onUpdateUser,
  onBack
}) => {
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // For admin: link a cadet 
  const [selectedCadetId, setSelectedCadetId] = useState(currentUser.cadet_id || '');
  const cadets = DatabaseService.getCadets();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || !email.trim()) {
      setError('Name and email are required fields.');
      return;
    }

    // Validate password change if attempted
    if (newPassword || confirmPassword || currentPassword) {
      if (!currentPassword) {
        setError('Please enter your current password to authorize changes.');
        return;
      }
      if (currentPassword !== currentUser.password) {
        setError('Current password is incorrect.');
        return;
      }
      if (newPassword.length < 6) {
        setError('New password must be at least 6 characters.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('New passwords do not match.');
        return;
      }
    }

    const updated: User = {
      ...currentUser,
      name: name.trim(),
      email: email.trim(),
      password: newPassword || currentUser.password,
      cadet_id: selectedCadetId || undefined
    };

    DatabaseService.saveUser(updated);
    onUpdateUser(updated);
    
    // Clear password fields after save
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    
    setSuccess('Your account details have been updated successfully!');
    setTimeout(() => setSuccess(''), 4000);
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      
      {/* Header */}
      <div className="flex items-center space-x-3 mb-6">
        <button
          onClick={onBack}
          className="text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          ← Back
        </button>
        <div className="h-5 w-px bg-slate-800"></div>
        <h1 className="text-xl font-bold text-white flex items-center space-x-2">
          <Settings className="w-5 h-5 text-amber-500" />
          <span>Account Settings</span>
        </h1>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        
        {/* Banner */}
        <div className="p-6 bg-slate-950 border-b border-slate-800 flex items-center space-x-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl">
            <UserIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Profile & Security Settings</h2>
            <p className="text-xs text-slate-400">
              Manage your personal account details, linked identity, and authentication credentials.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="p-6 sm:p-8 space-y-6">

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-400 text-xs font-medium flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-xs font-medium flex items-start space-x-2">
              <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* Personal Details Section */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
              <UserIcon className="w-3.5 h-3.5 text-amber-500" />
              <span>Personal Details</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1 font-medium">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <UserIcon className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1 font-medium">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              {/* Role Display (Read Only) */}
              <div>
                <label className="block text-xs text-slate-300 mb-1 font-medium">Account Role</label>
                <div className="flex items-center space-x-2 px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg">
                  <Shield className="w-4 h-4 text-amber-400" />
                  <span className="text-sm capitalize text-slate-200 font-semibold">{currentUser.role}</span>
                </div>
              </div>

              {/* Link Cadet (Admin Option) */}
              {currentUser.role === 'admin' && (
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">Linked Cadet ID (Optional)</label>
                  <select
                    value={selectedCadetId}
                    onChange={(e) => setSelectedCadetId(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
                  >
                    <option value="">-- Not linked to a cadet --</option>
                    {cadets.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.id} - {c.last_name}, {c.first_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

            </div>
          </div>

          {/* Password Change Section */}
          <div className="pt-6 border-t border-slate-800">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-500" />
              <span>Change Password</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1 font-medium">Current Password</label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password to authorize changes"
                    className="w-full px-3 py-2.5 pr-10 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw(!showCurrentPw)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                  >
                    {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1 font-medium">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPw ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2.5 pr-10 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw(!showNewPw)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                  >
                    {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1 font-medium">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>

            </div>

            <p className="text-[11px] text-slate-500 mt-2">
              Leave password fields blank to keep your current password unchanged.
            </p>
          </div>

          {/* Save Changes */}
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
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-md cursor-pointer flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
