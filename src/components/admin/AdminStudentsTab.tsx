import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { AdminDashboardSnapshot } from '../../services/adminService';
import { courseRepository } from '../../services/courseRepository';
import { StudentProfile } from '../../types/student';

interface AdminStudentsTabProps {
  snapshot: AdminDashboardSnapshot;
  isLoading: boolean;
  totalLessonsCount: number;
  onOpenLesson: (lessonId: string) => void;
}

export const AdminStudentsTab: React.FC<AdminStudentsTabProps> = ({
  snapshot,
  isLoading,
  totalLessonsCount,
  onOpenLesson,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);

  const enrollmentsByStudent = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const row of snapshot.enrollments) {
      const list = map.get(row.studentId) ?? [];
      if (!list.includes(row.subjectId)) {
        list.push(row.subjectId);
      }
      map.set(row.studentId, list);
    }
    return map;
  }, [snapshot.enrollments]);

  const progressByStudent = useMemo(() => {
    const map = new Map<string, typeof snapshot.lessonProgress>();
    for (const row of snapshot.lessonProgress) {
      if (!row.completed) continue;
      const list = map.get(row.studentId) ?? [];
      list.push(row);
      map.set(row.studentId, list);
    }
    return map;
  }, [snapshot.lessonProgress]);

  const quizzesByStudent = useMemo(() => {
    const map = new Map<string, typeof snapshot.quizResults>();
    for (const row of snapshot.quizResults) {
      const list = map.get(row.studentId) ?? [];
      list.push(row);
      map.set(row.studentId, list);
    }
    return map;
  }, [snapshot.quizResults]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.students.filter((student) => {
      if (levelFilter !== 'ALL' && student.academicLevel !== levelFilter) {
        return false;
      }
      if (!q) return true;
      return (
        student.fullName.toLowerCase().includes(q) ||
        student.email.toLowerCase().includes(q) ||
        student.institution.toLowerCase().includes(q)
      );
    });
  }, [snapshot.students, searchQuery, levelFilter]);

  const subjects = useMemo(() => courseRepository.getAllSubjects(), []);

  const selectedStudentCompleted = selectedStudent
    ? progressByStudent.get(selectedStudent.id) ?? []
    : [];
  const selectedStudentQuizzes = selectedStudent
    ? quizzesByStudent.get(selectedStudent.id) ?? []
    : [];
  const selectedStudentSubjects = selectedStudent
    ? enrollmentsByStudent.get(selectedStudent.id) ?? []
    : [];

  return (
    <div className="space-y-6">
      {snapshot.readPolicyWarning && (
        <div
          role="alert"
          className="p-4 sm:p-5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
          <div className="text-xs sm:text-sm space-y-1">
            <p className="font-bold">
              শিক্ষার্থী তালিকা ও অগ্রগতি দেখার জন্য Admin Read RLS Policy প্রয়োজন
            </p>
            <p className="leading-relaxed">
              বর্তমান ডাটাবেসে শুধুমাত্র শিক্ষার্থীরা নিজের ডেটা দেখতে পারেন। অ্যাডমিন হিসেবে সকল শিক্ষার্থীর তালিকা, এনরোলমেন্ট ও অগ্রগতি দেখতে{' '}
              <span className="font-semibold">ডাটাবেস ও নিরাপত্তা</span> ট্যাব থেকে{' '}
              <code className="font-[var(--font-mono)]">supabase/admin_panel_migration.sql</code> রান করুন।
            </p>
          </div>
        </div>
      )}

      {/* Search & Level Filter */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="শিক্ষার্থীর নাম, ইমেইল বা প্রতিষ্ঠানের নাম দিয়ে খুঁজুন..."
            aria-label="শিক্ষার্থী খুঁজুন"
            className="w-full min-h-[42px] pl-10 pr-4 py-2 text-sm bg-[#F8FAFC] border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="শ্রেণি অনুযায়ী ফিল্টার"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="min-h-[42px] px-3.5 py-2 text-xs sm:text-sm font-medium bg-[#F8FAFC] border border-slate-300 rounded-lg text-[#0B1F3A] focus:border-[#1D4ED8] focus:outline-none"
          >
            <option value="ALL">সকল পর্যায়</option>
            <option value="SSC (নবম-দশম)">SSC (নবম-দশম)</option>
            <option value="HSC (একাদশ-দ্বাদশ)">HSC (একাদশ-দ্বাদশ)</option>
            <option value="বিবিএ / স্নাতক">বিবিএ / স্নাতক</option>
          </select>

          <div className="text-xs font-semibold text-slate-600 tabular-nums px-2">
            মোট: {isLoading ? '—' : `${filteredStudents.length} জন`}
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3 px-5 font-semibold">শিক্ষার্থী ও যোগাযোগ</th>
                <th className="py-3 px-4 font-semibold">একাডেমিক পর্যায় ও প্রতিষ্ঠান</th>
                <th className="py-3 px-4 font-semibold">এনরোল করা বিষয়</th>
                <th className="py-3 px-4 font-semibold">পাঠ অগ্রগতি</th>
                <th className="py-3 px-4 font-semibold text-right">কুইজ গড়</th>
                <th className="py-3 px-5 font-semibold text-right">বিস্তারিত</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-10 px-6 text-center text-sm text-slate-500">
                    শিক্ষার্থীদের তথ্য লোড হচ্ছে...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-6 text-center text-sm text-slate-500">
                    {snapshot.students.length === 0
                      ? 'এখনো কোনো নিবন্ধিত শিক্ষার্থী পাওয়া যায়নি।'
                      : 'আপনার ফিল্টার অনুযায়ী কোনো শিক্ষার্থী পাওয়া যায়নি।'}
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const enrolledSubjects = enrollmentsByStudent.get(student.id) ?? [];
                  const completed = progressByStudent.get(student.id) ?? [];
                  const quizzes = quizzesByStudent.get(student.id) ?? [];
                  const pct =
                    totalLessonsCount > 0
                      ? Math.round((completed.length / totalLessonsCount) * 100)
                      : 0;
                  const quizAvg =
                    quizzes.length > 0
                      ? Math.round(
                          quizzes.reduce(
                            (sum, q) => sum + (q.score / q.totalQuestions) * 100,
                            0
                          ) / quizzes.length
                        )
                      : null;

                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[#0B1F3A]">
                          {student.fullName}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {student.email}
                          {student.phone ? ` · ${student.phone}` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-xs font-semibold text-[#0B1F3A]">
                          {student.academicLevel || 'নির্ধারিত নয়'}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {student.institution || 'প্রতিষ্ঠান উল্লেখ নেই'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        {enrolledSubjects.length > 0 ? (
                          <span className="font-semibold text-[#1D4ED8]">
                            {enrolledSubjects.join(' · ')}
                          </span>
                        ) : (
                          <span className="text-slate-400">কোনোটি নয়</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 min-w-[160px]">
                        <div className="flex items-center justify-between text-xs font-[var(--font-mono)] tabular-nums mb-1">
                          <span className="font-semibold text-[#0B1F3A]">
                            {completed.length} / {totalLessonsCount}
                          </span>
                          <span className="text-slate-500">{pct}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1D4ED8] rounded-full transition-all"
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-[var(--font-mono)] tabular-nums">
                        {quizAvg !== null ? (
                          <div>
                            <div className="text-sm font-bold text-[#0B1F3A]">
                              {quizAvg}%
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {quizzes.length} কুইজ
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(student)}
                          className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          বিস্তারিত
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Detail Modal */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-detail-modal-title"
          onClick={() => setSelectedStudent(null)}
        >
          <div
            className="bg-white rounded-xl border border-slate-200 w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-[#F8FAFC]">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[#EBF4FF] text-[#1D4ED8] flex items-center justify-center shrink-0 mt-0.5">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="student-detail-modal-title"
                    className="text-base sm:text-lg font-bold text-[#0B1F3A] truncate"
                  >
                    {selectedStudent.fullName}
                  </h2>
                  <p className="text-xs text-slate-600 tabular-nums mt-0.5">
                    {selectedStudent.email}
                    {selectedStudent.phone ? ` · ${selectedStudent.phone}` : ''}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedStudent.academicLevel || 'নির্ধারিত নয়'} ·{' '}
                    {selectedStudent.institution || 'প্রতিষ্ঠান উল্লেখ নেই'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                aria-label="বন্ধ করুন"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-[#0B1F3A] hover:bg-slate-200/70 transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Enrolled & Subject-Wise Progress */}
              <div>
                <h3 className="text-sm font-bold text-[#0B1F3A] mb-3">
                  বিষয়ভিত্তিক অগ্রগতি ও এনরোলমেন্ট
                </h3>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                  {subjects.map((subj) => {
                    const subjLessons = courseRepository.getLessonsBySubject(subj.id);
                    const doneCount = selectedStudentCompleted.filter(
                      (p) => p.subjectId === subj.id
                    ).length;
                    const pct =
                      subjLessons.length > 0
                        ? Math.round((doneCount / subjLessons.length) * 100)
                        : 0;
                    const isEnrolled = selectedStudentSubjects.includes(subj.id);

                    return (
                      <div key={subj.id} className="p-3.5 bg-white">
                        <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                          <span className="font-semibold text-[#0B1F3A]">
                            {subj.title} · {subj.bengaliTitle}{' '}
                            <span className="font-normal text-slate-500">
                              ({isEnrolled ? 'এনরোল করা' : 'এনরোল নয়'})
                            </span>
                          </span>
                          <span className="font-[var(--font-mono)] tabular-nums text-slate-700 font-semibold">
                            {doneCount} / {subjLessons.length} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1D4ED8] rounded-full"
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Completed Lessons */}
              <div>
                <h3 className="text-sm font-bold text-[#0B1F3A] mb-3">
                  সম্পন্নকৃত পাঠ ({selectedStudentCompleted.length}টি)
                </h3>
                {selectedStudentCompleted.length === 0 ? (
                  <p className="text-xs sm:text-sm text-slate-500 bg-[#F8FAFC] border border-slate-200 rounded-lg p-4">
                    এই শিক্ষার্থী এখনো কোনো পাঠ সম্পন্ন হিসেবে চিহ্নিত করেননি।
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                    {selectedStudentCompleted.map((item) => {
                      const lesson = courseRepository.getLessonById(item.lessonId);
                      return (
                        <div
                          key={item.id}
                          className="px-4 py-3 flex items-center justify-between gap-3 bg-white"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0B1F3A] truncate">
                              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                              <span className="truncate">
                                {lesson?.title ?? item.lessonId}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 tabular-nums mt-0.5 pl-5">
                              {item.subjectId} ·{' '}
                              {new Date(item.completedAt).toLocaleDateString('bn-BD')}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStudent(null);
                              onOpenLesson(item.lessonId);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>খুলুন</span>
                            <ExternalLink className="w-3 h-3 text-[#1D4ED8]" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Quiz History */}
              <div>
                <h3 className="text-sm font-bold text-[#0B1F3A] mb-3">
                  কুইজ পরীক্ষার ইতিহাস ({selectedStudentQuizzes.length}টি)
                </h3>
                {selectedStudentQuizzes.length === 0 ? (
                  <p className="text-xs sm:text-sm text-slate-500 bg-[#F8FAFC] border border-slate-200 rounded-lg p-4">
                    এখনো কোনো কুইজ ফলাফল জমা দেয়নি।
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                    {selectedStudentQuizzes.map((quiz) => {
                      const pct = Math.round(
                        (quiz.score / quiz.totalQuestions) * 100
                      );
                      return (
                        <div
                          key={quiz.id}
                          className="px-4 py-3 flex items-center justify-between gap-3 bg-white"
                        >
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-[#0B1F3A] truncate">
                              {quiz.lessonTitle}
                            </div>
                            <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                              {quiz.subjectId} ·{' '}
                              {new Date(quiz.submittedAt).toLocaleDateString('bn-BD')}
                            </div>
                          </div>
                          <div className="text-right font-[var(--font-mono)] tabular-nums shrink-0">
                            <span className="text-sm font-bold text-[#0B1F3A]">
                              {quiz.score}/{quiz.totalQuestions}
                            </span>
                            <span className="ml-2 text-xs font-semibold text-[#1D4ED8]">
                              ({pct}%)
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 bg-[#F8FAFC] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="min-h-[40px] px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
