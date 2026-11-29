import React, { useState } from 'react';
import { Logo } from './Logo';
import { 
  ShieldCheck, 
  X, 
  User, 
  Mail, 
  Lock, 
  LogOut, 
  LogIn, 
  UserPlus, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  KeyRound,
  Sparkles
} from 'lucide-react';
import { UserProfile } from '../types';
import { api } from '../services/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onAuthSuccess: (user: any, profile: UserProfile) => void;
  onLogout: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onAuthSuccess,
  onLogout,
}) => {
  const [mode, setMode] = useState<'status' | 'login' | 'signup'>('status');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please provide your email address.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.login(trimmedEmail, password);
      setSuccess('Authenticated successfully.');
      onAuthSuccess(res.user, res.profile);
      setTimeout(() => {
        onClose();
      }, 600);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail) {
      setError('Full Name and email address are required.');
      return;
    }

    if (trimmedName.length < 2) {
      setError('Full Name must be at least 2 characters.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password && password.length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.signup(trimmedName, trimmedEmail, password);
      setSuccess('Account created and logged in.');
      onAuthSuccess(res.user, res.profile);
      setTimeout(() => {
        onClose();
      }, 600);
    } catch (err: any) {
      setError(err.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-[#0F172A] border border-[#253352] rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#253352] flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <Logo size="sm" />
            <div>
              <h2 className="text-sm font-bold text-white font-display uppercase tracking-tight">
                Authentication & Security
              </h2>
              <p className="text-[10px] text-[#94A3B8] font-mono">
                Smart Notes AI • Isolated User Workspace
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-[#253352] text-xs font-mono bg-[#0B1120]">
          <button
            onClick={() => { setMode('status'); setError(null); }}
            className={`flex-1 py-3 text-center transition-colors border-b-2 ${
              mode === 'status'
                ? 'border-[#F59E0B] text-[#F59E0B] font-bold'
                : 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Session Info
          </button>
          <button
            onClick={() => { setMode('login'); setError(null); }}
            className={`flex-1 py-3 text-center transition-colors border-b-2 ${
              mode === 'login'
                ? 'border-[#F59E0B] text-[#F59E0B] font-bold'
                : 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setMode('signup'); setError(null); }}
            className={`flex-1 py-3 text-center transition-colors border-b-2 ${
              mode === 'signup'
                ? 'border-[#F59E0B] text-[#F59E0B] font-bold'
                : 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-mono flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#F59E0B] text-xs font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {mode === 'status' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#131C31] border border-[#253352] space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={currentUser.avatar_url || currentUser.avatar}
                    alt={currentUser.name}
                    className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#F59E0B]/30"
                  />
                  <div>
                    <div className="text-sm font-bold text-[#F8FAFC] font-display">
                      {currentUser.full_name || currentUser.name}
                    </div>
                    <div className="text-xs text-[#F59E0B] font-mono">
                      @{currentUser.username || 'kishor'}
                    </div>
                    <div className="text-[11px] text-[#94A3B8] font-mono">
                      {currentUser.email}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#253352] text-[11px] font-mono space-y-1.5 text-[#94A3B8]">
                  <div className="flex justify-between">
                    <span>User ID:</span>
                    <code className="text-[#F8FAFC]">{currentUser.user_id || 'user_kishor_01'}</code>
                  </div>
                  <div className="flex justify-between">
                    <span>Role:</span>
                    <span className="text-[#F59E0B] font-bold">Authenticated Creator</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Access Guard:</span>
                    <span className="text-emerald-400">Strict Single-Tenant Isolation</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="flex-1 py-2.5 rounded-xl bg-[#131C31] hover:bg-[#1E293B] border border-[#253352] text-xs font-semibold text-[#F8FAFC] transition-colors"
                >
                  Switch User
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-950/20 hover:bg-red-950/40 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-mono text-[#94A3B8]">Email Address</label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 absolute left-3 top-3 text-[#94A3B8]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-[#94A3B8]">Password (Optional in demo)</label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 absolute left-3 top-3 text-[#94A3B8]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md shadow-[#F59E0B]/15 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-3.5 h-3.5 stroke-[2.5]" />}
                <span>Sign In</span>
              </button>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-mono text-[#94A3B8]">Full Name</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 absolute left-3 top-3 text-[#94A3B8]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-[#94A3B8]">Email Address</label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 absolute left-3 top-3 text-[#94A3B8]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-[#94A3B8]">Password</label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 absolute left-3 top-3 text-[#94A3B8]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#131C31] border border-[#253352] text-xs text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md shadow-[#F59E0B]/15 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-3.5 h-3.5 stroke-[2.5]" />}
                <span>Create Isolated Account</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
