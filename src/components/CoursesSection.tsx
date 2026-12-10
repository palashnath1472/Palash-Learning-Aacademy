import React, { useState } from 'react';
import {
  Cpu,
  BookMarked,
  Landmark,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import { COURSES, CourseItem, SubjectKey } from '../data/educationalContent';

interface CoursesSectionProps {
  onSelectCourse: (course: CourseItem) => void;
  onOpenLab: (subject: SubjectKey) => void;
}

const SUBJECT_ICONS: Record<SubjectKey, React.ReactNode> = {
  ICT: <Cpu className="w-5 h-5" />,
  Accounting: <BookMarked className="w-5 h-5" />,
  Finance: <Landmark className="w-5 h-5" />,
};

export const CoursesSection: React.FC<CoursesSectionProps> = ({
  onSelectCourse,
  onOpenLab,
}) => {
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  return (
    <section id="courses" className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200/80">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#1D4ED8] mb-2">
              বিষয়ভিত্তিক পাঠ্যক্রম · ৩টি মূল কোর্স
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
              আপনার পছন্দের বিষয় নির্বাচন করে পড়া শুরু করুন
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            প্রতিটি কোর্সে থাকছে অধ্যায়ভিত্তিক পূর্ণাঙ্গ সিলেবাস, বোর্ড পরীক্ষার উপযোগী ব্যাখ্যা এবং ইন্টারেক্টিভ কনসেপ্ট ল্যাব।
          </p>
        </div>

        {/* 3 Attractive Course Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {COURSES.map((course) => {
            const hasImgError = imageErrors[course.id];

            return (
              <article
                key={course.id}
                className="group bg-white rounded-xl border border-slate-200 hover:border-[#93C5FD] transition-all duration-150 flex flex-col overflow-hidden"
              >
                {/* Card Visual Header */}
                <div className="relative h-44 bg-[#EBF4FF] overflow-hidden border-b border-slate-100">
                  {!hasImgError ? (
                    <img
                      src={course.image}
                      alt={`${course.bengaliTitle} (${course.title})`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImageErrors((prev) => ({ ...prev, [course.id]: true }))
                      }
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1F3A] to-[#1E4278] text-white p-4">
                      {SUBJECT_ICONS[course.id]}
                      <span className="mt-2 font-[var(--font-display)] font-bold text-base">
                        {course.title}
                      </span>
                    </div>
                  )}

                  {/* Subtle top-left academic code scrim */}
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#071426]/75 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                    <span className="font-[var(--font-display)] text-base font-bold tracking-tight">
                      {course.title}
                    </span>
                    <span className="font-[var(--font-mono)] text-xs text-sky-200 tabular-nums">
                      {course.code}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col">
                  {/* Unboxed quiet metadata */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mb-2 tabular-nums">
                    <span>{course.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.chaptersCount} অধ্যায়</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.lessonsCount} লেসন</span>
                  </div>

                  <h3 className="text-lg font-bold text-[#0B1F3A] mb-2 leading-snug">
                    {course.bengaliTitle}
                  </h3>

                  <p className="text-[13.5px] leading-relaxed text-slate-600 mb-4 flex-1">
                    {course.description}
                  </p>

                  {/* Concise Topic Highlights */}
                  <ul className="space-y-1.5 pt-3 mb-5 border-t border-slate-100 text-xs text-slate-700">
                    {course.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="text-[#1D4ED8]" aria-hidden="true">
                          —
                        </span>
                        <span className="truncate">{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Card Actions */}
                  <div className="flex flex-col gap-2 mt-auto">
                    <button
                      type="button"
                      onClick={() => onSelectCourse(course)}
                      className="w-full min-h-[42px] px-4 py-2 text-xs sm:text-[13px] font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg inline-flex items-center justify-center gap-2 transition-colors duration-150 whitespace-nowrap cursor-pointer"
                    >
                      <span>কোর্স ও অধ্যায় খুলুন</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLab(course.id)}
                      className="w-full min-h-[40px] px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#F4F9FF] hover:bg-[#EBF4FF] rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors duration-150 whitespace-nowrap cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>ইন্টারেক্টিভ ল্যাব খুলুন</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
