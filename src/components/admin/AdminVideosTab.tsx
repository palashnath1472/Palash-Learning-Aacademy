import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  ExternalLink,
  Film,
  PlayCircle,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { useLessonVideos } from '../../context/LessonVideosContext';
import { courseRepository } from '../../services/courseRepository';
import { LessonEntity, SubjectCode } from '../../types/lms';
import { parseVideoUrl } from '../../utils/videoUrl';
import { VideoPlayerModal } from '../video/VideoPlayerModal';

interface AdminVideosTabProps {
  onOpenLesson: (lessonId: string) => void;
  initialSearchLessonId?: string;
}

type StatusFilter = 'ALL' | 'WITH_VIDEO' | 'NO_VIDEO';

export const AdminVideosTab: React.FC<AdminVideosTabProps> = ({
  onOpenLesson,
  initialSearchLessonId = '',
}) => {
  const {
    videosByLessonId,
    updatedAtByLessonId,
    schemaMissing,
    loadError,
    getVideoUrl,
    saveLessonVideoUrl,
    removeLessonVideoUrl,
  } = useLessonVideos();

  const [subjectFilter, setSubjectFilter] = useState<'ALL' | SubjectCode>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState(initialSearchLessonId);
  const [draftUrls, setDraftUrls] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [lessonFeedback, setLessonFeedback] = useState<
    Record<string, { type: 'success' | 'error'; message: string }>
  >({});
  const [previewLesson, setPreviewLesson] = useState<{
    lesson: LessonEntity;
    url: string;
  } | null>(null);

  useEffect(() => {
    if (initialSearchLessonId) {
      setSearchQuery(initialSearchLessonId);
      setSubjectFilter('ALL');
      setStatusFilter('ALL');
    }
  }, [initialSearchLessonId]);

  const allSubjects = useMemo(() => courseRepository.getAllSubjects(), []);
  const allLessons = useMemo(
    () =>
      allSubjects.flatMap((subj) =>
        courseRepository.getLessonsBySubject(subj.id)
      ),
    [allSubjects]
  );

  useEffect(() => {
    setDraftUrls((prev) => {
      const next: Record<string, string> = {};
      for (const lesson of allLessons) {
        const persisted = getVideoUrl(lesson.id, lesson.videoSection.videoUrl) ?? '';
        next[lesson.id] =
          prev[lesson.id] !== undefined && savingId === lesson.id
            ? prev[lesson.id]
            : persisted;
      }
      return next;
    });
  }, [allLessons, videosByLessonId, getVideoUrl, savingId]);

  const totalWithVideo = useMemo(
    () =>
      allLessons.filter((lesson) =>
        Boolean(getVideoUrl(lesson.id, lesson.videoSection.videoUrl))
      ).length,
    [allLessons, getVideoUrl]
  );

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLessons.filter((lesson) => {
      if (subjectFilter !== 'ALL' && lesson.subjectId !== subjectFilter) {
        return false;
      }
      const savedUrl = getVideoUrl(lesson.id, lesson.videoSection.videoUrl);
      if (statusFilter === 'WITH_VIDEO' && !savedUrl) return false;
      if (statusFilter === 'NO_VIDEO' && savedUrl) return false;

      if (!q) return true;
      const chapter = courseRepository.getChapterById(lesson.chapterId);
      return (
        lesson.title.toLowerCase().includes(q) ||
        lesson.id.toLowerCase().includes(q) ||
        lesson.subjectId.toLowerCase().includes(q) ||
        Boolean(chapter?.title.toLowerCase().includes(q))
      );
    });
  }, [allLessons, subjectFilter, statusFilter, searchQuery, getVideoUrl]);

  const handleSave = async (lesson: LessonEntity) => {
    const draft = (draftUrls[lesson.id] ?? '').trim();
    setSavingId(lesson.id);
    setLessonFeedback((prev) => {
      const copy = { ...prev };
      delete copy[lesson.id];
      return copy;
    });

    const res = await saveLessonVideoUrl(lesson.id, lesson.subjectId, draft);
    setSavingId(null);

    if (res.success) {
      setLessonFeedback((prev) => ({
        ...prev,
        [lesson.id]: {
          type: 'success',
          message: 'ভিডিও URL Supabase ডাটাবেসে সফলভাবে সংরক্ষিত হয়েছে।',
        },
      }));
    } else {
      setLessonFeedback((prev) => ({
        ...prev,
        [lesson.id]: {
          type: 'error',
          message: res.errorMessage ?? 'ভিডিও URL সংরক্ষণ করা যায়নি।',
        },
      }));
    }
  };

  const handleRemove = async (lesson: LessonEntity) => {
    setRemovingId(lesson.id);
    setLessonFeedback((prev) => {
      const copy = { ...prev };
      delete copy[lesson.id];
      return copy;
    });

    const res = await removeLessonVideoUrl(lesson.id);
    setRemovingId(null);

    if (res.success) {
      setDraftUrls((prev) => ({ ...prev, [lesson.id]: '' }));
      setLessonFeedback((prev) => ({
        ...prev,
        [lesson.id]: {
          type: 'success',
          message: 'ভিডিও URL সফলভাবে মুছে ফেলা হয়েছে।',
        },
      }));
    } else {
      setLessonFeedback((prev) => ({
        ...prev,
        [lesson.id]: {
          type: 'error',
          message: res.errorMessage ?? 'ভিডিও URL মুছতে সমস্যা হয়েছে।',
        },
      }));
    }
  };

  return (
    <div className="space-y-6">
      {(schemaMissing || loadError) && (
        <div
          role="alert"
          className="p-4 sm:p-5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3"
        >
          <Database className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
          <div className="space-y-1 text-xs sm:text-sm">
            <p className="font-bold">
              {schemaMissing
                ? 'Supabase-এ lesson_videos টেবিল মাইগ্রেশন প্রয়োজন'
                : 'ডাটাবেস লোড ত্রুটি'}
            </p>
            <p className="leading-relaxed">
              {loadError ??
                'Supabase Dashboard -> SQL Editor-এ supabase/admin_video_migration.sql রান করুন।'}
            </p>
          </div>
        </div>
      )}

      {/* Supported Formats & Summary Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Film className="w-5 h-5 text-[#1D4ED8] mt-0.5 shrink-0" />
          <div className="text-xs sm:text-sm text-[#0B1F3A] leading-relaxed">
            <span className="font-bold">সমর্থিত ভিডিও ফরম্যাট:</span>{' '}
            <span className="text-slate-600">
              YouTube Watch (<code className="font-[var(--font-mono)]">youtube.com/watch?v=...</code>),
              YouTube Share/Embed, অথবা সরাসরি MP4 (<code className="font-[var(--font-mono)]">.mp4</code>)।
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold tabular-nums shrink-0 text-slate-600">
          <span>মোট: {allLessons.length}</span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-700">যুক্ত: {totalWithVideo}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#1D4ED8]">
            বাকি: {Math.max(0, allLessons.length - totalWithVideo)}
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="লেসনের নাম, অধ্যায় বা আইডি দিয়ে খুঁজুন..."
            aria-label="লেসন খুঁজুন"
            className="w-full min-h-[42px] pl-10 pr-4 py-2 text-sm bg-[#F8FAFC] border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F1F5F9] rounded-lg">
            {(['ALL', 'ICT', 'Accounting', 'Finance'] as const).map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSubjectFilter(subj)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  subjectFilter === subj
                    ? 'bg-white text-[#0B1F3A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                {subj === 'ALL' ? 'সব বিষয়' : subj}
              </button>
            ))}
          </div>

          <select
            aria-label="ভিডিও স্ট্যাটাস ফিল্টার"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-[#F8FAFC] border border-slate-300 rounded-lg text-[#0B1F3A] focus:border-[#1D4ED8] focus:outline-none"
          >
            <option value="ALL">সকল লেসন</option>
            <option value="WITH_VIDEO">ভিডিও যুক্ত আছে</option>
            <option value="NO_VIDEO">ভিডিও নেই</option>
          </select>
        </div>
      </div>

      {/* Lessons List */}
      <div className="space-y-4">
        {filteredLessons.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3">
            <p className="text-sm text-slate-600">
              আপনার ফিল্টার অনুযায়ী কোনো লেসন পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSubjectFilter('ALL');
                setStatusFilter('ALL');
              }}
              className="px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-[#F4F9FF] border border-slate-200 rounded-lg hover:bg-[#EBF4FF] cursor-pointer"
            >
              ফিল্টার রিসেট করুন
            </button>
          </div>
        ) : (
          filteredLessons.map((lesson) => {
            const chapter = courseRepository.getChapterById(lesson.chapterId);
            const savedUrl = getVideoUrl(lesson.id, lesson.videoSection.videoUrl);
            const draftUrl = draftUrls[lesson.id] ?? '';
            const draftParsed = draftUrl.trim() ? parseVideoUrl(draftUrl) : null;
            const feedback = lessonFeedback[lesson.id];
            const isSaving = savingId === lesson.id;
            const isRemoving = removingId === lesson.id;
            const updatedAt = updatedAtByLessonId[lesson.id];

            return (
              <article
                key={lesson.id}
                className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                      <span className="font-[var(--font-mono)] font-semibold text-[#1D4ED8]">
                        {lesson.subjectId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        অধ্যায় {chapter?.chapterNumber ?? ''} ({chapter?.title ?? ''})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>লেসন {lesson.lessonNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-[var(--font-mono)] text-slate-400">
                        {lesson.id}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-[#0B1F3A]">
                      {lesson.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-xs font-semibold ${
                        savedUrl ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {savedUrl ? 'ভিডিও সংযুক্ত' : 'ভিডিও অনুপস্থিত'}
                    </span>

                    <button
                      type="button"
                      onClick={() => onOpenLesson(lesson.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 text-xs font-semibold text-[#0B1F3A] whitespace-nowrap cursor-pointer"
                    >
                      <span>লেসন পেজ</span>
                      <ExternalLink className="w-3 h-3 text-[#1D4ED8]" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                  <div className="lg:col-span-7 space-y-1.5">
                    <label
                      htmlFor={`video-url-${lesson.id}`}
                      className="block text-xs font-semibold text-[#0B1F3A]"
                    >
                      ভিডিও URL (YouTube / YouTube Embed / MP4)
                    </label>
                    <input
                      id={`video-url-${lesson.id}`}
                      type="url"
                      value={draftUrl}
                      onChange={(e) =>
                        setDraftUrls((prev) => ({
                          ...prev,
                          [lesson.id]: e.target.value,
                        }))
                      }
                      placeholder="https://www.youtube.com/watch?v=... অথবা https://.../lecture.mp4"
                      className="w-full min-h-[42px] px-3.5 py-2 text-xs sm:text-sm font-[var(--font-mono)] bg-[#F8FAFC] border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:bg-white focus:outline-none text-[#0B1F3A]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      {draftParsed ? (
                        draftParsed.status === 'youtube' ? (
                          <span className="text-emerald-700 font-medium">
                            শনাক্তকৃত ফরম্যাট: YouTube ভিডিও (Embed প্লেয়ার)
                          </span>
                        ) : draftParsed.status === 'mp4' ? (
                          <span className="text-emerald-700 font-medium">
                            শনাক্তকৃত ফরম্যাট: সরাসরি MP4 ভিডিও (HTML5 প্লেয়ার)
                          </span>
                        ) : (
                          <span className="text-red-700 font-medium">
                            অবৈধ URL: শুধুমাত্র YouTube, YouTube Embed অথবা MP4 লিংক ব্যবহার করুন
                          </span>
                        )
                      ) : (
                        <span className="text-slate-500">
                          ভিডিও যুক্ত করতে বৈধ লিংক দিন।
                        </span>
                      )}

                      {updatedAt && (
                        <span className="text-slate-400 tabular-nums">
                          সর্বশেষ আপডেট:{' '}
                          {new Date(updatedAt).toLocaleDateString('bn-BD')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-5 lg:pt-5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSave(lesson)}
                      disabled={isSaving || isRemoving}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Save className="w-4 h-4" />
                      <span>
                        {isSaving
                          ? 'সংরক্ষণ হচ্ছে...'
                          : savedUrl
                            ? 'আপডেট করুন'
                            : 'সংরক্ষণ করুন'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setPreviewLesson({
                          lesson,
                          url: draftUrl.trim() || savedUrl || '',
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0B1F3A] bg-[#EBF4FF] hover:bg-[#DBEAFE] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <PlayCircle className="w-4 h-4 text-[#1D4ED8]" />
                      <span>প্রিভিউ</span>
                    </button>

                    {savedUrl && (
                      <button
                        type="button"
                        onClick={() => handleRemove(lesson)}
                        disabled={isSaving || isRemoving}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 text-xs sm:text-sm font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>{isRemoving ? 'মুছছে...' : 'মুছে ফেলুন'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {feedback && (
                  <div
                    role={feedback.type === 'error' ? 'alert' : 'status'}
                    className={`p-3 rounded-lg text-xs sm:text-sm flex items-start gap-2 ${
                      feedback.type === 'success'
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border border-red-200 text-red-900'
                    }`}
                  >
                    {feedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
                    )}
                    <span>{feedback.message}</span>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      <VideoPlayerModal
        isOpen={Boolean(previewLesson)}
        onClose={() => setPreviewLesson(null)}
        title={previewLesson?.lesson.videoSection.title ?? ''}
        subtitle={
          previewLesson
            ? `${previewLesson.lesson.subjectId} · লেসন ${previewLesson.lesson.lessonNumber} (অ্যাডমিন প্রিভিউ)`
            : undefined
        }
        duration={previewLesson?.lesson.videoSection.duration}
        videoUrl={previewLesson?.url || null}
        lectureSummary={previewLesson?.lesson.videoSection.lectureSummary}
        timestamps={previewLesson?.lesson.videoSection.timestamps}
      />
    </div>
  );
};
