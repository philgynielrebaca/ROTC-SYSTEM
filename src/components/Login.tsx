import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { DatabaseService } from '../services/db';
import { Shield, UserCheck, Mail, Lock, ArrowRight } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('cadet');
  const [selectedCadetId, setSelectedCadetId] = useState('');
  
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const cadets = DatabaseService.getCadets();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const users = DatabaseService.getUsers();

    if (isSignUp) {
      // Validate
      if (!email || !password || !name) {
        setError('Please fill in all required fields.');
        return;
      }

      const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        setError('An account with this email address already exists.');
        return;
      }

      const newUser: User = {
        id: 'user-' + Date.now(),
        email,
        password,
        role,
        name,
        cadet_id: role === 'cadet' ? (selectedCadetId || undefined) : undefined
      };

      DatabaseService.saveUser(newUser);
      setSuccessMsg('Account created successfully! Logging you in...');
      setTimeout(() => {
        onLoginSuccess(newUser);
      }, 800);

    } else {
      // Login
      if (!email || !password) {
        setError('Please enter both email and password.');
        return;
      }

      const user = users.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (user) {
        onLoginSuccess(user);
      } else {
        setError('Invalid credentials. Please check your email and password and try again.');
      }
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900">
      
      <div className="w-full max-w-md">
        
        {/* Header branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-900 border-2 border-amber-500 shadow-xl shadow-amber-500/10 mb-3">
            <Shield className="w-8 h-8 text-amber-500" />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            ZDSPGC ROTC UNIT
          </h2>
          <p className="mt-2 text-sm text-amber-400 font-semibold">
            ATTENDANCE SYSTEM 2026-2027
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            QR-Based Tactical Registry with Offline SQLite & Cloud Sync
          </p>
        </div>

        {/* Primary Card */}
        <div className="bg-slate-900/90 backdrop-blur border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
          
          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 border-b border-slate-800">
            <button
              type="button"
              onClick={() => { setIsSignUp(false); setError(''); }}
              className={`py-4 text-sm font-bold text-center transition-all ${
                !isSignUp 
                  ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-800/40' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setIsSignUp(true); setError(''); }}
              className={`py-4 text-sm font-bold text-center transition-all ${
                isSignUp 
                  ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-800/40' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="p-6 sm:p-8">

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium animate-shake">
                {error}
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {isSignUp && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                        <UserCheck className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Cdt. Juan Dela Cruz"
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-amber-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Account Role
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className={`flex items-center justify-center px-3 py-2.5 rounded-lg border text-xs font-bold cursor-pointer transition-all ${
                        role === 'cadet' 
                          ? 'bg-amber-500/10 border-amber-500 text-amber-400' 
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}>
                        <input
                          type="radio"
                          name="role"
                          value="cadet"
                          checked={role === 'cadet'}
                          onChange={() => setRole('cadet')}
                          className="sr-only"
                        />
                        Cadet Trainee
                      </label>

                      <label className={`flex items-center justify-center px-3 py-2.5 rounded-lg border text-xs font-bold cursor-pointer transition-all ${
                        role === 'admin' 
                          ? 'bg-amber-500/10 border-amber-500 text-amber-400' 
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}>
                        <input
                          type="radio"
                          name="role"
                          value="admin"
                          checked={role === 'admin'}
                          onChange={() => setRole('admin')}
                          className="sr-only"
                        />
                        Commandant / Admin
                      </label>
                    </div>
                  </div>

                  {role === 'cadet' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                        Link to Cadet Identity (Optional)
                      </label>
                      <select
                        value={selectedCadetId}
                        onChange={(e) => setSelectedCadetId(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-300 focus:outline-none focus:border-amber-500 transition-colors"
                      >
                        <option value="">-- Create standalone access --</option>
                        {cadets.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.id} - {c.last_name}, {c.first_name}
                          </option>
                        ))}
                      </select>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Links this web account to an existing ROTC cadet record.
                      </p>
                    </div>
                  )}
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
                {!isSignUp && (
                  <div className="mt-1 text-right">
                    <span className="text-[11px] text-slate-500 hover:text-amber-400 cursor-pointer">
                      Forgot password? Contact your unit admin.
                    </span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full mt-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 px-4 rounded-lg shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>{isSignUp ? 'Register & Access System' : 'Secure Authenticate'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </form>

          </div>

        </div>

        {/* Footer legal */}
        <div className="mt-6 text-center text-xs text-slate-600">
          <p>Department of Military Science & Tactics • Dual Synchronous Cloud Engine</p>
        </div>

      </div>

    </div>
  );
};
