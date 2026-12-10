import React, { useEffect } from 'react';
import { X, Clock, BookOpen } from 'lucide-react';
import {
  CourseItem,
  LATEST_LESSONS,
  LessonItem,
} from '../data/educationalContent';
import { InteractiveLabWidget } from './InteractiveLabWidget';

interface CourseModalProps {
  course: CourseItem | null;
  onClose: () => void;
  onOpenLesson: (lesson: LessonItem) => void;
}

export const CourseModal: React.FC<CourseModalProps> = ({
  course,
  onClose,
  onOpenLesson,
}) => {
  useEffect(() => {
    if (!course) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [course, onClose]);

  if (!course) return null;

  const relatedLessons = LATEST_LESSONS.filter((l) => l.subject === course.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071426]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-xl border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
              <span className="font-[var(--font-mono)] font-semibold text-[#1D4ED8]">
                {course.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{course.level}</span>
              <span aria-hidden="true">·</span>
              <span>{course.lessonsCount} লেসন</span>
            </div>
            <h2
              id="course-modal-title"
              className="text-lg sm:text-xl font-bold text-[#0B1F3A] mt-0.5"
            >
              {course.title} — {course.bengaliTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-[#0B1F3A] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Course Summary */}
          <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700">
            {course.description}
          </p>

          {/* Syllabus Chapters */}
          <div>
            <h3 className="text-base font-bold text-[#0B1F3A] mb-4">
              পাঠ্যসূচি ও অধ্যায় তালিকা
            </h3>
            <div className="space-y-3">
              {course.syllabus.map((chapter) => (
                <div
                  key={chapter.number}
                  className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <h4 className="text-sm sm:text-base font-bold text-[#0B1F3A]">
                      {chapter.number}. {chapter.title}
                    </h4>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 tabular-nums shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      {chapter.duration}
                    </span>
                  </div>
                  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                    {chapter.topics.map((topic) => (
                      <li key={topic}>• {topic}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Embedded Subject Interactive Lab */}
          <div>
            <h3 className="text-base font-bold text-[#0B1F3A] mb-1">
              {course.labTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mb-3">
              {course.labDescription}
            </p>
            <InteractiveLabWidget activeSubject={course.id} />
          </div>

          {/* Related Lessons */}
          {relatedLessons.length > 0 && (
            <div>
              <h3 className="text-base font-bold text-[#0B1F3A] mb-3">
                এই কোর্সের সাম্প্রতিক লেসনসমূহ
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedLessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenLesson(lesson);
                    }}
                    className="text-left p-4 rounded-lg border border-slate-200 hover:border-[#1D4ED8] hover:bg-[#F4F9FF] transition-colors cursor-pointer"
                  >
                    <div className="text-xs text-[#1D4ED8] font-medium mb-1">
                      {lesson.chapterLabel}
                    </div>
                    <div className="text-sm font-bold text-[#0B1F3A] flex items-start gap-2">
                      <BookOpen className="w-4 h-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                      <span>{lesson.title}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
