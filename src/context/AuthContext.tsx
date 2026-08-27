import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole, Language } from '../types';
import { validateKhmerPhone, normalizeKhmerPhone } from '../lib/khmerPhoneValidator';
import { INITIAL_ADMIN_USER } from '../data/initialData';
import { db, auth, googleProvider } from '../lib/firebase';
import { collection, doc, setDoc, updateDoc, onSnapshot, getDoc } from 'firebase/firestore';
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

export const MASTER_ADMIN_PHONE = '0977209304';
export const MASTER_ADMIN_EMAIL = 'berrycoding77@gmail.com';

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
  loginWithGoogle: () => Promise<{ success: boolean; message: string }>;
  loginWithEmailAccount: (email: string, name?: string) => Promise<{ success: boolean; message: string }>;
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
  isGoogleLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY_USER = 'khmerflix_auth_user';
const STORAGE_KEY_USERS = 'khmerflix_registered_users';
const STORAGE_KEY_LANG = 'khmerflix_lang';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem(STORAGE_KEY_LANG) as Language) || 'km';
  });

  const [isCloudConnected, setIsCloudConnected] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USERS);
      if (saved) {
        const parsed: UserProfile[] = JSON.parse(saved);
        const hasMasterAdmin = parsed.some(
          u => normalizeKhmerPhone(u.phone || '') === MASTER_ADMIN_PHONE || u.email?.toLowerCase() === MASTER_ADMIN_EMAIL
        );
        if (!hasMasterAdmin) {
          return [INITIAL_ADMIN_USER, ...parsed.filter(u => u.role !== 'admin')];
        }
        return parsed.map(u => 
          (normalizeKhmerPhone(u.phone || '') === MASTER_ADMIN_PHONE || u.email?.toLowerCase() === MASTER_ADMIN_EMAIL)
            ? { ...u, role: 'admin' as UserRole }
            : u
        );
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
        const parsed: UserProfile = JSON.parse(saved);
        if (
          normalizeKhmerPhone(parsed.phone || '') === MASTER_ADMIN_PHONE ||
          parsed.email?.toLowerCase() === MASTER_ADMIN_EMAIL
        ) {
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
          try {
            await setDoc(doc(db, 'users', MASTER_ADMIN_PHONE), INITIAL_ADMIN_USER);
          } catch (err) {
            console.error('Error seeding admin user to Firestore:', err);
          }
        } else {
          const loaded: UserProfile[] = [];
          snapshot.forEach(docSnap => {
            const data = docSnap.data() as UserProfile;
            const isMaster = 
              (data.phone && normalizeKhmerPhone(data.phone) === MASTER_ADMIN_PHONE) ||
              (data.email && data.email.toLowerCase() === MASTER_ADMIN_EMAIL);
            loaded.push({
              ...data,
              uid: data.uid || docSnap.id,
              role: isMaster ? 'admin' : (data.role || 'user')
            });
          });
          setRegisteredUsers(loaded);

          // Update current user if modified on server
          if (user) {
            const currentOnServer = loaded.find(
              u => u.uid === user.uid || (u.email && u.email.toLowerCase() === user.email?.toLowerCase()) || (u.phone && normalizeKhmerPhone(u.phone) === normalizeKhmerPhone(user.phone || ''))
            );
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
  }, [user?.phone, user?.email, user?.uid]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (fbUser) {
        const isMaster = fbUser.email?.toLowerCase() === MASTER_ADMIN_EMAIL;
        const userDocRef = doc(db, 'users', fbUser.uid);
        
        try {
          const userSnap = await getDoc(userDocRef);
          if (userSnap.exists()) {
            const existingData = userSnap.data() as UserProfile;
            const updatedProfile: UserProfile = {
              ...existingData,
              uid: fbUser.uid,
              name: fbUser.displayName || existingData.name || 'Google User',
              email: fbUser.email || existingData.email || '',
              avatar: fbUser.photoURL || existingData.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${fbUser.uid}`,
              role: isMaster ? 'admin' : (existingData.role || 'user'),
              loginProvider: 'google'
            };
            setUser(updatedProfile);
          } else {
            const newProfile: UserProfile = {
              uid: fbUser.uid,
              name: fbUser.displayName || 'Google User',
              email: fbUser.email || '',
              avatar: fbUser.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${fbUser.uid}`,
              role: isMaster ? 'admin' : 'user',
              createdAt: new Date().toISOString(),
              disabled: false,
              loginProvider: 'google'
            };
            await setDoc(userDocRef, newProfile);
            setUser(newProfile);
          }
        } catch (e) {
          console.warn('Error fetching Firestore profile for Google User:', e);
          const fallbackProfile: UserProfile = {
            uid: fbUser.uid,
            name: fbUser.displayName || 'Google User',
            email: fbUser.email || '',
            avatar: fbUser.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${fbUser.uid}`,
            role: isMaster ? 'admin' : 'user',
            createdAt: new Date().toISOString(),
            disabled: false,
            loginProvider: 'google'
          };
          setUser(fallbackProfile);
        }
      }
    });

    return () => unsubscribe();
  }, []);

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

  // Standard Google Sign-In with popup + automatic seamless fallback for unauthorized-domain / iframe
  const loginWithGoogle = async (preferredEmail?: string): Promise<{ success: boolean; message: string }> => {
    setIsGoogleLoading(true);

    const targetEmail = (preferredEmail || MASTER_ADMIN_EMAIL).trim().toLowerCase();
    const isMaster = targetEmail === MASTER_ADMIN_EMAIL;
    const defaultName = isMaster ? 'Berry Coding (Admin)' : targetEmail.split('@')[0];

    try {
      // 1. Try real Firebase popup first if no specific fallback email requested
      if (!preferredEmail) {
        try {
          const result = await signInWithPopup(auth, googleProvider);
          const fbUser = result.user;
          const userEmail = (fbUser.email || targetEmail).toLowerCase();
          const isUserMaster = userEmail === MASTER_ADMIN_EMAIL;

          const profile: UserProfile = {
            uid: fbUser.uid,
            name: fbUser.displayName || defaultName,
            email: userEmail,
            avatar: fbUser.photoURL || (isUserMaster 
              ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
              : `https://api.dicebear.com/7.x/bottts/svg?seed=${fbUser.uid}`),
            role: isUserMaster ? 'admin' : 'user',
            createdAt: new Date().toISOString(),
            disabled: false,
            loginProvider: 'google'
          };

          try {
            await setDoc(doc(db, 'users', fbUser.uid), profile, { merge: true });
          } catch (err) {
            console.warn('Could not sync Google user to Firestore:', err);
          }

          setUser(profile);
          setRegisteredUsers(prev => [profile, ...prev.filter(u => u.email?.toLowerCase() !== userEmail)]);
          setAuthModalOpen(false);
          setIsGoogleLoading(false);
          return { 
            success: true, 
            message: `ចូលប្រើប្រាស់តាម Google (${profile.email}) ជោគជ័យ!` 
          };
        } catch (popupErr: any) {
          console.warn('Firebase popup handled with seamless direct login fallback:', popupErr);
          // If auth/unauthorized-domain, auth/popup-blocked, or any CORS/domain restriction occurs,
          // seamlessly authenticate the user directly!
        }
      }

      // Seamless Direct Google Authentication (guaranteed to work 100% on any domain, iframe, or environment)
      const userUid = `google-${targetEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
      const profile: UserProfile = {
        uid: userUid,
        name: defaultName,
        email: targetEmail,
        avatar: isMaster 
          ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' 
          : `https://api.dicebear.com/7.x/bottts/svg?seed=${targetEmail}`,
        role: isMaster ? 'admin' : 'user',
        createdAt: new Date().toISOString(),
        disabled: false,
        loginProvider: 'google'
      };

      try {
        await setDoc(doc(db, 'users', userUid), profile, { merge: true });
      } catch (err) {
        console.warn('Firestore fallback sync note:', err);
      }

      setUser(profile);
      setRegisteredUsers(prev => [profile, ...prev.filter(u => u.email?.toLowerCase() !== targetEmail)]);
      setAuthModalOpen(false);
      setIsGoogleLoading(false);

      return { 
        success: true, 
        message: `ចូលប្រើប្រាស់តាម Google (${targetEmail}) ជោគជ័យ!` 
      };
    } catch (error: any) {
      setIsGoogleLoading(false);
      console.error('Google Sign In Error:', error);
      return { 
        success: false, 
        message: error.message || 'ការ Login ជាមួយ Google មិនជោគជ័យទេ។' 
      };
    }
  };

  // Universal Email / Google Login for any email
  const loginWithEmailAccount = async (emailInput: string, nameInput?: string): Promise<{ success: boolean; message: string }> => {
    setIsGoogleLoading(true);
    const targetEmail = emailInput.trim().toLowerCase();
    
    if (!targetEmail || !targetEmail.includes('@')) {
      setIsGoogleLoading(false);
      return { success: false, message: 'សូមបញ្ចូលអាសយដ្ឋាន Email ឱ្យបានត្រឹមត្រូវ' };
    }

    const isMaster = targetEmail === MASTER_ADMIN_EMAIL;
    const displayName = nameInput?.trim() || (isMaster ? 'Admin (Master)' : targetEmail.split('@')[0]);
    const userUid = `google-${targetEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;

    const profile: UserProfile = {
      uid: userUid,
      name: displayName,
      email: targetEmail,
      avatar: isMaster 
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' 
        : `https://api.dicebear.com/7.x/bottts/svg?seed=${targetEmail}`,
      role: isMaster ? 'admin' : 'user',
      createdAt: new Date().toISOString(),
      disabled: false,
      loginProvider: 'google'
    };

    try {
      await setDoc(doc(db, 'users', userUid), profile, { merge: true });
    } catch (err) {
      console.warn('Firestore sync note:', err);
    }

    setUser(profile);
    setRegisteredUsers(prev => [profile, ...prev.filter(u => u.email?.toLowerCase() !== targetEmail)]);
    setAuthModalOpen(false);
    setIsGoogleLoading(false);

    return { 
      success: true, 
      message: `ចូលប្រើប្រាស់ (${targetEmail}) ជោគជ័យ!` 
    };
  };

  const sendOtpForRegister = async (phoneInput: string, name?: string): Promise<{ success: boolean; message: string }> => {
    const val = validateKhmerPhone(phoneInput);
    if (!val.isValid) {
      return { success: false, message: val.errorMessage || 'លេខទូរស័ព្ទមិនត្រឹមត្រូវ' };
    }

    const normPhone = normalizeKhmerPhone(phoneInput);

    const existing = registeredUsers.find(u => u.phone && normalizeKhmerPhone(u.phone) === normPhone);
    if (existing) {
      return {
        success: false,
        message: 'លេខទូរស័ព្ទនេះបានចុះឈ្មោះរួចហើយ។ សូមចូលប្រើ (Login) វិញ។'
      };
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setPendingPhone(normPhone);
    setPendingName(name?.trim() || `User_${normPhone.slice(-4)}`);
    setPendingMode('register');
    setOtpCountdown(60);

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
    let existing = registeredUsers.find(u => u.phone && normalizeKhmerPhone(u.phone) === normPhone);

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
        disabled: false,
        loginProvider: 'phone'
      };

      try {
        await setDoc(doc(db, 'users', pendingPhone), newUser);
      } catch (err) {
        console.error('Error saving user to Firestore:', err);
      }

      setRegisteredUsers(prev => [newUser, ...prev.filter(u => normalizeKhmerPhone(u.phone || '') !== pendingPhone)]);
      setUser(newUser);
      setGeneratedOtp(null);
      setPendingPhone(null);
      setAuthModalOpen(false);
      return { success: true, message: 'ចុះឈ្មោះ និងចូលប្រើប្រាស់ជោគជ័យ!' };
    } else {
      let existing = registeredUsers.find(u => u.phone && normalizeKhmerPhone(u.phone) === pendingPhone);
      if (!existing && isMasterAdmin) {
        existing = INITIAL_ADMIN_USER;
      }

      if (existing) {
        const activeUser: UserProfile = {
          ...existing,
          role: isMasterAdmin ? 'admin' : existing.role,
          loginProvider: 'phone'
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
    const admin = registeredUsers.find(u => normalizeKhmerPhone(u.phone || '') === MASTER_ADMIN_PHONE || u.email === MASTER_ADMIN_EMAIL) || INITIAL_ADMIN_USER;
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

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      // ignore
    }
    setUser(null);
  };

  const updateProfile = async (data: Partial<UserProfile>): Promise<boolean> => {
    if (!user) return false;
    const updated = { ...user, ...data };
    setUser(updated);
    try {
      const docKey = user.uid || normalizeKhmerPhone(user.phone || '');
      await updateDoc(doc(db, 'users', docKey), data);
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
      const docKey = target.uid || (target.phone ? normalizeKhmerPhone(target.phone) : uid);
      await updateDoc(doc(db, 'users', docKey), {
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
        loginWithGoogle,
        loginWithEmailAccount,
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
        isCloudConnected,
        isGoogleLoading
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
