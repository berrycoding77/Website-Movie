import React, { useState } from 'react';
import { User, X, Check, ArrowRight, Shield, AlertCircle } from 'lucide-react';
import { useAuth, MASTER_ADMIN_EMAIL } from '../context/AuthContext';

interface GoogleAccount {
  name: string;
  email: string;
  initial: string;
  avatarColor: string;
  isAdmin?: boolean;
}

interface GoogleAccountChooserModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoogleAccountChooserModal: React.FC<GoogleAccountChooserModalProps> = ({ isOpen, onClose }) => {
  const { loginWithEmailAccount, isGoogleLoading, language } = useAuth();
  const [view, setView] = useState<'picker' | 'add_account'>('picker');
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);

  if (!isOpen) return null;

  const defaultAccounts: GoogleAccount[] = [
    {
      name: 'Chorn Chourin',
      email: MASTER_ADMIN_EMAIL,
      initial: 'C',
      avatarColor: 'bg-purple-600',
      isAdmin: true
    }
  ];

  const handleSelectAccount = async (acc: GoogleAccount) => {
    setSelectedEmail(acc.email);
    setError(null);
    const res = await loginWithEmailAccount(acc.email, acc.name);
    if (res.success) {
      setTimeout(() => {
        onClose();
      }, 500);
    } else {
      setError(res.message);
    }
  };

  const handleCustomAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    setError(null);
    const name = customName.trim() || customEmail.split('@')[0];
    const res = await loginWithEmailAccount(customEmail, name);
    if (res.success) {
      setTimeout(() => {
        onClose();
      }, 500);
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      {/* Google Sign In Window matching Google Chrome / GIS Dark Theme */}
      <div 
        className="w-full max-w-[440px] bg-[#1f1f1f] text-[#e3e3e3] rounded-[28px] shadow-2xl border border-white/10 overflow-hidden font-sans animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Google Header */}
        <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span className="text-xs font-medium text-gray-300">Sign in with Google</span>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {/* App Branding */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl font-black italic tracking-tighter text-[#E50914] drop-shadow">
              Khmer<span className="text-white">Flix</span>
            </span>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-950/60 border border-red-800 rounded-xl text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {view === 'picker' ? (
            <div>
              <h2 className="text-2xl font-normal text-white mb-1">Choose an account</h2>
              <p className="text-sm text-gray-300 mb-6">
                to continue to <span className="font-semibold text-white">KhmerFlix</span>
              </p>

              {/* Accounts List */}
              <div className="space-y-1 divide-y divide-white/10 border-t border-b border-white/10 py-1 mb-6">
                {defaultAccounts.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => handleSelectAccount(acc)}
                    disabled={isGoogleLoading}
                    className="w-full py-3.5 px-3 flex items-center justify-between text-left hover:bg-white/5 active:bg-white/10 rounded-xl transition-all group cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`w-9 h-9 rounded-full ${acc.avatarColor} text-white font-medium flex items-center justify-center text-sm shadow flex-shrink-0`}>
                        {acc.initial}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors truncate flex items-center gap-2">
                          <span>{acc.name}</span>
                          {acc.isAdmin && (
                            <span className="text-[10px] bg-red-900/60 text-red-300 px-1.5 py-0.2 rounded font-mono font-bold">
                              Admin
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 truncate">{acc.email}</div>
                      </div>
                    </div>

                    {isGoogleLoading && selectedEmail === acc.email ? (
                      <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                    ) : null}
                  </button>
                ))}

                {/* Option to Use another account */}
                <button
                  type="button"
                  onClick={() => setView('add_account')}
                  className="w-full py-3.5 px-3 flex items-center gap-3.5 text-left hover:bg-white/5 active:bg-white/10 rounded-xl transition-all group cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full border border-gray-600 text-gray-400 flex items-center justify-center flex-shrink-0 group-hover:border-gray-400 group-hover:text-white">
                    <User className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium text-gray-200 group-hover:text-white">
                    Use another account
                  </span>
                </button>
              </div>

              {/* Footer Notice matching Google OAuth */}
              <p className="text-xs text-gray-400 leading-relaxed">
                Before using this app, you can review KhmerFlix’s{' '}
                <span className="text-blue-400 hover:underline cursor-pointer">Privacy Policy</span> and{' '}
                <span className="text-blue-400 hover:underline cursor-pointer">Terms of Service</span>.
              </p>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-normal text-white">Sign in with Google</h2>
                  <p className="text-xs text-gray-400">Enter your Google Email</p>
                </div>
                <button
                  type="button"
                  onClick={() => setView('picker')}
                  className="text-xs text-blue-400 hover:underline"
                >
                  Back to accounts
                </button>
              </div>

              <form onSubmit={handleCustomAccountSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    autoFocus
                    placeholder="name@gmail.com"
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black/40 border border-white/20 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1.5">
                    Full name (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black/40 border border-white/20 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-400 transition-colors"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setView('picker')}
                    className="px-4 py-2 text-xs font-medium text-gray-300 hover:text-white rounded-xl hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isGoogleLoading}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isGoogleLoading ? 'Signing in...' : 'Continue'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
