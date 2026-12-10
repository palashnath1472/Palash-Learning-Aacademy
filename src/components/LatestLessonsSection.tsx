import React, { useState } from 'react';
import { ArrowRight, Clock, PlayCircle } from 'lucide-react';
import { useLessonVideos } from '../context/LessonVideosContext';
import {
  LATEST_LESSONS,
  LessonItem,
  SubjectKey,
} from '../data/educationalContent';
import { VideoPlayerModal } from './video/VideoPlayerModal';

interface LatestLessonsSectionProps {
  onOpenLesson: (lesson: LessonItem) => void;
}

const SUBJECT_FILTERS: { id: 'ALL' | SubjectKey; label: string }[] = [
  { id: 'ALL', label: 'সবগুলো' },
  { id: 'ICT', label: 'ICT' },
  { id: 'Accounting', label: 'Accounting' },
  { id: 'Finance', label: 'Finance' },
];

export const LatestLessonsSection: React.FC<LatestLessonsSectionProps> = ({
  onOpenLesson,
}) => {
  const { getVideoUrl } = useLessonVideos();
  const [selectedSubject, setSelectedSubject] = useState<'ALL' | SubjectKey>('ALL');
  const [activeVideoLesson, setActiveVideoLesson] = useState<LessonItem | null>(null);

  const filteredLessons =
    selectedSubject === 'ALL'
      ? LATEST_LESSONS
      : LATEST_LESSONS.filter((lesson) => lesson.subject === selectedSubject);

  return (
    <section id="latest-lessons" className="py-16 lg:py-20 bg-white border-b border-slate-200/80">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Interactive Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#1D4ED8] mb-2">
              সাম্প্রতিক পাঠসমূহ · Latest Lessons
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
              নতুন প্রকাশিত অধ্যায়ভিত্তিক লেসন
            </h2>
          </div>

          {/* Interactive Filter Segmented Control */}
          <div
            role="tablist"
            aria-label="বিষয় অনুযায়ী লেসন ফিল্টার"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg self-start lg:self-auto"
          >
            {SUBJECT_FILTERS.map((filter) => {
              const isActive = selectedSubject === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedSubject(filter.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#0B1F3A] shadow-sm'
                      : 'text-slate-600 hover:text-[#0B1F3A]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Lessons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLessons.map((lesson, idx) => (
            <article
              key={lesson.id}
              className="group bg-[#F8FAFC] hover:bg-white rounded-xl border border-slate-200 hover:border-[#93C5FD] p-6 flex flex-col transition-all duration-150"
            >
              {/* Unboxed Metadata Line */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mb-3 tabular-nums">
                <span className="font-semibold text-[#1D4ED8]">{lesson.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{lesson.chapterLabel}</span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-[#0B1F3A] leading-snug mb-2.5 group-hover:text-[#1D4ED8] transition-colors">
                <button
                  type="button"
                  onClick={() => onOpenLesson(lesson)}
                  className="text-left cursor-pointer"
                >
                  {String(idx + 1).padStart(2, '0')}. {lesson.title}
                </button>
              </h3>

              <p className="text-sm leading-relaxed text-slate-600 mb-6 flex-1">
                {lesson.summary}
              </p>

              {/* Footer Action */}
              <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{lesson.readTime}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lesson.publishedDate}</span>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveVideoLesson(lesson)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#0B1F3A] bg-[#EBF4FF] hover:bg-[#DBEAFE] rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <PlayCircle className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>ভিডিও</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenLesson(lesson)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>লেসন পড়ুন</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <VideoPlayerModal
        isOpen={Boolean(activeVideoLesson)}
        onClose={() => setActiveVideoLesson(null)}
        title={activeVideoLesson?.title ?? ''}
        subtitle={
          activeVideoLesson
            ? `${activeVideoLesson.subject} · ${activeVideoLesson.chapterLabel}`
            : undefined
        }
        duration={activeVideoLesson?.readTime}
        videoUrl={
          activeVideoLesson
            ? getVideoUrl(
                activeVideoLesson.lmsLessonId ?? activeVideoLesson.id,
                activeVideoLesson.videoUrl
              )
            : null
        }
        lectureSummary={activeVideoLesson?.summary}
        onOpenFullLesson={
          activeVideoLesson
            ? () => onOpenLesson(activeVideoLesson)
            : undefined
        }
        fullLessonButtonLabel="মূল লেসন ও অনুশীলন পড়ুন"
      />
    </section>
  );
};
