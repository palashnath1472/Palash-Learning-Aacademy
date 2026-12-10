import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Film,
  GraduationCap,
  Trophy,
} from 'lucide-react';
import { courseRepository } from '../../services/courseRepository';
import { AdminDashboardSnapshot } from '../../services/adminService';
import { SubjectCode } from '../../types/lms';

export type AdminSectionId =
  | 'overview'
  | 'videos'
  | 'curriculum'
  | 'students'
  | 'quizzes'
  | 'system';

interface AdminOverviewTabProps {
  snapshot: AdminDashboardSnapshot;
  isLoadingSnapshot: boolean;
  totalLessonsCount: number;
  videosConfiguredCount: number;
  onNavigateSection: (section: AdminSectionId) => void;
  onOpenSubject: (subjectId: SubjectCode) => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  snapshot,
  isLoadingSnapshot,
  totalLessonsCount,
  videosConfiguredCount,
  onNavigateSection,
  onOpenSubject,
}) => {
  const subjects = courseRepository.getAllSubjects();
  const completedRecords = snapshot.lessonProgress.filter((p) => p.completed);

  const avgQuizPercent =
    snapshot.quizResults.length > 0
      ? Math.round(
          snapshot.quizResults.reduce(
            (sum, item) => sum + (item.score / item.totalQuestions) * 100,
            0
          ) / snapshot.quizResults.length
        )
      : null;

  const studentMap = new Map(
    snapshot.students.map((student) => [student.id, student])
  );

  const videoCoveragePercent =
    totalLessonsCount > 0
      ? Math.round((videosConfiguredCount / totalLessonsCount) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>নিবন্ধিত শিক্ষার্থী</span>
            <GraduationCap className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <div className="text-2xl font-bold text-[#0B1F3A] tabular-nums">
            {isLoadingSnapshot ? '—' : `${snapshot.students.length} জন`}
          </div>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            কোর্স এনরোলমেন্ট: {isLoadingSnapshot ? '—' : snapshot.enrollments.length}টি
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>ভিডিও সংযোগ অগ্রগতি</span>
            <Film className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <div className="text-2xl font-bold text-[#0B1F3A] tabular-nums">
            {videosConfiguredCount} / {totalLessonsCount}
          </div>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            কভারেজ: {videoCoveragePercent}% · বাকি {Math.max(0, totalLessonsCount - videosConfiguredCount)}টি
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>সম্পন্নকৃত পাঠ রেকর্ড</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-2xl font-bold text-emerald-700 tabular-nums">
            {isLoadingSnapshot ? '—' : `${completedRecords.length}টি`}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            শিক্ষার্থীদের সংরক্ষিত লেসন অগ্রগতি
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>কুইজ অংশগ্রহণ ও গড় স্কোর</span>
            <Trophy className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <div className="text-2xl font-bold text-[#1D4ED8] tabular-nums">
            {isLoadingSnapshot
              ? '—'
              : avgQuizPercent !== null
                ? `${avgQuizPercent}%`
                : '—'}
          </div>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            মোট কুইজ জমা: {isLoadingSnapshot ? '—' : snapshot.quizResults.length}টি
          </p>
        </div>
      </div>

      {/* Subject Performance Matrix */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0B1F3A]">
              বিষয়ভিত্তিক একাডেমিক সারসংক্ষেপ
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ICT, Accounting ও Finance বিষয়ের পাঠ্যক্রম, এনরোলমেন্ট ও অনুশীলন পরিসংখ্যান
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateSection('curriculum')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>পাঠ্যক্রম দেখুন</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3 px-5 font-semibold">বিষয় ও কোড</th>
                <th className="py-3 px-4 font-semibold text-right">অধ্যায়</th>
                <th className="py-3 px-4 font-semibold text-right">লেসন</th>
                <th className="py-3 px-4 font-semibold text-right">এনরোলমেন্ট</th>
                <th className="py-3 px-4 font-semibold text-right">পাঠ সম্পন্ন</th>
                <th className="py-3 px-4 font-semibold text-right">কুইজ গড়</th>
                <th className="py-3 px-5 font-semibold text-right">পদক্ষেপ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {subjects.map((subject) => {
                const chapters = courseRepository.getChaptersBySubject(subject.id);
                const lessons = courseRepository.getLessonsBySubject(subject.id);
                const enrollCount = snapshot.enrollments.filter(
                  (e) => e.subjectId === subject.id
                ).length;
                const doneCount = completedRecords.filter(
                  (p) => p.subjectId === subject.id
                ).length;
                const subjQuizzes = snapshot.quizResults.filter(
                  (q) => q.subjectId === subject.id
                );
                const subjAvg =
                  subjQuizzes.length > 0
                    ? Math.round(
                        subjQuizzes.reduce(
                          (acc, q) => acc + (q.score / q.totalQuestions) * 100,
                          0
                        ) / subjQuizzes.length
                      )
                    : null;

                return (
                  <tr
                    key={subject.id}
                    className="hover:bg-[#F8FAFC] transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-[#0B1F3A]">
                        {subject.title} · {subject.bengaliTitle}
                      </div>
                      <div className="font-[var(--font-mono)] text-xs text-slate-500">
                        {subject.code} · {subject.level}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-[var(--font-mono)] tabular-nums text-slate-700">
                      {chapters.length}
                    </td>
                    <td className="py-3.5 px-4 text-right font-[var(--font-mono)] tabular-nums text-slate-700">
                      {lessons.length}
                    </td>
                    <td className="py-3.5 px-4 text-right font-[var(--font-mono)] tabular-nums text-[#0B1F3A] font-semibold">
                      {isLoadingSnapshot ? '—' : enrollCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-[var(--font-mono)] tabular-nums text-emerald-700 font-semibold">
                      {isLoadingSnapshot ? '—' : doneCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-[var(--font-mono)] tabular-nums text-[#1D4ED8] font-semibold">
                      {isLoadingSnapshot
                        ? '—'
                        : subjAvg !== null
                          ? `${subjAvg}%`
                          : '—'}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenSubject(subject.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>কোর্স খুলুন</span>
                        <ArrowRight className="w-3 h-3 text-[#1D4ED8]" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Two-Column Split: Recent Quiz Submissions & Recent Lesson Completions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <section className="bg-white rounded-xl border border-slate-200 flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-bold text-[#0B1F3A]">
              সাম্প্রতিক কুইজ ফলাফল
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('quizzes')}
              className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              সব দেখুন
            </button>
          </div>

          <div className="divide-y divide-slate-200 flex-1">
            {isLoadingSnapshot ? (
              <div className="p-6 text-xs text-slate-500">তথ্য লোড হচ্ছে...</div>
            ) : snapshot.quizResults.length === 0 ? (
              <div className="p-6 text-xs sm:text-sm text-slate-500">
                এখনো কোনো শিক্ষার্থীর কুইজ ফলাফল জমা হয়নি। শিক্ষার্থীরা MCQ পরীক্ষা দিয়ে ফলাফল সেভ করলে এখানে দেখা যাবে।
              </div>
            ) : (
              snapshot.quizResults.slice(0, 5).map((quiz) => {
                const student = studentMap.get(quiz.studentId);
                const pct = Math.round(
                  (quiz.score / quiz.totalQuestions) * 100
                );
                return (
                  <div
                    key={quiz.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0B1F3A] truncate">
                        {student?.fullName ?? 'শিক্ষার্থী'} · {quiz.lessonTitle}
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                        {quiz.subjectId} ·{' '}
                        {new Date(quiz.submittedAt).toLocaleDateString('bn-BD')}
                      </div>
                    </div>
                    <div className="text-right shrink-0 font-[var(--font-mono)] tabular-nums">
                      <div className="text-sm font-bold text-[#0B1F3A]">
                        {quiz.score}/{quiz.totalQuestions}
                      </div>
                      <div className="text-xs text-[#1D4ED8] font-semibold">
                        {pct}%
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-bold text-[#0B1F3A]">
              সাম্প্রতিক সম্পন্নকৃত পাঠ
            </h2>
            <button
              type="button"
              onClick={() => onNavigateSection('students')}
              className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              শিক্ষার্থী তালিকা
            </button>
          </div>

          <div className="divide-y divide-slate-200 flex-1">
            {isLoadingSnapshot ? (
              <div className="p-6 text-xs text-slate-500">তথ্য লোড হচ্ছে...</div>
            ) : completedRecords.length === 0 ? (
              <div className="p-6 text-xs sm:text-sm text-slate-500">
                এখনো কোনো পাঠ সম্পন্ন রেকর্ড নেই। শিক্ষার্থীরা লেসন পেজে "পাঠ সম্পন্ন করুন" ক্লিক করলে এখানে প্রদর্শিত হবে।
              </div>
            ) : (
              completedRecords.slice(0, 5).map((item) => {
                const student = studentMap.get(item.studentId);
                const lesson = courseRepository.getLessonById(item.lessonId);
                return (
                  <div
                    key={item.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0B1F3A] truncate">
                        {student?.fullName ?? 'শিক্ষার্থী'} —{' '}
                        {lesson?.title ?? item.lessonId}
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                        {item.subjectId} ·{' '}
                        {new Date(item.completedAt).toLocaleDateString('bn-BD')}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-emerald-700 shrink-0">
                      সম্পন্ন
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
