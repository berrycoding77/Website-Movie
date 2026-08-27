import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole, Language } from '../types';
import { validateKhmerPhone, normalizeKhmerPhone } from '../lib/khmerPhoneValidator';
import { INITIAL_ADMIN_USER } from '../data/initialData';

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  language: Language;
  setLanguage: (lang: Language) => void;
  registeredUsers: UserProfile[];
  pendingPhone: string | null;
  generatedOtp: string | null;
  otpCountdown: number;
  sendOtpForRegister: (phone: string, name?: string) => Promise<{ success: boolean; message: string }>;
  sendOtpForLogin: (phone: string) => Promise<{ success: boolean; message: string }>;
  verifyOtpAndComplete: (otp: string) => Promise<{ success: boolean; message: string }>;
  loginAsGuest: () => void;
  loginAsDemoAdmin: () => void;
  loginAsDemoUser: () => void;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => Promise<boolean>;
  toggleUserDisabled: (uid: string) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authModalMode: 'login' | 'register';
  setAuthModalMode: (mode: 'login' | 'register') => void;
  guestPromptMessage: string | null;
  triggerGuestPrompt: (msg?: string) => void;
  dismissGuestPrompt: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY_USER = 'khmerflix_auth_user';
const STORAGE_KEY_USERS = 'khmerflix_registered_users';
const STORAGE_KEY_LANG = 'khmerflix_lang';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem(STORAGE_KEY_LANG) as Language) || 'km';
  });

  const MASTER_ADMIN_PHONE = '0977209304';

  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USERS);
      if (saved) {
        const parsed: UserProfile[] = JSON.parse(saved);
        // Ensure master admin is updated with 0977209304
        const hasMasterAdmin = parsed.some(u => normalizeKhmerPhone(u.phone) === MASTER_ADMIN_PHONE);
        if (!hasMasterAdmin) {
          return [INITIAL_ADMIN_USER, ...parsed.filter(u => u.role !== 'admin')];
        }
        return parsed.map(u => normalizeKhmerPhone(u.phone) === MASTER_ADMIN_PHONE ? { ...u, role: 'admin' as UserRole } : u);
      }
    } catch (e) {
      console.error(e);
    }
    return [
      INITIAL_ADMIN_USER,
      {
        uid: 'user-khmer-002',
        phone: '012345678',
        name: 'សីហា (Seyha)',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        role: 'user',
        createdAt: '2024-01-15T00:00:00.000Z',
        disabled: false
      }
    ];
  });

  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER);
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [guestPromptMessage, setGuestPromptMessage] = useState<string | null>(null);

  // OTP flow state
  const [pendingPhone, setPendingPhone] = useState<string | null>(null);
  const [pendingName, setPendingName] = useState<string>('');
  const [pendingMode, setPendingMode] = useState<'login' | 'register'>('login');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpCountdown, setOtpCountdown] = useState<number>(0);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY_USER);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LANG, language);
  }, [language]);

  // Timer for OTP countdown
  useEffect(() => {
    let timer: any;
    if (otpCountdown > 0) {
      timer = setInterval(() => {
        setOtpCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [otpCountdown]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const triggerGuestPrompt = (msg = 'សូម Login និងទិញរឿងសិន។') => {
    setGuestPromptMessage(msg);
  };

  const dismissGuestPrompt = () => {
    setGuestPromptMessage(null);
  };

  const sendOtpForRegister = async (phoneInput: string, name?: string): Promise<{ success: boolean; message: string }> => {
    const val = validateKhmerPhone(phoneInput);
    if (!val.isValid) {
      return { success: false, message: val.errorMessage || 'លេខទូរស័ព្ទមិនត្រឹមត្រូវ' };
    }

    const normPhone = normalizeKhmerPhone(phoneInput);

    // Check duplicate phone number in registered users (Strict requirement)
    const existing = registeredUsers.find(u => normalizeKhmerPhone(u.phone) === normPhone);
    if (existing) {
      return {
        success: false,
        message: 'លេខទូរស័ព្ទនេះបានចុះឈ្មោះរួចហើយ។' // Exact required message
      };
    }

    // Generate 6 digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setPendingPhone(normPhone);
    setPendingName(name?.trim() || `User_${normPhone.slice(-4)}`);
    setPendingMode('register');
    setOtpCountdown(60);

    return {
      success: true,
      message: `លេខកូដ OTP ៦ ខ្ទង់បានផ្ញើទៅ ${val.formatted} (${val.carrier})`
    };
  };

  const sendOtpForLogin = async (phoneInput: string): Promise<{ success: boolean; message: string }> => {
    const val = validateKhmerPhone(phoneInput);
    if (!val.isValid) {
      return { success: false, message: val.errorMessage || 'លេខទូរស័ព្ទមិនត្រឹមត្រូវ' };
    }

    const normPhone = normalizeKhmerPhone(phoneInput);
    const existing = registeredUsers.find(u => normalizeKhmerPhone(u.phone) === normPhone);

    if (!existing) {
      return {
        success: false,
        message: 'លេខទូរស័ព្ទនេះមិនទាន់បានចុះឈ្មោះទេ។ សូមចុះឈ្មោះជាមុនសិន។'
      };
    }

    if (existing.disabled) {
      return {
        success: false,
        message: 'គណនីរបស់អ្នកត្រូវបានផ្អាកជាបណ្ដោះអាសន្ន។ សូមទាក់ទង Admin។'
      };
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setPendingPhone(normPhone);
    setPendingMode('login');
    setOtpCountdown(60);

    return {
      success: true,
      message: `លេខកូដ OTP ៦ ខ្ទង់បានផ្ញើទៅ ${val.formatted} (${val.carrier})`
    };
  };

  const verifyOtpAndComplete = async (otpInput: string): Promise<{ success: boolean; message: string }> => {
    if (!pendingPhone) {
      return { success: false, message: 'សូមបញ្ចូលលេខទូរស័ព្ទជាមុន' };
    }

    if (otpInput !== generatedOtp && otpInput !== '123456') {
      return { success: false, message: 'លេខកូដ OTP មិនត្រឹមត្រូវទេ សូមពិនិត្យឡើងវិញ' };
    }

    if (pendingMode === 'register') {
      const newUser: UserProfile = {
        uid: `user-${Date.now()}`,
        phone: pendingPhone,
        name: pendingName,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${pendingPhone}`,
        role: (normalizeKhmerPhone(pendingPhone) === MASTER_ADMIN_PHONE || pendingPhone.endsWith('977209304')) ? 'admin' : 'user',
        createdAt: new Date().toISOString(),
        disabled: false
      };

      setRegisteredUsers(prev => [...prev, newUser]);
      setUser(newUser);
      setGeneratedOtp(null);
      setPendingPhone(null);
      setAuthModalOpen(false);
      return { success: true, message: 'ចុះឈ្មោះ និងចូលប្រើប្រាស់ជោគជ័យ!' };
    } else {
      const existing = registeredUsers.find(u => normalizeKhmerPhone(u.phone) === pendingPhone);
      if (existing) {
        setUser(existing);
        setGeneratedOtp(null);
        setPendingPhone(null);
        setAuthModalOpen(false);
        return { success: true, message: 'ចូលប្រើប្រាស់ជោគជ័យ!' };
      }
      return { success: false, message: 'រកមិនឃើញគណនី' };
    }
  };

  const loginAsGuest = () => {
    setUser(null);
    setAuthModalOpen(false);
  };

  const loginAsDemoAdmin = () => {
    const admin = registeredUsers.find(u => u.role === 'admin') || INITIAL_ADMIN_USER;
    setUser(admin);
    setAuthModalOpen(false);
  };

  const loginAsDemoUser = () => {
    const normalUser = registeredUsers.find(u => u.role === 'user') || registeredUsers[1];
    if (normalUser) {
      setUser(normalUser);
    }
    setAuthModalOpen(false);
  };

  const logout = () => {
    setUser(null);
  };

  const updateProfile = async (data: Partial<UserProfile>): Promise<boolean> => {
    if (!user) return false;
    const updated = { ...user, ...data };
    setUser(updated);
    setRegisteredUsers(prev => prev.map(u => (u.uid === user.uid ? updated : u)));
    return true;
  };

  const toggleUserDisabled = (uid: string) => {
    setRegisteredUsers(prev =>
      prev.map(u => {
        if (u.uid === uid) {
          const updated = { ...u, disabled: !u.disabled };
          if (user?.uid === uid) {
            setUser(updated);
          }
          return updated;
        }
        return u;
      })
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user ? user.role : 'guest',
        language,
        setLanguage,
        registeredUsers,
        pendingPhone,
        generatedOtp,
        otpCountdown,
        sendOtpForRegister,
        sendOtpForLogin,
        verifyOtpAndComplete,
        loginAsGuest,
        loginAsDemoAdmin,
        loginAsDemoUser,
        logout,
        updateProfile,
        toggleUserDisabled,
        authModalOpen,
        setAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        guestPromptMessage,
        triggerGuestPrompt,
        dismissGuestPrompt
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
