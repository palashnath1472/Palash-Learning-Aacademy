import React from 'react';
import { Database, KeyRound, ShieldAlert } from 'lucide-react';

export const FirebaseSetupNotice: React.FC = () => {
  return (
    <div className="rounded-xl border border-[#BFDBFE] bg-[#F4F9FF] p-5 sm:p-6 space-y-4">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
          <ShieldAlert className="w-5 h-5" />
        </span>
        <div>
          <h3 className="text-base font-bold text-[#0B1F3A]">
            Firebase কনফিগারেশন প্রয়োজন
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            এই শিক্ষার্থী ও অ্যাডমিন পোর্টালটি Firebase Authentication ও Cloud Firestore-এর সাথে সংযুক্ত।
            বর্তমানে Firebase কনফিগারেশন ফাইল না পাওয়ায় নিরাপত্তা বজায় রাখতে লগইন নিষ্ক্রিয় রয়েছে।
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        <div className="p-4 rounded-lg bg-white border border-slate-200 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B1F3A]">
            <KeyRound className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>১. Firebase প্রজেক্ট কনফিগ</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            প্রজেক্টের রুটে{' '}
            <code className="font-[var(--font-mono)] text-[#0B1F3A]">
              firebase-applet-config.json
            </code>{' '}
            সঠিক <code className="font-[var(--font-mono)]">projectId</code> এবং{' '}
            <code className="font-[var(--font-mono)]">firestoreDatabaseId</code> সহ যুক্ত করুন।
          </p>
        </div>

        <div className="p-4 rounded-lg bg-white border border-slate-200 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B1F3A]">
            <Database className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>২. Firestore Security Rules</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            <code className="font-[var(--font-mono)] text-[#0B1F3A]">
              firestore.rules
            </code>{' '}
            ডিপ্লয় করে Google Sign-In চালু করুন।
          </p>
        </div>
      </div>
    </div>
  );
};
