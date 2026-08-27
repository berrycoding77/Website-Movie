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
  Crown
} from 'lucide-react';
import { useAuth, MASTER_ADMIN_EMAIL } from '../context/AuthContext';
import { validateKhmerPhone } from '../lib/khmerPhoneValidator';

export const AuthModal: React.FC = () => {
  const { 
    authModalOpen, 
    setAuthModalOpen, 
    authModalMode, 
    setAuthModalMode,
    language,
    loginWithGoogle,
    sendOtpForRegister,
    sendOtpForLogin,
    verifyOtpAndComplete,
    generatedOtp,
    otpCountdown,
    isGoogleLoading
  } = useAuth();

  const [authMethod, setAuthMethod] = useState<'google' | 'phone'>('google');
  const [googleEmailInput, setGoogleEmailInput] = useState('');
  const [googleNameInput, setGoogleNameInput] = useState('');
  const [showCustomGoogleInput, setShowCustomGoogleInput] = useState(false);

  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [step, setStep] = useState<'input-phone' | 'input-otp'>('input-phone');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const phoneValidation = validateKhmerPhone(phoneInput);

  const handleGoogleSignIn = async (email?: string, name?: string) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    const target = email || (showCustomGoogleInput ? googleEmailInput : MASTER_ADMIN_EMAIL);
    const res = await loginWithGoogle(target, name || googleNameInput);
    if (res.success) {
      setSuccessMessage(res.message);
      setTimeout(() => {
        setAuthModalOpen(false);
      }, 800);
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
        className="relative w-full max-w-md bg-[#0e0e0e] border border-white/10 rounded-3xl shadow-2xl overflow-hidden p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200"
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
            {language === 'km' ? 'ចូលប្រើប្រាស់ KhmerFlix' : 'Sign In to KhmerFlix'}
          </h2>
          <p className="text-xs text-gray-400">
            {language === 'km'
              ? 'ចូលរួមទស្សនាភាពយន្ត និងរឿងភាគគុណភាព 4K'
              : 'Stream blockbuster movies & drama series in 4K'}
          </p>
        </div>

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

        {/* Method Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-white/5 border border-white/10 rounded-2xl mb-5">
          <button
            type="button"
            onClick={() => {
              setAuthMethod('google');
              setErrorMessage(null);
            }}
            className={`py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              authMethod === 'google'
                ? 'bg-white text-gray-900 shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Google Account</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAuthMethod('phone');
              setErrorMessage(null);
            }}
            className={`py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              authMethod === 'phone'
                ? 'bg-[#E50914] text-white shadow-md red-glow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>{language === 'km' ? 'លេខទូរស័ព្ទកម្ពុជា' : 'Phone (+855)'}</span>
          </button>
        </div>

        {/* GOOGLE METHOD */}
        {authMethod === 'google' && (
          <div className="space-y-4">
            {/* Primary Google Sign-In with Master Account */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-red-950/40 via-black to-zinc-900 border border-red-600/30 space-y-2.5 text-left">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-yellow-400">
                  <Crown className="w-4 h-4 text-yellow-400" />
                  <span>{language === 'km' ? 'គណនី Admin ប្រព័ន្ធ' : 'System Admin Account'}</span>
                </span>
                <span className="text-[10px] bg-red-900/60 border border-red-500/40 text-red-200 px-2 py-0.5 rounded-full font-mono font-bold">
                  Administrator
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden border border-yellow-400/40 flex-shrink-0 bg-black">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                    alt="Admin"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-white truncate">{MASTER_ADMIN_EMAIL}</p>
                  <p className="text-[10px] text-gray-400">Full Dashboard & Movie Manager Rights</p>
                </div>
              </div>

              <button
                id="auth-google-admin-1click-btn"
                type="button"
                onClick={() => handleGoogleSignIn(MASTER_ADMIN_EMAIL, 'Berry Coding (Admin)')}
                disabled={isGoogleLoading}
                className="w-full py-2.5 px-3 bg-[#E50914] hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-95 disabled:opacity-50"
              >
                {isGoogleLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{language === 'km' ? 'ចូលប្រើជា Admin ភ្លាមៗ (1-Click Login)' : '1-Click Sign In as Admin'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

            {/* Custom Google Account Entry */}
            {!showCustomGoogleInput ? (
              <button
                type="button"
                onClick={() => setShowCustomGoogleInput(true)}
                className="w-full py-3 px-4 bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Mail className="w-4 h-4 text-gray-300" />
                <span>{language === 'km' ? 'ចូលប្រើជាមួយ Google Email ផ្សេងទៀត' : 'Use another Google / Gmail account'}</span>
              </button>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!googleEmailInput.includes('@')) {
                    setErrorMessage('សូមបញ្ចូលអាសយដ្ឋាន Email ឱ្យបានត្រឹមត្រូវ');
                    return;
                  }
                  handleGoogleSignIn(googleEmailInput, googleNameInput);
                }}
                className="p-3.5 bg-black/40 border border-white/10 rounded-2xl space-y-2.5 text-left"
              >
                <div className="flex items-center justify-between text-xs text-gray-300 font-semibold">
                  <span>{language === 'km' ? 'បញ្ចូល Google Email របស់អ្នក' : 'Your Google Email'}</span>
                  <button
                    type="button"
                    onClick={() => setShowCustomGoogleInput(false)}
                    className="text-[10px] text-gray-400 hover:text-white"
                  >
                    {language === 'km' ? 'បិទ' : 'Cancel'}
                  </button>
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="yourname@gmail.com"
                    value={googleEmailInput}
                    onChange={(e) => setGoogleEmailInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    placeholder={language === 'km' ? 'ឈ្មោះរបស់អ្នក (ស្រេចចិត្ត)' : 'Full Name (Optional)'}
                    value={googleNameInput}
                    onChange={(e) => setGoogleNameInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isGoogleLoading}
                  className="w-full py-2.5 bg-white text-gray-900 hover:bg-gray-100 font-bold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isGoogleLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-gray-900" />
                  ) : (
                    <span>{language === 'km' ? 'បន្តចូលប្រើ (Sign In)' : 'Continue Sign In'}</span>
                  )}
                </button>
              </form>
            )}

            <div className="flex items-center gap-1.5 justify-center text-[11px] text-gray-400 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-green-400" />
              <span>
                {language === 'km'
                  ? 'មិនគិតថ្លៃ ១០០% និងSync ជាមួយ Cloud Firestore'
                  : '100% Free & Cloud Database Synced'}
              </span>
            </div>
          </div>
        )}

        {/* PHONE METHOD */}
        {authMethod === 'phone' && (
          <div>
            {step === 'input-phone' ? (
              <div className="space-y-4">
                {/* Tab switch between Login & Register */}
                <div className="grid grid-cols-2 gap-1 p-1 glass rounded-xl">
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

                {/* Phone Form */}
                <form onSubmit={handleSendOtp} className="space-y-3.5">
                  {authModalMode === 'register' && (
                    <div className="space-y-1 text-left">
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
                          className="w-full pl-9 pr-3 py-2 bg-black/40 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1 text-left">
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
                        placeholder="097 720 9304"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        className="w-full pl-20 pr-3 py-2 bg-black/40 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors font-mono tracking-wider"
                      />
                    </div>
                  </div>

                  <button
                    id="auth-submit-phone-btn"
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-xs transition-all flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <span>{language === 'km' ? 'ផ្ទៀងផ្ទាត់តាមលេខទូរស័ព្ទ' : 'Continue with Phone'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            ) : (
              /* Step 2: Input 6-Digit OTP */
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="p-3.5 bg-gradient-to-r from-red-950/40 via-black to-red-950/30 border border-red-800/40 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-red-400 font-bold">
                      <Smartphone className="w-4 h-4" />
                      <span>{language === 'km' ? 'លេខទូរស័ព្ទ៖' : 'Phone:'}</span>
                    </span>
                    <span className="font-mono text-white font-bold bg-white/10 px-2 py-0.5 rounded text-[11px]">
                      {phoneValidation.formatted || phoneInput}
                    </span>
                  </div>

                  <div className="bg-black/60 rounded-xl p-2.5 border border-white/10 space-y-1 text-left">
                    <p className="text-[11px] text-gray-300 leading-relaxed">
                      <span className="text-red-400 font-bold">[{phoneValidation.carrier || 'Metfone (Viettel)'}]</span> {language === 'km' ? 'លេខកូដសម្ងាត់ OTP របស់អ្នកគឺ' : 'Your OTP verification code is'}{' '}
                      <span className="font-mono font-black text-yellow-400 text-sm tracking-widest bg-yellow-400/10 px-1.5 py-0.5 rounded border border-yellow-400/30">
                        {generatedOtp || '123456'}
                      </span>
                    </p>
                    <p className="text-[9px] text-gray-500">
                      {language === 'km' ? 'សុពលភាពរយៈពេល ៦០ វិនាទី។ សូមកុំចែករំលែកលេខកូដនេះទៅអ្នកដទៃ។' : 'Valid for 60 seconds. Do not share this code.'}
                    </p>
                  </div>

                  {generatedOtp && (
                    <button
                      type="button"
                      onClick={handleAutoFillOtp}
                      className="w-full py-1.5 text-[11px] text-yellow-300 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{language === 'km' ? 'ចុចបំពេញស្វ័យប្រវត្ត (Auto-Fill OTP)' : 'Click to Auto-Fill OTP'}</span>
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 text-left">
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
                        className="text-xs text-red-400 hover:underline cursor-pointer"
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
                  className="w-full py-3 rounded-xl bg-[#E50914] hover:bg-red-700 text-white font-bold text-sm shadow-lg shadow-red-700/40 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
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
                  className="w-full text-center text-xs text-gray-400 hover:text-white py-1 cursor-pointer"
                >
                  {language === 'km' ? '← ប្តូរលេខទូរស័ព្ទ' : '← Change Phone Number'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
