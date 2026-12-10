import React from 'react';
import { NavSection } from './Navbar';
import { SubjectKey } from '../data/educationalContent';

interface FooterProps {
  onNavigate: (section: NavSection) => void;
  onSelectSubject: (subject: SubjectKey) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onSelectSubject,
}) => {
  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-[#1E4278]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-[#1E4278]/80">
          {/* Brand & Mission */}
          <div className="md:col-span-5">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="font-[var(--font-display)] text-xl font-bold text-white tracking-tight inline-block mb-3"
            >
              Palash Learning Academy
            </a>
            <p className="text-sm leading-relaxed text-slate-300/90 max-w-sm">
              বাংলাদেশের SSC, HSC ও স্নাতক পর্যায়ের শিক্ষার্থীদের জন্য ICT, হিসাববিজ্ঞান ও ফিন্যান্স শিক্ষার একটি সুবিন্যস্ত ও উন্মুক্ত একাডেমিক প্ল্যাটফর্ম।
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-sky-300 mb-4">নেভিগেশন</h3>
            <ul className="space-y-2.5 text-sm">
              {(
                [
                  { id: 'home', label: 'Home (হোম)' },
                  { id: 'courses', label: 'Courses (কোর্সসমূহ)' },
                  { id: 'notes', label: 'Notes (লেকচার নোট)' },
                  { id: 'about', label: 'About (প্রশিক্ষক পরিচিতি)' },
                  { id: 'contact', label: 'Contact (যোগাযোগ)' },
                ] as { id: NavSection; label: string }[]
              ).map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.id);
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Subjects */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-sky-300 mb-4">পাঠ্য বিষয়সমূহ</h3>
            <ul className="space-y-2.5 text-sm">
              {(
                [
                  { id: 'ICT', label: 'ICT — তথ্য ও যোগাযোগ প্রযুক্তি' },
                  { id: 'Accounting', label: 'Accounting — হিসাববিজ্ঞান' },
                  { id: 'Finance', label: 'Finance — ফিন্যান্স ও ব্যাংকিং' },
                ] as { id: SubjectKey; label: string }[]
              ).map((subj) => (
                <li key={subj.id}>
                  <button
                    type="button"
                    onClick={() => onSelectSubject(subj.id)}
                    className="text-left hover:text-white transition-colors cursor-pointer"
                  >
                    {subj.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Quiet Copyright Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © ২০২৬ Palash Learning Academy · বাংলাদেশের শিক্ষার্থীদের জন্য উন্মুক্ত শিক্ষামঞ্চ
          </p>
          <p>শিখুন নিজের গতিতে, এগিয়ে যান আত্মবিশ্বাসে।</p>
        </div>
      </div>
    </footer>
  );
};
