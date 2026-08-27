import React, { useState, useEffect } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { useAuth, MASTER_ADMIN_EMAIL } from '../context/AuthContext';
import { GoogleAccountChooserModal } from './GoogleAccountChooserModal';

export const GoogleOneTapPrompt: React.FC = () => {
  const { user, loginWithEmailAccount, isGoogleLoading } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [showChooser, setShowChooser] = useState(false);

  // If user is already logged in, do not show One Tap
  if (user || dismissed) return null;

  const handleContinueAsChorn = async () => {
    await loginWithEmailAccount(MASTER_ADMIN_EMAIL, 'Chorn Chourin');
  };

  return (
    <>
      <div 
        id="google-one-tap-prompt"
        className="fixed top-20 right-4 sm:right-6 z-[60] w-[340px] max-w-[calc(100vw-32px)] bg-[#1e1e1e] text-white rounded-2xl shadow-2xl border border-white/15 p-4 animate-in fade-in slide-in-from-top-4 duration-300 font-sans"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span className="text-xs font-medium text-gray-300 truncate">
              Sign in to <span className="text-white font-semibold">KhmerFlix</span> with Google
            </span>
          </div>
          <button 
            onClick={() => setDismissed(true)}
            className="p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Account Info matching Screenshot */}
        <div 
          onClick={() => setShowChooser(true)}
          className="flex items-center gap-3 py-3 px-1 hover:bg-white/5 rounded-xl cursor-pointer transition-colors mt-1"
        >
          <div className="w-10 h-10 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center text-sm shadow flex-shrink-0">
            C
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-white truncate">Chorn Chourin</div>
            <div className="text-xs text-gray-400 truncate">{MASTER_ADMIN_EMAIL}</div>
          </div>
        </div>

        {/* Primary CTA Button */}
        <div className="space-y-2 mt-2">
          <button
            id="google-onetap-continue-btn"
            type="button"
            onClick={handleContinueAsChorn}
            disabled={isGoogleLoading}
            className="w-full py-2.5 px-4 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-medium text-xs rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isGoogleLoading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <span>Continue as Chorn</span>
            )}
          </button>

          <p className="text-[10px] text-gray-400 leading-tight text-center px-1">
            To share your name, email address, and language preference with this site's{' '}
            <span className="text-blue-400 hover:underline cursor-pointer">privacy policy</span> and terms.
          </p>
        </div>
      </div>

      <GoogleAccountChooserModal 
        isOpen={showChooser}
        onClose={() => setShowChooser(false)}
      />
    </>
  );
};
