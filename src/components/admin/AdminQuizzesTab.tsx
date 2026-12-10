import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ExternalLink,
  Search,
  Trophy,
} from 'lucide-react';
import { AdminDashboardSnapshot } from '../../services/adminService';
import { SubjectCode } from '../../types/lms';

interface AdminQuizzesTabProps {
  snapshot: AdminDashboardSnapshot;
  isLoading: boolean;
  onOpenLesson: (lessonId: string) => void;
}

export const AdminQuizzesTab: React.FC<AdminQuizzesTabProps> = ({
  snapshot,
  isLoading,
  onOpenLesson,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<'ALL' | SubjectCode>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const studentMap = useMemo(
    () => new Map(snapshot.students.map((student) => [student.id, student])),
    [snapshot.students]
  );

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.quizResults.filter((quiz) => {
      if (subjectFilter !== 'ALL' && quiz.subjectId !== subjectFilter) {
        return false;
      }
      if (!q) return true;
      const student = studentMap.get(quiz.studentId);
      return (
        quiz.lessonTitle.toLowerCase().includes(q) ||
        quiz.subjectId.toLowerCase().includes(q) ||
        Boolean(student?.fullName.toLowerCase().includes(q)) ||
        Boolean(student?.email.toLowerCase().includes(q))
      );
    });
  }, [snapshot.quizResults, subjectFilter, searchQuery, studentMap]);

  const summary = useMemo(() => {
    if (filteredResults.length === 0) {
      return {
        total: 0,
        avgPct: null as number | null,
        highestPct: null as number | null,
        passRatePct: null as number | null,
      };
    }

    const percentages = filteredResults.map((q) =>
      q.totalQuestions > 0 ? Math.round((q.score / q.totalQuestions) * 100) : 0
    );
    const totalPct = percentages.reduce((sum, p) => sum + p, 0);
    const passedCount = percentages.filter((p) => p >= 60).length;

    return {
      total: filteredResults.length,
      avgPct: Math.round(totalPct / filteredResults.length),
      highestPct: Math.max(...percentages),
      passRatePct: Math.round((passedCount / filteredResults.length) * 100),
    };
  }, [filteredResults]);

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
              সকল শিক্ষার্থীর কুইজ ফলাফল দেখার জন্য Admin Read RLS Policy প্রয়োজন
            </p>
            <p className="leading-relaxed">
              <span className="font-semibold">ডাটাবেস ও নিরাপত্তা</span> ট্যাব থেকে{' '}
              <code className="font-[var(--font-mono)]">supabase/admin_panel_migration.sql</code> রান করলে সকল শিক্ষার্থীর কুইজ ইতিহাস এখানে দেখা যাবে।
            </p>
          </div>
        </div>
      )}

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <div className="text-xs text-slate-500 mb-1.5">মোট কুইজ জমা</div>
          <div className="text-2xl font-bold text-[#0B1F3A] font-[var(--font-mono)] tabular-nums">
            {isLoading ? '—' : summary.total}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>গড় স্কোর</span>
            <Trophy className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <div className="text-2xl font-bold text-[#1D4ED8] font-[var(--font-mono)] tabular-nums">
            {isLoading
              ? '—'
              : summary.avgPct !== null
                ? `${summary.avgPct}%`
                : '—'}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>সর্বোচ্চ স্কোর</span>
            <Award className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-2xl font-bold text-emerald-700 font-[var(--font-mono)] tabular-nums">
            {isLoading
              ? '—'
              : summary.highestPct !== null
                ? `${summary.highestPct}%`
                : '—'}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>পাসের হার (≥ ৬০%)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-2xl font-bold text-[#0B1F3A] font-[var(--font-mono)] tabular-nums">
            {isLoading
              ? '—'
              : summary.passRatePct !== null
                ? `${summary.passRatePct}%`
                : '—'}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="শিক্ষার্থীর নাম, ইমেইল বা লেসনের নাম দিয়ে খুঁজুন..."
            aria-label="কুইজ ফলাফল খুঁজুন"
            className="w-full min-h-[42px] pl-10 pr-4 py-2 text-sm bg-[#F8FAFC] border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F1F5F9] rounded-lg">
          {(['ALL', 'ICT', 'Accounting', 'Finance'] as const).map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSubjectFilter(subj)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subjectFilter === subj
                  ? 'bg-white text-[#0B1F3A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              {subj === 'ALL' ? 'সব বিষয়' : subj}
            </button>
          ))}
        </div>
      </div>

      {/* Quiz Results Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3 px-5 font-semibold">শিক্ষার্থী</th>
                <th className="py-3 px-4 font-semibold">বিষয়</th>
                <th className="py-3 px-4 font-semibold">লেসন</th>
                <th className="py-3 px-4 font-semibold text-right">নম্বর</th>
                <th className="py-3 px-4 font-semibold text-right">শতাংশ</th>
                <th className="py-3 px-5 font-semibold text-right">তারিখ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-10 px-6 text-center text-sm text-slate-500">
                    কুইজ ফলাফল লোড হচ্ছে...
                  </td>
                </tr>
              ) : filteredResults.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-6 text-center text-sm text-slate-500">
                    {snapshot.quizResults.length === 0
                      ? 'এখনো কোনো শিক্ষার্থীর কুইজ ফলাফল পাওয়া যায়নি।'
                      : 'আপনার ফিল্টার অনুযায়ী কোনো ফলাফল পাওয়া যায়নি।'}
                  </td>
                </tr>
              ) : (
                filteredResults.map((quiz) => {
                  const student = studentMap.get(quiz.studentId);
                  const pct =
                    quiz.totalQuestions > 0
                      ? Math.round((quiz.score / quiz.totalQuestions) * 100)
                      : 0;
                  const isPass = pct >= 60;

                  return (
                    <tr
                      key={quiz.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[#0B1F3A]">
                          {student?.fullName ?? 'শিক্ষার্থী'}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {student?.email ?? quiz.studentId.slice(0, 8)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-[#1D4ED8] whitespace-nowrap">
                        {quiz.subjectId}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => onOpenLesson(quiz.lessonId)}
                          className="inline-flex items-center gap-1.5 text-left text-xs sm:text-sm font-medium text-[#0B1F3A] hover:text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          <span>{quiz.lessonTitle}</span>
                          <ExternalLink className="w-3 h-3 text-[#1D4ED8] shrink-0" />
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right font-[var(--font-mono)] tabular-nums font-bold text-[#0B1F3A]">
                        {quiz.score} / {quiz.totalQuestions}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-[var(--font-mono)] tabular-nums font-semibold ${
                          isPass ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {pct}%
                      </td>
                      <td className="py-3.5 px-5 text-right font-[var(--font-mono)] tabular-nums text-xs text-slate-500 whitespace-nowrap">
                        {new Date(quiz.submittedAt).toLocaleDateString('bn-BD')}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
