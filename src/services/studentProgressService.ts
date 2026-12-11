import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isPermissionDeniedError,
  OperationType,
  toIsoTimestamp,
} from '../lib/firebaseClient';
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
    if (!db) {
      return { records: [], errorMessage: 'Firebase কনফিগার করা হয়নি।' };
    }

    const authUserId = auth?.currentUser?.uid ?? studentId;
    if (!authUserId) {
      return { records: [] };
    }

    const path = 'lessonProgress';
    try {
      const q = query(
        collection(db, path),
        where('studentId', '==', authUserId),
        limit(100)
      );
      const snapshot = await getDocs(q);
      const records: LessonCompletionRecord[] = snapshot.docs.map((docSnap) => {
        const row = docSnap.data();
        return {
          id: docSnap.id,
          studentId: String(row.studentId ?? authUserId),
          lessonId: String(row.lessonId ?? ''),
          subjectId: row.subjectId as SubjectCode,
          completed: Boolean(row.completed),
          completedAt: toIsoTimestamp(row.completedAt),
        };
      });

      return { records };
    } catch (err) {
      if (isPermissionDeniedError(err)) {
        handleFirestoreError(err, OperationType.LIST, path);
      }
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
    if (!db) {
      return { enrollments: [], lessonProgress: [], quizResults: [] };
    }

    const activeStudentId = auth?.currentUser?.uid ?? studentId;
    if (!activeStudentId) {
      return { enrollments: [], lessonProgress: [], quizResults: [] };
    }

    const [enrollmentsSnap, progressSnap, quizzesSnap] = await Promise.all([
      getDocs(
        query(
          collection(db, 'enrollments'),
          where('studentId', '==', activeStudentId),
          limit(20)
        )
      ).catch((err) => {
        if (isPermissionDeniedError(err)) {
          handleFirestoreError(err, OperationType.LIST, 'enrollments');
        }
        throw err;
      }),
      getDocs(
        query(
          collection(db, 'lessonProgress'),
          where('studentId', '==', activeStudentId),
          limit(100)
        )
      ).catch((err) => {
        if (isPermissionDeniedError(err)) {
          handleFirestoreError(err, OperationType.LIST, 'lessonProgress');
        }
        throw err;
      }),
      getDocs(
        query(
          collection(db, 'quizResults'),
          where('studentId', '==', activeStudentId),
          limit(100)
        )
      ).catch((err) => {
        if (isPermissionDeniedError(err)) {
          handleFirestoreError(err, OperationType.LIST, 'quizResults');
        }
        throw err;
      }),
    ]);

    const enrollments: CourseEnrollment[] = enrollmentsSnap.docs
      .map((docSnap) => {
        const row = docSnap.data();
        return {
          id: docSnap.id,
          studentId: String(row.studentId ?? activeStudentId),
          subjectId: row.subjectId as SubjectCode,
          enrolledAt: toIsoTimestamp(row.enrolledAt),
        };
      })
      .sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt));

    const lessonProgress: LessonCompletionRecord[] = progressSnap.docs.map(
      (docSnap) => {
        const row = docSnap.data();
        return {
          id: docSnap.id,
          studentId: String(row.studentId ?? activeStudentId),
          lessonId: String(row.lessonId ?? ''),
          subjectId: row.subjectId as SubjectCode,
          completed: Boolean(row.completed),
          completedAt: toIsoTimestamp(row.completedAt),
        };
      }
    );

    const quizResults: QuizResultRecord[] = quizzesSnap.docs
      .map((docSnap) => {
        const row = docSnap.data();
        return {
          id: docSnap.id,
          studentId: String(row.studentId ?? activeStudentId),
          lessonId: String(row.lessonId ?? ''),
          lessonTitle: String(row.lessonTitle ?? ''),
          subjectId: row.subjectId as SubjectCode,
          score: Number(row.score ?? 0),
          totalQuestions: Number(row.totalQuestions ?? 1),
          submittedAt: toIsoTimestamp(row.submittedAt),
        };
      })
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

    return { enrollments, lessonProgress, quizResults };
  },

  async enrollInCourse(
    studentId: string,
    subjectId: SubjectCode
  ): Promise<{ success: boolean; errorMessage?: string }> {
    if (!db) {
      return { success: false, errorMessage: 'Firebase কনফিগার করা হয়নি।' };
    }

    const authUserId = auth?.currentUser?.uid;
    if (!authUserId || authUserId !== studentId) {
      return {
        success: false,
        errorMessage: 'কোর্সে এনরোল করতে অনুগ্রহ করে লগইন করুন।',
      };
    }

    const enrollmentId = `${authUserId}_${subjectId}`;
    const docPath = `enrollments/${enrollmentId}`;
    const docRef = doc(db, 'enrollments', enrollmentId);

    try {
      const existing = await getDoc(docRef);
      if (existing.exists()) {
        return { success: true };
      }

      await setDoc(docRef, {
        studentId: authUserId,
        subjectId,
        enrolledAt: serverTimestamp(),
      });
      return { success: true };
    } catch (err) {
      if (isPermissionDeniedError(err)) {
        handleFirestoreError(err, OperationType.CREATE, docPath);
      }
      return {
        success: false,
        errorMessage:
          err instanceof Error ? err.message : 'কোর্সে এনরোল করা যায়নি।',
      };
    }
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
    if (!db) {
      return { success: false, errorMessage: 'Firebase কনফিগার করা হয়নি।' };
    }

    const authUserId = auth?.currentUser?.uid;
    if (!authUserId || authUserId !== studentId) {
      return {
        success: false,
        errorMessage:
          'পাঠের অগ্রগতি সংরক্ষণ করতে শিক্ষার্থী অ্যাকাউন্টে লগইন করুন।',
      };
    }

    const progressId = `${authUserId}_${lessonId}`;
    const docPath = `lessonProgress/${progressId}`;
    const docRef = doc(db, 'lessonProgress', progressId);

    try {
      const existing = await getDoc(docRef);
      if (!existing.exists()) {
        await setDoc(docRef, {
          studentId: authUserId,
          lessonId: lessonId.slice(0, 64),
          subjectId,
          completed,
          completedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(docRef, {
          completed,
          completedAt: serverTimestamp(),
        });
      }

      return {
        success: true,
        record: {
          id: progressId,
          studentId: authUserId,
          lessonId,
          subjectId,
          completed,
          completedAt: new Date().toISOString(),
        },
      };
    } catch (err) {
      if (isPermissionDeniedError(err)) {
        handleFirestoreError(err, OperationType.WRITE, docPath);
      }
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
    if (!db) {
      return { success: false, errorMessage: 'Firebase কনফিগার করা হয়নি।' };
    }

    const authUserId = auth?.currentUser?.uid;
    if (!authUserId || authUserId !== studentId) {
      return {
        success: false,
        errorMessage: 'ফলাফল সংরক্ষণ করতে শিক্ষার্থী অ্যাকাউন্টে লগইন করুন।',
      };
    }

    const safeTotal = Math.max(1, Math.min(100, Math.round(payload.totalQuestions)));
    const safeScore = Math.max(0, Math.min(safeTotal, Math.round(payload.score)));
    const safeTitle = payload.lessonTitle.trim().slice(0, 200) || payload.lessonId;

    const path = 'quizResults';
    try {
      await addDoc(collection(db, path), {
        studentId: authUserId,
        lessonId: payload.lessonId.slice(0, 64),
        lessonTitle: safeTitle,
        subjectId: payload.subjectId,
        score: safeScore,
        totalQuestions: safeTotal,
        submittedAt: serverTimestamp(),
      });
      return { success: true };
    } catch (err) {
      if (isPermissionDeniedError(err)) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
      return {
        success: false,
        errorMessage:
          err instanceof Error ? err.message : 'ফলাফল সংরক্ষণ করা যায়নি।',
      };
    }
  },
};
