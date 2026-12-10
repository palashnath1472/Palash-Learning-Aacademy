import React from 'react';
import { ShieldAlert, Database, KeyRound } from 'lucide-react';

export const SupabaseSetupNotice: React.FC = () => {
  return (
    <div className="rounded-xl border border-[#BFDBFE] bg-[#F4F9FF] p-5 sm:p-6 space-y-4">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
          <ShieldAlert className="w-5 h-5" />
        </span>
        <div>
          <h3 className="text-base font-bold text-[#0B1F3A]">
            Supabase Authentication কনফিগারেশন প্রয়োজন
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            এই শিক্ষার্থী পোর্টালটি বাস্তব ও নিরাপদ Supabase Authentication-এর সাথে সংযুক্ত হওয়ার জন্য প্রস্তুত।
            বর্তমানে পরিবেশ ভেরিয়েবল যুক্ত না থাকায় নিরাপত্তা বজায় রাখতে লগইন ও রেজিস্ট্রেশন নিষ্ক্রিয় রয়েছে (কোনো ভুয়া লগইন ব্যবহার করা হয়নি)।
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        <div className="p-4 rounded-lg bg-white border border-slate-200 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B1F3A]">
            <KeyRound className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>১. পাবলিক এনভায়রনমেন্ট ভেরিয়েবল</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            প্রজেক্টের এনভায়রনমেন্টে শুধুমাত্র পাবলিক <code className="font-[var(--font-mono)] text-[#0B1F3A]">VITE_SUPABASE_URL</code> এবং{' '}
            <code className="font-[var(--font-mono)] text-[#0B1F3A]">VITE_SUPABASE_ANON_KEY</code> যুক্ত করুন (কখনোই <code className="font-[var(--font-mono)]">service_role</code> key ফ্রন্টএন্ডে রাখবেন না)।
          </p>
        </div>

        <div className="p-4 rounded-lg bg-white border border-slate-200 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B1F3A]">
            <Database className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>২. ডাটাবেস স্কিমা ও RLS সেটআপ</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Supabase SQL Editor-এ <code className="font-[var(--font-mono)] text-[#0B1F3A]">supabase/schema.sql</code> রান করে{' '}
            <code className="font-[var(--font-mono)]">profiles</code>, <code className="font-[var(--font-mono)]">enrollments</code>,{' '}
            <code className="font-[var(--font-mono)]">lesson_progress</code> ও <code className="font-[var(--font-mono)]">quiz_results</code> টেবিল চালু করুন।
          </p>
        </div>
      </div>
    </div>
  );
};
