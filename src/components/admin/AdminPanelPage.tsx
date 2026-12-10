import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Database,
  ExternalLink,
  Film,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLessonVideos } from '../../context/LessonVideosContext';
import {
  adminService,
  AdminDashboardSnapshot,
  TableDiagnosticStatus,
} from '../../services/adminService';
import { courseRepository } from '../../services/courseRepository';
import { SubjectCode } from '../../types/lms';
import { BreadcrumbNav } from '../lms/BreadcrumbNav';
import { AdminCurriculumTab } from './AdminCurriculumTab';
import { AdminOverviewTab, AdminSectionId } from './AdminOverviewTab';
import { AdminQuizzesTab } from './AdminQuizzesTab';
import { AdminStudentsTab } from './AdminStudentsTab';
import { AdminSystemTab } from './AdminSystemTab';
import { AdminVideosTab } from './AdminVideosTab';

interface AdminPanelPageProps {
  onGoHome: () => void;
  onOpenSubject: (subjectId: SubjectCode) => void;
  onOpenLesson: (lessonId: string) => void;
}

interface NavItemConfig {
  id: AdminSectionId;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_NAV_ITEMS: NavItemConfig[] = [
  {
    id: 'overview',
    label: 'ওভারভিউ',
    description: 'একাডেমির সামগ্রিক পরিসংখ্যান ও সারসংক্ষেপ',
    icon: LayoutDashboard,
  },
  {
    id: 'videos',
    label: 'ভিডিও ম্যানেজমেন্ট',
    description: 'প্রতিটি লেসনের YouTube বা MP4 ভিডিও যুক্ত ও আপডেট করুন',
    icon: Film,
  },
  {
    id: 'curriculum',
    label: 'কোর্স ও পাঠ্যক্রম',
    description: 'ICT, Accounting ও Finance বিষয়ের সকল অধ্যায় ও লেসন',
    icon: BookOpen,
  },
  {
    id: 'students',
    label: 'শিক্ষার্থী ও অগ্রগতি',
    description: 'নিবন্ধিত শিক্ষার্থী, এনরোলমেন্ট এবং পাঠ সম্পন্নকরণ',
    icon: Users,
  },
  {
    id: 'quizzes',
    label: 'কুইজ ফলাফল',
    description: 'MCQ পরীক্ষার স্কোর ও বিষয়ভিত্তিক বিশ্লেষণ',
    icon: Trophy,
  },
  {
    id: 'system',
    label: 'ডাটাবেস ও নিরাপত্তা',
    description: 'Supabase টেবিল স্ট্যাটাস, RLS ও SQL মাইগ্রেশন',
    icon: Database,
  },
];

const EMPTY_SNAPSHOT: AdminDashboardSnapshot = {
  students: [],
  enrollments: [],
  lessonProgress: [],
  quizResults: [],
  readPolicyWarning: false,
  fetchedAt: '',
};

export const AdminPanelPage: React.FC<AdminPanelPageProps> = ({
  onGoHome,
  onOpenSubject,
  onOpenLesson,
}) => {
  const { profile, user, logoutStudent } = useAuth();
  const { getVideoUrl, refreshLessonVideos } = useLessonVideos();

  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [snapshot, setSnapshot] = useState<AdminDashboardSnapshot>(EMPTY_SNAPSHOT);
  const [isLoadingSnapshot, setIsLoadingSnapshot] = useState(true);
  const [diagnostics, setDiagnostics] = useState<TableDiagnosticStatus[]>([]);
  const [isCheckingDiagnostics, setIsCheckingDiagnostics] = useState(true);
  const [videoFocusLessonId, setVideoFocusLessonId] = useState('');

  const allLessons = useMemo(() => {
    const subjects = courseRepository.getAllSubjects();
    return subjects.flatMap((subj) =>
      courseRepository.getLessonsBySubject(subj.id)
    );
  }, []);

  const videosConfiguredCount = useMemo(
    () =>
      allLessons.filter((lesson) =>
        Boolean(getVideoUrl(lesson.id, lesson.videoSection.videoUrl))
      ).length,
    [allLessons, getVideoUrl]
  );

  const loadSnapshotAndDiagnostics = useCallback(async () => {
    setIsLoadingSnapshot(true);
    setIsCheckingDiagnostics(true);

    const [nextSnapshot, nextDiagnostics] = await Promise.all([
      adminService.fetchAdminSnapshot(),
      adminService.checkDatabaseDiagnostics(),
      refreshLessonVideos(),
    ]);

    setSnapshot(nextSnapshot);
    setDiagnostics(nextDiagnostics);
    setIsLoadingSnapshot(false);
    setIsCheckingDiagnostics(false);
  }, [refreshLessonVideos]);

  const handleRecheckDiagnostics = useCallback(async () => {
    setIsCheckingDiagnostics(true);
    const nextDiagnostics = await adminService.checkDatabaseDiagnostics();
    setDiagnostics(nextDiagnostics);
    setIsCheckingDiagnostics(false);
  }, []);

  useEffect(() => {
    void loadSnapshotAndDiagnostics();
  }, [loadSnapshotAndDiagnostics]);

  const handleEditLessonVideo = (lessonId: string) => {
    setVideoFocusLessonId(lessonId);
    setActiveSection('videos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSection = (sectionId: AdminSectionId) => {
    if (sectionId !== 'videos') {
      setVideoFocusLessonId('');
    }
    setActiveSection(sectionId);
  };

  const currentNavItem =
    ADMIN_NAV_ITEMS.find((item) => item.id === activeSection) ?? ADMIN_NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <BreadcrumbNav
        items={[
          { label: 'হোম', onClick: onGoHome },
          { label: 'অ্যাডমিন প্যানেল' },
          { label: currentNavItem.label },
        ]}
        onBack={onGoHome}
        backLabel="হোমপেজে ফিরুন"
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Desktop Left Navigation Sidebar */}
          <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white rounded-xl border border-slate-200 overflow-hidden sticky top-20">
            <div className="p-5 border-b border-slate-200 bg-[#0B1F3A] text-white">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-300 mb-1">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Admin Workspace</span>
              </div>
              <h1 className="text-base font-bold leading-snug">
                Palash Learning Academy
              </h1>
              <p className="text-xs text-slate-300 mt-1 truncate">
                {profile?.fullName ?? 'Admin'} · {profile?.email ?? user?.email ?? ''}
              </p>
            </div>

            <nav aria-label="অ্যাডমিন নেভিগেশন" className="p-2.5 space-y-1">
              {ADMIN_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSection(item.id)}
                    className={`w-full min-h-[42px] px-3.5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-700 hover:bg-[#F4F9FF] hover:text-[#0B1F3A]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-sky-300' : 'text-[#1D4ED8]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-3 border-t border-slate-200 bg-[#F8FAFC] space-y-2">
              <button
                type="button"
                onClick={onGoHome}
                className="w-full min-h-[40px] px-3 py-2 text-xs font-semibold text-[#0B1F3A] bg-white hover:bg-[#F4F9FF] border border-slate-200 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>একাডেমি হোমপেজ</span>
              </button>

              <button
                type="button"
                onClick={() => logoutStudent()}
                className="w-full min-h-[40px] px-3 py-2 text-xs font-semibold text-red-700 bg-white hover:bg-red-50 border border-slate-200 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>সাইন আউট</span>
              </button>
            </div>
          </aside>

          {/* Main Workspace Column */}
          <div className="flex-1 min-w-0 w-full space-y-6">
            {/* Mobile/Tablet Section Navigation Strip */}
            <div className="lg:hidden bg-white rounded-xl border border-slate-200 p-2 overflow-x-auto">
              <div className="flex items-center gap-1.5 min-w-max">
                {ADMIN_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectSection(item.id)}
                      className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#0B1F3A] text-white'
                          : 'text-slate-700 hover:bg-[#F4F9FF]'
                      }`}
                    >
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive ? 'text-sky-300' : 'text-[#1D4ED8]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contextual Top Header */}
            <header className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-[#1D4ED8] mb-1">
                  Palash Learning Academy · অ্যাডমিন প্যানেল
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0B1F3A]">
                  {currentNavItem.label}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  {currentNavItem.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void loadSnapshotAndDiagnostics()}
                  disabled={isLoadingSnapshot}
                  className="min-h-[40px] px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 text-[#1D4ED8] ${
                      isLoadingSnapshot ? 'animate-spin' : ''
                    }`}
                  />
                  <span>রিফ্রেশ</span>
                </button>

                <button
                  type="button"
                  onClick={onGoHome}
                  className="lg:hidden min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] bg-white hover:bg-slate-50 border border-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  একাডেমি দেখুন
                </button>

                <button
                  type="button"
                  onClick={() => logoutStudent()}
                  className="lg:hidden min-h-[40px] px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>লগআউট</span>
                </button>
              </div>
            </header>

            {/* Non-blocking RLS Notice on Overview */}
            {snapshot.readPolicyWarning && activeSection === 'overview' && (
              <div
                role="alert"
                className="p-4 sm:p-5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
                  <div className="text-xs sm:text-sm space-y-0.5">
                    <p className="font-bold">
                      শিক্ষার্থী তালিকা, এনরোলমেন্ট ও কুইজ বিশ্লেষণ দেখার জন্য SQL মাইগ্রেশন প্রয়োজন
                    </p>
                    <p className="text-amber-900">
                      Supabase SQL Editor-এ <code className="font-[var(--font-mono)]">supabase/admin_panel_migration.sql</code> রান করলে সকল অ্যানালিটিক্স সক্রিয় হবে। ভিডিও ম্যানেজমেন্ট ও পাঠ্যক্রম এখন থেকেই সচল রয়েছে।
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectSection('system')}
                  className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  SQL নির্দেশনা দেখুন
                </button>
              </div>
            )}

            {/* Active Workspace Section */}
            {activeSection === 'overview' && (
              <AdminOverviewTab
                snapshot={snapshot}
                isLoadingSnapshot={isLoadingSnapshot}
                totalLessonsCount={allLessons.length}
                videosConfiguredCount={videosConfiguredCount}
                onNavigateSection={handleSelectSection}
                onOpenSubject={onOpenSubject}
              />
            )}

            {activeSection === 'videos' && (
              <AdminVideosTab
                onOpenLesson={onOpenLesson}
                initialSearchLessonId={videoFocusLessonId}
              />
            )}

            {activeSection === 'curriculum' && (
              <AdminCurriculumTab
                onOpenLesson={onOpenLesson}
                onOpenSubject={onOpenSubject}
                onEditLessonVideo={handleEditLessonVideo}
              />
            )}

            {activeSection === 'students' && (
              <AdminStudentsTab
                snapshot={snapshot}
                isLoading={isLoadingSnapshot}
                totalLessonsCount={allLessons.length}
                onOpenLesson={onOpenLesson}
              />
            )}

            {activeSection === 'quizzes' && (
              <AdminQuizzesTab
                snapshot={snapshot}
                isLoading={isLoadingSnapshot}
                onOpenLesson={onOpenLesson}
              />
            )}

            {activeSection === 'system' && (
              <AdminSystemTab
                diagnostics={diagnostics}
                isCheckingDiagnostics={isCheckingDiagnostics}
                onRecheckDiagnostics={() => void handleRecheckDiagnostics()}
                profile={profile}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
