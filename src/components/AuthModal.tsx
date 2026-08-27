import React, { useState } from 'react';
import { 
  X, 
  Phone, 
  KeyRound, 
  ShieldCheck, 
  User, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  RefreshCw,
  Smartphone
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateKhmerPhone, CAMBODIA_VALID_PREFIXES } from '../lib/khmerPhoneValidator';

export const AuthModal: React.FC = () => {
  const { 
    authModalOpen, 
    setAuthModalOpen, 
    authModalMode, 
    setAuthModalMode,
    language,
    sendOtpForRegister,
    sendOtpForLogin,
    verifyOtpAndComplete,
    generatedOtp,
    otpCountdown,
    loginAsDemoAdmin,
    loginAsDemoUser
  } = useAuth();

  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [step, setStep] = useState<'input-phone' | 'input-otp'>('input-phone');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const phoneValidation = validateKhmerPhone(phoneInput);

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
        res = await sendOtpForRegister(phoneInput, nameInput);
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
        }, 1200);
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
        className="relative w-full max-w-md bg-[#0e0e0e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200"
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
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#E50914] text-white font-extrabold text-2xl shadow-lg shadow-red-900/40 red-glow">
            K
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {step === 'input-phone'
              ? authModalMode === 'register'
                ? (language === 'km' ? 'ចុះឈ្មោះគណនីថ្មី' : 'Create Account')
                : (language === 'km' ? 'ចូលប្រើប្រាស់ KhmerFlix' : 'Sign In to KhmerFlix')
              : (language === 'km' ? 'ផ្ទៀងផ្ទាត់លេខកូដ OTP' : 'Verify OTP Code')}
          </h2>
          <p className="text-xs text-gray-400">
            {language === 'km'
              ? 'ប្រើលេខទូរស័ព្ទកម្ពុជា (+855) របស់អ្នកដើម្បីចូលទស្សនា'
              : 'Use your Cambodian phone number (+855) to continue'}
          </p>
        </div>

        {/* Tab switch between Login & Register (only in phone step) */}
        {step === 'input-phone' && (
          <div className="grid grid-cols-2 gap-1 p-1 glass rounded-xl mb-6">
            <button
              id="auth-tab-login-btn"
              type="button"
              onClick={() => {
                setAuthModalMode('login');
                setErrorMessage(null);
              }}
              className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer ${
                authModalMode === 'login'
                  ? 'bg-[#E50914] text-white shadow-md red-glow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {language === 'km' ? 'ចូលប្រើ (Login)' : 'Sign In'}
            </button>
            <button
              id="auth-tab-register-btn"
              type="button"
              onClick={() => {
                setAuthModalMode('register');
                setErrorMessage(null);
              }}
              className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer ${
                authModalMode === 'register'
                  ? 'bg-[#E50914] text-white shadow-md red-glow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {language === 'km' ? 'ចុះឈ្មោះ (Register)' : 'Register'}
            </button>
          </div>
        )}

        {/* Error / Success Notifications */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-800/60 text-red-300 text-xs flex items-start gap-2.5 animate-shake">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{errorMessage}</div>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 rounded-xl bg-green-950/60 border border-green-800/60 text-green-300 text-xs flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{successMessage}</div>
          </div>
        )}

        {/* Step 1: Input Phone Form */}
        {step === 'input-phone' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            
            {/* If Register: Name input */}
            {authModalMode === 'register' && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-300">
                  {language === 'km' ? 'ឈ្មោះរបស់អ្នក (User Name)' : 'Full Name'}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder={language === 'km' ? 'ឧ. សុខ ពិសិដ្ឋ' : 'e.g. Sok Piseth'}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-black/40 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Phone Number Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300 flex items-center justify-between">
                <span>{language === 'km' ? 'លេខទូរស័ព្ទ (+855)' : 'Cambodian Phone (+855)'}</span>
                {phoneValidation.isValid && (
                  <span className="text-[10px] text-green-400 font-bold">
                    ✓ {phoneValidation.carrier}
                  </span>
                )}
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 font-mono text-xs">
                  🇰🇭 +855
                </div>
                <input
                  id="auth-phone-input"
                  type="tel"
                  required
                  placeholder="012 345 678"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full pl-20 pr-3 py-2.5 bg-black/40 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors font-mono tracking-wider"
                />
              </div>

              <p className="text-[11px] text-gray-400">
                {language === 'km'
                  ? 'គាំទ្រក្បាលលេខ៖ 010, 012, 015, 016, 060, 069, 070, 077, 088, 097...'
                  : 'Valid prefixes: 010, 012, 015, 016, 060, 069, 070, 077, 088, 097...'}
              </p>
            </div>

            {/* Submit Button */}
            <button
              id="auth-submit-phone-btn"
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#E50914] hover:bg-red-700 text-white font-bold text-sm shadow-lg shadow-red-700/40 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>{language === 'km' ? 'ផ្ញើលេខកូដ OTP' : 'Send 6-Digit OTP'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 2: Input 6-Digit OTP */}
        {step === 'input-otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            
            {/* Live OTP Demo Helper Banner */}
            {generatedOtp && (
              <div className="p-3 bg-red-950/40 border border-red-800/50 rounded-2xl text-center space-y-1.5">
                <div className="flex items-center justify-center space-x-1.5 text-xs text-red-300 font-bold">
                  <Smartphone className="w-4 h-4" />
                  <span>{language === 'km' ? 'សារ SMS OTP គំរូបានផ្ញើ:' : 'Simulated SMS OTP Code:'}</span>
                </div>
                <div className="text-2xl font-black text-white font-mono tracking-widest bg-black/50 py-1 rounded-lg border border-red-500/30">
                  {generatedOtp}
                </div>
                <button
                  type="button"
                  onClick={handleAutoFillOtp}
                  className="text-[11px] text-yellow-400 underline font-semibold hover:text-yellow-300"
                >
                  {language === 'km' ? 'ចុចបំពេញស្វ័យប្រវត្ត (Auto-Fill OTP)' : 'Click to Auto-Fill'}
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300 flex items-center justify-between">
                <span>{language === 'km' ? 'បញ្ចូលលេខកូដ OTP ៦ ខ្ទង់' : 'Enter 6-Digit OTP'}</span>
                {otpCountdown > 0 ? (
                  <span className="text-xs text-gray-400 font-mono">
                    {otpCountdown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setStep('input-phone');
                    }}
                    className="text-xs text-red-400 hover:underline"
                  >
                    {language === 'km' ? 'ផ្ញើម្តងទៀត' : 'Resend'}
                  </button>
                )}
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  id="auth-otp-input"
                  type="text"
                  maxLength={6}
                  required
                  placeholder="123456"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-9 pr-3 py-3 bg-black/40 border border-white/10 rounded-xl text-center text-lg text-white font-mono tracking-[0.5em] focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
            </div>

            <button
              id="auth-verify-otp-btn"
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#E50914] hover:bg-red-700 text-white font-bold text-sm shadow-lg shadow-red-700/40 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{language === 'km' ? 'ផ្ទៀងផ្ទាត់ និងចូលប្រើ' : 'Verify & Continue'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setStep('input-phone')}
              className="w-full text-center text-xs text-gray-400 hover:text-white py-1"
            >
              {language === 'km' ? '← ប្តូរលេខទូរស័ព្ទ' : '← Change Phone Number'}
            </button>
          </form>
        )}

        {/* Quick Demo Shortcuts for Reviewers */}
        <div className="mt-6 pt-5 border-t border-white/10">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2 text-center">
            {language === 'km' ? '⚡ ចូលប្រើគំរូរហ័ស (Quick Demo Login)' : '⚡ Quick Demo Login'}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              id="demo-user-login-btn"
              type="button"
              onClick={loginAsDemoUser}
              className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-gray-200 transition-all hover:scale-105 text-left flex items-center space-x-2"
            >
              <User className="w-3.5 h-3.5 text-blue-400" />
              <div>
                <p className="font-bold text-white text-[11px]">User: សីហា</p>
                <p className="text-[9px] text-gray-400 font-mono">012345678</p>
              </div>
            </button>

            <button
              id="demo-admin-login-btn"
              type="button"
              onClick={loginAsDemoAdmin}
              className="py-2 px-3 rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 text-xs font-semibold text-yellow-300 transition-all hover:scale-105 text-left flex items-center space-x-2"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-yellow-400" />
              <div>
                <p className="font-bold text-yellow-400 text-[11px]">Admin</p>
                <p className="text-[9px] text-yellow-400/80 font-mono">012999888</p>
              </div>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
