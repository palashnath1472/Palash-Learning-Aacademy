import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  HelpCircle,
  LayoutGrid,
  List,
  PlayCircle,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLessonProgress } from '../../context/LessonProgressContext';
import { useLessonVideos } from '../../context/LessonVideosContext';
import { courseRepository } from '../../services/courseRepository';
import {
  ChapterEntity,
  LessonDifficulty,
  LessonEntity,
  SubjectCode,
} from '../../types/lms';
import { VideoPlayerModal } from '../video/VideoPlayerModal';
import { BreadcrumbNav } from './BreadcrumbNav';

interface SubjectDetailsPageProps {
  subjectId: SubjectCode;
  onSelectSubject: (subjectId: SubjectCode) => void;
  onOpenChapter: (chapterId: string) => void;
  onOpenLesson: (lessonId: string) => void;
  onGoHome: () => void;
}

export const SubjectDetailsPage: React.FC<SubjectDetailsPageProps> = ({
  subjectId,
  onSelectSubject,
  onOpenChapter,
  onOpenLesson,
  onGoHome,
}) => {
  const { user, role } = useAuth();
  const { completedLessonIds } = useLessonProgress();
  const { getVideoUrl } = useLessonVideos();
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | LessonDifficulty>('ALL');
  const [resourceFilter, setResourceFilter] = useState<'ALL' | 'video' | 'pdf' | 'mcq'>('ALL');
  const [viewMode, setViewMode] = useState<'accordion' | 'cards'>('accordion');
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);
  const [activeVideoLesson, setActiveVideoLesson] = useState<LessonEntity | null>(null);

  const allSubjects = courseRepository.getAllSubjects();
  const subject = courseRepository.getSubjectById(subjectId);
  const chapters = courseRepository.getChaptersBySubject(subjectId);
  const subjectLessons = courseRepository.getLessonsBySubject(subjectId);
  const showStudentProgress = Boolean(user && role === 'student');
  const subjectCompletedCount = showStudentProgress
    ? subjectLessons.filter((l) => completedLessonIds.has(l.id)).length
    : 0;
  const subjectRemainingCount = Math.max(0, subjectLessons.length - subjectCompletedCount);

  const filteredChaptersWithLessons = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return chapters
      .map((chapter) => {
        const chapterLessons = courseRepository.getLessonsByChapter(chapter.id);
        const matchingLessons = courseRepository.filterLessons(chapterLessons, {
          query: searchQuery,
          difficulty: difficultyFilter,
          resourceType: resourceFilter,
        });

        const chapterMatchesText =
          normalizedQuery === '' ||
          chapter.title.toLowerCase().includes(normalizedQuery) ||
          chapter.description.toLowerCase().includes(normalizedQuery) ||
          chapter.englishSubtitle.toLowerCase().includes(normalizedQuery);

        const lessonsToShow =
          chapterMatchesText &&
          difficultyFilter === 'ALL' &&
          resourceFilter === 'ALL' &&
          matchingLessons.length === 0
            ? chapterLessons
            : matchingLessons;

        const isVisible =
          normalizedQuery === '' && difficultyFilter === 'ALL' && resourceFilter === 'ALL'
            ? true
            : lessonsToShow.length > 0 || (chapterMatchesText && difficultyFilter === 'ALL' && resourceFilter === 'ALL');

        return {
          chapter,
          lessons: lessonsToShow,
          totalLessonsCount: chapterLessons.length,
          isVisible,
        };
      })
      .filter((entry) => entry.isVisible);
  }, [chapters, searchQuery, difficultyFilter, resourceFilter]);

  if (!subject) return null;

  const toggleAccordion = (chapter: ChapterEntity) => {
    setExpandedChapterId((prev) => (prev === chapter.id ? null : chapter.id));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <BreadcrumbNav
        items={[
          { label: 'হোম', onClick: onGoHome },
          { label: 'বিষয়সমূহ', onClick: onGoHome },
          { label: `${subject.title} (${subject.bengaliTitle})` },
        ]}
        onBack={onGoHome}
        backLabel="হোমপেজে ফিরুন"
      />

      {/* Subject Hero Header */}
      <section className="bg-[#0B1F3A] text-white border-b border-[#1E4278]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
          {/* Quick Subject Switcher */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {allSubjects.map((item) => {
              const active = item.id === subjectId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setExpandedChapterId(null);
                    setSearchQuery('');
                    onSelectSubject(item.id);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-[#0B1F3A]'
                      : 'bg-[#13315C] text-sky-100 hover:bg-[#1E4278]'
                  }`}
                >
                  {item.title} · {item.bengaliTitle}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-sky-200 mb-3 tabular-nums">
                <span className="font-[var(--font-mono)] font-semibold">{subject.code}</span>
                <span aria-hidden="true">·</span>
                <span>{subject.level}</span>
                <span aria-hidden="true">·</span>
                <span>{chapters.length}টি অধ্যায়</span>
                <span aria-hidden="true">·</span>
                <span>{subjectLessons.length}টি লেসন</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white mb-3">
                {subject.title} — {subject.bengaliTitle}
              </h1>

              <p className="text-sm sm:text-base leading-relaxed text-slate-200 max-w-2xl mb-5">
                {subject.description}
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-sky-100">
                <span>প্রশিক্ষক: {subject.instructorName} ({subject.instructorDesignation})</span>
                <span aria-hidden="true">·</span>
                <span>মোট সময়কাল: {subject.totalDurationLabel}</span>
                {showStudentProgress && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300 tabular-nums">
                      <CheckCircle2 className="w-4 h-4" />
                      সম্পন্ন: {subjectCompletedCount}টি · বাকি: {subjectRemainingCount}টি
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-xl overflow-hidden border border-[#1E4278] bg-[#13315C] aspect-[4/3] max-h-56 w-full">
                <img
                  src={subject.coverImage}
                  alt={subject.bengaliTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search, Filters & View Toggle */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 mb-8 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`${subject.title}-এর অধ্যায়, লেসন বা টপিক খুঁজুন...`}
                aria-label="অধ্যায় বা লেসন খুঁজুন"
                className="w-full min-h-[42px] pl-10 pr-4 py-2 text-sm bg-[#F8FAFC] border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Filters + Layout Switcher */}
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="পাঠের স্তর ফিল্টার"
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as 'ALL' | LessonDifficulty)}
                className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-[#F8FAFC] border border-slate-300 rounded-lg text-[#0B1F3A] focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="ALL">সকল স্তর</option>
                <option value="মৌলিক">মৌলিক</option>
                <option value="মধ্যম">মধ্যম</option>
                <option value="বোর্ড মান">বোর্ড মান</option>
              </select>

              <select
                aria-label="উপকরণের ধরন ফিল্টার"
                value={resourceFilter}
                onChange={(e) => setResourceFilter(e.target.value as 'ALL' | 'video' | 'pdf' | 'mcq')}
                className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-[#F8FAFC] border border-slate-300 rounded-lg text-[#0B1F3A] focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="ALL">সকল উপকরণ</option>
                <option value="video">ভিডিও লেসন</option>
                <option value="pdf">PDF স্টাডি নোটস</option>
                <option value="mcq">MCQ অনুশীলন</option>
              </select>

              <div className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setViewMode('accordion')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    viewMode === 'accordion'
                      ? 'bg-white text-[#0B1F3A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1F3A]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>অ্যাকর্ডিয়ন</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    viewMode === 'cards'
                      ? 'bg-white text-[#0B1F3A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1F3A]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>কার্ড</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Chapters List Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0B1F3A]">
            অধ্যায়সমূহ · Chapter List
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
            মোট {filteredChaptersWithLessons.length}টি অধ্যায় প্রদর্শিত হচ্ছে
          </p>
        </div>

        {filteredChaptersWithLessons.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
            <p className="text-sm font-medium text-slate-700 mb-3">
              আপনার নির্বাচিত ফিল্টার বা অনুসন্ধান অনুযায়ী কোনো অধ্যায় বা লেসন পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setDifficultyFilter('ALL');
                setResourceFilter('ALL');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] rounded-lg hover:bg-[#13315C] transition-colors cursor-pointer"
            >
              ফিল্টার রিসেট করুন
            </button>
          </div>
        ) : viewMode === 'accordion' ? (
          /* Organized Chapter Accordions with Nested Lesson List */
          <div className="space-y-4">
            {filteredChaptersWithLessons.map(({ chapter, lessons, totalLessonsCount }, idx) => {
              const isOpen =
                expandedChapterId === chapter.id ||
                (expandedChapterId === null && idx === 0) ||
                searchQuery.trim() !== '';

              return (
                <div
                  key={chapter.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden"
                >
                  <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => toggleAccordion(chapter)}
                      aria-expanded={isOpen}
                      className="text-left flex-1 flex items-start gap-4 cursor-pointer"
                    >
                      <span className="w-10 h-10 rounded-lg bg-[#EBF4FF] text-[#0B1F3A] font-[var(--font-mono)] text-sm font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {chapter.chapterNumber}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1 tabular-nums">
                          <span>অধ্যায় {chapter.chapterNumber}</span>
                          <span aria-hidden="true">·</span>
                          <span>{totalLessonsCount}টি লেসন</span>
                          <span aria-hidden="true">·</span>
                          <span>{chapter.estimatedDuration}</span>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-[#0B1F3A] leading-snug">
                          {chapter.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                          {chapter.description}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2.5 shrink-0 pl-14 md:pl-0">
                      <button
                        type="button"
                        onClick={() => onOpenChapter(chapter.id)}
                        className="min-h-[40px] px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>অধ্যায় পেজ</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleAccordion(chapter)}
                        aria-label={isOpen ? 'লেসন তালিকা বন্ধ করুন' : 'লেসন তালিকা দেখুন'}
                        className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Lesson List */}
                  {isOpen && (
                    <div className="border-t border-slate-200 bg-[#F8FAFC] divide-y divide-slate-200/80">
                      {lessons.map((lesson: LessonEntity) => (
                        <div
                          key={lesson.id}
                          className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1 tabular-nums">
                              <span className="font-[var(--font-mono)] font-semibold text-[#1D4ED8]">
                                লেসন {lesson.lessonNumber}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {lesson.duration}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{lesson.difficulty}</span>
                              {showStudentProgress && completedLessonIds.has(lesson.id) && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                                  সম্পন্ন
                                </span>
                              )}
                            </div>
                            <h4 className="text-sm sm:text-[15px] font-bold text-[#0B1F3A]">
                              {lesson.title}
                            </h4>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                              {lesson.hasVideo && (
                                <button
                                  type="button"
                                  onClick={() => setActiveVideoLesson(lesson)}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EBF4FF] hover:bg-[#DBEAFE] text-[#0B1F3A] font-semibold transition-colors cursor-pointer"
                                >
                                  <PlayCircle className="w-3.5 h-3.5 text-[#1D4ED8]" />
                                  <span>ভিডিও দেখুন ({lesson.videoSection.duration})</span>
                                </button>
                              )}
                              {lesson.hasPdf && (
                                <span className="inline-flex items-center gap-1">
                                  <FileText className="w-3.5 h-3.5 text-[#1D4ED8]" />
                                  PDF নোট
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1">
                                <HelpCircle className="w-3.5 h-3.5 text-[#1D4ED8]" />
                                {lesson.mcqQuestions.length}টি MCQ ও প্রশ্ন
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onOpenLesson(lesson.id)}
                            className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>লেসন খুলুন</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Organized Chapter Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredChaptersWithLessons.map(({ chapter, lessons, totalLessonsCount }) => (
              <article
                key={chapter.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-[#93C5FD] p-6 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-3 tabular-nums">
                    <span className="font-[var(--font-mono)] font-semibold text-[#1D4ED8]">
                      অধ্যায় {chapter.chapterNumber}
                    </span>
                    <span>{totalLessonsCount}টি লেসন · {chapter.estimatedDuration}</span>
                  </div>

                  <h3 className="text-lg font-bold text-[#0B1F3A] mb-1.5">
                    {chapter.title}
                  </h3>
                  <p className="text-xs text-slate-500 mb-3">{chapter.englishSubtitle}</p>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {chapter.description}
                  </p>

                  {/* Mini Lesson Links */}
                  <div className="space-y-2 pt-3 mb-5 border-t border-slate-100">
                    {lessons.map((lesson) => (
                      <div
                        key={lesson.id}
                        className="flex items-center gap-1.5"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenLesson(lesson.id)}
                          className="flex-1 min-w-0 text-left p-2.5 rounded-lg bg-[#F8FAFC] hover:bg-[#EBF4FF] border border-slate-200/80 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                        >
                          <span className="text-xs font-semibold text-[#0B1F3A] truncate">
                            {lesson.lessonNumber}. {lesson.title}
                          </span>
                          {showStudentProgress && completedLessonIds.has(lesson.id) ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
                              <CheckCircle2 className="w-3 h-3" />
                              সম্পন্ন
                            </span>
                          ) : (
                            <BookOpen className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                          )}
                        </button>
                        {lesson.hasVideo && (
                          <button
                            type="button"
                            onClick={() => setActiveVideoLesson(lesson)}
                            aria-label={`${lesson.title} ভিডিও প্লে করুন`}
                            className="min-h-[38px] px-2.5 py-2 rounded-lg bg-[#EBF4FF] hover:bg-[#DBEAFE] text-[#0B1F3A] border border-[#BFDBFE] inline-flex items-center gap-1 text-xs font-semibold shrink-0 transition-colors cursor-pointer"
                          >
                            <PlayCircle className="w-3.5 h-3.5 text-[#1D4ED8]" />
                            <span>ভিডিও</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenChapter(chapter.id)}
                  className="w-full min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>অধ্যায় পেজে প্রবেশ করুন</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <VideoPlayerModal
        isOpen={Boolean(activeVideoLesson)}
        onClose={() => setActiveVideoLesson(null)}
        title={activeVideoLesson?.videoSection.title ?? ''}
        subtitle={
          activeVideoLesson
            ? `${subject.title} · লেসন ${activeVideoLesson.lessonNumber}`
            : undefined
        }
        duration={activeVideoLesson?.videoSection.duration}
        instructorName={subject.instructorName}
        videoUrl={
          activeVideoLesson
            ? getVideoUrl(
                activeVideoLesson.id,
                activeVideoLesson.videoSection.videoUrl
              )
            : null
        }
        lectureSummary={activeVideoLesson?.videoSection.lectureSummary}
        timestamps={activeVideoLesson?.videoSection.timestamps}
        onOpenFullLesson={
          activeVideoLesson
            ? () => onOpenLesson(activeVideoLesson.id)
            : undefined
        }
      />
    </div>
  );
};
