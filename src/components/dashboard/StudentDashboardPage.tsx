import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLessonProgress } from '../../context/LessonProgressContext';
import { courseRepository } from '../../services/courseRepository';
import { studentProgressService } from '../../services/studentProgressService';
import { SubjectCode } from '../../types/lms';
import { StudentDashboardData } from '../../types/student';
import { BreadcrumbNav } from '../lms/BreadcrumbNav';

interface StudentDashboardPageProps {
  onGoHome: () => void;
  onOpenSubject: (subjectId: SubjectCode) => void;
  onOpenLesson: (lessonId: string) => void;
}

type DashboardTab = 'overview' | 'courses' | 'progress' | 'quizzes' | 'profile';

export const StudentDashboardPage: React.FC<StudentDashboardPageProps> = ({
  onGoHome,
  onOpenSubject,
  onOpenLesson,
}) => {
  const { user, profile, logoutStudent, updateStudentProfile } = useAuth();
  const {
    completedLessonIds,
    progressByLessonId,
    savingLessonId,
    setLessonCompleted,
    refreshProgress,
  } = useLessonProgress();
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [dashboardData, setDashboardData] = useState<StudentDashboardData>({
    enrollments: [],
    lessonProgress: [],
    quizResults: [],
  });
  const [loadingData, setLoadingData] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<'ALL' | SubjectCode>('ALL');
  const [completionFilter, setCompletionFilter] = useState<
    'ALL' | 'completed' | 'remaining'
  >('ALL');

  // Profile form state
  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [academicLevel, setAcademicLevel] = useState(
    profile?.academicLevel ?? 'HSC (একাদশ-দ্বাদশ)'
  );
  const [institution, setInstitution] = useState(profile?.institution ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setAcademicLevel(profile.academicLevel);
      setInstitution(profile.institution);
      setPhone(profile.phone);
    }
  }, [profile]);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    const [data] = await Promise.all([
      studentProgressService.fetchDashboardData(user.id),
      refreshProgress(),
    ]);
    setDashboardData(data);
    setLoadingData(false);
  }, [user, refreshProgress]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const allSubjects = courseRepository.getAllSubjects();
  const allLessons = allSubjects.flatMap((subj) =>
    courseRepository.getLessonsBySubject(subj.id)
  );

  const enrolledIds = new Set(dashboardData.enrollments.map((e) => e.subjectId));

  const totalCompletedLessons = allLessons.filter((l) =>
    completedLessonIds.has(l.id)
  ).length;
  const totalLessonsAvailable = allLessons.length;
  const totalRemainingLessons = Math.max(
    0,
    totalLessonsAvailable - totalCompletedLessons
  );
  const overallProgressPercent =
    totalLessonsAvailable > 0
      ? Math.round((totalCompletedLessons / totalLessonsAvailable) * 100)
      : 0;

  const avgQuizScorePercent =
    dashboardData.quizResults.length > 0
      ? Math.round(
          dashboardData.quizResults.reduce(
            (acc, q) => acc + (q.score / q.totalQuestions) * 100,
            0
          ) / dashboardData.quizResults.length
        )
      : 0;

  const handleEnroll = async (subjectId: SubjectCode) => {
    if (!user) return;
    setActionMessage(null);
    const res = await studentProgressService.enrollInCourse(user.id, subjectId);
    if (res.success) {
      setActionMessage(`${subjectId} কোর্সে সফলভাবে এনরোল সম্পন্ন হয়েছে।`);
      await loadData();
    } else {
      setActionMessage(res.errorMessage ?? 'এনরোল করতে সমস্যা হয়েছে।');
    }
  };

  const handleToggleLesson = async (lessonId: string, subjectId: SubjectCode) => {
    if (!user) return;
    setActionMessage(null);
    const nextCompleted = !completedLessonIds.has(lessonId);
    const res = await setLessonCompleted(lessonId, subjectId, nextCompleted);
    if (res.success) {
      setActionMessage(
        nextCompleted
          ? 'পাঠটি "সম্পন্ন" হিসেবে সংরক্ষিত হয়েছে।'
          : 'পাঠটি "বাকি" তালিকায় সরানো হয়েছে।'
      );
    } else if (res.errorMessage) {
      setActionMessage(res.errorMessage);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setActionMessage(null);

    const res = await updateStudentProfile({
      fullName,
      academicLevel,
      institution,
      phone,
    });
    setSavingProfile(false);

    if (res.success) {
      setActionMessage('শিক্ষার্থী প্রোফাইল সফলভাবে হালনাগাদ হয়েছে।');
    } else {
      setActionMessage(res.errorMessage ?? 'প্রোফাইল আপডেট ব্যর্থ হয়েছে।');
    }
  };

  const subjectScopedLessons =
    subjectFilter === 'ALL'
      ? allLessons
      : allLessons.filter((l) => l.subjectId === subjectFilter);

  const subjectCompletedCount = subjectScopedLessons.filter((l) =>
    completedLessonIds.has(l.id)
  ).length;
  const subjectRemainingCount = Math.max(
    0,
    subjectScopedLessons.length - subjectCompletedCount
  );

  const filteredLessonsForTracking = subjectScopedLessons.filter((l) => {
    const isDone = completedLessonIds.has(l.id);
    if (completionFilter === 'completed') return isDone;
    if (completionFilter === 'remaining') return !isDone;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <BreadcrumbNav
        items={[
          { label: 'হোম', onClick: onGoHome },
          { label: 'শিক্ষার্থী ড্যাশবোর্ড' },
        ]}
        onBack={onGoHome}
        backLabel="হোমপেজ"
      />

      {/* Dashboard Header Banner */}
      <section className="bg-[#0B1F3A] text-white border-b border-[#1E4278]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-sky-300 mb-1">
                শিক্ষার্থী ড্যাশবোর্ড · Student Role
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                স্বাগতম, {profile?.fullName ?? 'শিক্ষার্থী'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {profile?.academicLevel} · {profile?.email}
              </p>
            </div>

            <button
              type="button"
              onClick={() => logoutStudent()}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#13315C] hover:bg-[#1E4278] border border-[#1E4278] rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>লগআউট</span>
            </button>
          </div>

          {/* Responsive Tab Navigation */}
          <div className="mt-7 flex flex-wrap gap-1.5 border-t border-[#1E4278] pt-4">
            {(
              [
                { id: 'overview', label: 'ওভারভিউ' },
                { id: 'courses', label: 'আমার কোর্সসমূহ' },
                { id: 'progress', label: 'লেসন ট্র্যাকিং' },
                { id: 'quizzes', label: 'কুইজ ফলাফল' },
                { id: 'profile', label: 'প্রোফাইল' },
              ] as { id: DashboardTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setActionMessage(null);
                  }}
                  className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-[#0B1F3A]'
                      : 'text-sky-100 hover:bg-[#13315C]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {actionMessage && (
          <div
            role="status"
            className="p-3.5 rounded-lg bg-[#EBF4FF] border border-[#BFDBFE] text-xs sm:text-sm text-[#0B1F3A] flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {loadingData ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-600">
            আপনার কোর্স এবং অগ্রগতির তথ্য লোড হচ্ছে...
          </div>
        ) : (
          <>
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* 4 KPI Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="text-xs text-slate-500 mb-1">এনরোলকৃত কোর্স</div>
                    <div className="text-2xl font-bold text-[#0B1F3A] tabular-nums">
                      {dashboardData.enrollments.length} / {allSubjects.length}
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="text-xs text-slate-500 mb-1">সম্পন্ন লেসন</div>
                    <div className="text-2xl font-bold text-emerald-700 tabular-nums">
                      {totalCompletedLessons} / {totalLessonsAvailable}
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="text-xs text-slate-500 mb-1">বাকি লেসন</div>
                    <div className="text-2xl font-bold text-[#0B1F3A] tabular-nums">
                      {totalRemainingLessons}টি
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-5">
                    <div className="text-xs text-slate-500 mb-1">সামগ্রিক অগ্রগতি / কুইজ গড়</div>
                    <div className="text-2xl font-bold text-[#1D4ED8] tabular-nums">
                      {overallProgressPercent}%
                      <span className="ml-2 text-xs font-medium text-slate-500">
                        (কুইজ: {dashboardData.quizResults.length > 0 ? `${avgQuizScorePercent}%` : '—'})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Overall Lesson Completion Progress Banner */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-[#0B1F3A]">
                        সামগ্রিক পাঠ সম্পন্ন অগ্রগতি (Overall Lesson Progress)
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5 tabular-nums">
                        মোট {totalLessonsAvailable}টি লেসনের মধ্যে{' '}
                        <span className="font-semibold text-emerald-700">
                          {totalCompletedLessons}টি সম্পন্ন
                        </span>{' '}
                        এবং{' '}
                        <span className="font-semibold text-[#0B1F3A]">
                          {totalRemainingLessons}টি বাকি
                        </span>{' '}
                        রয়েছে।
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSubjectFilter('ALL');
                          setCompletionFilter('completed');
                          setActiveTab('progress');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
                      >
                        সম্পন্ন ({totalCompletedLessons})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSubjectFilter('ALL');
                          setCompletionFilter('remaining');
                          setActiveTab('progress');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#F4F9FF] text-[#0B1F3A] border border-slate-200 hover:bg-[#EBF4FF] transition-colors cursor-pointer"
                      >
                        বাকি ({totalRemainingLessons})
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#0B1F3A] tabular-nums">
                      <span>সম্পন্ন হওয়ার হার</span>
                      <span className="text-[#1D4ED8]">{overallProgressPercent}%</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8] rounded-full transition-all duration-300"
                        style={{ width: `${overallProgressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Subject-wise Progress Indicators */}
                <div className="bg-white rounded-xl border border-slate-200 p-6">
                  <div className="flex items-center gap-2 mb-5">
                    <LayoutDashboard className="w-5 h-5 text-[#1D4ED8]" />
                    <h2 className="text-lg font-bold text-[#0B1F3A]">
                      বিষয়ভিত্তিক শেখার অগ্রগতি (Learning Progress)
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {allSubjects.map((subject) => {
                      const subjLessons = courseRepository.getLessonsBySubject(subject.id);
                      const subjCompleted = subjLessons.filter((l) =>
                        completedLessonIds.has(l.id)
                      ).length;
                      const pct =
                        subjLessons.length > 0
                          ? Math.round((subjCompleted / subjLessons.length) * 100)
                          : 0;
                      const isEnrolled = enrolledIds.has(subject.id);

                      return (
                        <div
                          key={subject.id}
                          className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col justify-between space-y-4"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                              <span className="font-[var(--font-mono)] font-semibold text-[#1D4ED8]">
                                {subject.code}
                              </span>
                              <span>{isEnrolled ? 'এনরোলকৃত' : 'উন্মুক্ত'}</span>
                            </div>
                            <h3 className="text-base font-bold text-[#0B1F3A]">
                              {subject.title} · {subject.bengaliTitle}
                            </h3>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                              <span>
                                {subjCompleted} / {subjLessons.length} লেসন
                              </span>
                              <span className="font-semibold text-[#0B1F3A]">{pct}%</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className="h-full bg-[#1D4ED8] rounded-full transition-all duration-300"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenSubject(subject.id)}
                            className="w-full min-h-[40px] px-3 py-2 text-xs font-semibold text-[#0B1F3A] bg-white hover:bg-[#EBF4FF] border border-slate-200 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <span>পাঠ্যক্রম দেখুন</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8]" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: MY COURSES & ENROLLED LIST */}
            {activeTab === 'courses' && (
              <div className="space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <BookOpen className="w-5 h-5 text-[#1D4ED8]" />
                    <h2 className="text-lg font-bold text-[#0B1F3A]">
                      আমার এনরোলকৃত কোর্সসমূহ (My Courses)
                    </h2>
                  </div>

                  {dashboardData.enrollments.length === 0 ? (
                    <p className="text-sm text-slate-600 py-4">
                      আপনি এখনো কোনো কোর্সে এনরোল করেননি। নিচের তালিকা থেকে ICT, Accounting বা Finance কোর্সে যুক্ত হন।
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      {dashboardData.enrollments.map((enrollment) => {
                        const subj = courseRepository.getSubjectById(enrollment.subjectId);
                        if (!subj) return null;
                        const subjLessons = courseRepository.getLessonsBySubject(subj.id);
                        const done = subjLessons.filter((l) =>
                          completedLessonIds.has(l.id)
                        ).length;
                        const pct =
                          subjLessons.length > 0
                            ? Math.round((done / subjLessons.length) * 100)
                            : 0;

                        return (
                          <div
                            key={enrollment.id}
                            className="p-5 rounded-xl bg-[#F4F9FF] border border-slate-200 flex flex-col justify-between space-y-4"
                          >
                            <div>
                              <span className="font-[var(--font-mono)] text-xs font-semibold text-[#1D4ED8]">
                                {subj.code}
                              </span>
                              <h3 className="text-lg font-bold text-[#0B1F3A] mt-1">
                                {subj.title} — {subj.bengaliTitle}
                              </h3>
                              <p className="text-xs text-slate-600 mt-1 tabular-nums">
                                সম্পন্ন: {done}/{subjLessons.length} লেসন ({pct}%)
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenSubject(subj.id)}
                              className="w-full min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <span>পড়া চালিয়ে যান</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Available Courses to Enroll */}
                <div className="bg-white rounded-xl border border-slate-200 p-6">
                  <h3 className="text-base font-bold text-[#0B1F3A] mb-4">
                    সকল কোর্স তালিকা (এনরোল করুন)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {allSubjects.map((subj) => {
                      const alreadyEnrolled = enrolledIds.has(subj.id);
                      return (
                        <div
                          key={subj.id}
                          className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] flex flex-col justify-between gap-4"
                        >
                          <div>
                            <div className="text-xs text-slate-500">{subj.level}</div>
                            <h4 className="text-base font-bold text-[#0B1F3A] mt-0.5">
                              {subj.title} · {subj.bengaliTitle}
                            </h4>
                            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                              {subj.description}
                            </p>
                          </div>

                          {alreadyEnrolled ? (
                            <button
                              type="button"
                              onClick={() => onOpenSubject(subj.id)}
                              className="w-full min-h-[40px] px-3 py-2 text-xs font-semibold text-[#1D4ED8] bg-[#EBF4FF] rounded-lg cursor-pointer"
                            >
                              এনরোলকৃত · কোর্স খুলুন
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleEnroll(subj.id)}
                              className="w-full min-h-[40px] px-3 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <PlusCircle className="w-3.5 h-3.5" />
                              <span>কোর্সে এনরোল করুন</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: LESSON COMPLETION TRACKING */}
            {activeTab === 'progress' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-[#0B1F3A]">
                      লেসন সম্পন্নকরণ ট্র্যাকিং (Lesson Completion)
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5 tabular-nums">
                      সম্পন্ন: <span className="font-semibold text-emerald-700">{subjectCompletedCount}টি</span> · বাকি:{' '}
                      <span className="font-semibold text-[#0B1F3A]">{subjectRemainingCount}টি</span> (সর্বমোট {subjectScopedLessons.length}টি)
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Completion status filter */}
                    <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F1F5F9] rounded-lg">
                      {(
                        [
                          { id: 'ALL', label: `সব (${subjectScopedLessons.length})` },
                          { id: 'completed', label: `সম্পন্ন (${subjectCompletedCount})` },
                          { id: 'remaining', label: `বাকি (${subjectRemainingCount})` },
                        ] as const
                      ).map((statusOpt) => (
                        <button
                          key={statusOpt.id}
                          type="button"
                          onClick={() => setCompletionFilter(statusOpt.id)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            completionFilter === statusOpt.id
                              ? 'bg-white text-[#0B1F3A] shadow-xs'
                              : 'text-slate-600 hover:text-[#0B1F3A]'
                          }`}
                        >
                          {statusOpt.label}
                        </button>
                      ))}
                    </div>

                    {/* Subject filter */}
                    <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F1F5F9] rounded-lg">
                      {(['ALL', 'ICT', 'Accounting', 'Finance'] as const).map((subj) => (
                        <button
                          key={subj}
                          type="button"
                          onClick={() => setSubjectFilter(subj)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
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
                </div>

                {filteredLessonsForTracking.length === 0 ? (
                  <div className="p-8 rounded-xl border border-slate-200 bg-[#F8FAFC] text-center space-y-2">
                    <p className="text-sm font-medium text-slate-700">
                      {completionFilter === 'completed'
                        ? 'এই বিষয়ে এখনো কোনো পাঠ সম্পন্ন হিসেবে চিহ্নিত করা হয়নি।'
                        : completionFilter === 'remaining'
                          ? 'অভিনন্দন! এই বিষয়ের সকল পাঠ ইতিমধ্যে সম্পন্ন হয়েছে।'
                          : 'কোনো পাঠ পাওয়া যায়নি।'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setCompletionFilter('ALL')}
                      className="px-4 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-white border border-slate-200 rounded-lg hover:bg-[#EBF4FF] cursor-pointer"
                    >
                      সকল পাঠ দেখুন
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                    {filteredLessonsForTracking.map((lesson) => {
                      const isDone = completedLessonIds.has(lesson.id);
                      const record = progressByLessonId[lesson.id];
                      const isSavingThis = savingLessonId === lesson.id;

                      return (
                        <div
                          key={lesson.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white hover:bg-[#F8FAFC] transition-colors"
                        >
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              disabled={isSavingThis}
                              onClick={() => handleToggleLesson(lesson.id, lesson.subjectId)}
                              aria-label={
                                isDone ? 'অসম্পন্ন হিসেবে চিহ্নিত করুন' : 'পাঠ সম্পন্ন করুন'
                              }
                              className="mt-0.5 text-[#1D4ED8] hover:text-[#0B1F3A] shrink-0 disabled:opacity-50 cursor-pointer"
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                              ) : (
                                <Circle className="w-5 h-5 text-slate-400" />
                              )}
                            </button>

                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                                <span className="font-semibold text-[#1D4ED8]">
                                  {lesson.subjectId}
                                </span>
                                <span>·</span>
                                <span>লেসন {lesson.lessonNumber}</span>
                                <span>·</span>
                                <span>{lesson.duration}</span>
                                {isDone ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                                    সম্পন্ন
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 font-medium">
                                    বাকি
                                  </span>
                                )}
                              </div>
                              <h3 className="text-sm font-bold mt-1 text-[#0B1F3A]">
                                {lesson.title}
                              </h3>
                              {isDone && record?.completedAt && (
                                <p className="text-[11px] text-emerald-700 mt-0.5 tabular-nums">
                                  সম্পন্নের তারিখ: {new Date(record.completedAt).toLocaleDateString('bn-BD')}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                            <button
                              type="button"
                              disabled={isSavingThis}
                              onClick={() => handleToggleLesson(lesson.id, lesson.subjectId)}
                              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap disabled:opacity-50 cursor-pointer ${
                                isDone
                                  ? 'text-slate-600 bg-white hover:bg-slate-50 border-slate-200'
                                  : 'text-white bg-[#0B1F3A] hover:bg-[#13315C] border-[#0B1F3A]'
                              }`}
                            >
                              {isSavingThis
                                ? 'সংরক্ষণ হচ্ছে...'
                                : isDone
                                  ? 'অসম্পন্ন করুন'
                                  : 'পাঠ সম্পন্ন করুন'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenLesson(lesson.id)}
                              className="px-3.5 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 rounded-lg whitespace-nowrap cursor-pointer"
                            >
                              লেসন খুলুন
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: QUIZ RESULT HISTORY */}
            {activeTab === 'quizzes' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="flex items-center gap-2 mb-5">
                  <Award className="w-5 h-5 text-[#1D4ED8]" />
                  <h2 className="text-lg font-bold text-[#0B1F3A]">
                    কুইজ ফলাফল ইতিহাস (Quiz Result History)
                  </h2>
                </div>

                {dashboardData.quizResults.length === 0 ? (
                  <div className="p-8 rounded-lg bg-[#F8FAFC] border border-slate-200 text-center space-y-3">
                    <p className="text-sm text-slate-600">
                      এখনো কোনো কুইজ ফলাফল সংরক্ষিত হয়নি। যেকোনো লেসনের MCQ অনুশীলন সম্পন্ন করে ফলাফল সেভ করুন।
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenSubject('ICT')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#13315C] transition-colors cursor-pointer"
                    >
                      লেসন অনুশীলন শুরু করুন
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead className="bg-[#F4F9FF] border-b border-slate-200 text-xs text-[#0B1F3A]">
                        <tr>
                          <th className="py-3 px-4 font-semibold">বিষয়</th>
                          <th className="py-3 px-4 font-semibold">লেসন</th>
                          <th className="py-3 px-4 font-semibold">স্কোর</th>
                          <th className="py-3 px-4 font-semibold">শতাংশ</th>
                          <th className="py-3 px-4 font-semibold">তারিখ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {dashboardData.quizResults.map((result) => {
                          const pct = Math.round(
                            (result.score / result.totalQuestions) * 100
                          );
                          return (
                            <tr key={result.id} className="hover:bg-[#F8FAFC]">
                              <td className="py-3 px-4 font-semibold text-[#1D4ED8]">
                                {result.subjectId}
                              </td>
                              <td className="py-3 px-4 font-medium text-[#0B1F3A]">
                                {result.lessonTitle}
                              </td>
                              <td className="py-3 px-4 font-[var(--font-mono)] tabular-nums">
                                {result.score} / {result.totalQuestions}
                              </td>
                              <td className="py-3 px-4 font-[var(--font-mono)] font-semibold text-[#0B1F3A] tabular-nums">
                                {pct}%
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">
                                {new Date(result.submittedAt).toLocaleDateString('bn-BD')}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: PROFILE MANAGEMENT */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-2xl">
                <div className="flex items-center gap-2 mb-5">
                  <UserCheck className="w-5 h-5 text-[#1D4ED8]" />
                  <h2 className="text-lg font-bold text-[#0B1F3A]">
                    শিক্ষার্থী প্রোফাইল ব্যবস্থাপনা
                  </h2>
                </div>

                <form onSubmit={handleProfileSave} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="profile-name"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        পূর্ণ নাম
                      </label>
                      <input
                        id="profile-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-email"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        ইমেইল (পরিবর্তনযোগ্য নয়)
                      </label>
                      <input
                        id="profile-email"
                        type="email"
                        value={profile?.email ?? ''}
                        disabled
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-slate-100 text-slate-500 border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="profile-level"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        শ্রেণি / পর্যায়
                      </label>
                      <select
                        id="profile-level"
                        value={academicLevel}
                        onChange={(e) => setAcademicLevel(e.target.value)}
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                      >
                        <option value="SSC (নবম-দশম)">SSC (নবম-দশম)</option>
                        <option value="HSC (একাদশ-দ্বাদশ)">HSC (একাদশ-দ্বাদশ)</option>
                        <option value="বিবিএ / স্নাতক">বিবিএ / স্নাতক</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="profile-phone"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        ফোন নম্বর (ঐচ্ছিক)
                      </label>
                      <input
                        id="profile-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-institution"
                      className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      শিক্ষাপ্রতিষ্ঠানের নাম (ঐচ্ছিক)
                    </label>
                    <input
                      id="profile-institution"
                      type="text"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      placeholder="যেমন: ঢাকা কলেজ / ভিকারুননিসা নূন স্কুল অ্যান্ড কলেজ"
                      className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500">
                      অ্যাকাউন্ট ধরন: Student (অ্যাডমিন অধিকার পৃথক)
                    </span>
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="min-h-[42px] px-5 py-2 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
                    >
                      {savingProfile ? 'সংরক্ষণ হচ্ছে...' : 'প্রোফাইল সংরক্ষণ করুন'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
