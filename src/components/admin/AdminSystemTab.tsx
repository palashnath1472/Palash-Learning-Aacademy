import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { TableDiagnosticStatus } from '../../services/adminService';
import { StudentProfile } from '../../types/student';

interface AdminSystemTabProps {
  diagnostics: TableDiagnosticStatus[];
  isCheckingDiagnostics: boolean;
  onRecheckDiagnostics: () => void;
  profile: StudentProfile | null;
}

const ADMIN_PANEL_MIGRATION_SQL = `-- Palash Learning Academy — Admin Panel Read-Only RLS Migration
-- Run this SQL in Supabase Dashboard -> SQL Editor to enable Admin Panel analytics
-- (Student Roster, Course Enrollments, Lesson Progress, and Quiz History).
-- Requires public.is_admin_user() from supabase/admin_video_migration.sql or supabase/schema.sql.

create or replace function public.is_admin_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles
  for select
  to authenticated
  using (public.is_admin_user());

drop policy if exists "Admins can view all enrollments" on public.enrollments;
create policy "Admins can view all enrollments"
  on public.enrollments
  for select
  to authenticated
  using (public.is_admin_user());

drop policy if exists "Admins can view all lesson progress" on public.lesson_progress;
create policy "Admins can view all lesson progress"
  on public.lesson_progress
  for select
  to authenticated
  using (public.is_admin_user());

drop policy if exists "Admins can view all quiz results" on public.quiz_results;
create policy "Admins can view all quiz results"
  on public.quiz_results
  for select
  to authenticated
  using (public.is_admin_user());`;

export const AdminSystemTab: React.FC<AdminSystemTabProps> = ({
  diagnostics,
  isCheckingDiagnostics,
  onRecheckDiagnostics,
  profile,
}) => {
  const { isSupabaseConfigured, user } = useAuth();
  const [copiedSql, setCopiedSql] = useState(false);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(ADMIN_PANEL_MIGRATION_SQL);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      setCopiedSql(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Verified Admin Session & Security Info */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#EBF4FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A]">
                যাচাইকৃত অ্যাডমিন অ্যাকাউন্ট ও নিরাপত্তা ব্যবস্থা
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {profile?.fullName ?? 'Admin User'} ·{' '}
                <span className="font-[var(--font-mono)]">
                  {profile?.email ?? user?.email ?? '—'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <span className="text-[#0B1F3A]">
              ভূমিকা:{' '}
              <span className="font-[var(--font-mono)] text-[#1D4ED8]">
                {profile?.role ?? 'admin'}
              </span>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span
              className={
                isSupabaseConfigured ? 'text-emerald-700' : 'text-red-700'
              }
            >
              {isSupabaseConfigured
                ? 'Supabase Auth সংযুক্ত'
                : 'Supabase কনফিগার বাকি'}
            </span>
          </div>
        </div>
      </section>

      {/* Live Supabase Table Diagnostics */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0B1F3A] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#1D4ED8]" />
              <span>Supabase ডাটাবেস টেবিল ও RLS সংযোগ অবস্থা</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              প্রতিটি টেবিলের অ্যাক্সেস অনুমতি ও বর্তমান রেকর্ডের সংখ্যা সরাসরি ডাটাবেস থেকে যাচাই করা হয়
            </p>
          </div>

          <button
            type="button"
            onClick={onRecheckDiagnostics}
            disabled={isCheckingDiagnostics}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-[#F4F9FF] hover:bg-[#EBF4FF] border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#1D4ED8] ${
                isCheckingDiagnostics ? 'animate-spin' : ''
              }`}
            />
            <span>
              {isCheckingDiagnostics ? 'যাচাই হচ্ছে...' : 'পুনরায় যাচাই করুন'}
            </span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3 px-5 font-semibold">টেবিল</th>
                <th className="py-3 px-4 font-semibold">বিবরণ</th>
                <th className="py-3 px-4 font-semibold">অবস্থা</th>
                <th className="py-3 px-4 font-semibold text-right">মোট রেকর্ড</th>
                <th className="py-3 px-5 font-semibold">নোট</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {isCheckingDiagnostics && diagnostics.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 px-6 text-center text-sm text-slate-500"
                  >
                    ডাটাবেস সংযোগ যাচাই করা হচ্ছে...
                  </td>
                </tr>
              ) : diagnostics.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 px-6 text-center text-sm text-slate-500"
                  >
                    ডাটাবেস ডায়াগনস্টিক তথ্য পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                diagnostics.map((item) => (
                  <tr
                    key={item.table}
                    className="hover:bg-[#F8FAFC] transition-colors"
                  >
                    <td className="py-3.5 px-5 font-[var(--font-mono)] text-xs font-semibold text-[#0B1F3A] whitespace-nowrap">
                      {item.table}
                    </td>
                    <td className="py-3.5 px-4 text-xs sm:text-sm text-slate-700">
                      {item.label}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {item.reachable ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="w-4 h-4" />
                          সচল
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                          <AlertCircle className="w-4 h-4" />
                          সমন্বয় প্রয়োজন
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-[var(--font-mono)] tabular-nums font-semibold text-[#0B1F3A]">
                      {item.rowCount !== null ? item.rowCount : '—'}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-600">
                      {item.note}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* SQL Migration Guide Card */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0B1F3A]">
              Admin Panel RLS Migration SQL
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              শিক্ষার্থী তালিকা, এনরোলমেন্ট ও কুইজ ফলাফল পড়ার অনুমতি সক্রিয় করতে Supabase Dashboard → SQL Editor-এ নিচের SQL রান করুন
              (ভিডিও টেবিলের জন্য{' '}
              <code className="font-[var(--font-mono)]">
                supabase/admin_video_migration.sql
              </code>{' '}
              ব্যবহার করুন)।
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopySql}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedSql ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span>কপি হয়েছে</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>SQL কপি করুন</span>
              </>
            )}
          </button>
        </div>

        <div className="p-5 bg-[#0B1F3A] text-slate-100 overflow-x-auto">
          <pre className="text-xs font-[var(--font-mono)] leading-relaxed whitespace-pre">
            {ADMIN_PANEL_MIGRATION_SQL}
          </pre>
        </div>
      </section>
    </div>
  );
};
