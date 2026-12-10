import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/student';
import { BreadcrumbNav } from '../lms/BreadcrumbNav';
import { SupabaseSetupNotice } from './SupabaseSetupNotice';

interface StudentAuthPageProps {
  onGoHome: () => void;
  onAuthSuccess: (resolvedRole?: UserRole | null) => void;
}

type AuthMode = 'login' | 'register';

export const StudentAuthPage: React.FC<StudentAuthPageProps> = ({
  onGoHome,
  onAuthSuccess,
}) => {
  const {
    isSupabaseConfigured,
    user,
    role,
    profile,
    registerStudent,
    loginStudent,
    logoutStudent,
  } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');

  // Form inputs (never persisted to storage)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [academicLevel, setAcademicLevel] = useState('HSC (একাদশ-দ্বাদশ)');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setSuccessMsg(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isSupabaseConfigured) {
      setErrorMsg(
        'Supabase Authentication কনফিগার করা হয়নি। নিচের নির্দেশনা অনুসরণ করে এনভায়রনমেন্ট ভেরিয়েবল যুক্ত করুন।'
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।');
      return;
    }

    if (password.length < 8) {
      setErrorMsg('নিরাপত্তার জন্য পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।');
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim() || fullName.trim().length < 2) {
        setErrorMsg('অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না।');
        return;
      }
    }

    setIsSubmitting(true);

    if (mode === 'register') {
      const result = await registerStudent({
        fullName,
        email: trimmedEmail,
        password,
        academicLevel,
      });

      // Clear password state immediately after attempt
      setPassword('');
      setConfirmPassword('');
      setIsSubmitting(false);

      if (!result.success) {
        setErrorMsg(result.errorMessage ?? 'নিবন্ধন সম্পন্ন করা যায়নি।');
        return;
      }

      if (result.requiresEmailVerification) {
        setSuccessMsg(
          'নিবন্ধন সফল হয়েছে! অনুগ্রহ করে আপনার ইমেইল ইনবক্সে পাঠানো ভেরিফিকেশন লিংকে ক্লিক করে অ্যাকাউন্ট সক্রিয় করুন, এরপর লগইন করুন।'
        );
        return;
      }

      onAuthSuccess('student');
      return;
    }

    const result = await loginStudent({
      email: trimmedEmail,
      password,
    });

    // Clear password state immediately after attempt
    setPassword('');
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.errorMessage ?? 'লগইন সফল হয়নি। ইমেইল ও পাসওয়ার্ড যাচাই করুন।');
      return;
    }

    onAuthSuccess(result.role);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <BreadcrumbNav
        items={[
          { label: 'হোম', onClick: onGoHome },
          { label: mode === 'login' ? 'শিক্ষার্থী লগইন' : 'শিক্ষার্থী নিবন্ধন' },
        ]}
        onBack={onGoHome}
        backLabel="হোমপেজে ফিরুন"
      />

      <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-6">
        {!isSupabaseConfigured && <SupabaseSetupNotice />}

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
                <span>সুরক্ষিত শিক্ষার্থী পোর্টাল</span>
              </div>
              <h1 className="text-2xl font-bold leading-snug mb-3">
                Palash Learning Academy — স্টুডেন্ট অ্যাকাউন্ট
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed mb-6">
                আপনার এনরোল করা কোর্স (ICT, Accounting, Finance), সম্পন্ন করা লেসন এবং কুইজ পরীক্ষার ফলাফল সংরক্ষণ করতে শিক্ষার্থী অ্যাকাউন্টে লগইন বা নিবন্ধন করুন।
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-sky-100">
                <li>• বিষয়ভিত্তিক অগ্রগতি ও লেসন ট্র্যাকিং</li>
                <li>• MCQ কুইজের স্কোর ইতিহাস সংরক্ষণ</li>
                <li>• নিরাপদ Supabase Auth এনক্রিপ্টেড সেশন</li>
                <li>• স্টুডেন্ট ও অ্যাডমিন প্রিভিলেজ সম্পূর্ণ পৃথক</li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-[#1E4278] text-xs text-slate-400">
              পাসওয়ার্ড কখনোই প্লেইন টেক্সটে সংরক্ষণ করা হয় না।
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-8">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F5F9] rounded-lg mb-6">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`min-h-[40px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#0B1F3A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>লগইন</span>
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`min-h-[40px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-[#0B1F3A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>নতুন নিবন্ধন</span>
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900 flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mb-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900 flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="auth-full-name"
                      className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      শিক্ষার্থীর পূর্ণ নাম *
                    </label>
                    <input
                      id="auth-full-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="যেমন: নুসরাত জাহান"
                      className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-academic-level"
                      className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      শ্রেণি / একাডেমিক পর্যায়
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
                </>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                >
                  ইমেইল ঠিকানা *
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                >
                  পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর) *
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[42px] pl-3.5 pr-11 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-500 hover:text-[#0B1F3A] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                  >
                    পাসওয়ার্ড নিশ্চিত করুন *
                  </label>
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || !isSupabaseConfigured}
                className="w-full min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] disabled:bg-slate-300 disabled:text-slate-600 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed mt-2"
              >
                {isSubmitting
                  ? 'অপেক্ষা করুন...'
                  : mode === 'login'
                    ? 'শিক্ষার্থী অ্যাকাউন্টে লগইন করুন'
                    : 'শিক্ষার্থী অ্যাকাউন্ট তৈরি করুন'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
