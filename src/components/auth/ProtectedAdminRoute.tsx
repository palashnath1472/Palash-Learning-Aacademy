import React from 'react';
import { Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { FirebaseSetupNotice } from './FirebaseSetupNotice';

interface ProtectedAdminRouteProps {
  children: React.ReactNode;
  onGoToLogin: () => void;
  onGoToStudentDashboard: () => void;
  onGoHome: () => void;
}

export const ProtectedAdminRoute: React.FC<ProtectedAdminRouteProps> = ({
  children,
  onGoToLogin,
  onGoToStudentDashboard,
  onGoHome,
}) => {
  const { isFirebaseConfigured, isLoading, user, role } = useAuth();

  if (isLoading) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <p className="text-sm font-medium text-slate-600">
            অ্যাডমিন সেশন যাচাই করা হচ্ছে...
          </p>
        </div>
      </div>
    );
  }

  if (!isFirebaseConfigured) {
    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-lg bg-[#EBF4FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-[#0B1F3A]">
                সুরক্ষিত অ্যাডমিন প্যানেল (Protected Admin Route)
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                অ্যাডমিন প্যানেলে প্রবেশের জন্য বৈধ Firebase Authentication প্রয়োজন।
              </p>
            </div>
          </div>

          <FirebaseSetupNotice />

          <div className="flex flex-wrap items-center gap-3 pt-2">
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
            অ্যাডমিন লগইন প্রয়োজন
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            অ্যাডমিন প্যানেল ও লেসন ভিডিও ম্যানেজমেন্ট ব্যবহার করতে আপনার যাচাইকৃত Admin অ্যাকাউন্ট দিয়ে লগইন করুন।
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onGoToLogin}
              className="min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
            >
              লগইন পেজে যান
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

  // Strictly block non-admin accounts (including students)
  if (role !== 'admin') {
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-[#0B1F3A]">
            অ্যাক্সেস অনুমোদিত নয় (Admin Only)
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            শিক্ষার্থী অ্যাকাউন্ট থেকে শুধুমাত্র ভিডিও দেখা যাবে; লেসনের ভিডিও URL ও অ্যাডমিন প্যানেল পরিচালনার অনুমতি শুধুমাত্র যাচাইকৃত <span className="font-semibold text-[#0B1F3A]">Admin</span> অ্যাকাউন্টের জন্য সংরক্ষিত।
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onGoToStudentDashboard}
              className="min-h-[42px] px-5 py-2 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
            >
              শিক্ষার্থী ড্যাশবোর্ডে যান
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
