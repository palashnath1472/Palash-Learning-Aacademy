import React, { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { SITE_ASSETS } from '../data/educationalContent';

interface HeroSectionProps {
  onExploreCourses: () => void;
  onExploreNotes: () => void;
}

const ACADEMIC_PILLARS = [
  {
    code: '01',
    title: 'জাতীয় পাঠ্যক্রমভিত্তিক',
    detail: 'SSC, HSC ও স্নাতক পর্যায়ের বোর্ড সিলেবাস অনুসারে সাজানো',
  },
  {
    code: '02',
    title: 'বাস্তব উদাহরণ ও অনুশীলন',
    detail: 'মুখস্থ নয়—যুক্তি, সূত্র ও বোর্ড প্রশ্নের সমাধানসহ ব্যাখ্যা',
  },
  {
    code: '03',
    title: 'ইন্টারেক্টিভ কনসেপ্ট ল্যাব',
    detail: 'সংখ্যা রূপান্তর, জাবেদা ও অর্থের সময়মূল্য হাতে-কলমে যাচাই',
  },
  {
    code: '04',
    title: 'সবার জন্য উন্মুক্ত শিক্ষা',
    detail: 'কোনো ফি বা রেজিস্ট্রেশন ছাড়াই যেকোনো সময় পড়াশোনার সুযোগ',
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreCourses,
  onExploreNotes,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="home"
      className="relative bg-gradient-to-b from-[#F4F9FF] via-white to-[#F8FAFC] border-b border-slate-200/80"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 lg:pt-16 lg:pb-16">
        {/* 2-Column Hero Split with balanced height */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Headline & Primary CTA */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-[#1D4ED8] tracking-normal mb-4">
              বাংলাদেশের শিক্ষার্থীদের জন্য উন্মুক্ত শিক্ষামঞ্চ · SSC, HSC ও স্নাতক
            </p>

            <h1 className="text-[clamp(2.15rem,4.1vw,3.45rem)] font-bold leading-[1.22] tracking-tight text-[#0B1F3A] mb-5">
              শিখুন নিজের গতিতে, এগিয়ে যান আত্মবিশ্বাসে।
            </h1>

            <p className="text-base sm:text-[17px] leading-[1.7] text-slate-600 max-w-[54ch] mb-8">
              ICT, হিসাববিজ্ঞান এবং ফিন্যান্স—এই তিনটি গুরুত্বপূর্ণ বিষয়ের জটিল অধ্যায়গুলো
              এখানে সহজ বাংলায়, বোর্ড পরীক্ষার উপযোগী উদাহরণ ও সুবিন্যস্ত লেকচার নোটসহ সাজানো হয়েছে।
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreCourses}
                className="inline-flex items-center justify-center gap-2.5 min-h-[44px] px-6 py-3 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg shadow-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>কোর্সসমূহ দেখুন</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onExploreNotes}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 text-sm font-semibold text-[#0B1F3A] bg-white hover:bg-[#EBF4FF] border border-slate-300 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#1D4ED8]" />
                <span>লেকচার নোট পড়ুন</span>
              </button>
            </div>
          </div>

          {/* Right Column: Academic Focal Visual */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative flex-1 min-h-[280px] sm:min-h-[340px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-[#0B1F3A] shadow-sm">
              {!imgError ? (
                <img
                  src={SITE_ASSETS.heroImage}
                  alt="শিক্ষার্থীদের পড়াশোনার টেবিল — হিসাববিজ্ঞান লেজার খাতা ও আইসিটি ল্যাপটপ"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover lg:h-full"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#0B1F3A] via-[#13315C] to-[#1E4278] text-white text-center">
                  <BookOpen className="w-12 h-12 text-[#93C5FD] mb-3" />
                  <p className="text-lg font-semibold">Palash Learning Academy</p>
                  <p className="text-sm text-sky-200 mt-1">সুবিন্যস্ত পাঠ্যক্রম ও একাডেমিক রিসোর্স</p>
                </div>
              )}

              {/* Subtle bottom scrim caption inside image frame */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071426]/90 via-[#071426]/55 to-transparent px-5 pt-10 pb-4">
                <p className="text-xs sm:text-sm font-medium text-sky-100">
                  ICT · হিসাববিজ্ঞান · ফিন্যান্স — সম্পূর্ণ অধ্যায়ভিত্তিক নির্দেশিকা
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Academic Pillars Strip below the Hero Split */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ACADEMIC_PILLARS.map((pillar) => (
            <div key={pillar.code} className="flex flex-col">
              <span className="font-[var(--font-mono)] text-xs font-semibold text-[#1D4ED8] tabular-nums mb-1.5">
                {pillar.code}
              </span>
              <h2 className="text-sm font-bold text-[#0B1F3A] mb-1">
                {pillar.title}
              </h2>
              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
