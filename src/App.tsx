/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Navbar, NavSection } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { InstructorSection } from './components/InstructorSection';
import { CoursesSection } from './components/CoursesSection';
import { LatestLessonsSection } from './components/LatestLessonsSection';
import { LearningResourcesSection } from './components/LearningResourcesSection';
import { AboutAndContactSection } from './components/AboutAndContactSection';
import { Footer } from './components/Footer';
import { CourseModal } from './components/CourseModal';
import { LessonModal } from './components/LessonModal';
import { ResourceModal } from './components/ResourceModal';
import { SubjectDetailsPage } from './components/lms/SubjectDetailsPage';
import { ChapterDetailsPage } from './components/lms/ChapterDetailsPage';
import { LessonDetailsPage } from './components/lms/LessonDetailsPage';
import { StudentAuthPage } from './components/auth/StudentAuthPage';
import { ProtectedAdminRoute } from './components/auth/ProtectedAdminRoute';
import { ProtectedStudentRoute } from './components/auth/ProtectedStudentRoute';
import { AdminPanelPage } from './components/admin/AdminPanelPage';
import { StudentDashboardPage } from './components/dashboard/StudentDashboardPage';
import { useAuth } from './context/AuthContext';
import {
  CourseItem,
  LessonItem,
  ResourceItem,
  SubjectKey,
} from './data/educationalContent';
import { SubjectCode } from './types/lms';
import { UserRole } from './types/student';

type ActiveRoute =
  | { view: 'home' }
  | { view: 'subject'; subjectId: SubjectCode }
  | { view: 'chapter'; chapterId: string }
  | { view: 'lesson'; lessonId: string }
  | { view: 'auth' }
  | { view: 'dashboard' }
  | { view: 'admin' };

export default function App() {
  const { user, role } = useAuth();
  const [route, setRoute] = useState<ActiveRoute>({ view: 'home' });
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<LessonItem | null>(null);
  const [selectedResource, setSelectedResource] = useState<ResourceItem | null>(null);
  const [labSubject, setLabSubject] = useState<SubjectKey>('ICT');

  const scrollToSection = (section: NavSection) => {
    setActiveSection(section);
    if (route.view !== 'home') {
      setRoute({ view: 'home' });
      window.setTimeout(() => {
        const el = document.getElementById(section);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
      return;
    }

    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openSubjectPage = (subjectId: SubjectCode) => {
    setActiveSection('courses');
    setRoute({ view: 'subject', subjectId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openChapterPage = (chapterId: string) => {
    setActiveSection('courses');
    setRoute({ view: 'chapter', chapterId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLessonPage = (lessonId: string) => {
    setActiveSection('courses');
    setRoute({ view: 'lesson', lessonId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAuthPage = () => {
    setRoute({ view: 'auth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDashboardPage = () => {
    setRoute({ view: 'dashboard' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAdminPanelPage = () => {
    setRoute({ view: 'admin' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHome = () => {
    setRoute({ view: 'home' });
    setActiveSection('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLab = (subject: SubjectKey) => {
    setLabSubject(subject);
    const el = document.getElementById('interactive-lab');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Track active navigation section while scrolling on home view
  useEffect(() => {
    if (route.view !== 'home') {
      if (route.view === 'subject' || route.view === 'chapter' || route.view === 'lesson') {
        setActiveSection('courses');
      }
      return;
    }

    const sectionIds: NavSection[] = ['home', 'about', 'courses', 'notes', 'contact'];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current: NavSection = 'home';

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [route.view]);

  const isAuthenticatedStudent = Boolean(user && role === 'student');
  const isAuthenticatedAdmin = Boolean(user && role === 'admin');

  const handleNavbarPrimaryAction = () => {
    if (isAuthenticatedAdmin) {
      openAdminPanelPage();
      return;
    }
    if (isAuthenticatedStudent) {
      openDashboardPage();
      return;
    }
    openAuthPage();
  };

  const navbarPrimaryLabel = isAuthenticatedAdmin
    ? 'অ্যাডমিন প্যানেল'
    : isAuthenticatedStudent
      ? 'ড্যাশবোর্ড'
      : 'শিক্ষার্থী লগইন';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        activeSection={activeSection}
        onNavigate={scrollToSection}
        onPrimaryAction={handleNavbarPrimaryAction}
        primaryActionLabel={navbarPrimaryLabel}
      />

      <main className="flex-1">
        {route.view === 'home' && (
          <>
            <HeroSection
              onExploreCourses={() => scrollToSection('courses')}
              onExploreNotes={() => scrollToSection('notes')}
            />

            <InstructorSection
              onExploreCourses={() => scrollToSection('courses')}
              onContactInstructor={() => scrollToSection('contact')}
            />

            <CoursesSection
              onSelectCourse={(course) => openSubjectPage(course.id)}
              onOpenLab={handleOpenLab}
            />

            <LatestLessonsSection onOpenLesson={setSelectedLesson} />

            <LearningResourcesSection
              onOpenResource={setSelectedResource}
              labSubject={labSubject}
              onChangeLabSubject={setLabSubject}
            />

            <AboutAndContactSection />
          </>
        )}

        {route.view === 'subject' && (
          <SubjectDetailsPage
            subjectId={route.subjectId}
            onSelectSubject={openSubjectPage}
            onOpenChapter={openChapterPage}
            onOpenLesson={openLessonPage}
            onGoHome={goHome}
          />
        )}

        {route.view === 'chapter' && (
          <ChapterDetailsPage
            chapterId={route.chapterId}
            onGoHome={goHome}
            onOpenSubject={openSubjectPage}
            onOpenChapter={openChapterPage}
            onOpenLesson={openLessonPage}
          />
        )}

        {route.view === 'lesson' && (
          <LessonDetailsPage
            lessonId={route.lessonId}
            onGoHome={goHome}
            onOpenSubject={openSubjectPage}
            onOpenChapter={openChapterPage}
            onOpenLesson={openLessonPage}
            onGoToLogin={openAuthPage}
          />
        )}

        {route.view === 'auth' && (
          <StudentAuthPage
            onGoHome={goHome}
            onAuthSuccess={(resolvedRole?: UserRole | null) => {
              if (resolvedRole === 'admin') {
                openAdminPanelPage();
              } else {
                openDashboardPage();
              }
            }}
          />
        )}

        {route.view === 'dashboard' && (
          <ProtectedStudentRoute
            onGoToLogin={openAuthPage}
            onGoHome={goHome}
          >
            <StudentDashboardPage
              onGoHome={goHome}
              onOpenSubject={openSubjectPage}
              onOpenLesson={openLessonPage}
            />
          </ProtectedStudentRoute>
        )}

        {route.view === 'admin' && (
          <ProtectedAdminRoute
            onGoToLogin={openAuthPage}
            onGoToStudentDashboard={openDashboardPage}
            onGoHome={goHome}
          >
            <AdminPanelPage
              onGoHome={goHome}
              onOpenSubject={openSubjectPage}
              onOpenLesson={openLessonPage}
            />
          </ProtectedAdminRoute>
        )}
      </main>

      <Footer
        onNavigate={scrollToSection}
        onSelectSubject={(subject) => openSubjectPage(subject)}
      />

      <CourseModal
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
        onOpenLesson={setSelectedLesson}
      />

      <LessonModal
        lesson={selectedLesson}
        onClose={() => setSelectedLesson(null)}
        onOpenFullLesson={openLessonPage}
        onGoToLogin={openAuthPage}
      />

      <ResourceModal
        resource={selectedResource}
        onClose={() => setSelectedResource(null)}
      />
    </div>
  );
}
