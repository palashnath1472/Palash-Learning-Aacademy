import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Cpu,
  BookMarked,
  Landmark,
  User,
} from 'lucide-react';
import { INSTRUCTOR_INFO, SubjectKey } from '../data/educationalContent';

interface InstructorSectionProps {
  onExploreCourses: () => void;
  onContactInstructor: () => void;
}

const SUBJECT_ICONS: Record<SubjectKey, React.ReactNode> = {
  ICT: <Cpu className="w-4 h-4 text-[#1D4ED8]" />,
  Accounting: <BookMarked className="w-4 h-4 text-[#1D4ED8]" />,
  Finance: <Landmark className="w-4 h-4 text-[#1D4ED8]" />,
};

export const InstructorSection: React.FC<InstructorSectionProps> = ({
  onExploreCourses,
  onContactInstructor,
}) => {
  return (
    <section id="about" className="py-16 lg:py-20 bg-white border-b border-slate-200/80">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Split: Intro & Identity on Left, Profile Photo Placeholder on Top-Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Name, Designation, Bengali Intro, Subjects & CTAs */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            <p className="text-xs sm:text-sm font-semibold text-[#1D4ED8] mb-2">
              প্রশিক্ষক পরিচিতি · Instructor Profile
            </p>

            <div className="mb-5">
              <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
                {INSTRUCTOR_INFO.name}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm sm:text-[15px] font-semibold text-slate-700">
                <span>{INSTRUCTOR_INFO.designation}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="font-medium text-slate-600">
                  {INSTRUCTOR_INFO.bengaliDesignation}
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                {INSTRUCTOR_INFO.institution}
              </p>
            </div>

            {/* Short Bengali Introduction */}
            <p className="text-[15px] sm:text-base leading-[1.85] text-slate-700 mb-7">
              {INSTRUCTOR_INFO.shortBio}
            </p>

            {/* Teaching Subjects List */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-3.5">
                <BookOpen className="w-4 h-4 text-[#1D4ED8]" />
                <h3 className="text-sm font-bold text-[#0B1F3A]">
                  পাঠদানের বিষয়সমূহ · Teaching Subjects
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {INSTRUCTOR_INFO.teachingSubjects.map((subject) => (
                  <div
                    key={subject.id}
                    className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-start gap-3"
                  >
                    <span className="w-8 h-8 rounded-md bg-[#EBF4FF] flex items-center justify-center shrink-0 mt-0.5">
                      {SUBJECT_ICONS[subject.id]}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-[var(--font-display)] text-sm font-bold text-[#0B1F3A]">
                          {subject.name}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 text-xs">·</span>
                        <span className="text-xs font-medium text-slate-600 truncate">
                          {subject.bengaliName}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {subject.scope}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onExploreCourses}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg shadow-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Courses</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onContactInstructor}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-[#EBF4FF] hover:bg-[#DBEAFE] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>প্রশ্ন পাঠান</span>
                <ArrowUpRight className="w-4 h-4 text-[#1D4ED8]" />
              </button>
            </div>
          </div>

          {/* Top-Right Column: Professional Profile Photo Placeholder Card */}
          <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center lg:justify-end">
            <div className="w-full max-w-[360px] rounded-xl border border-slate-200 bg-[#F8FAFC] overflow-hidden shadow-xs">
              {/* Portrait Placeholder Area */}
              <div className="relative aspect-[4/4.3] bg-gradient-to-b from-[#EBF4FF] via-[#F4F9FF] to-[#DBEAFE]/70 flex flex-col items-center justify-center p-6 border-b border-slate-200">
                {/* Subtle architectural frame lines */}
                <div
                  aria-hidden="true"
                  className="absolute inset-4 rounded-lg border border-dashed border-[#93C5FD]/80 pointer-events-none"
                />

                <div className="relative flex flex-col items-center text-center">
                  <div className="w-28 h-28 rounded-full bg-white border border-slate-200 shadow-xs flex items-center justify-center mb-4">
                    <User className="w-12 h-12 text-[#13315C]/80 stroke-[1.5]" />
                  </div>
                  <p className="font-[var(--font-display)] text-sm font-semibold text-[#0B1F3A]">
                    Instructor Profile Photo
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    প্রশিক্ষকের প্রোফাইল ছবি
                  </p>
                </div>
              </div>

              {/* Card Identity Footer */}
              <div className="p-5 bg-white">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-[var(--font-display)] text-lg font-bold text-[#0B1F3A] leading-tight">
                      {INSTRUCTOR_INFO.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#1D4ED8] mt-1">
                      {INSTRUCTOR_INFO.designation}
                    </p>
                  </div>
                  <span className="font-[var(--font-mono)] text-xs font-semibold text-slate-500 tabular-nums">
                    ICT · ACC · FIN
                  </span>
                </div>

                {/* Compact 2x2 Metrics inside Identity Card */}
                <div className="grid grid-cols-2 gap-3 pt-4 mt-4 border-t border-slate-100">
                  {INSTRUCTOR_INFO.metrics.map((metric) => (
                    <div key={metric.label}>
                      <div className="text-sm font-bold text-[#0B1F3A] tabular-nums">
                        {metric.value}
                      </div>
                      <div className="text-[11px] text-slate-500">{metric.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Academic Teaching Experience Section */}
        <div className="mt-12 pt-10 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#1D4ED8]" />
              <h3 className="text-lg font-bold text-[#0B1F3A]">
                একাডেমিক ও শিক্ষকতা অভিজ্ঞতা · Academic Teaching Experience
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              HSC, SSC ও স্নাতক পর্যায়ের পাঠদান অভিজ্ঞতা
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {INSTRUCTOR_INFO.teachingExperience.map((exp, index) => (
              <div
                key={exp.role}
                className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2 tabular-nums">
                  <span className="font-[var(--font-mono)] font-semibold text-[#1D4ED8]">
                    0{index + 1}
                  </span>
                  <span>{exp.period}</span>
                </div>
                <h4 className="text-sm sm:text-base font-bold text-[#0B1F3A] mb-2 leading-snug">
                  {exp.role}
                </h4>
                <p className="text-xs sm:text-[13.5px] leading-relaxed text-slate-600 flex-1">
                  {exp.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
