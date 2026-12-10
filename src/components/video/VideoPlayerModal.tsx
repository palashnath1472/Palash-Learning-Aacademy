import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock, PlayCircle, X } from 'lucide-react';
import { VideoTimestamp } from '../../types/lms';
import { parseTimestampToSeconds } from '../../utils/videoUrl';
import { VideoPlayer } from './VideoPlayer';

interface VideoPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  duration?: string;
  instructorName?: string;
  videoUrl: string | null | undefined;
  lectureSummary?: string;
  timestamps?: VideoTimestamp[];
  onOpenFullLesson?: () => void;
  fullLessonButtonLabel?: string;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  duration,
  instructorName,
  videoUrl,
  lectureSummary,
  timestamps = [],
  onOpenFullLesson,
  fullLessonButtonLabel = 'সম্পূর্ণ লেসন ও নোট খুলুন',
}) => {
  const [activeTimestampIdx, setActiveTimestampIdx] = useState<number>(0);

  useEffect(() => {
    setActiveTimestampIdx(0);
  }, [title, videoUrl, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeTimestamp = timestamps[activeTimestampIdx];
  const startSeconds = parseTimestampToSeconds(activeTimestamp?.time);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#071426]/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92dvh] overflow-y-auto bg-white rounded-xl border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {subtitle && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#1D4ED8] font-semibold">
                <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{subtitle}</span>
                {duration && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-slate-500 font-normal tabular-nums">
                      <Clock className="w-3 h-3" />
                      {duration}
                    </span>
                  </>
                )}
              </div>
            )}
            <h2
              id="video-modal-title"
              className="text-base sm:text-lg font-bold text-[#0B1F3A] mt-0.5 leading-snug"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ভিডিও প্লেয়ার বন্ধ করুন"
            className="w-11 h-11 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-[#0B1F3A] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Body */}
        <div className="p-4 sm:p-6 space-y-5">
          <VideoPlayer
            videoUrl={videoUrl}
            title={title}
            subtitle={subtitle}
            duration={duration}
            instructorName={instructorName}
            startSeconds={startSeconds}
            activeSegmentTopic={activeTimestamp?.topic}
            activeSegmentNote={activeTimestamp?.note}
            activeSegmentTime={activeTimestamp?.time}
            onFallbackAction={
              onOpenFullLesson
                ? () => {
                    onClose();
                    onOpenFullLesson();
                  }
                : undefined
            }
            fallbackActionLabel={onOpenFullLesson ? fullLessonButtonLabel : undefined}
          />

          {lectureSummary && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {lectureSummary}
            </p>
          )}

          {timestamps.length > 0 && (
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#0B1F3A] mb-2.5">
                ভিডিওর মূল অংশসমূহ (ক্লিক করে সেগমেন্ট দেখুন)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {timestamps.map((ts, idx) => {
                  const isActive = idx === activeTimestampIdx;
                  return (
                    <button
                      key={ts.time}
                      type="button"
                      onClick={() => setActiveTimestampIdx(idx)}
                      className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#EBF4FF] border-[#1D4ED8]'
                          : 'bg-[#F8FAFC] border-slate-200 hover:bg-white'
                      }`}
                    >
                      <div className="font-[var(--font-mono)] text-xs font-semibold text-[#1D4ED8] tabular-nums">
                        {ts.time}
                      </div>
                      <div className="text-xs font-bold text-[#0B1F3A] mt-0.5">
                        {ts.topic}
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">{ts.note}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {onOpenFullLesson && (
            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullLesson();
                }}
                className="min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>{fullLessonButtonLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
