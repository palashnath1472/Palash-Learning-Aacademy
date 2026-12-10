import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  FileText,
  HelpCircle,
  Loader2,
  LogIn,
  Maximize2,
  PlayCircle,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLessonProgress } from '../../context/LessonProgressContext';
import { useLessonVideos } from '../../context/LessonVideosContext';
import { courseRepository } from '../../services/courseRepository';
import { studentProgressService } from '../../services/studentProgressService';
import { SubjectCode } from '../../types/lms';
import { parseTimestampToSeconds } from '../../utils/videoUrl';
import { VideoPlayer } from '../video/VideoPlayer';
import { VideoPlayerModal } from '../video/VideoPlayerModal';
import { BreadcrumbNav } from './BreadcrumbNav';

interface LessonDetailsPageProps {
  lessonId: string;
  onGoHome: () => void;
  onOpenSubject: (subjectId: SubjectCode) => void;
  onOpenChapter: (chapterId: string) => void;
  onOpenLesson: (lessonId: string) => void;
  onGoToLogin?: () => void;
}

type LessonTab = 'all' | 'video' | 'pdf' | 'practice' | 'mcq';

export const LessonDetailsPage: React.FC<LessonDetailsPageProps> = ({
  lessonId,
  onGoHome,
  onOpenSubject,
  onOpenChapter,
  onOpenLesson,
  onGoToLogin,
}) => {
  const { user, role, isLoading: isAuthLoading } = useAuth();
  const { getVideoUrl } = useLessonVideos();
  const {
    isLessonCompleted: checkLessonCompleted,
    markLessonComplete,
    setLessonCompleted,
    savingLessonId,
    progressByLessonId,
  } = useLessonProgress();
  const [activeTab, setActiveTab] = useState<LessonTab>('all');
  const [activeTimestampIdx, setActiveTimestampIdx] = useState<number>(0);
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [mcqSelections, setMcqSelections] = useState<Record<string, number>>({});
  const [quizSaved, setQuizSaved] = useState<boolean>(false);
  const [savingStatus, setSavingStatus] = useState<string | null>(null);
  const [completionFeedback, setCompletionFeedback] = useState<{
    type: 'success' | 'error' | 'auth';
    message: string;
  } | null>(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState<boolean>(false);

  useEffect(() => {
    setActiveTab('all');
    setActiveTimestampIdx(0);
    setOpenSolutions({});
    setMcqSelections({});
    setQuizSaved(false);
    setSavingStatus(null);
    setCompletionFeedback(null);
    setIsVideoModalOpen(false);
  }, [lessonId]);

  const lesson = courseRepository.getLessonById(lessonId);
  const chapter = lesson ? courseRepository.getChapterById(lesson.chapterId) : undefined;
  const subject = lesson ? courseRepository.getSubjectById(lesson.subjectId) : undefined;
  const chapterLessons = chapter ? courseRepository.getLessonsByChapter(chapter.id) : [];

  if (!lesson || !chapter || !subject) return null;

  const resolvedVideoUrl = getVideoUrl(lesson.id, lesson.videoSection.videoUrl);
  const currentIdx = chapterLessons.findIndex((item) => item.id === lesson.id);
  const prevLesson = currentIdx > 0 ? chapterLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < chapterLessons.length - 1
      ? chapterLessons[currentIdx + 1]
      : null;

  const activeTimestamp =
    lesson.videoSection.timestamps[activeTimestampIdx] ??
    lesson.videoSection.timestamps[0];

  const totalMcqs = lesson.mcqQuestions.length;
  const answeredCount = Object.keys(mcqSelections).length;
  const correctCount = lesson.mcqQuestions.reduce((acc, q) => {
    return mcqSelections[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  const toggleSolution = (questionId: string) => {
    setOpenSolutions((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleSelectMcq = (questionId: string, optionIndex: number) => {
    setMcqSelections((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const resetMcqs = () => {
    setMcqSelections({});
    setQuizSaved(false);
    setSavingStatus(null);
  };

  const isStudent = Boolean(user && role !== 'admin');
  const isCompleted = isStudent && checkLessonCompleted(lesson.id);
  const isSavingThisLesson = savingLessonId === lesson.id;
  const completedRecord = progressByLessonId[lesson.id];

  const handleMarkComplete = async () => {
    if (!user) {
      setCompletionFeedback({
        type: 'auth',
        message: 'পাঠের অগ্রগতি সংরক্ষণ করতে অনুগ্রহ করে শিক্ষার্থী অ্যাকাউন্টে লগইন করুন।',
      });
      return;
    }
    if (role === 'admin') {
      setCompletionFeedback({
        type: 'error',
        message: 'অ্যাডমিন অ্যাকাউন্ট থেকে শিক্ষার্থী পাঠের অগ্রগতি সংরক্ষণ করা যায় না।',
      });
      return;
    }

    setCompletionFeedback(null);
    const res = await markLessonComplete(lesson.id, lesson.subjectId);
    if (res.success) {
      setCompletionFeedback({
        type: 'success',
        message: 'পাঠ সম্পন্ন হয়েছে! আপনার অগ্রগতি ড্যাশবোর্ডে সংরক্ষিত হয়েছে।',
      });
    } else {
      setCompletionFeedback({
        type: 'error',
        message: res.errorMessage ?? 'পাঠের অগ্রগতি সংরক্ষণ করা যায়নি।',
      });
    }
  };

  const handleUndoComplete = async () => {
    if (!isStudent) return;
    setCompletionFeedback(null);
    const res = await setLessonCompleted(lesson.id, lesson.subjectId, false);
    if (!res.success) {
      setCompletionFeedback({
        type: 'error',
        message: res.errorMessage ?? 'অগ্রগতি হালনাগাদ করা যায়নি।',
      });
    }
  };

  const handleSaveQuizResult = async () => {
    if (!user || role !== 'student') return;
    const res = await studentProgressService.saveQuizResult(user.id, {
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      subjectId: lesson.subjectId,
      score: correctCount,
      totalQuestions: totalMcqs,
    });
    if (res.success) {
      setQuizSaved(true);
      setSavingStatus('কুইজের ফলাফল আপনার স্টুডেন্ট ড্যাশবোর্ডে সংরক্ষিত হয়েছে।');
    } else {
      setSavingStatus(res.errorMessage ?? 'ফলাফল সংরক্ষণ করা যায়নি।');
    }
  };

  const showVideo = activeTab === 'all' || activeTab === 'video';
  const showPdf = activeTab === 'all' || activeTab === 'pdf';
  const showPractice = activeTab === 'all' || activeTab === 'practice';
  const showMcq = activeTab === 'all' || activeTab === 'mcq';

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <BreadcrumbNav
        items={[
          { label: 'হোম', onClick: onGoHome },
          { label: subject.title, onClick: () => onOpenSubject(subject.id) },
          {
            label: `অধ্যায় ${chapter.chapterNumber}`,
            onClick: () => onOpenChapter(chapter.id),
          },
          { label: `লেসন ${lesson.lessonNumber}` },
        ]}
        onBack={() => onOpenChapter(chapter.id)}
        backLabel="অধ্যায় পেজে ফিরুন"
      />

      {/* Lesson Header */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#1D4ED8] font-semibold mb-2 tabular-nums">
            <span>{subject.title} ({subject.bengaliTitle})</span>
            <span aria-hidden="true">·</span>
            <span>অধ্যায় {chapter.chapterNumber}: {chapter.title}</span>
            <span aria-hidden="true">·</span>
            <span>লেসন {lesson.lessonNumber}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
            <div className="space-y-3 flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
                {lesson.title}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
                {lesson.summary}
              </p>
            </div>

            {/* Prominent Top Lesson Completion Action */}
            <div className="shrink-0 flex flex-col items-start md:items-end gap-2">
              {isAuthLoading && !user ? (
                <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F4F9FF] border border-slate-200 text-xs font-semibold text-slate-600">
                  <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" />
                  <span>সেশন যাচাই হচ্ছে...</span>
                </div>
              ) : role === 'admin' ? (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#F4F9FF] border border-slate-200 text-slate-700">
                  অ্যাডমিন প্রিভিউ মোড
                </span>
              ) : isCompleted ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold bg-emerald-50 border border-emerald-300 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>পাঠ সম্পন্ন হয়েছে</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleUndoComplete}
                    disabled={isSavingThisLesson}
                    className="min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 disabled:opacity-50 cursor-pointer"
                  >
                    {isSavingThisLesson ? 'হালনাগাদ হচ্ছে...' : 'অসম্পন্ন করুন'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleMarkComplete}
                  disabled={isSavingThisLesson}
                  className="min-h-[44px] px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-[#0B1F3A] hover:bg-[#13315C] text-white inline-flex items-center justify-center gap-2 shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isSavingThisLesson ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>{isSavingThisLesson ? 'সংরক্ষণ হচ্ছে...' : 'পাঠ সম্পন্ন করুন'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-slate-200">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#1D4ED8]" />
                মোট সময়: {lesson.duration}
              </span>
              <span>স্তর: {lesson.difficulty}</span>
              <span>প্রশিক্ষক: {subject.instructorName}</span>
            </div>

            {/* Section Filter Tabs */}
            <div
              role="tablist"
              aria-label="লেসনের অংশ নির্বাচন"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg"
            >
              {(
                [
                  { id: 'all', label: 'সম্পূর্ণ লেসন' },
                  { id: 'video', label: 'ভিডিও লেসন' },
                  { id: 'pdf', label: 'PDF নোট' },
                  { id: 'practice', label: 'প্রশ্ন অনুশীলন' },
                  { id: 'mcq', label: 'MCQ পরীক্ষা' },
                ] as { id: LessonTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-white text-[#0B1F3A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1F3A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {completionFeedback && (
            <div
              role="status"
              className={`mt-4 p-3.5 rounded-lg border text-xs sm:text-sm flex flex-wrap items-center justify-between gap-3 ${
                completionFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : completionFeedback.type === 'auth'
                    ? 'bg-[#EBF4FF] border-[#BFDBFE] text-[#0B1F3A]'
                    : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <span>{completionFeedback.message}</span>
              {completionFeedback.type === 'auth' && onGoToLogin && (
                <button
                  type="button"
                  onClick={onGoToLogin}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>শিক্ষার্থী লগইন</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Main Lesson Content Area */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* 1. Video Lesson Section */}
        {showVideo && (
          <section
            aria-labelledby="video-lesson-heading"
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-[#F4F9FF]">
              <div className="flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-[#1D4ED8]" />
                <h2 id="video-lesson-heading" className="text-base sm:text-lg font-bold text-[#0B1F3A]">
                  {lesson.videoSection.title}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-[var(--font-mono)] text-xs text-slate-600 tabular-nums">
                  সময়কাল: {lesson.videoSection.duration}
                </span>
                <button
                  type="button"
                  onClick={() => setIsVideoModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-white hover:bg-[#EBF4FF] border border-slate-300 rounded-lg transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>পপআপ প্লেয়ার</span>
                </button>
              </div>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Video Player Stage */}
              <div className="lg:col-span-7">
                <VideoPlayer
                  videoUrl={resolvedVideoUrl}
                  title={lesson.videoSection.title}
                  subtitle={`${subject.code} · অধ্যায় ${chapter.chapterNumber}`}
                  duration={lesson.videoSection.duration}
                  instructorName={subject.instructorName}
                  startSeconds={parseTimestampToSeconds(activeTimestamp?.time)}
                  activeSegmentTopic={activeTimestamp?.topic}
                  activeSegmentNote={activeTimestamp?.note}
                  activeSegmentTime={activeTimestamp?.time}
                  onFallbackAction={() => setActiveTab('pdf')}
                  fallbackActionLabel="PDF স্টাডি নোট পড়ুন"
                />

                <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                  {lesson.videoSection.lectureSummary}
                </p>
              </div>

              {/* Interactive Timestamps & Key Topics */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-[#0B1F3A] mb-2.5">
                    লেকচারের প্রধান অংশসমূহ (ক্লিক করে দেখুন)
                  </h3>
                  <div className="space-y-2">
                    {lesson.videoSection.timestamps.map((ts, idx) => {
                      const active = idx === activeTimestampIdx;
                      return (
                        <button
                          key={ts.time}
                          type="button"
                          onClick={() => setActiveTimestampIdx(idx)}
                          className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer flex items-start gap-3 ${
                            active
                              ? 'bg-[#EBF4FF] border-[#1D4ED8]'
                              : 'bg-[#F8FAFC] border-slate-200 hover:bg-white'
                          }`}
                        >
                          <span className="font-[var(--font-mono)] text-xs font-semibold text-[#1D4ED8] mt-0.5 tabular-nums shrink-0">
                            {ts.time}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-[#0B1F3A]">
                              {ts.topic}
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5">{ts.note}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200">
                  <h4 className="text-xs font-bold text-[#0B1F3A] mb-2">
                    ভিডিওতে আলোচিত মূল বিষয়
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {lesson.videoSection.keyTopics.map((topic) => (
                      <li key={topic} className="flex items-start gap-2">
                        <span className="text-[#1D4ED8]" aria-hidden="true">•</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 2. PDF Study Notes Section */}
        {showPdf && (
          <section
            aria-labelledby="pdf-notes-heading"
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-[#F4F9FF]">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#1D4ED8]" />
                <div>
                  <h2 id="pdf-notes-heading" className="text-base sm:text-lg font-bold text-[#0B1F3A]">
                    PDF স্টাডি নোটস · {lesson.pdfNotes.title}
                  </h2>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {lesson.pdfNotes.fileName} · {lesson.pdfNotes.pagesCount} পৃষ্ঠা · {lesson.pdfNotes.fileSizeLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {lesson.pdfNotes.pdfUrl && (
                  <a
                    href={lesson.pdfNotes.pdfUrl}
                    download={lesson.pdfNotes.fileName}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF ডাউনলোড</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-white hover:bg-[#EBF4FF] border border-slate-300 rounded-lg transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>নোট প্রিন্ট / PDF সেভ</span>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {lesson.pdfNotes.keyPoints.map((point) => (
                  <div
                    key={point.heading}
                    className="p-5 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-2.5"
                  >
                    <h3 className="text-sm sm:text-base font-bold text-[#0B1F3A]">
                      {point.heading}
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {point.explanation}
                    </p>
                    {point.formulaOrSyntax && (
                      <div className="p-3 rounded bg-[#0B1F3A] text-sky-100 font-[var(--font-mono)] text-xs sm:text-sm overflow-x-auto tabular-nums">
                        {point.formulaOrSyntax}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="p-4 sm:p-5 rounded-lg bg-[#EBF4FF] border border-[#BFDBFE]">
                <p className="text-xs font-bold text-[#1D4ED8] mb-1">
                  বোর্ড পরীক্ষার বিশেষ টিপস
                </p>
                <p className="text-sm text-[#0B1F3A] leading-relaxed">
                  {lesson.pdfNotes.examTip}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* 3. Practice Questions Section */}
        {showPractice && (
          <section
            aria-labelledby="practice-questions-heading"
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-2 bg-[#F4F9FF]">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#1D4ED8]" />
                <h2 id="practice-questions-heading" className="text-base sm:text-lg font-bold text-[#0B1F3A]">
                  সৃজনশীল ও লিখিত অনুশীলন প্রশ্ন · Practice Questions
                </h2>
              </div>
              <span className="text-xs text-slate-600 tabular-nums">
                মোট {lesson.practiceQuestions.length}টি প্রশ্ন
              </span>
            </div>

            <div className="p-6 space-y-4">
              {lesson.practiceQuestions.map((pq, index) => {
                const isOpen = !!openSolutions[pq.id];
                return (
                  <div
                    key={pq.id}
                    className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-[var(--font-mono)] font-semibold text-[#1D4ED8]">
                        প্রশ্ন ০{index + 1}
                      </span>
                      <span>{pq.marksLabel}</span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-[#0B1F3A] leading-snug">
                      {pq.question}
                    </h3>

                    <p className="text-xs text-slate-600">
                      <span className="font-semibold text-[#0B1F3A]">ইঙ্গিত: </span>
                      {pq.hint}
                    </p>

                    <button
                      type="button"
                      onClick={() => toggleSolution(pq.id)}
                      aria-expanded={isOpen}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-white hover:bg-[#EBF4FF] border border-slate-300 rounded-lg transition-colors cursor-pointer"
                    >
                      <span>{isOpen ? 'নমুনা সমাধান লুকান' : 'নমুনা সমাধান দেখুন'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="mt-3 p-4 rounded-lg bg-white border border-slate-200 space-y-2.5">
                        <ol className="space-y-1.5 text-sm text-slate-700 list-decimal list-inside">
                          {pq.solutionSteps.map((step) => (
                            <li key={step} className="leading-relaxed">
                              {step}
                            </li>
                          ))}
                        </ol>
                        <div className="pt-2.5 border-t border-slate-100 text-sm font-bold text-[#0B1F3A] tabular-nums">
                          উত্তর: {pq.finalAnswer}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. MCQ Practice Section */}
        {showMcq && (
          <section
            aria-labelledby="mcq-practice-heading"
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-[#F4F9FF]">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#1D4ED8]" />
                <h2 id="mcq-practice-heading" className="text-base sm:text-lg font-bold text-[#0B1F3A]">
                  বহুনির্বাচনি অনুশীলন · MCQ Practice
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-[#0B1F3A] tabular-nums">
                  স্কোর: {correctCount} / {totalMcqs}
                </span>
                {user && role === 'student' && answeredCount === totalMcqs && !quizSaved && (
                  <button
                    type="button"
                    onClick={handleSaveQuizResult}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
                  >
                    <span>ফলাফল সংরক্ষণ করুন</span>
                  </button>
                )}
                {answeredCount > 0 && (
                  <button
                    type="button"
                    onClick={resetMcqs}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-white hover:bg-[#EBF4FF] border border-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>পুনরায় অনুশীলন</span>
                  </button>
                )}
              </div>
            </div>
            {savingStatus && (
              <div className="mx-6 mt-4 p-3 rounded-lg bg-[#EBF4FF] border border-[#BFDBFE] text-xs text-[#0B1F3A]">
                {savingStatus}
              </div>
            )}

            <div className="p-6 space-y-6">
              {lesson.mcqQuestions.map((mcq, qIdx) => {
                const selected = mcqSelections[mcq.id];
                const hasAnswered = selected !== undefined;
                const isCorrect = selected === mcq.correctIndex;

                return (
                  <div
                    key={mcq.id}
                    className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-4"
                  >
                    <h3 className="text-sm sm:text-base font-bold text-[#0B1F3A]">
                      {qIdx + 1}. {mcq.question}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {mcq.options.map((opt, optIdx) => {
                        const isPicked = selected === optIdx;
                        const isRightOpt = optIdx === mcq.correctIndex;

                        let style =
                          'bg-white border-slate-200 text-[#0B1F3A] hover:border-[#93C5FD]';
                        if (hasAnswered) {
                          if (isRightOpt) {
                            style =
                              'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold';
                          } else if (isPicked) {
                            style = 'bg-red-50 border-red-400 text-red-900';
                          }
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectMcq(mcq.id, optIdx)}
                            className={`min-h-[44px] px-4 py-2.5 text-left text-sm rounded-lg border transition-colors cursor-pointer ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {hasAnswered && (
                      <div
                        className={`p-3.5 rounded-lg text-xs sm:text-sm flex items-start gap-2.5 ${
                          isCorrect
                            ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                            : 'bg-amber-50 text-amber-900 border border-amber-200'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
                        )}
                        <div>
                          <span className="font-bold">
                            {isCorrect ? 'সঠিক উত্তর! ' : 'ভুল উত্তর — '}
                          </span>
                          <span>{mcq.explanation}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Lesson Completion Action Card */}
        {role !== 'admin' && (
          <section
            aria-label="পাঠ সম্পন্নকরণ"
            className={`rounded-xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              isCompleted
                ? 'bg-emerald-50/70 border-emerald-200'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  {isCompleted ? 'পাঠ সম্পন্ন হয়েছে' : 'এই পাঠের পড়াশোনা শেষ করেছেন?'}
                </h2>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>পাঠ সম্পন্ন হয়েছে</span>
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-600">
                {isCompleted
                  ? completedRecord?.completedAt
                    ? `সংরক্ষিত সময়: ${new Date(completedRecord.completedAt).toLocaleDateString('bn-BD')} · আপনার শিক্ষার্থী ড্যাশবোর্ডে অগ্রগতি যুক্ত হয়েছে।`
                    : 'আপনার শিক্ষার্থী ড্যাশবোর্ডে এই পাঠটি সম্পন্ন হিসেবে সংরক্ষিত আছে।'
                  : user
                    ? 'পাঠটি শেষ হলে নিচের বোতামে ক্লিক করে আপনার অগ্রগতি সংরক্ষণ করুন।'
                    : 'আপনার অগ্রগতি স্থায়ীভাবে সংরক্ষণ করতে শিক্ষার্থী অ্যাকাউন্টে লগইন করে পাঠটি সম্পন্ন করুন।'}
              </p>
            </div>

            {isCompleted ? (
              <button
                type="button"
                onClick={handleUndoComplete}
                disabled={isSavingThisLesson}
                className="min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-emerald-900 bg-white hover:bg-emerald-100 border border-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
              >
                {isSavingThisLesson ? 'হালনাগাদ হচ্ছে...' : 'অসম্পন্ন হিসেবে চিহ্নিত করুন'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleMarkComplete}
                disabled={isSavingThisLesson}
                className="min-h-[44px] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
              >
                {isSavingThisLesson ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>{isSavingThisLesson ? 'সংরক্ষণ হচ্ছে...' : 'পাঠ সম্পন্ন করুন'}</span>
              </button>
            )}
          </section>
        )}

        {/* Sequential Prev / Next Lesson Footer */}
        <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {prevLesson ? (
            <button
              type="button"
              onClick={() => onOpenLesson(prevLesson.id)}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[#0B1F3A] bg-white hover:bg-[#EBF4FF] border border-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#1D4ED8]" />
              <span>পূর্ববর্তী লেসন: {prevLesson.title}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenChapter(chapter.id)}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[#0B1F3A] bg-white hover:bg-[#EBF4FF] border border-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#1D4ED8]" />
              <span>অধ্যায় {chapter.chapterNumber}-এ ফিরুন</span>
            </button>
          )}

          {nextLesson && (
            <button
              type="button"
              onClick={() => onOpenLesson(nextLesson.id)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-xl transition-colors cursor-pointer"
            >
              <span>পরবর্তী লেসন: {nextLesson.title}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <VideoPlayerModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        title={lesson.videoSection.title}
        subtitle={`${subject.title} · অধ্যায় ${chapter.chapterNumber} · লেসন ${lesson.lessonNumber}`}
        duration={lesson.videoSection.duration}
        instructorName={subject.instructorName}
        videoUrl={resolvedVideoUrl}
        lectureSummary={lesson.videoSection.lectureSummary}
        timestamps={lesson.videoSection.timestamps}
      />
    </div>
  );
};
