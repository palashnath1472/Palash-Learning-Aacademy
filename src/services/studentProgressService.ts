import { supabase } from '../lib/supabaseClient';
import { SubjectCode } from '../types/lms';
import {
  CourseEnrollment,
  LessonCompletionRecord,
  QuizResultRecord,
  StudentDashboardData,
} from '../types/student';

export const studentProgressService = {
  async fetchLessonProgress(studentId?: string): Promise<{
    records: LessonCompletionRecord[];
    errorMessage?: string;
  }> {
    if (!supabase) {
      return { records: [], errorMessage: 'Supabase কনফিগার করা হয়নি।' };
    }

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      const authUserId = sessionData.session?.user?.id ?? studentId;
      if (sessionError || !authUserId) {
        return { records: [] };
      }

      const { data, error } = await supabase
        .from('lesson_progress')
        .select('id, student_id, lesson_id, subject_id, completed, completed_at')
        .eq('student_id', authUserId);

      if (error) {
        return {
          records: [],
          errorMessage:
            error.code === '42501'
              ? 'অনুমতি নেই: শুধুমাত্র নিজস্ব পাঠের অগ্রগতি দেখা যাবে।'
              : error.message,
        };
      }

      const records: LessonCompletionRecord[] = (data ?? []).map((row) => ({
        id: row.id,
        studentId: row.student_id,
        lessonId: row.lesson_id,
        subjectId: row.subject_id as SubjectCode,
        completed: Boolean(row.completed),
        completedAt: row.completed_at,
      }));

      return { records };
    } catch (err) {
      return {
        records: [],
        errorMessage:
          err instanceof Error
            ? err.message
            : 'পাঠের অগ্রগতি লোড করা যায়নি।',
      };
    }
  },

  async fetchDashboardData(studentId: string): Promise<StudentDashboardData> {
    if (!supabase) {
      return { enrollments: [], lessonProgress: [], quizResults: [] };
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const activeStudentId = sessionData.session?.user?.id ?? studentId;
    if (!activeStudentId) {
      return { enrollments: [], lessonProgress: [], quizResults: [] };
    }

    const [enrollmentsRes, progressRes, quizRes] = await Promise.all([
      supabase
        .from('enrollments')
        .select('id, student_id, subject_id, enrolled_at')
        .eq('student_id', activeStudentId)
        .order('enrolled_at', { ascending: false }),
      supabase
        .from('lesson_progress')
        .select('id, student_id, lesson_id, subject_id, completed, completed_at')
        .eq('student_id', activeStudentId),
      supabase
        .from('quiz_results')
        .select('id, student_id, lesson_id, lesson_title, subject_id, score, total_questions, submitted_at')
        .eq('student_id', activeStudentId)
        .order('submitted_at', { ascending: false }),
    ]);

    const enrollments: CourseEnrollment[] = (enrollmentsRes.data ?? []).map((row) => ({
      id: row.id,
      studentId: row.student_id,
      subjectId: row.subject_id as SubjectCode,
      enrolledAt: row.enrolled_at,
    }));

    const lessonProgress: LessonCompletionRecord[] = (progressRes.data ?? []).map(
      (row) => ({
        id: row.id,
        studentId: row.student_id,
        lessonId: row.lesson_id,
        subjectId: row.subject_id as SubjectCode,
        completed: Boolean(row.completed),
        completedAt: row.completed_at,
      })
    );

    const quizResults: QuizResultRecord[] = (quizRes.data ?? []).map((row) => ({
      id: row.id,
      studentId: row.student_id,
      lessonId: row.lesson_id,
      lessonTitle: row.lesson_title,
      subjectId: row.subject_id as SubjectCode,
      score: row.score,
      totalQuestions: row.total_questions,
      submittedAt: row.submitted_at,
    }));

    return { enrollments, lessonProgress, quizResults };
  },

  async enrollInCourse(
    studentId: string,
    subjectId: SubjectCode
  ): Promise<{ success: boolean; errorMessage?: string }> {
    if (!supabase) {
      return { success: false, errorMessage: 'Supabase কনফিগার করা হয়নি।' };
    }

    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();
    const authUserId = sessionData.session?.user?.id;
    if (sessionError || !authUserId || authUserId !== studentId) {
      return {
        success: false,
        errorMessage: 'কোর্সে এনরোল করতে অনুগ্রহ করে লগইন করুন।',
      };
    }

    const { error } = await supabase.from('enrollments').upsert(
      {
        student_id: authUserId,
        subject_id: subjectId,
        enrolled_at: new Date().toISOString(),
      },
      { onConflict: 'student_id,subject_id' }
    );

    if (error) {
      return { success: false, errorMessage: error.message };
    }
    return { success: true };
  },

  async setLessonCompletion(
    studentId: string,
    lessonId: string,
    subjectId: SubjectCode,
    completed: boolean
  ): Promise<{
    success: boolean;
    record?: LessonCompletionRecord;
    errorMessage?: string;
  }> {
    if (!supabase) {
      return { success: false, errorMessage: 'Supabase কনফিগার করা হয়নি।' };
    }

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      const authUserId = sessionData.session?.user?.id;
      if (sessionError || !authUserId || authUserId !== studentId) {
        return {
          success: false,
          errorMessage: 'পাঠের অগ্রগতি সংরক্ষণ করতে শিক্ষার্থী অ্যাকাউন্টে লগইন করুন।',
        };
      }

      const { data, error } = await supabase
        .from('lesson_progress')
        .upsert(
          {
            student_id: authUserId,
            lesson_id: lessonId,
            subject_id: subjectId,
            completed,
            completed_at: new Date().toISOString(),
          },
          { onConflict: 'student_id,lesson_id' }
        )
        .select('id, student_id, lesson_id, subject_id, completed, completed_at')
        .single();

      if (error) {
        return {
          success: false,
          errorMessage:
            error.code === '42501'
              ? 'অনুমতি নেই: আপনি শুধুমাত্র নিজস্ব পাঠের অগ্রগতি হালনাগাদ করতে পারবেন।'
              : error.message,
        };
      }

      return {
        success: true,
        record: data
          ? {
              id: data.id,
              studentId: data.student_id,
              lessonId: data.lesson_id,
              subjectId: data.subject_id as SubjectCode,
              completed: Boolean(data.completed),
              completedAt: data.completed_at,
            }
          : undefined,
      };
    } catch (err) {
      return {
        success: false,
        errorMessage:
          err instanceof Error
            ? err.message
            : 'পাঠের অগ্রগতি সংরক্ষণ করা যায়নি।',
      };
    }
  },

  async saveQuizResult(
    studentId: string,
    payload: {
      lessonId: string;
      lessonTitle: string;
      subjectId: SubjectCode;
      score: number;
      totalQuestions: number;
    }
  ): Promise<{ success: boolean; errorMessage?: string }> {
    if (!supabase) {
      return { success: false, errorMessage: 'Supabase কনফিগার করা হয়নি।' };
    }

    const { error } = await supabase.from('quiz_results').insert({
      student_id: studentId,
      lesson_id: payload.lessonId,
      lesson_title: payload.lessonTitle,
      subject_id: payload.subjectId,
      score: payload.score,
      total_questions: payload.totalQuestions,
      submitted_at: new Date().toISOString(),
    });

    if (error) {
      return { success: false, errorMessage: error.message };
    }
    return { success: true };
  },
};
