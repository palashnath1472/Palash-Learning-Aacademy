import {
  collection,
  getCountFromServer,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  isPermissionDeniedError,
  OperationType,
  toIsoTimestamp,
} from '../lib/firebaseClient';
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
    if (!isFirebaseConfigured || !db) {
      return {
        students: [],
        enrollments: [],
        lessonProgress: [],
        quizResults: [],
        readPolicyWarning: false,
        errorMessage: 'Firebase কনফিগার করা হয়নি।',
        fetchedAt,
      };
    }

    try {
      const [usersSnap, enrollmentsSnap, progressSnap, quizzesSnap] =
        await Promise.all([
          getDocs(
            query(
              collection(db, 'users'),
              where('role', '==', 'student'),
              limit(250)
            )
          ),
          getDocs(query(collection(db, 'enrollments'), limit(500))),
          getDocs(query(collection(db, 'lessonProgress'), limit(500))),
          getDocs(query(collection(db, 'quizResults'), limit(500))),
        ]);

      const students: StudentProfile[] = usersSnap.docs
        .map((docSnap) => {
          const row = docSnap.data();
          return {
            id: docSnap.id,
            fullName: String(row.fullName ?? 'শিক্ষার্থী'),
            email: String(row.email ?? ''),
            academicLevel: String(row.academicLevel ?? ''),
            institution: String(row.institution ?? ''),
            phone: String(row.phone ?? ''),
            role: row.role === 'admin' ? ('admin' as const) : ('student' as const),
            updatedAt: toIsoTimestamp(row.updatedAt),
          };
        })
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

      const enrollments: CourseEnrollment[] = enrollmentsSnap.docs
        .map((docSnap) => {
          const row = docSnap.data();
          return {
            id: docSnap.id,
            studentId: String(row.studentId ?? ''),
            subjectId: row.subjectId as SubjectCode,
            enrolledAt: toIsoTimestamp(row.enrolledAt),
          };
        })
        .sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt));

      const lessonProgress: LessonCompletionRecord[] = progressSnap.docs
        .map((docSnap) => {
          const row = docSnap.data();
          return {
            id: docSnap.id,
            studentId: String(row.studentId ?? ''),
            lessonId: String(row.lessonId ?? ''),
            subjectId: row.subjectId as SubjectCode,
            completed: Boolean(row.completed),
            completedAt: toIsoTimestamp(row.completedAt),
          };
        })
        .sort((a, b) => b.completedAt.localeCompare(a.completedAt));

      const quizResults: QuizResultRecord[] = quizzesSnap.docs
        .map((docSnap) => {
          const row = docSnap.data();
          return {
            id: docSnap.id,
            studentId: String(row.studentId ?? ''),
            lessonId: String(row.lessonId ?? ''),
            lessonTitle: String(row.lessonTitle ?? ''),
            subjectId: row.subjectId as SubjectCode,
            score: Number(row.score ?? 0),
            totalQuestions: Number(row.totalQuestions ?? 1),
            submittedAt: toIsoTimestamp(row.submittedAt),
          };
        })
        .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

      return {
        students,
        enrollments,
        lessonProgress,
        quizResults,
        readPolicyWarning: false,
        fetchedAt,
      };
    } catch (err) {
      if (isPermissionDeniedError(err)) {
        handleFirestoreError(err, OperationType.LIST, 'adminSnapshot');
      }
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
    if (!isFirebaseConfigured || !db) {
      return [];
    }

    const collectionsToCheck: { table: string; label: string }[] = [
      { table: 'users', label: 'শিক্ষার্থী ও অ্যাডমিন প্রোফাইল' },
      { table: 'enrollments', label: 'কোর্স এনরোলমেন্ট' },
      { table: 'lessonProgress', label: 'পাঠ সম্পন্নকরণ ট্র্যাকিং' },
      { table: 'quizResults', label: 'কুইজ ফলাফল ইতিহাস' },
      { table: 'lessonVideos', label: 'লেসন ভিডিও URL' },
    ];

    const results = await Promise.all(
      collectionsToCheck.map(async ({ table, label }) => {
        try {
          const countSnap = await getCountFromServer(collection(db!, table));
          return {
            table,
            label,
            reachable: true,
            rowCount: countSnap.data().count,
            note: 'সচল ও সংযুক্ত (Cloud Firestore)',
          };
        } catch (err) {
          if (isPermissionDeniedError(err)) {
            return {
              table,
              label,
              reachable: false,
              rowCount: null,
              note: 'Firestore Security Rules অনুমতি প্রয়োজন',
            };
          }
          return {
            table,
            label,
            reachable: false,
            rowCount: null,
            note:
              err instanceof Error
                ? err.message
                : 'সংযোগ যাচাই ব্যর্থ',
          };
        }
      })
    );

    return results;
  },
};
