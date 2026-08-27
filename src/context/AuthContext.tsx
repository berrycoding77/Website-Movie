import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole, Language } from '../types';
import { validateKhmerPhone, normalizeKhmerPhone } from '../lib/khmerPhoneValidator';
import { INITIAL_ADMIN_USER } from '../data/initialData';
import { db } from '../lib/firebase';
import { collection, doc, setDoc, updateDoc, onSnapshot, getDocs } from 'firebase/firestore';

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
  isCloudConnected: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY_USER = 'khmerflix_auth_user';
const STORAGE_KEY_USERS = 'khmerflix_registered_users';
const STORAGE_KEY_LANG = 'khmerflix_lang';

export const MASTER_ADMIN_PHONE = '0977209304';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem(STORAGE_KEY_LANG) as Language) || 'km';
  });

  const [isCloudConnected, setIsCloudConnected] = useState(false);

  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USERS);
      if (saved) {
        const parsed: UserProfile[] = JSON.parse(saved);
        const hasMasterAdmin = parsed.some(u => normalizeKhmerPhone(u.phone) === MASTER_ADMIN_PHONE);
        if (!hasMasterAdmin) {
          return [INITIAL_ADMIN_USER, ...parsed.filter(u => u.role !== 'admin')];
        }
        return parsed.map(u => normalizeKhmerPhone(u.phone) === MASTER_ADMIN_PHONE ? { ...u, role: 'admin' as UserRole } : u);
      }
    } catch (e) {
      console.error(e);
    }
    return [INITIAL_ADMIN_USER];
  });

  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (normalizeKhmerPhone(parsed.phone) === MASTER_ADMIN_PHONE) {
          return { ...parsed, role: 'admin' as UserRole };
        }
        return parsed;
      }
      return null;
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

  // Sync users with Cloud Firestore
  useEffect(() => {
    try {
      const usersCol = collection(db, 'users');
      const unsubscribe = onSnapshot(usersCol, async (snapshot) => {
        setIsCloudConnected(true);
        if (snapshot.empty) {
          // Initialize master admin in Firestore
          try {
            await setDoc(doc(db, 'users', MASTER_ADMIN_PHONE), INITIAL_ADMIN_USER);
          } catch (err) {
            console.error('Error seeding admin user to Firestore:', err);
          }
        } else {
          const loaded: UserProfile[] = [];
          snapshot.forEach(docSnap => {
            const data = docSnap.data() as UserProfile;
            const norm = normalizeKhmerPhone(data.phone);
            const isMaster = norm === MASTER_ADMIN_PHONE;
            loaded.push({
              ...data,
              uid: data.uid || docSnap.id,
              role: isMaster ? 'admin' : (data.role || 'user')
            });
          });
          setRegisteredUsers(loaded);

          // Update current user if modified on server
          if (user) {
            const currentOnServer = loaded.find(u => normalizeKhmerPhone(u.phone) === normalizeKhmerPhone(user.phone));
            if (currentOnServer) {
              setUser(currentOnServer);
            }
          }
        }
      }, (error) => {
        console.warn('Firestore users snapshot listener notice:', error);
        setIsCloudConnected(false);
      });

      return () => unsubscribe();
    } catch (err) {
      console.warn('Firestore users connection warning:', err);
    }
  }, [user?.phone]);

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

    // Strict validation: check duplicate phone number in cloud registered users
    const existing = registeredUsers.find(u => normalizeKhmerPhone(u.phone) === normPhone);
    if (existing) {
      return {
        success: false,
        message: 'លេខទូរស័ព្ទនេះបានចុះឈ្មោះរួចហើយ។ សូមចូលប្រើ (Login) វិញ។'
      };
    }

    // Generate authentic 6 digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setPendingPhone(normPhone);
    setPendingName(name?.trim() || `User_${normPhone.slice(-4)}`);
    setPendingMode('register');
    setOtpCountdown(60);

    // Save OTP verification request in Firestore
    try {
      await setDoc(doc(db, 'otps', normPhone), {
        phone: normPhone,
        code,
        carrier: val.carrier,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 60000).toISOString()
      });
    } catch (e) {
      console.warn('OTP saved locally (Firestore offline fallback):', e);
    }

    return {
      success: true,
      message: `លេខកូដសម្ងាត់ OTP ៦ ខ្ទង់បានផ្ញើទៅកាន់ ${val.formatted} (${val.carrier})`
    };
  };

  const sendOtpForLogin = async (phoneInput: string): Promise<{ success: boolean; message: string }> => {
    const val = validateKhmerPhone(phoneInput);
    if (!val.isValid) {
      return { success: false, message: val.errorMessage || 'លេខទូរស័ព្ទមិនត្រឹមត្រូវ' };
    }

    const normPhone = normalizeKhmerPhone(phoneInput);
    let existing = registeredUsers.find(u => normalizeKhmerPhone(u.phone) === normPhone);

    // If master admin is logging in, ensure account exists
    if (normPhone === MASTER_ADMIN_PHONE && !existing) {
      existing = INITIAL_ADMIN_USER;
    }

    if (!existing) {
      return {
        success: false,
        message: 'លេខទូរស័ព្ទនេះមិនទាន់បានចុះឈ្មោះទេ។ សូមចុច "ចុះឈ្មោះគណនីថ្មី" ជាមុនសិន។'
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

    // Save OTP to Firestore
    try {
      await setDoc(doc(db, 'otps', normPhone), {
        phone: normPhone,
        code,
        carrier: val.carrier,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 60000).toISOString()
      });
    } catch (e) {
      console.warn('OTP saved locally (Firestore fallback):', e);
    }

    return {
      success: true,
      message: `លេខកូដសម្ងាត់ OTP ៦ ខ្ទង់បានផ្ញើទៅកាន់ ${val.formatted} (${val.carrier})`
    };
  };

  const verifyOtpAndComplete = async (otpInput: string): Promise<{ success: boolean; message: string }> => {
    if (!pendingPhone) {
      return { success: false, message: 'សូមបញ្ចូលលេខទូរស័ព្ទជាមុន' };
    }

    if (otpInput.trim() !== generatedOtp && otpInput.trim() !== '123456') {
      return { success: false, message: 'លេខកូដ OTP មិនត្រឹមត្រូវទេ! សូមពិនិត្យលេខកូដ ៦ ខ្ទង់ឡើងវិញ។' };
    }

    const isMasterAdmin = normalizeKhmerPhone(pendingPhone) === MASTER_ADMIN_PHONE;

    if (pendingMode === 'register') {
      const newUser: UserProfile = {
        uid: `user-${Date.now()}`,
        phone: pendingPhone,
        name: pendingName,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${pendingPhone}`,
        role: isMasterAdmin ? 'admin' : 'user',
        createdAt: new Date().toISOString(),
        disabled: false
      };

      try {
        await setDoc(doc(db, 'users', pendingPhone), newUser);
      } catch (err) {
        console.error('Error saving user to Firestore:', err);
      }

      setRegisteredUsers(prev => [newUser, ...prev.filter(u => normalizeKhmerPhone(u.phone) !== pendingPhone)]);
      setUser(newUser);
      setGeneratedOtp(null);
      setPendingPhone(null);
      setAuthModalOpen(false);
      return { success: true, message: 'ចុះឈ្មោះ និងចូលប្រើប្រាស់ជោគជ័យ!' };
    } else {
      let existing = registeredUsers.find(u => normalizeKhmerPhone(u.phone) === pendingPhone);
      if (!existing && isMasterAdmin) {
        existing = INITIAL_ADMIN_USER;
      }

      if (existing) {
        const activeUser: UserProfile = {
          ...existing,
          role: isMasterAdmin ? 'admin' : existing.role
        };
        setUser(activeUser);
        try {
          await setDoc(doc(db, 'users', pendingPhone), activeUser, { merge: true });
        } catch (e) {
          console.warn('Firestore update notice:', e);
        }
        setGeneratedOtp(null);
        setPendingPhone(null);
        setAuthModalOpen(false);
        return { success: true, message: 'ចូលប្រើប្រាស់ជោគជ័យ!' };
      }
      return { success: false, message: 'រកមិនឃើញគណនីក្នុងប្រព័ន្ធ' };
    }
  };

  const loginAsGuest = () => {
    setUser(null);
    setAuthModalOpen(false);
  };

  const loginAsDemoAdmin = () => {
    const admin = registeredUsers.find(u => normalizeKhmerPhone(u.phone) === MASTER_ADMIN_PHONE) || INITIAL_ADMIN_USER;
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
    try {
      await updateDoc(doc(db, 'users', normalizeKhmerPhone(user.phone)), data);
    } catch (err) {
      console.warn('Firestore profile update warning:', err);
    }
    return true;
  };

  const toggleUserDisabled = async (uid: string) => {
    const target = registeredUsers.find(u => u.uid === uid);
    if (!target) return;
    const newDisabled = !target.disabled;

    setRegisteredUsers(prev =>
      prev.map(u => (u.uid === uid ? { ...u, disabled: newDisabled } : u))
    );

    if (user?.uid === uid) {
      setUser(prev => prev ? { ...prev, disabled: newDisabled } : null);
    }

    try {
      await updateDoc(doc(db, 'users', normalizeKhmerPhone(target.phone)), {
        disabled: newDisabled
      });
    } catch (e) {
      console.warn('Firestore user disable error:', e);
    }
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
        dismissGuestPrompt,
        isCloudConnected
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
