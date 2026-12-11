import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { isFirebaseConfigured } from '../lib/firebaseClient';
import {
  lessonVideoService,
  MutateLessonVideoResult,
} from '../services/lessonVideoService';
import { SubjectCode } from '../types/lms';
import { useAuth } from './AuthContext';

interface LessonVideosContextValue {
  videosByLessonId: Record<string, string | null>;
  updatedAtByLessonId: Record<string, string>;
  isLoading: boolean;
  schemaMissing: boolean;
  loadError: string | null;
  getVideoUrl: (lessonId: string, fallbackUrl?: string | null) => string | null;
  refreshLessonVideos: () => Promise<void>;
  saveLessonVideoUrl: (
    lessonId: string,
    subjectId: SubjectCode,
    rawUrl: string
  ) => Promise<MutateLessonVideoResult>;
  removeLessonVideoUrl: (lessonId: string) => Promise<MutateLessonVideoResult>;
}

const LessonVideosContext = createContext<LessonVideosContextValue | undefined>(
  undefined
);

export const LessonVideosProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, role } = useAuth();
  const [videosByLessonId, setVideosByLessonId] = useState<
    Record<string, string | null>
  >({});
  const [updatedAtByLessonId, setUpdatedAtByLessonId] = useState<
    Record<string, string>
  >({});
  const [isLoading, setIsLoading] = useState<boolean>(isFirebaseConfigured);
  const [schemaMissing, setSchemaMissing] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refreshLessonVideos = useCallback(async () => {
    if (!isFirebaseConfigured) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const result = await lessonVideoService.fetchAllLessonVideos();
    setVideosByLessonId(result.videosByLessonId);
    setUpdatedAtByLessonId(result.updatedAtByLessonId);
    setSchemaMissing(Boolean(result.schemaMissing));
    setLoadError(result.errorMessage ?? null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refreshLessonVideos();
  }, [refreshLessonVideos]);

  const getVideoUrl = useCallback(
    (lessonId: string, fallbackUrl?: string | null): string | null => {
      if (Object.prototype.hasOwnProperty.call(videosByLessonId, lessonId)) {
        return videosByLessonId[lessonId] ?? null;
      }
      return fallbackUrl ?? null;
    },
    [videosByLessonId]
  );

  const saveLessonVideoUrl = useCallback(
    async (
      lessonId: string,
      subjectId: SubjectCode,
      rawUrl: string
    ): Promise<MutateLessonVideoResult> => {
      if (!user || role !== 'admin') {
        return {
          success: false,
          errorMessage:
            'শুধুমাত্র লগইনকৃত ও যাচাইকৃত Admin অ্যাকাউন্ট ভিডিও URL সংরক্ষণ করতে পারবে।',
        };
      }

      const res = await lessonVideoService.saveLessonVideo({
        lessonId,
        subjectId,
        rawUrl,
        adminUserId: user.id,
      });

      if (res.success) {
        await refreshLessonVideos();
      }
      return res;
    },
    [user, role, refreshLessonVideos]
  );

  const removeLessonVideoUrl = useCallback(
    async (lessonId: string): Promise<MutateLessonVideoResult> => {
      if (!user || role !== 'admin') {
        return {
          success: false,
          errorMessage:
            'শুধুমাত্র লগইনকৃত ও যাচাইকৃত Admin অ্যাকাউন্ট ভিডিও URL মুছে ফেলতে পারবে।',
        };
      }

      const res = await lessonVideoService.removeLessonVideo(lessonId);
      if (res.success) {
        await refreshLessonVideos();
      }
      return res;
    },
    [user, role, refreshLessonVideos]
  );

  return (
    <LessonVideosContext.Provider
      value={{
        videosByLessonId,
        updatedAtByLessonId,
        isLoading,
        schemaMissing,
        loadError,
        getVideoUrl,
        refreshLessonVideos,
        saveLessonVideoUrl,
        removeLessonVideoUrl,
      }}
    >
      {children}
    </LessonVideosContext.Provider>
  );
};

export function useLessonVideos(): LessonVideosContextValue {
  const ctx = useContext(LessonVideosContext);
  if (!ctx) {
    throw new Error('useLessonVideos must be used inside LessonVideosProvider');
  }
  return ctx;
}
