import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Loader2,
  PlayCircle,
  RefreshCw,
  VideoOff,
} from 'lucide-react';
import { parseVideoUrl } from '../../utils/videoUrl';

interface VideoPlayerProps {
  videoUrl: string | null | undefined;
  title: string;
  subtitle?: string;
  duration?: string;
  instructorName?: string;
  startSeconds?: number;
  activeSegmentTopic?: string;
  activeSegmentNote?: string;
  activeSegmentTime?: string;
  onFallbackAction?: () => void;
  fallbackActionLabel?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl,
  title,
  subtitle,
  duration,
  instructorName,
  startSeconds = 0,
  activeSegmentTopic,
  activeSegmentNote,
  activeSegmentTime,
  onFallbackAction,
  fallbackActionLabel,
}) => {
  const parsed = useMemo(
    () => parseVideoUrl(videoUrl, startSeconds),
    [videoUrl, startSeconds]
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(
    parsed.status === 'youtube' || parsed.status === 'mp4'
  );
  const [hasError, setHasError] = useState<boolean>(false);
  const [errorDetail, setErrorDetail] = useState<string>('');
  const [retryCount, setRetryCount] = useState<number>(0);

  useEffect(() => {
    setHasError(false);
    setErrorDetail('');
    setIsLoading(parsed.status === 'youtube' || parsed.status === 'mp4');
  }, [videoUrl, parsed.status, retryCount]);

  // Safety timeout so loading spinner never gets stuck indefinitely on slow mobile networks
  useEffect(() => {
    if (!isLoading) return;
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [isLoading, retryCount, parsed.status]);

  // Seek HTML5 video when startSeconds changes
  useEffect(() => {
    if (parsed.status !== 'mp4' || !videoRef.current || startSeconds <= 0) {
      return;
    }
    const el = videoRef.current;
    if (el.readyState >= 1) {
      el.currentTime = startSeconds;
      el.play().catch(() => {
        // Autoplay may be blocked by browser policy; user can press Play manually
      });
    }
  }, [parsed.status, startSeconds]);

  const handleRetry = () => {
    setHasError(false);
    setErrorDetail('');
    setIsLoading(true);
    setRetryCount((prev) => prev + 1);
  };

  // Missing or Invalid Video URL State
  if (parsed.status === 'missing' || parsed.status === 'invalid') {
    const isInvalid = parsed.status === 'invalid';
    return (
      <div className="aspect-video w-full rounded-xl overflow-hidden bg-gradient-to-br from-[#071426] via-[#0B1F3A] to-[#13315C] text-white p-5 sm:p-8 flex flex-col justify-between border border-[#1E4278]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200">
          <span className="font-[var(--font-mono)] truncate">
            {subtitle ?? 'Palash Learning Academy'}
          </span>
          {duration && (
            <span className="font-[var(--font-mono)] tabular-nums shrink-0">
              {activeSegmentTime ? `${activeSegmentTime} / ${duration}` : duration}
            </span>
          )}
        </div>

        <div className="my-auto py-3 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs font-semibold text-amber-200 mb-3">
            {isInvalid ? (
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
            ) : (
              <VideoOff className="w-4 h-4 text-sky-200 shrink-0" />
            )}
            <span>
              {isInvalid
                ? 'ভিডিও URL সঠিক নয় (Invalid Video URL)'
                : 'ভিডিও এখনো যুক্ত করা হয়নি (Video URL Missing)'}
            </span>
          </div>

          <h3 className="text-base sm:text-xl font-bold text-white leading-snug mb-1.5">
            {activeSegmentTopic || title}
          </h3>

          <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
            {parsed.reason}
          </p>

          {activeSegmentNote && !isInvalid && (
            <p className="text-xs text-sky-200/80 mt-2">
              নির্বাচিত অংশ: {activeSegmentNote}
            </p>
          )}

          {onFallbackAction && fallbackActionLabel && (
            <div className="mt-4">
              <button
                type="button"
                onClick={onFallbackAction}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-white hover:bg-[#EBF4FF] rounded-lg transition-colors cursor-pointer"
              >
                <PlayCircle className="w-4 h-4 text-[#1D4ED8]" />
                <span>{fallbackActionLabel}</span>
              </button>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-300">
          <span>{instructorName ? `প্রশিক্ষক: ${instructorName}` : 'Palash Learning Academy'}</span>
          <span>সমর্থিত ফরম্যাট: YouTube · YouTube Embed · MP4</span>
        </div>
      </div>
    );
  }

  // Runtime Playback Error State
  if (hasError) {
    return (
      <div className="aspect-video w-full rounded-xl overflow-hidden bg-[#071426] text-white p-6 flex flex-col items-center justify-center text-center border border-red-400/40 space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-500/20 border border-red-400/40 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6 text-red-300" />
        </div>
        <div className="max-w-md space-y-1.5">
          <h3 className="text-base sm:text-lg font-bold text-white">
            ভিডিও লোড বা প্লে করতে সমস্যা হয়েছে
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {errorDetail ||
              'আপনার ইন্টারনেট সংযোগ পরীক্ষা করুন অথবা নিচের বাটনে ক্লিক করে পুনরায় চেষ্টা করুন।'}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B1F3A] bg-white hover:bg-[#EBF4FF] rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>পুনরায় চেষ্টা করুন</span>
          </button>

          {parsed.status === 'youtube' && (
            <a
              href={parsed.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#13315C] hover:bg-[#1E4278] border border-white/20 rounded-lg transition-colors"
            >
              <span>YouTube-এ খুলুন</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    );
  }

  // Playable Video State (YouTube Embed or Direct MP4 HTML5 Video)
  return (
    <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#071426] border border-slate-200">
      {isLoading && (
        <div
          aria-live="polite"
          className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#071426]/85 text-white gap-2.5 pointer-events-none"
        >
          <Loader2 className="w-7 h-7 text-sky-300 animate-spin" />
          <span className="text-xs sm:text-sm font-medium text-sky-100">
            ভিডিও প্লেয়ার লোড হচ্ছে...
          </span>
        </div>
      )}

      {parsed.status === 'youtube' ? (
        <iframe
          key={`${parsed.embedUrl}-${retryCount}`}
          src={parsed.embedUrl}
          title={title}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onLoad={() => setIsLoading(false)}
          onError={() => {
            setIsLoading(false);
            setHasError(true);
            setErrorDetail('YouTube প্লেয়ার লোড হতে ব্যর্থ হয়েছে।');
          }}
        />
      ) : (
        <video
          ref={videoRef}
          key={`${parsed.streamUrl}-${retryCount}`}
          src={parsed.streamUrl}
          controls
          playsInline
          preload="metadata"
          controlsList="nodownload"
          className="w-full h-full object-contain bg-black"
          onLoadStart={() => setIsLoading(true)}
          onWaiting={() => setIsLoading(true)}
          onLoadedData={() => setIsLoading(false)}
          onCanPlay={() => setIsLoading(false)}
          onError={() => {
            setIsLoading(false);
            setHasError(true);
            setErrorDetail(
              'MP4 ভিডিও ফাইলটি প্লে করা যায়নি। লিংকটি সঠিক ও ব্রাউজার সমর্থিত কি না যাচাই করুন।'
            );
          }}
        >
          আপনার ব্রাউজার HTML5 ভিডিও প্লেব্যাক সমর্থন করে না।
        </video>
      )}
    </div>
  );
};
