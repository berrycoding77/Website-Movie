import React, { useState } from 'react';
import { 
  X, 
  KeyRound, 
  User, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  RefreshCw,
  Smartphone,
  ShieldCheck,
  Mail,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateKhmerPhone } from '../lib/khmerPhoneValidator';
import { GoogleAccountChooserModal } from './GoogleAccountChooserModal';

export const AuthModal: React.FC = () => {
  const { 
    authModalOpen, 
    setAuthModalOpen, 
    authModalMode, 
    setAuthModalMode,
    language,
    loginWithGoogle,
    loginWithEmailAccount,
    sendOtpForRegister,
    sendOtpForLogin,
    verifyOtpAndComplete,
    generatedOtp,
    otpCountdown,
    isGoogleLoading
  } = useAuth();

  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [userNameInput, setUserNameInput] = useState('');

  const [phoneInput, setPhoneInput] = useState('');
  const [phoneUserNameInput, setPhoneUserNameInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [step, setStep] = useState<'input-phone' | 'input-otp'>('input-phone');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const phoneValidation = validateKhmerPhone(phoneInput);

  // Google Sign-In button click -> opens the Google Account Selector
  const handleGoogleBtnClick = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setShowGoogleChooser(true);
  };

  // Direct Email Login/Register for ANY email (Gmail, Hotmail, Yahoo, Custom...)
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!emailInput || !emailInput.includes('@')) {
      setErrorMessage(language === 'km' ? 'សូមបញ្ចូលអាសយដ្ឋាន Email ឱ្យបានត្រឹមត្រូវ' : 'Please enter a valid email address');
      return;
    }

    const res = await loginWithEmailAccount(emailInput, userNameInput);
    if (res.success) {
      setSuccessMessage(res.message);
      setTimeout(() => {
        setAuthModalOpen(false);
      }, 600);
    } else {
      setErrorMessage(res.message);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!phoneValidation.isValid) {
      setErrorMessage(phoneValidation.errorMessage || 'លេខទូរស័ព្ទមិនត្រឹមត្រូវ');
      return;
    }

    setLoading(true);
    try {
      let res;
      if (authModalMode === 'register') {
        res = await sendOtpForRegister(phoneInput, phoneUserNameInput);
      } else {
        res = await sendOtpForLogin(phoneInput);
      }

      if (res.success) {
        setSuccessMessage(res.message);
        setStep('input-otp');
        setOtpInput('');
      } else {
        setErrorMessage(res.message);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'មានបញ្ហាបច្ចេកទេស');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!otpInput || otpInput.length !== 6) {
      setErrorMessage('សូមបញ្ចូលលេខកូដ OTP ៦ ខ្ទង់ (Please enter 6-digit OTP)');
      return;
    }

    setLoading(true);
    try {
      const res = await verifyOtpAndComplete(otpInput);
      if (res.success) {
        setSuccessMessage(res.message);
        setTimeout(() => {
          setAuthModalOpen(false);
          setStep('input-phone');
          setPhoneInput('');
          setOtpInput('');
        }, 1000);
      } else {
        setErrorMessage(res.message);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'ការផ្ទៀងផ្ទាត់មិនត្រឹមត្រូវ');
    } finally {
      setLoading(false);
    }
  };

  const handleAutoFillOtp = () => {
    if (generatedOtp) {
      setOtpInput(generatedOtp);
    }
  };

  const handleClose = () => {
    setAuthModalOpen(false);
    setStep('input-phone');
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  return (
    <div
      id="auth-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      onClick={handleClose}
    >
      <div
        id="auth-modal-card"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-[#121212] border border-white/15 rounded-3xl shadow-2xl overflow-hidden p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Close Button */}
        <button
          onClick={handleClose}
          id="auth-modal-close-btn"
          className="absolute top-4 right-4 p-2 rounded-full glass hover:bg-[#E50914] text-white transition-all hover:scale-110 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#E50914] text-white font-extrabold text-2xl shadow-lg shadow-red-900/40 red-glow">
            K
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {authModalMode === 'login' 
              ? (language === 'km' ? 'ចូលប្រើប្រាស់ KhmerFlix' : 'Sign In to KhmerFlix')
              : (language === 'km' ? 'ចុះឈ្មោះគណនី KhmerFlix' : 'Create an Account')}
          </h2>
          <p className="text-xs text-gray-400">
            {language === 'km'
              ? 'ចូលរួមទស្សនាភាពយន្ត និងរឿងភាគគុណភាព 4K'
              : 'Stream blockbuster movies & drama series in 4K'}
          </p>
        </div>

        {/* Error / Success Notifications */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/70 border border-red-700 text-red-200 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{errorMessage}</div>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 rounded-xl bg-green-950/70 border border-green-700 text-green-200 text-xs flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{successMessage}</div>
          </div>
        )}

        {/* 1. Primary Google OAuth Sign-In Button (Single Clean Click) */}
        <button
          id="auth-google-continue-btn"
          type="button"
          onClick={handleGoogleBtnClick}
          disabled={isGoogleLoading}
          className="w-full py-3 px-4 bg-white hover:bg-gray-100 text-gray-900 font-bold text-sm rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 cursor-pointer hover:scale-[1.01] active:scale-95 disabled:opacity-50 mb-3"
        >
          {isGoogleLoading ? (
            <RefreshCw className="w-5 h-5 animate-spin text-gray-700" />
          ) : (
            <>
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>{language === 'km' ? 'បន្តជាមួយ Google (Continue with Google)' : 'Continue with Google'}</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-1.5 justify-center text-[11px] text-gray-400 mb-5">
          <ShieldCheck className="w-3.5 h-3.5 text-green-400" />
          <span>{language === 'km' ? 'ឥតគិតថ្លៃ ១០០% និងមានសុវត្ថិភាពខ្ពស់' : '100% Free & Secure Access'}</span>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-white/10 w-full"></div>
          <span className="bg-[#121212] px-3 text-[11px] text-gray-400 font-medium whitespace-nowrap">
            {language === 'km' ? 'ឬ ចូលតាម Email គ្រប់ប្រភេទ' : 'Or enter any Email address'}
          </span>
          <div className="border-t border-white/10 w-full"></div>
        </div>

        {/* 2. Any Email Login Form (Supports berrycoding77@gmail.com or any Gmail/Email) */}
        <form onSubmit={handleEmailSubmit} className="space-y-3 mb-5 text-left">
          {authModalMode === 'register' && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">
                {language === 'km' ? 'ឈ្មោះរបស់អ្នក (User Name)' : 'Full Name'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder={language === 'km' ? 'ឈ្មោះរបស់អ្នក' : 'Your name'}
                  value={userNameInput}
                  onChange={(e) => setUserNameInput(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-black/50 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-300">
              {language === 'km' ? 'អាសយដ្ឋាន Email (Gmail, Yahoo, iCloud...)' : 'Email Address'}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                placeholder="example@gmail.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-black/50 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors font-mono"
              />
            </div>
          </div>

          <button
            id="auth-email-submit-btn"
            type="submit"
            disabled={isGoogleLoading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-xs shadow-lg shadow-red-900/40 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isGoogleLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>
                  {authModalMode === 'login'
                    ? (language === 'km' ? 'ចូលប្រើប្រាស់ (Sign In)' : 'Sign In with Email')
                    : (language === 'km' ? 'ចុះឈ្មោះ (Register)' : 'Register with Email')}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Tab switch between Login & Register */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400 pt-2 border-t border-white/10">
          <span>
            {authModalMode === 'login'
              ? (language === 'km' ? 'មិនទាន់មានគណនី?' : "Don't have an account?")
              : (language === 'km' ? 'មានគណនីរួចហើយ?' : 'Already have an account?')}
          </span>
          <button
            type="button"
            onClick={() => {
              setAuthModalMode(authModalMode === 'login' ? 'register' : 'login');
              setErrorMessage(null);
            }}
            className="text-red-400 hover:text-red-300 font-bold underline cursor-pointer"
          >
            {authModalMode === 'login'
              ? (language === 'km' ? 'ចុះឈ្មោះឥឡូវនេះ' : 'Register Now')
              : (language === 'km' ? 'ចូលប្រើវិញ' : 'Sign In')}
          </button>
        </div>
      </div>

      {/* Google Account Selector Dialog (Matches Google Identity Services UI) */}
      <GoogleAccountChooserModal
        isOpen={showGoogleChooser}
        onClose={() => {
          setShowGoogleChooser(false);
          setAuthModalOpen(false);
        }}
      />
    </div>
  );
};
