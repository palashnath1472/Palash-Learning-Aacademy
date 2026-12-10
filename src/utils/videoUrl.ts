export type ParsedVideoSource =
  | {
      status: 'missing';
      reason: string;
    }
  | {
      status: 'invalid';
      rawUrl: string;
      reason: string;
    }
  | {
      status: 'youtube';
      videoId: string;
      embedUrl: string;
      watchUrl: string;
    }
  | {
      status: 'mp4';
      streamUrl: string;
    };

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const DIRECT_VIDEO_EXT_REGEX = /\.(mp4|m4v|webm|ogg)$/i;

const BENGALI_TO_ASCII_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

/**
 * Converts Bengali or ASCII mm:ss / hh:mm:ss timestamp strings (e.g. '০৫:৩০')
 * into total seconds for player seeking.
 */
export function parseTimestampToSeconds(timeLabel?: string | null): number {
  if (!timeLabel) return 0;
  const ascii = timeLabel
    .trim()
    .replace(/[০-৯]/g, (digit) => BENGALI_TO_ASCII_DIGITS[digit] ?? digit);

  const parts = ascii.split(':').map((part) => Number.parseInt(part, 10));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return 0;

  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
}

function extractYouTubeId(parsed: URL): string | null {
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  if (host === 'youtu.be') {
    const candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
  }

  const isYouTubeHost =
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtube-nocookie.com';

  if (!isYouTubeHost) {
    return null;
  }

  // Standard watch?v=VIDEO_ID
  const vParam = parsed.searchParams.get('v');
  if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
    return vParam;
  }

  // /embed/VIDEO_ID, /shorts/VIDEO_ID, /live/VIDEO_ID, /v/VIDEO_ID
  const segments = parsed.pathname.split('/').filter(Boolean);
  if (
    segments.length >= 2 &&
    ['embed', 'shorts', 'live', 'v'].includes(segments[0].toLowerCase())
  ) {
    const candidate = segments[1];
    return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
  }

  return null;
}

function isYouTubeDomain(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^www\./, '');
  return (
    host === 'youtu.be' ||
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtube-nocookie.com'
  );
}

/**
 * Validates and normalizes lesson video URLs into safe playable formats:
 * - YouTube watch / share / shorts / live / embed URLs -> YouTube embed player URL
 * - Direct MP4 (and HTML5 webm/ogg/m4v) URLs -> HTML5 video stream URL
 * - Empty or invalid URLs -> structured missing/invalid status with clear message
 */
export function parseVideoUrl(
  rawUrl: string | null | undefined,
  startSeconds = 0
): ParsedVideoSource {
  const trimmed = (rawUrl ?? '').trim();
  if (!trimmed) {
    return {
      status: 'missing',
      reason:
        'এই লেসনের ভিডিও URL এখনো যুক্ত করা হয়নি। নিচের লেকচার সেগমেন্ট সারসংক্ষেপ এবং PDF স্টাডি নোট থেকে পড়া চালিয়ে যেতে পারেন।',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      status: 'invalid',
      rawUrl: trimmed,
      reason:
        'ভিডিও URL-টির ফরম্যাট সঠিক নয়। অনুগ্রহ করে একটি বৈধ YouTube লিংক, YouTube Embed লিংক অথবা সরাসরি MP4 ভিডিও লিংক ব্যবহার করুন।',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      status: 'invalid',
      rawUrl: trimmed,
      reason:
        'শুধুমাত্র http:// বা https:// প্রোটোকলযুক্ত ভিডিও লিংক সমর্থিত।',
    };
  }

  if (isYouTubeDomain(parsed.hostname)) {
    const videoId = extractYouTubeId(parsed);
    if (!videoId) {
      return {
        status: 'invalid',
        rawUrl: trimmed,
        reason:
          'YouTube লিংক থেকে সঠিক ভিডিও আইডি পাওয়া যায়নি। অনুগ্রহ করে সম্পূর্ণ YouTube ভিডিও বা Embed URL যাচাই করুন।',
      };
    }

    const embedParams = new URLSearchParams({
      rel: '0',
      modestbranding: '1',
      playsinline: '1',
    });

    const safeStart = Math.max(0, Math.floor(startSeconds));
    if (safeStart > 0) {
      embedParams.set('start', String(safeStart));
    }

    return {
      status: 'youtube',
      videoId,
      embedUrl: `https://www.youtube.com/embed/${videoId}?${embedParams.toString()}`,
      watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    };
  }

  if (DIRECT_VIDEO_EXT_REGEX.test(parsed.pathname)) {
    return {
      status: 'mp4',
      streamUrl: parsed.toString(),
    };
  }

  return {
    status: 'invalid',
    rawUrl: trimmed,
    reason:
      'অসমর্থিত ভিডিও ফরম্যাট বা লিংক। শুধুমাত্র YouTube URL, YouTube Embed URL অথবা সরাসরি MP4 (.mp4) ভিডিও URL প্লে করা যাবে।',
  };
}
