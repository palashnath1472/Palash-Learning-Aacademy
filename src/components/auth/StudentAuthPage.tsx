import React, { useState } from 'react';
import { AlertCircle, Lock, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/student';
import { BreadcrumbNav } from '../lms/BreadcrumbNav';
import { FirebaseSetupNotice } from './FirebaseSetupNotice';

interface StudentAuthPageProps {
  onGoHome: () => void;
  onAuthSuccess: (resolvedRole?: UserRole | null) => void;
}

export const StudentAuthPage: React.FC<StudentAuthPageProps> = ({
  onGoHome,
  onAuthSuccess,
}) => {
  const {
    isFirebaseConfigured,
    user,
    role,
    profile,
    loginWithGoogle,
    logoutStudent,
  } = useAuth();

  const [academicLevel, setAcademicLevel] = useState('HSC (একাদশ-দ্বাদশ)');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    if (!isFirebaseConfigured) {
      setErrorMsg('Firebase Authentication কনফিগার করা হয়নি।');
      return;
    }

    setIsSubmitting(true);
    const result = await loginWithGoogle(academicLevel);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.errorMessage ?? 'Google লগইন সফল হয়নি।');
      return;
    }

    onAuthSuccess(result.role);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <BreadcrumbNav
        items={[
          { label: 'হোম', onClick: onGoHome },
          { label: 'শিক্ষার্থী ও অ্যাডমিন লগইন' },
        ]}
        onBack={onGoHome}
        backLabel="হোমপেজে ফিরুন"
      />

      <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-6">
        {!isFirebaseConfigured && <FirebaseSetupNotice />}

        {user && (
          <div className="bg-white rounded-xl border border-[#BFDBFE] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#1D4ED8]">
                সক্রিয় সেশন ({role === 'admin' ? 'Admin' : 'Student'})
              </p>
              <p className="text-sm font-bold text-[#0B1F3A] mt-0.5">
                {profile?.fullName ?? user.email} হিসেবে লগইন করা আছে
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onAuthSuccess(role)}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg cursor-pointer"
              >
                {role === 'admin'
                  ? 'অ্যাডমিন প্যানেলে যান'
                  : 'শিক্ষার্থী ড্যাশবোর্ডে যান'}
              </button>
              <button
                type="button"
                onClick={() => logoutStudent()}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 rounded-lg cursor-pointer"
              >
                সাইন আউট
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Info Panel */}
          <div className="lg:col-span-5 bg-[#0B1F3A] text-white p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-300 mb-3">
                <Lock className="w-4 h-4" />
                <span>সুরক্ষিত Firebase পোর্টাল</span>
              </div>
              <h1 className="text-2xl font-bold leading-snug mb-3">
                Palash Learning Academy — অ্যাকাউন্ট পোর্টাল
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                আপনার এনরোল করা কোর্স (ICT, Accounting, Finance), সম্পন্ন করা লেসন এবং কুইজ পরীক্ষার ফলাফল সংরক্ষণ করতে Google অ্যাকাউন্ট দিয়ে নিরাপদে লগইন করুন।
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-sky-100">
                <li>• বিষয়ভিত্তিক অগ্রগতি ও লেসন ট্র্যাকিং</li>
                <li>• MCQ কুইজের স্কোর ইতিহাস সংরক্ষণ</li>
                <li>• Firebase Authentication এনক্রিপ্টেড সেশন</li>
                <li>• স্টুডেন্ট ও অ্যাডমিন প্রিভিলেজ সম্পূর্ণ পৃথক</li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-[#1E4278] text-xs text-slate-400">
              সকল তথ্য নিরাপদ Cloud Firestore রুলস দ্বারা সুরক্ষিত।
            </div>
          </div>

          {/* Right Google Sign-In Panel */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>এক-ক্লিকে নিরাপদ প্রবেশ</span>
              </div>
              <h2 className="text-xl font-bold text-[#0B1F3A]">
                Google অ্যাকাউন্টের মাধ্যমে লগইন বা নিবন্ধন করুন
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                প্রথমবার লগইন করলে আপনার শিক্ষার্থী প্রোফাইল স্বয়ংক্রিয়ভাবে তৈরি হবে। অনুমোদিত প্রশাসক ইমেইল থেকে লগইন করলে সরাসরি অ্যাডমিন প্যানেল খুলবে।
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900 flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="auth-academic-level"
                  className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                >
                  শ্রেণি / একাডেমিক পর্যায় (নতুন শিক্ষার্থীদের জন্য)
                </label>
                <select
                  id="auth-academic-level"
                  value={academicLevel}
                  onChange={(e) => setAcademicLevel(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                >
                  <option value="SSC (নবম-দশম)">SSC (নবম-দশম)</option>
                  <option value="HSC (একাদশ-দ্বাদশ)">HSC (একাদশ-দ্বাদশ)</option>
                  <option value="বিবিএ / স্নাতক">বিবিএ / স্নাতক</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                disabled={isSubmitting || !isFirebaseConfigured}
                className="w-full min-h-[46px] px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] disabled:bg-slate-300 disabled:text-slate-600 rounded-lg transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:cursor-not-allowed"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? 'Google-এ যাচাই হচ্ছে...'
                    : 'Google দিয়ে সাইন ইন করুন'}
                </span>
              </button>

              <p className="text-xs text-slate-500 text-center">
                ড্যাশবোর্ড থেকে আপনি যেকোনো সময় আপনার নাম, শ্রেণি, প্রতিষ্ঠান ও ফোন নম্বর হালনাগাদ করতে পারবেন।
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
