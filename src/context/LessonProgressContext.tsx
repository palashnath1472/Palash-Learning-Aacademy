import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { studentProgressService } from '../services/studentProgressService';
import { SubjectCode } from '../types/lms';
import { LessonCompletionRecord } from '../types/student';
import { useAuth } from './AuthContext';

interface ProgressMutationResult {
  success: boolean;
  errorMessage?: string;
}

interface LessonProgressContextValue {
  progressRecords: LessonCompletionRecord[];
  progressByLessonId: Record<string, LessonCompletionRecord>;
  completedLessonIds: Set<string>;
  isLoading: boolean;
  savingLessonId: string | null;
  errorMessage: string | null;
  isLessonCompleted: (lessonId: string) => boolean;
  markLessonComplete: (
    lessonId: string,
    subjectId: SubjectCode
  ) => Promise<ProgressMutationResult>;
  setLessonCompleted: (
    lessonId: string,
    subjectId: SubjectCode,
    completed: boolean
  ) => Promise<ProgressMutationResult>;
  refreshProgress: () => Promise<void>;
}

const LessonProgressContext = createContext<
  LessonProgressContextValue | undefined
>(undefined);

export const LessonProgressProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, role } = useAuth();
  const [progressRecords, setProgressRecords] = useState<LessonCompletionRecord[]>(
    []
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [savingLessonId, setSavingLessonId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isStudentAuthenticated = Boolean(
    isSupabaseConfigured && user && role !== 'admin'
  );

  const refreshProgress = useCallback(async () => {
    if (!isSupabaseConfigured || !user || role === 'admin') {
      setProgressRecords([]);
      setErrorMessage(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const result = await studentProgressService.fetchLessonProgress(user.id);
      setProgressRecords(result.records);
      setErrorMessage(result.errorMessage ?? null);
    } catch {
      setErrorMessage('পাঠের অগ্রগতি লোড করা যায়নি।');
    } finally {
      setIsLoading(false);
    }
  }, [user, role]);

  useEffect(() => {
    refreshProgress();
  }, [refreshProgress]);

  const progressByLessonId = useMemo(() => {
    const map: Record<string, LessonCompletionRecord> = {};
    for (const rec of progressRecords) {
      map[rec.lessonId] = rec;
    }
    return map;
  }, [progressRecords]);

  const completedLessonIds = useMemo(() => {
    const set = new Set<string>();
    for (const rec of progressRecords) {
      if (rec.completed) {
        set.add(rec.lessonId);
      }
    }
    return set;
  }, [progressRecords]);

  const isLessonCompleted = useCallback(
    (lessonId: string) => completedLessonIds.has(lessonId),
    [completedLessonIds]
  );

  const setLessonCompleted = useCallback(
    async (
      lessonId: string,
      subjectId: SubjectCode,
      completed: boolean
    ): Promise<ProgressMutationResult> => {
      if (!isStudentAuthenticated || !user) {
        return {
          success: false,
          errorMessage:
            'পাঠের অগ্রগতি সংরক্ষণ করতে শিক্ষার্থী অ্যাকাউন্টে লগইন করুন।',
        };
      }

      if (savingLessonId === lessonId) {
        return { success: false, errorMessage: 'অপেক্ষা করুন, সংরক্ষণ হচ্ছে...' };
      }

      setSavingLessonId(lessonId);
      setErrorMessage(null);

      try {
        const res = await studentProgressService.setLessonCompletion(
          user.id,
          lessonId,
          subjectId,
          completed
        );

        if (res.success && res.record) {
          setProgressRecords((prev) => {
            const filtered = prev.filter((item) => item.lessonId !== lessonId);
            return [...filtered, res.record!];
          });
        } else if (res.success) {
          await refreshProgress();
        } else if (res.errorMessage) {
          setErrorMessage(res.errorMessage);
        }

        return { success: res.success, errorMessage: res.errorMessage };
      } finally {
        setSavingLessonId(null);
      }
    },
    [isStudentAuthenticated, user, savingLessonId, refreshProgress]
  );

  const markLessonComplete = useCallback(
    async (
      lessonId: string,
      subjectId: SubjectCode
    ): Promise<ProgressMutationResult> => {
      if (completedLessonIds.has(lessonId)) {
        return { success: true };
      }
      return setLessonCompleted(lessonId, subjectId, true);
    },
    [completedLessonIds, setLessonCompleted]
  );

  return (
    <LessonProgressContext.Provider
      value={{
        progressRecords,
        progressByLessonId,
        completedLessonIds,
        isLoading,
        savingLessonId,
        errorMessage,
        isLessonCompleted,
        markLessonComplete,
        setLessonCompleted,
        refreshProgress,
      }}
    >
      {children}
    </LessonProgressContext.Provider>
  );
};

export function useLessonProgress(): LessonProgressContextValue {
  const ctx = useContext(LessonProgressContext);
  if (!ctx) {
    throw new Error('useLessonProgress must be used inside LessonProgressProvider');
  }
  return ctx;
}
