import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  updateProfile as updateFirebaseProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
  toIsoTimestamp,
} from '../lib/firebaseClient';
import { StudentProfile, UserRole } from '../types/student';

const BOOTSTRAPPED_ADMIN_EMAIL = 'palashnath1472@gmail.com';
const VALID_ACADEMIC_LEVELS = [
  'SSC (নবম-দশম)',
  'HSC (একাদশ-দ্বাদশ)',
  'বিবিএ / স্নাতক',
] as const;

export interface AuthUser {
  id: string;
  uid: string;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
}

interface ProfileUpdatePayload {
  fullName: string;
  academicLevel: string;
  institution: string;
  phone: string;
}

interface AuthActionResult {
  success: boolean;
  errorMessage?: string;
  role?: UserRole | null;
}

interface AuthContextValue {
  isFirebaseConfigured: boolean;
  isLoading: boolean;
  authReady: boolean;
  user: AuthUser | null;
  profile: StudentProfile | null;
  role: UserRole | null;
  loginWithGoogle: (preferredAcademicLevel?: string) => Promise<AuthActionResult>;
  logoutStudent: () => Promise<void>;
  updateStudentProfile: (payload: ProfileUpdatePayload) => Promise<AuthActionResult>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapFirebaseUser(firebaseUser: FirebaseUser): AuthUser {
  return {
    id: firebaseUser.uid,
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName,
    emailVerified: firebaseUser.emailVerified,
  };
}

function normalizeAcademicLevel(rawLevel?: string): string {
  if (
    rawLevel &&
    (VALID_ACADEMIC_LEVELS as readonly string[]).includes(rawLevel)
  ) {
    return rawLevel;
  }
  return 'HSC (একাদশ-দ্বাদশ)';
}

function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Google লগইন পপআপটি বন্ধ করা হয়েছে। পুনরায় চেষ্টা করুন।';
  }
  if (code === 'auth/popup-blocked') {
    return 'ব্রাউজার পপআপ ব্লক করেছে। অনুগ্রহ করে পপআপ অনুমতি দিয়ে আবার চেষ্টা করুন।';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'এই ডোমেইনটি Firebase Authentication-এ অনুমোদিত নয়।';
  }
  if (code === 'auth/network-request-failed') {
    return 'নেটওয়ার্ক সংযোগ সমস্যা। ইন্টারনেট যাচাই করে পুনরায় চেষ্টা করুন।';
  }
  return error instanceof Error
    ? error.message
    : 'Firebase লগইন সম্পন্ন করা যায়নি।';
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(isFirebaseConfigured);
  const [authReady, setAuthReady] = useState<boolean>(!isFirebaseConfigured);

  const loadOrCreateProfileForUser = useCallback(
    async (
      firebaseUser: FirebaseUser | null,
      preferredAcademicLevel?: string
    ): Promise<UserRole | null> => {
      if (!db || !firebaseUser) {
        setProfile(null);
        return null;
      }

      const normalizedEmail = (firebaseUser.email ?? '').trim().toLowerCase();
      const isBootstrappedAdmin =
        firebaseUser.emailVerified &&
        normalizedEmail === BOOTSTRAPPED_ADMIN_EMAIL;

      const userPath = `users/${firebaseUser.uid}`;
      const userDocRef = doc(db, 'users', firebaseUser.uid);

      try {
        const snap = await getDoc(userDocRef);

        if (snap.exists()) {
          const data = snap.data();
          const resolvedRole: UserRole =
            data.role === 'admin' || isBootstrappedAdmin ? 'admin' : 'student';

          setProfile({
            id: firebaseUser.uid,
            fullName: String(
              data.fullName ?? firebaseUser.displayName ?? 'শিক্ষার্থী'
            ),
            email: String(data.email ?? firebaseUser.email ?? ''),
            academicLevel: normalizeAcademicLevel(data.academicLevel),
            institution: String(data.institution ?? ''),
            phone: String(data.phone ?? ''),
            role: resolvedRole,
            updatedAt: toIsoTimestamp(data.updatedAt),
          });
          return resolvedRole;
        }

        let resolvedRole: UserRole = isBootstrappedAdmin ? 'admin' : 'student';
        if (!isBootstrappedAdmin) {
          try {
            const adminDocSnap = await getDoc(
              doc(db, 'admins', firebaseUser.uid)
            );
            if (adminDocSnap.exists()) {
              resolvedRole = 'admin';
            }
          } catch {
            resolvedRole = 'student';
          }
        }

        const safeName = (firebaseUser.displayName ?? 'শিক্ষার্থী')
          .trim()
          .slice(0, 120) || 'শিক্ষার্থী';
        const safeEmail = (firebaseUser.email ?? '').trim().slice(0, 160);
        const safeLevel = normalizeAcademicLevel(preferredAcademicLevel);

        await setDoc(userDocRef, {
          uid: firebaseUser.uid,
          fullName: safeName,
          email: safeEmail,
          academicLevel: safeLevel,
          institution: '',
          phone: '',
          role: resolvedRole,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        setProfile({
          id: firebaseUser.uid,
          fullName: safeName,
          email: safeEmail,
          academicLevel: safeLevel,
          institution: '',
          phone: '',
          role: resolvedRole,
          updatedAt: new Date().toISOString(),
        });

        return resolvedRole;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, userPath);
      }
    },
    []
  );

  useEffect(() => {
    if (!auth) {
      setIsLoading(false);
      setAuthReady(true);
      return;
    }

    let isMounted = true;

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!isMounted) return;

      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setAuthReady(true);
        setIsLoading(false);
        return;
      }

      setUser(mapFirebaseUser(firebaseUser));
      setAuthReady(true);

      void loadOrCreateProfileForUser(firebaseUser)
        .catch((err) => {
          console.error('Failed loading user profile:', err);
        })
        .finally(() => {
          if (isMounted) {
            setIsLoading(false);
          }
        });
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [loadOrCreateProfileForUser]);

  const loginWithGoogle = async (
    preferredAcademicLevel?: string
  ): Promise<AuthActionResult> => {
    if (!auth) {
      return {
        success: false,
        errorMessage: 'Firebase Authentication কনফিগার করা হয়নি।',
      };
    }

    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const mapped = mapFirebaseUser(credential.user);
      setUser(mapped);
      const resolvedRole = await loadOrCreateProfileForUser(
        credential.user,
        preferredAcademicLevel
      );
      return { success: true, role: resolvedRole };
    } catch (error) {
      return {
        success: false,
        errorMessage: mapFirebaseAuthError(error),
      };
    }
  };

  const logoutStudent = async (): Promise<void> => {
    if (!auth) return;
    await signOut(auth);
    setUser(null);
    setProfile(null);
  };

  const updateStudentProfile = async (
    payload: ProfileUpdatePayload
  ): Promise<AuthActionResult> => {
    if (!auth?.currentUser || !db || !user) {
      return {
        success: false,
        errorMessage: 'প্রোফাইল হালনাগাদ করতে অনুগ্রহ করে লগইন করুন।',
      };
    }

    if (profile?.role === 'admin') {
      return {
        success: false,
        errorMessage:
          'প্রশাসক প্রোফাইল এই শিক্ষার্থী পোর্টাল থেকে পরিবর্তনযোগ্য নয়।',
      };
    }

    const cleanName = payload.fullName.trim().slice(0, 120);
    if (!cleanName) {
      return {
        success: false,
        errorMessage: 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।',
      };
    }

    const cleanLevel = normalizeAcademicLevel(payload.academicLevel);
    const cleanInstitution = payload.institution.trim().slice(0, 160);
    const cleanPhone = payload.phone.trim().slice(0, 30);

    try {
      await updateFirebaseProfile(auth.currentUser, {
        displayName: cleanName,
      });

      const userPath = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          fullName: cleanName,
          academicLevel: cleanLevel,
          institution: cleanInstitution,
          phone: cleanPhone,
          updatedAt: serverTimestamp(),
        });
      } catch (dbErr) {
        handleFirestoreError(dbErr, OperationType.UPDATE, userPath);
      }

      await loadOrCreateProfileForUser(auth.currentUser);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        errorMessage:
          err instanceof Error ? err.message : 'প্রোফাইল আপডেট করা যায়নি।',
      };
    }
  };

  const refreshProfile = async (): Promise<void> => {
    if (!auth?.currentUser) return;
    await loadOrCreateProfileForUser(auth.currentUser);
  };

  return (
    <AuthContext.Provider
      value={{
        isFirebaseConfigured,
        isLoading,
        authReady,
        user,
        profile,
        role: profile?.role ?? null,
        loginWithGoogle,
        logoutStudent,
        updateStudentProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
