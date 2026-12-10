import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  PlayCircle,
  Loader2,
  ArrowRight,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLessonProgress } from '../context/LessonProgressContext';
import { useLessonVideos } from '../context/LessonVideosContext';
import { LessonItem } from '../data/educationalContent';
import { VideoPlayer } from './video/VideoPlayer';

interface LessonModalProps {
  lesson: LessonItem | null;
  onClose: () => void;
  onOpenFullLesson?: (lessonId: string) => void;
  onGoToLogin?: () => void;
}

export const LessonModal: React.FC<LessonModalProps> = ({
  lesson,
  onClose,
  onOpenFullLesson,
  onGoToLogin,
}) => {
  const { user, role } = useAuth();
  const { isLessonCompleted, markLessonComplete, savingLessonId } =
    useLessonProgress();
  const { getVideoUrl } = useLessonVideos();
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [completionMessage, setCompletionMessage] = useState<{
    type: 'success' | 'error' | 'auth';
    text: string;
  } | null>(null);

  useEffect(() => {
    setSelectedOption(null);
    setCompletionMessage(null);
  }, [lesson?.id]);

  useEffect(() => {
    if (!lesson) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lesson, onClose]);

  if (!lesson) return null;

  const isCorrect = selectedOption === lesson.practice.correctIndex;
  const targetLessonId = lesson.lmsLessonId ?? lesson.id;
  const isStudent = Boolean(user && role !== 'admin');
  const completed = isStudent && isLessonCompleted(targetLessonId);
  const isSaving = savingLessonId === targetLessonId;

  const handleMarkComplete = async () => {
    if (!user) {
      setCompletionMessage({
        type: 'auth',
        text: 'পাঠ সম্পন্ন সংরক্ষণ করতে শিক্ষার্থী অ্যাকাউন্টে লগইন করুন।',
      });
      return;
    }
    if (role === 'admin') {
      setCompletionMessage({
        type: 'error',
        text: 'অ্যাডমিন অ্যাকাউন্ট থেকে শিক্ষার্থী অগ্রগতি সংরক্ষণ করা যায় না।',
      });
      return;
    }
    setCompletionMessage(null);
    const res = await markLessonComplete(targetLessonId, lesson.subject);
    if (res.success) {
      setCompletionMessage({
        type: 'success',
        text: 'পাঠ সম্পন্ন হয়েছে! আপনার অগ্রগতি সংরক্ষিত হয়েছে।',
      });
    } else {
      setCompletionMessage({
        type: 'error',
        text: res.errorMessage ?? 'অগ্রগতি সংরক্ষণ করা যায়নি।',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071426]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-xl border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
              <span className="font-semibold text-[#1D4ED8]">{lesson.subject}</span>
              <span aria-hidden="true">·</span>
              <span>{lesson.chapterLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{lesson.readTime}</span>
            </div>
            <h2
              id="lesson-modal-title"
              className="text-lg sm:text-xl font-bold text-[#0B1F3A] mt-1 leading-snug"
            >
              {lesson.title}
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

        {/* Lesson Content */}
        <div className="p-6 space-y-7">
          {/* Video Lesson Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0B1F3A]">
              <PlayCircle className="w-4 h-4 text-[#1D4ED8]" />
              <span>ভিডিও লেসন প্লেয়ার</span>
            </div>
            <VideoPlayer
              videoUrl={getVideoUrl(
                lesson.lmsLessonId ?? lesson.id,
                lesson.videoUrl
              )}
              title={lesson.title}
              subtitle={`${lesson.subject} · ${lesson.chapterLabel}`}
              duration={lesson.readTime}
            />
          </div>

          {/* Learning Objectives */}
          <div className="p-4 sm:p-5 rounded-lg bg-[#F4F9FF] border border-slate-200">
            <h3 className="text-sm font-bold text-[#0B1F3A] mb-2.5">
              এই পাঠ শেষে যা শিখবেন
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {lesson.objectives.map((obj) => (
                <li key={obj} className="flex items-start gap-2">
                  <span className="text-[#1D4ED8] font-bold" aria-hidden="true">
                    •
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Main Explanatory Sections */}
          <div className="space-y-5">
            {lesson.sections.map((section) => (
              <div key={section.heading} className="space-y-2.5">
                <h3 className="text-base font-bold text-[#0B1F3A]">{section.heading}</h3>
                <p className="text-sm sm:text-[15px] leading-[1.8] text-slate-700">
                  {section.body}
                </p>
                {section.formulaOrCode && (
                  <div className="p-3.5 rounded-lg bg-[#0B1F3A] text-sky-100 font-[var(--font-mono)] text-xs sm:text-sm overflow-x-auto tabular-nums">
                    {section.formulaOrCode}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Worked Board Example */}
          <div className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3">
            <p className="text-xs font-semibold text-[#1D4ED8]">
              সমাধানকৃত গাণিতিক উদাহরণ
            </p>
            <h3 className="text-sm sm:text-base font-bold text-[#0B1F3A]">
              সমস্যা: {lesson.workedExample.problem}
            </h3>
            <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
              {lesson.workedExample.solutionSteps.map((step) => (
                <li key={step} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
            <div className="pt-3 border-t border-slate-200 text-sm font-bold text-[#0B1F3A] tabular-nums">
              ফলাফল: {lesson.workedExample.finalAnswer}
            </div>
          </div>

          {/* Self-Check MCQ */}
          <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#1D4ED8] mb-1">
                নিজেকে যাচাই করুন · অনুশীলন প্রশ্ন
              </p>
              <h3 className="text-sm sm:text-base font-bold text-[#0B1F3A]">
                {lesson.practice.question}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {lesson.practice.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const isOptionCorrect = idx === lesson.practice.correctIndex;
                let btnStyle =
                  'border-slate-200 bg-[#F8FAFC] text-[#0B1F3A] hover:border-[#93C5FD]';

                if (selectedOption !== null) {
                  if (isOptionCorrect) {
                    btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                  } else if (isSelected) {
                    btnStyle = 'border-red-400 bg-red-50 text-red-900';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelectedOption(idx)}
                    className={`min-h-[44px] px-4 py-2.5 text-left text-sm rounded-lg border transition-colors cursor-pointer ${btnStyle}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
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
                    {isCorrect ? 'সঠিক উত্তর! ' : 'আবার চেষ্টা করুন — '}
                  </span>
                  <span>{lesson.practice.explanation}</span>
                </div>
              </div>
            )}
          </div>

          {/* Lesson Progress & Full Page Footer */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            {completionMessage && (
              <div
                role="status"
                className={`p-3 rounded-lg border text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 ${
                  completionMessage.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : completionMessage.type === 'auth'
                      ? 'bg-[#EBF4FF] border-[#BFDBFE] text-[#0B1F3A]'
                      : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                <span>{completionMessage.text}</span>
                {completionMessage.type === 'auth' && onGoToLogin && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToLogin();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>শিক্ষার্থী লগইন</span>
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              {role !== 'admin' && lesson.lmsLessonId && (
                completed ? (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold bg-emerald-50 border border-emerald-300 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>পাঠ সম্পন্ন হয়েছে</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleMarkComplete}
                    disabled={isSaving}
                    className="min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>{isSaving ? 'সংরক্ষণ হচ্ছে...' : 'পাঠ সম্পন্ন করুন'}</span>
                  </button>
                )
              )}

              {lesson.lmsLessonId && onOpenFullLesson && (
                <button
                  type="button"
                  onClick={() => {
                    const id = lesson.lmsLessonId!;
                    onClose();
                    onOpenFullLesson(id);
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 inline-flex items-center gap-1.5 cursor-pointer ml-auto"
                >
                  <span>সম্পূর্ণ লেসন পেজ খুলুন</span>
                  <ArrowRight className="w-4 h-4 text-[#1D4ED8]" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
