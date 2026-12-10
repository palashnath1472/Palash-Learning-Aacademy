import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { StudentProfile, UserRole } from '../types/student';

interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  academicLevel: string;
}

interface LoginPayload {
  email: string;
  password: string;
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
  requiresEmailVerification?: boolean;
  role?: UserRole | null;
}

interface AuthContextValue {
  isSupabaseConfigured: boolean;
  isLoading: boolean;
  session: Session | null;
  user: User | null;
  profile: StudentProfile | null;
  role: UserRole | null;
  registerStudent: (payload: RegisterPayload) => Promise<AuthActionResult>;
  loginStudent: (payload: LoginPayload) => Promise<AuthActionResult>;
  logoutStudent: () => Promise<void>;
  updateStudentProfile: (payload: ProfileUpdatePayload) => Promise<AuthActionResult>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);

  const loadProfileForUser = useCallback(
    async (authUser: User | null): Promise<UserRole | null> => {
      if (!supabase || !authUser) {
        setProfile(null);
        return null;
      }

      const fallbackRole: UserRole =
        authUser.app_metadata?.role === 'admin' ? 'admin' : 'student';

      const applyFallbackProfile = (): UserRole => {
        setProfile({
          id: authUser.id,
          fullName: String(authUser.user_metadata?.full_name ?? 'শিক্ষার্থী'),
          email: authUser.email ?? '',
          academicLevel: String(
            authUser.user_metadata?.academic_level ?? 'HSC (একাদশ-দ্বাদশ)'
          ),
          institution: '',
          phone: '',
          role: fallbackRole,
          updatedAt: authUser.updated_at ?? new Date().toISOString(),
        });
        return fallbackRole;
      };

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select(
            'id, full_name, email, academic_level, institution, phone, role, updated_at'
          )
          .eq('id', authUser.id)
          .maybeSingle();

        if (error || !data) {
          return applyFallbackProfile();
        }

        const resolvedRole: UserRole =
          data.role === 'admin' ? 'admin' : 'student';
        setProfile({
          id: data.id,
          fullName: data.full_name,
          email: data.email || authUser.email || '',
          academicLevel: data.academic_level,
          institution: data.institution ?? '',
          phone: data.phone ?? '',
          role: resolvedRole,
          updatedAt: data.updated_at,
        });
        return resolvedRole;
      } catch {
        return applyFallbackProfile();
      }
    },
    []
  );

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!isMounted) return;
        setSession(data.session);
        setUser(data.session?.user ?? null);
        if (!data.session?.user) {
          setProfile(null);
        }
      })
      .catch(() => {
        // Ignore initialization errors and release loading gate
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    // Keep onAuthStateChange synchronous to avoid deadlocking Supabase's internal auth lock
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (!nextSession?.user) {
        setProfile(null);
      }
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !user) {
      return;
    }

    let isActive = true;
    loadProfileForUser(user).catch(() => {
      if (!isActive) return;
    });

    return () => {
      isActive = false;
    };
  }, [user, loadProfileForUser]);

  const registerStudent = async (
    payload: RegisterPayload
  ): Promise<AuthActionResult> => {
    if (!supabase) {
      return {
        success: false,
        errorMessage:
          'Supabase Auth কনফিগার করা হয়নি। পরিবেশ ভেরিয়েবল (VITE_SUPABASE_URL ও VITE_SUPABASE_ANON_KEY) যুক্ত করুন।',
      };
    }

    const { data, error } = await supabase.auth.signUp({
      email: payload.email.trim(),
      password: payload.password,
      options: {
        data: {
          full_name: payload.fullName.trim(),
          academic_level: payload.academicLevel,
        },
      },
    });

    if (error) {
      return {
        success: false,
        errorMessage: error.message,
      };
    }

    const needsVerification = Boolean(data.user && !data.session);
    return {
      success: true,
      requiresEmailVerification: needsVerification,
    };
  };

  const loginStudent = async (
    payload: LoginPayload
  ): Promise<AuthActionResult> => {
    if (!supabase) {
      return {
        success: false,
        errorMessage:
          'Supabase Auth কনফিগার করা হয়নি। পরিবেশ ভেরিয়েবল যুক্ত না করলে লগইন সম্ভব নয়।',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: payload.email.trim(),
      password: payload.password,
    });

    if (error) {
      return {
        success: false,
        errorMessage: error.message,
      };
    }

    const resolvedRole = await loadProfileForUser(data.user);
    return { success: true, role: resolvedRole };
  };

  const logoutStudent = async (): Promise<void> => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  };

  const updateStudentProfile = async (
    payload: ProfileUpdatePayload
  ): Promise<AuthActionResult> => {
    if (!supabase || !user) {
      return {
        success: false,
        errorMessage: 'প্রোফাইল হালনাগাদ করতে অনুগ্রহ করে লগইন করুন।',
      };
    }

    if (profile?.role === 'admin') {
      return {
        success: false,
        errorMessage: 'প্রশাসক প্রোফাইল এই শিক্ষার্থী পোর্টাল থেকে পরিবর্তনযোগ্য নয়।',
      };
    }

    // Update Auth metadata without touching role privileges
    const { error: authError } = await supabase.auth.updateUser({
      data: {
        full_name: payload.fullName.trim(),
        academic_level: payload.academicLevel,
      },
    });

    if (authError) {
      return { success: false, errorMessage: authError.message };
    }

    const { error: dbError } = await supabase
      .from('profiles')
      .update({
        full_name: payload.fullName.trim(),
        academic_level: payload.academicLevel,
        institution: payload.institution.trim(),
        phone: payload.phone.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (dbError) {
      return { success: false, errorMessage: dbError.message };
    }

    await loadProfileForUser(user);
    return { success: true };
  };

  const refreshProfile = async (): Promise<void> => {
    await loadProfileForUser(user);
  };

  return (
    <AuthContext.Provider
      value={{
        isSupabaseConfigured,
        isLoading,
        session,
        user,
        profile,
        role: profile?.role ?? null,
        registerStudent,
        loginStudent,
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
