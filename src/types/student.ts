import { SubjectCode } from '../types/lms';

export type UserRole = 'student' | 'admin';

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  academicLevel: string;
  institution: string;
  phone: string;
  role: UserRole;
  updatedAt: string;
}

export interface CourseEnrollment {
  id: string;
  studentId: string;
  subjectId: SubjectCode;
  enrolledAt: string;
}

export interface LessonCompletionRecord {
  id: string;
  studentId: string;
  lessonId: string;
  subjectId: SubjectCode;
  completed: boolean;
  completedAt: string;
}

export interface QuizResultRecord {
  id: string;
  studentId: string;
  lessonId: string;
  lessonTitle: string;
  subjectId: SubjectCode;
  score: number;
  totalQuestions: number;
  submittedAt: string;
}

export interface StudentDashboardData {
  enrollments: CourseEnrollment[];
  lessonProgress: LessonCompletionRecord[];
  quizResults: QuizResultRecord[];
}
