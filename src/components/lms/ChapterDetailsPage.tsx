import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  PlayCircle,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLessonProgress } from '../../context/LessonProgressContext';
import { useLessonVideos } from '../../context/LessonVideosContext';
import { courseRepository } from '../../services/courseRepository';
import { LessonDifficulty, LessonEntity, SubjectCode } from '../../types/lms';
import { VideoPlayerModal } from '../video/VideoPlayerModal';
import { BreadcrumbNav } from './BreadcrumbNav';

interface ChapterDetailsPageProps {
  chapterId: string;
  onGoHome: () => void;
  onOpenSubject: (subjectId: SubjectCode) => void;
  onOpenChapter: (chapterId: string) => void;
  onOpenLesson: (lessonId: string) => void;
}

export const ChapterDetailsPage: React.FC<ChapterDetailsPageProps> = ({
  chapterId,
  onGoHome,
  onOpenSubject,
  onOpenChapter,
  onOpenLesson,
}) => {
  const { user, role } = useAuth();
  const { completedLessonIds } = useLessonProgress();
  const { getVideoUrl } = useLessonVideos();
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | LessonDifficulty>('ALL');
  const [activeVideoLesson, setActiveVideoLesson] = useState<LessonEntity | null>(null);

  const chapter = courseRepository.getChapterById(chapterId);
  const subject = chapter ? courseRepository.getSubjectById(chapter.subjectId) : undefined;
  const allLessons = courseRepository.getLessonsByChapter(chapterId);
  const showStudentProgress = Boolean(user && role === 'student');
  const chapterCompletedCount = showStudentProgress
    ? allLessons.filter((l) => completedLessonIds.has(l.id)).length
    : 0;
  const chapterRemainingCount = Math.max(0, allLessons.length - chapterCompletedCount);
  const siblingChapters = chapter
    ? courseRepository.getChaptersBySubject(chapter.subjectId)
    : [];

  const filteredLessons = useMemo(
    () =>
      courseRepository.filterLessons(allLessons, {
        query: searchQuery,
        difficulty: difficultyFilter,
      }),
    [allLessons, searchQuery, difficultyFilter]
  );

  if (!chapter || !subject) return null;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <BreadcrumbNav
        items={[
          { label: 'হোম', onClick: onGoHome },
          { label: subject.title, onClick: () => onOpenSubject(subject.id) },
          { label: `অধ্যায় ${chapter.chapterNumber}: ${chapter.title}` },
        ]}
        onBack={() => onOpenSubject(subject.id)}
        backLabel={`${subject.title} অধ্যায় তালিকা`}
      />

      {/* Chapter Banner */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#1D4ED8] font-semibold mb-2 tabular-nums">
                <span>{subject.title} ({subject.bengaliTitle})</span>
                <span aria-hidden="true">·</span>
                <span>অধ্যায় {chapter.chapterNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{chapter.estimatedDuration}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight mb-2">
                {chapter.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mb-4">
                {chapter.englishSubtitle}
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-slate-700 max-w-2xl">
                {chapter.description}
              </p>
            </div>

            {/* Chapter Learning Objectives */}
            <div className="lg:col-span-4 bg-[#F4F9FF] rounded-xl border border-slate-200 p-5">
              <h2 className="text-sm font-bold text-[#0B1F3A] mb-3">
                এই অধ্যায়ের শিখনফল
              </h2>
              <ul className="space-y-2">
                {chapter.objectives.map((objective) => (
                  <li key={objective} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                    <span className="mt-0.5 w-4 h-4 rounded bg-white border border-slate-200 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-[#1D4ED8]" />
                    </span>
                    <span className="leading-relaxed">{objective}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Lesson List Section */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-[#0B1F3A]">
              এই অধ্যায়ের লেসন তালিকা · Lesson List
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5 tabular-nums">
              মোট {allLessons.length}টি সুবিন্যস্ত লেসন (ভিডিও, PDF নোট, প্রশ্ন ও MCQ-সহ)
              {showStudentProgress && (
                <span className="ml-2 font-semibold text-emerald-700">
                  · সম্পন্ন: {chapterCompletedCount}টি · বাকি: {chapterRemainingCount}টি
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="লেসন খুঁজুন..."
                aria-label="লেসন খুঁজুন"
                className="w-full min-h-[40px] pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <select
              aria-label="স্তর ফিল্টার"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'ALL' | LessonDifficulty)}
              className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-[#0B1F3A]"
            >
              <option value="ALL">সকল স্তর</option>
              <option value="মৌলিক">মৌলিক</option>
              <option value="মধ্যম">মধ্যম</option>
              <option value="বোর্ড মান">বোর্ড মান</option>
            </select>
          </div>
        </div>

        <div className="space-y-4 mb-12">
          {filteredLessons.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
              <p className="text-sm text-slate-600">কোনো লেসন পাওয়া যায়নি।</p>
            </div>
          ) : (
            filteredLessons.map((lesson) => (
              <article
                key={lesson.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-[#93C5FD] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 transition-colors"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                    <span className="font-[var(--font-mono)] font-semibold text-[#1D4ED8]">
                      লেসন {lesson.lessonNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {lesson.duration}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.difficulty}</span>
                    {showStudentProgress && (
                      completedLessonIds.has(lesson.id) ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          সম্পন্ন
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 font-medium">
                          বাকি
                        </span>
                      )
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-[#0B1F3A]">
                    <button
                      type="button"
                      onClick={() => onOpenLesson(lesson.id)}
                      className="text-left hover:text-[#1D4ED8] transition-colors cursor-pointer"
                    >
                      {lesson.title}
                    </button>
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{lesson.summary}</p>

                  <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
                    {lesson.hasVideo && (
                      <button
                        type="button"
                        onClick={() => setActiveVideoLesson(lesson)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#EBF4FF] hover:bg-[#DBEAFE] text-[#0B1F3A] font-semibold transition-colors cursor-pointer"
                      >
                        <PlayCircle className="w-4 h-4 text-[#1D4ED8]" />
                        <span>ভিডিও দেখুন ({lesson.videoSection.duration})</span>
                      </button>
                    )}
                    {lesson.hasPdf && (
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-[#1D4ED8]" />
                        PDF স্টাডি নোটস ({lesson.pdfNotes.pagesCount} পৃষ্ঠা)
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-[#1D4ED8]" />
                      {lesson.practiceQuestions.length}টি অনুশীলন প্রশ্ন · {lesson.mcqQuestions.length}টি MCQ
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenLesson(lesson.id)}
                  className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>পাঠ শুরু করুন</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </article>
            ))
          )}
        </div>

        {/* Other Chapters Navigation */}
        <div className="pt-8 border-t border-slate-200">
          <h3 className="text-sm font-bold text-[#0B1F3A] mb-4">
            {subject.title}-এর অন্যান্য অধ্যায়
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {siblingChapters.map((item) => {
              const isCurrent = item.id === chapterId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenChapter(item.id)}
                  disabled={isCurrent}
                  className={`text-left p-3.5 rounded-lg border text-xs transition-colors ${
                    isCurrent
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] cursor-default'
                      : 'bg-white text-[#0B1F3A] border-slate-200 hover:border-[#1D4ED8] cursor-pointer'
                  }`}
                >
                  <div className={`font-[var(--font-mono)] font-semibold mb-1 ${isCurrent ? 'text-sky-200' : 'text-[#1D4ED8]'}`}>
                    অধ্যায় {item.chapterNumber}
                  </div>
                  <div className="font-bold line-clamp-1">{item.title}</div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <VideoPlayerModal
        isOpen={Boolean(activeVideoLesson)}
        onClose={() => setActiveVideoLesson(null)}
        title={activeVideoLesson?.videoSection.title ?? ''}
        subtitle={
          activeVideoLesson
            ? `${subject.title} · অধ্যায় ${chapter.chapterNumber} · লেসন ${activeVideoLesson.lessonNumber}`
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
