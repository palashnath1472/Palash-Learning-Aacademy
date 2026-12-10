import React, { useMemo, useState } from 'react';
import {
  ExternalLink,
  FileText,
  Film,
  HelpCircle,
  Search,
} from 'lucide-react';
import { useLessonVideos } from '../../context/LessonVideosContext';
import { courseRepository } from '../../services/courseRepository';
import { SubjectCode } from '../../types/lms';

interface AdminCurriculumTabProps {
  onOpenLesson: (lessonId: string) => void;
  onOpenSubject: (subjectId: SubjectCode) => void;
  onEditLessonVideo: (lessonId: string) => void;
}

export const AdminCurriculumTab: React.FC<AdminCurriculumTabProps> = ({
  onOpenLesson,
  onOpenSubject,
  onEditLessonVideo,
}) => {
  const { getVideoUrl } = useLessonVideos();
  const [selectedSubject, setSelectedSubject] = useState<'ALL' | SubjectCode>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const subjects = useMemo(() => courseRepository.getAllSubjects(), []);
  const allLessons = useMemo(
    () =>
      subjects.flatMap((subj) =>
        courseRepository.getLessonsBySubject(subj.id)
      ),
    [subjects]
  );

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLessons.filter((lesson) => {
      if (selectedSubject !== 'ALL' && lesson.subjectId !== selectedSubject) {
        return false;
      }
      if (!q) return true;
      const chapter = courseRepository.getChapterById(lesson.chapterId);
      return (
        lesson.title.toLowerCase().includes(q) ||
        lesson.id.toLowerCase().includes(q) ||
        Boolean(chapter?.title.toLowerCase().includes(q))
      );
    });
  }, [allLessons, selectedSubject, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Subject Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {subjects.map((subject) => {
          const chapters = courseRepository.getChaptersBySubject(subject.id);
          const lessons = courseRepository.getLessonsBySubject(subject.id);
          const videoReadyCount = lessons.filter((l) =>
            Boolean(getVideoUrl(l.id, l.videoSection.videoUrl))
          ).length;

          return (
            <div
              key={subject.id}
              className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="text-xs font-[var(--font-mono)] text-[#1D4ED8] font-semibold mb-1">
                  {subject.code} · {subject.level}
                </div>
                <h2 className="text-base font-bold text-[#0B1F3A]">
                  {subject.title} — {subject.bengaliTitle}
                </h2>
                <p className="text-xs text-slate-600 mt-1 tabular-nums">
                  {chapters.length}টি অধ্যায় · {lessons.length}টি লেসন ·{' '}
                  {videoReadyCount}টি ভিডিও যুক্ত
                </p>
              </div>
              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedSubject(subject.id)}
                  className="flex-1 min-h-[38px] px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  তালিকা ফিল্টার
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSubject(subject.id)}
                  className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>পৃষ্ঠা খুলুন</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter & Search */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="লেসন বা অধ্যায়ের নাম দিয়ে খুঁজুন..."
            aria-label="পাঠ্যক্রম খুঁজুন"
            className="w-full min-h-[42px] pl-10 pr-4 py-2 text-sm bg-[#F8FAFC] border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F1F5F9] rounded-lg">
          {(['ALL', 'ICT', 'Accounting', 'Finance'] as const).map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSelectedSubject(subj)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedSubject === subj
                  ? 'bg-white text-[#0B1F3A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              {subj === 'ALL' ? 'সব বিষয়' : subj}
            </button>
          ))}
        </div>
      </div>

      {/* Curriculum Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3 px-5 font-semibold">লেসন ও অধ্যায়</th>
                <th className="py-3 px-4 font-semibold">বিষয়</th>
                <th className="py-3 px-4 font-semibold text-right">সময়কাল</th>
                <th className="py-3 px-4 font-semibold">উপকরণ অবস্থা</th>
                <th className="py-3 px-5 font-semibold text-right">পদক্ষেপ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredLessons.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 px-6 text-center text-sm text-slate-500"
                  >
                    কোনো পাঠ্য লেসন পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                filteredLessons.map((lesson) => {
                  const chapter = courseRepository.getChapterById(lesson.chapterId);
                  const hasVideo = Boolean(
                    getVideoUrl(lesson.id, lesson.videoSection.videoUrl)
                  );
                  return (
                    <tr
                      key={lesson.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-[#0B1F3A]">
                          {lesson.lessonNumber}. {lesson.title}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          অধ্যায় {chapter?.chapterNumber ?? ''} · {chapter?.title ?? ''}{' '}
                          ·{' '}
                          <span className="font-[var(--font-mono)]">
                            {lesson.id}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-[#1D4ED8] whitespace-nowrap">
                        {lesson.subjectId}
                      </td>
                      <td className="py-3.5 px-4 text-right font-[var(--font-mono)] text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {lesson.duration}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 tabular-nums">
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              hasVideo ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                          >
                            <Film className="w-3.5 h-3.5" />
                            {hasVideo ? 'ভিডিও যুক্ত' : 'ভিডিও নেই'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5 text-[#1D4ED8]" />
                            {lesson.pdfNotes.pagesCount} পৃষ্ঠা নোট
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <HelpCircle className="w-3.5 h-3.5 text-[#1D4ED8]" />
                            {lesson.mcqQuestions.length} MCQ ·{' '}
                            {lesson.practiceQuestions.length} প্রশ্ন
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onEditLessonVideo(lesson.id)}
                            className="px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-[#EBF4FF] hover:bg-[#DBEAFE] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            ভিডিও সেট করুন
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenLesson(lesson.id)}
                            className="px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-white hover:bg-slate-50 border border-slate-200 rounded-lg inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <span>খুলুন</span>
                            <ExternalLink className="w-3 h-3 text-[#1D4ED8]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
