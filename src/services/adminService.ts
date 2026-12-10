import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { SubjectCode } from '../types/lms';
import {
  CourseEnrollment,
  LessonCompletionRecord,
  QuizResultRecord,
  StudentProfile,
} from '../types/student';

export interface AdminDashboardSnapshot {
  students: StudentProfile[];
  enrollments: CourseEnrollment[];
  lessonProgress: LessonCompletionRecord[];
  quizResults: QuizResultRecord[];
  readPolicyWarning: boolean;
  errorMessage?: string;
  fetchedAt: string;
}

export interface TableDiagnosticStatus {
  table: string;
  label: string;
  reachable: boolean;
  rowCount: number | null;
  note: string;
}

export const adminService = {
  async fetchAdminSnapshot(): Promise<AdminDashboardSnapshot> {
    const fetchedAt = new Date().toISOString();
    if (!isSupabaseConfigured || !supabase) {
      return {
        students: [],
        enrollments: [],
        lessonProgress: [],
        quizResults: [],
        readPolicyWarning: false,
        errorMessage: 'Supabase কনফিগার করা হয়নি।',
        fetchedAt,
      };
    }

    try {
      const [profilesRes, enrollmentsRes, progressRes, quizzesRes] =
        await Promise.all([
          supabase
            .from('profiles')
            .select(
              'id, full_name, email, academic_level, institution, phone, role, updated_at'
            )
            .eq('role', 'student')
            .order('updated_at', { ascending: false }),
          supabase
            .from('enrollments')
            .select('id, student_id, subject_id, enrolled_at')
            .order('enrolled_at', { ascending: false }),
          supabase
            .from('lesson_progress')
            .select('id, student_id, lesson_id, subject_id, completed, completed_at')
            .order('completed_at', { ascending: false }),
          supabase
            .from('quiz_results')
            .select(
              'id, student_id, lesson_id, lesson_title, subject_id, score, total_questions, submitted_at'
            )
            .order('submitted_at', { ascending: false }),
        ]);

      const errors = [
        profilesRes.error,
        enrollmentsRes.error,
        progressRes.error,
        quizzesRes.error,
      ].filter(Boolean);

      const hasRlsError = errors.some((e) => e?.code === '42501');

      const students: StudentProfile[] = (profilesRes.data ?? []).map((row) => ({
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        academicLevel: row.academic_level,
        institution: row.institution ?? '',
        phone: row.phone ?? '',
        role: row.role === 'admin' ? 'admin' : 'student',
        updatedAt: row.updated_at,
      }));

      const enrollments: CourseEnrollment[] = (enrollmentsRes.data ?? []).map(
        (row) => ({
          id: row.id,
          studentId: row.student_id,
          subjectId: row.subject_id as SubjectCode,
          enrolledAt: row.enrolled_at,
        })
      );

      const lessonProgress: LessonCompletionRecord[] = (
        progressRes.data ?? []
      ).map((row) => ({
        id: row.id,
        studentId: row.student_id,
        lessonId: row.lesson_id,
        subjectId: row.subject_id as SubjectCode,
        completed: Boolean(row.completed),
        completedAt: row.completed_at,
      }));

      const quizResults: QuizResultRecord[] = (quizzesRes.data ?? []).map(
        (row) => ({
          id: row.id,
          studentId: row.student_id,
          lessonId: row.lesson_id,
          lessonTitle: row.lesson_title,
          subjectId: row.subject_id as SubjectCode,
          score: row.score,
          totalQuestions: row.total_questions,
          submittedAt: row.submitted_at,
        })
      );

      return {
        students,
        enrollments,
        lessonProgress,
        quizResults,
        readPolicyWarning: hasRlsError,
        errorMessage:
          errors.length > 0 && !hasRlsError
            ? errors[0]?.message ?? 'ডাটাবেস থেকে তথ্য লোড করা যায়নি।'
            : undefined,
        fetchedAt,
      };
    } catch (err) {
      return {
        students: [],
        enrollments: [],
        lessonProgress: [],
        quizResults: [],
        readPolicyWarning: false,
        errorMessage:
          err instanceof Error
            ? err.message
            : 'অ্যাডমিন ডেটা লোড করতে সমস্যা হয়েছে।',
        fetchedAt,
      };
    }
  },

  async checkDatabaseDiagnostics(): Promise<TableDiagnosticStatus[]> {
    if (!isSupabaseConfigured || !supabase) {
      return [];
    }

    const tables: { table: string; label: string }[] = [
      { table: 'profiles', label: 'শিক্ষার্থী ও অ্যাডমিন প্রোফাইল' },
      { table: 'enrollments', label: 'কোর্স এনরোলমেন্ট' },
      { table: 'lesson_progress', label: 'পাঠ সম্পন্নকরণ ট্র্যাকিং' },
      { table: 'quiz_results', label: 'কুইজ ফলাফল ইতিহাস' },
      { table: 'lesson_videos', label: 'লেসন ভিডিও URL' },
    ];

    const results = await Promise.all(
      tables.map(async ({ table, label }) => {
        try {
          const { count, error } = await supabase!
            .from(table)
            .select('*', { count: 'exact', head: true });

          if (error) {
            if (error.code === 'PGRST205') {
              return {
                table,
                label,
                reachable: false,
                rowCount: null,
                note: 'টেবিলটি এখনো তৈরি করা হয়নি (Migration প্রয়োজন)',
              };
            }
            if (error.code === '42501') {
              return {
                table,
                label,
                reachable: false,
                rowCount: null,
                note: 'অ্যাডমিন রিড RLS পলিসি যুক্ত করা প্রয়োজন',
              };
            }
            return {
              table,
              label,
              reachable: false,
              rowCount: null,
              note: error.message,
            };
          }

          return {
            table,
            label,
            reachable: true,
            rowCount: count ?? 0,
            note: 'সচল ও সংযুক্ত',
          };
        } catch {
          return {
            table,
            label,
            reachable: false,
            rowCount: null,
            note: 'সংযোগ যাচাই ব্যর্থ',
          };
        }
      })
    );

    return results;
  },
};
