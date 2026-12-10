import React from 'react';
import { Lock, ShieldOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SupabaseSetupNotice } from './SupabaseSetupNotice';

interface ProtectedStudentRouteProps {
  children: React.ReactNode;
  onGoToLogin: () => void;
  onGoHome: () => void;
}

export const ProtectedStudentRoute: React.FC<ProtectedStudentRouteProps> = ({
  children,
  onGoToLogin,
  onGoHome,
}) => {
  const { isSupabaseConfigured, isLoading, user, role, logoutStudent } = useAuth();

  if (isLoading) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <p className="text-sm font-medium text-slate-600">
            শিক্ষার্থী সেশন যাচাই করা হচ্ছে...
          </p>
        </div>
      </div>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-lg bg-[#EBF4FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-[#0B1F3A]">
                সুরক্ষিত শিক্ষার্থী ড্যাশবোর্ড (Protected Student Route)
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                ড্যাশবোর্ডে প্রবেশের জন্য বৈধ Supabase Authentication সেশন প্রয়োজন।
              </p>
            </div>
          </div>

          <SupabaseSetupNotice />

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onGoToLogin}
              className="min-h-[42px] px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
            >
              লগইন / রেজিস্ট্রেশন পেজ দেখুন
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="min-h-[42px] px-5 py-2 text-xs sm:text-sm font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              হোমপেজে ফিরে যান
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#EBF4FF] text-[#1D4ED8] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B1F3A]">
            এই পৃষ্ঠাটি শুধুমাত্র নিবন্ধিত শিক্ষার্থীদের জন্য
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            আপনার কোর্স, লেসন অগ্রগতি এবং কুইজ ফলাফল দেখতে অনুগ্রহ করে শিক্ষার্থী অ্যাকাউন্টে লগইন করুন।
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onGoToLogin}
              className="min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
            >
              শিক্ষার্থী লগইন / রেজিস্ট্রেশন
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              হোমপেজ
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Strict separation between administrator privileges and student routes
  if (role === 'admin') {
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
            <ShieldOff className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-[#0B1F3A]">
            অ্যাডমিন ও স্টুডেন্ট অ্যাকাউন্ট আলাদা রাখা হয়েছে
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            আপনার বর্তমান অ্যাকাউন্টটি <span className="font-semibold text-[#0B1F3A]">Administrator</span> হিসেবে চিহ্নিত।
            সুরক্ষিত শিক্ষার্থী ড্যাশবোর্ড ব্যবহারের জন্য একটি সাধারণ স্টুডেন্ট অ্যাকাউন্ট দিয়ে লগইন করুন।
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => logoutStudent()}
              className="min-h-[42px] px-5 py-2 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
            >
              সাইন আউট করুন
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="min-h-[42px] px-5 py-2 text-sm font-semibold text-[#0B1F3A] bg-[#F4F9FF] border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              হোমপেজে ফিরুন
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
