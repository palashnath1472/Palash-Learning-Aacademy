import { supabase } from '../lib/supabaseClient';
import { SubjectCode } from '../types/lms';
import { parseVideoUrl } from '../utils/videoUrl';

export interface LessonVideoRecord {
  lessonId: string;
  subjectId: SubjectCode;
  videoUrl: string | null;
  updatedAt: string;
}

export interface FetchLessonVideosResult {
  videosByLessonId: Record<string, string | null>;
  updatedAtByLessonId: Record<string, string>;
  errorMessage?: string;
  schemaMissing?: boolean;
}

export interface MutateLessonVideoResult {
  success: boolean;
  errorMessage?: string;
}

function mapSupabaseVideoError(code?: string, message?: string): string {
  if (code === 'PGRST205' || message?.includes('lesson_videos')) {
    return 'Supabase-এ lesson_videos টেবিল এখনো তৈরি করা হয়নি। অনুগ্রহ করে SQL Editor-এ supabase/admin_video_migration.sql রান করুন।';
  }
  if (code === '42501') {
    return 'অনুমতি নেই: শুধুমাত্র যাচাইকৃত Admin অ্যাকাউন্ট ভিডিও URL যোগ, পরিবর্তন বা মুছতে পারবে।';
  }
  return message || 'Supabase ডাটাবেসের সাথে সংযোগে সমস্যা হয়েছে।';
}

export const lessonVideoService = {
  async fetchAllLessonVideos(): Promise<FetchLessonVideosResult> {
    if (!supabase) {
      return {
        videosByLessonId: {},
        updatedAtByLessonId: {},
        errorMessage: 'Supabase কনফিগার করা হয়নি।',
      };
    }

    const { data, error } = await supabase
      .from('lesson_videos')
      .select('lesson_id, subject_id, video_url, updated_at');

    if (error) {
      const schemaMissing = error.code === 'PGRST205';
      return {
        videosByLessonId: {},
        updatedAtByLessonId: {},
        schemaMissing,
        errorMessage: mapSupabaseVideoError(error.code, error.message),
      };
    }

    const videosByLessonId: Record<string, string | null> = {};
    const updatedAtByLessonId: Record<string, string> = {};

    for (const row of data ?? []) {
      videosByLessonId[row.lesson_id] = row.video_url ?? null;
      if (row.updated_at) {
        updatedAtByLessonId[row.lesson_id] = row.updated_at;
      }
    }

    return {
      videosByLessonId,
      updatedAtByLessonId,
    };
  },

  async saveLessonVideo(params: {
    lessonId: string;
    subjectId: SubjectCode;
    rawUrl: string;
    adminUserId: string;
  }): Promise<MutateLessonVideoResult> {
    if (!supabase) {
      return {
        success: false,
        errorMessage: 'Supabase কনফিগার করা হয়নি।',
      };
    }

    const trimmed = params.rawUrl.trim();
    const parsed = parseVideoUrl(trimmed);

    if (parsed.status === 'missing') {
      return {
        success: false,
        errorMessage: 'অনুগ্রহ করে একটি বৈধ ভিডিও URL লিখুন অথবা ভিডিও সরাতে "মুছে ফেলুন" ব্যবহার করুন।',
      };
    }

    if (parsed.status === 'invalid') {
      return {
        success: false,
        errorMessage: parsed.reason,
      };
    }

    const { error } = await supabase.from('lesson_videos').upsert(
      {
        lesson_id: params.lessonId,
        subject_id: params.subjectId,
        video_url: trimmed,
        updated_by: params.adminUserId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'lesson_id' }
    );

    if (error) {
      return {
        success: false,
        errorMessage: mapSupabaseVideoError(error.code, error.message),
      };
    }

    return { success: true };
  },

  async removeLessonVideo(lessonId: string): Promise<MutateLessonVideoResult> {
    if (!supabase) {
      return {
        success: false,
        errorMessage: 'Supabase কনফিগার করা হয়নি।',
      };
    }

    const { error } = await supabase
      .from('lesson_videos')
      .delete()
      .eq('lesson_id', lessonId);

    if (error) {
      return {
        success: false,
        errorMessage: mapSupabaseVideoError(error.code, error.message),
      };
    }

    return { success: true };
  },
};
