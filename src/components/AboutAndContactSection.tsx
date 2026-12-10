import React, { useState } from 'react';
import { Mail, MapPin, Clock, CheckCircle2, Send } from 'lucide-react';

interface ContactFormState {
  name: string;
  level: string;
  subject: string;
  email: string;
  message: string;
}

export const AboutAndContactSection: React.FC = () => {
  const [formData, setFormData] = useState<ContactFormState>({
    name: '',
    level: 'HSC (একাদশ-দ্বাদশ)',
    subject: 'Accounting',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormState, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof ContactFormState, string>> = {};
    if (!formData.name.trim()) {
      nextErrors.name = 'আপনার নাম লিখুন।';
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nextErrors.email = 'একটি সঠিক ইমেইল ঠিকানা দিন।';
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      nextErrors.message = 'অনুগ্রহ করে কমপক্ষে ১০ অক্ষরের মধ্যে আপনার প্রশ্ন বা বার্তা লিখুন।';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setFormData({
      name: '',
      level: 'HSC (একাদশ-দ্বাদশ)',
      subject: 'Accounting',
      email: '',
      message: '',
    });
    setErrors({});
  };

  return (
    <section id="contact" className="py-16 lg:py-20 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Academic Support Info */}
          <div className="lg:col-span-5">
            <p className="text-xs sm:text-sm font-semibold text-[#1D4ED8] mb-2">
              যোগাযোগ ও একাডেমিক সহায়তা · Contact
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight mb-4">
              কোনো অধ্যায় বা অঙ্ক বুঝতে সমস্যা হচ্ছে?
            </h2>
            <p className="text-[15px] leading-[1.8] text-slate-600 mb-8">
              ICT, হিসাববিজ্ঞান বা ফিন্যান্সের যেকোনো অধ্যায় সম্পর্কিত প্রশ্ন, লেকচার নোটের অনুরোধ
              কিংবা পরামর্শ আমাদের পাঠাতে পারেন। শিক্ষার্থীর চাহিদা অনুযায়ী নতুন লেসন যুক্ত করা হয়।
            </p>

            <div className="space-y-5 pt-6 border-t border-slate-200">
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-lg bg-[#EBF4FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#0B1F3A]">একাডেমিক অবস্থান</h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    ঢাকা, বাংলাদেশ · সারাদেশের শিক্ষার্থীদের জন্য অনলাইন উন্মুক্ত পাঠশালা
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-lg bg-[#EBF4FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#0B1F3A]">ইমেইল যোগাযোগ</h3>
                  <p className="text-sm text-slate-600 mt-0.5 font-[var(--font-mono)]">
                    contact@palashlearningacademy.edu.bd
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-lg bg-[#EBF4FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#0B1F3A]">উত্তর প্রদানের সময়</h3>
                  <p className="text-sm text-slate-600 mt-0.5">
                    শনিবার থেকে বৃহস্পতিবার · সকাল ১০:০০ – রাত ৮:০০
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Clean Validated Student Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#F8FAFC] rounded-xl border border-slate-200 p-6 sm:p-8">
              {submitted ? (
                <div className="py-8 text-center">
                  <div className="w-12 h-12 rounded-full bg-[#EBF4FF] text-[#1D4ED8] flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0B1F3A] mb-2">
                    আপনার প্রশ্নটি সফলভাবে গৃহীত হয়েছে
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto mb-6 leading-relaxed">
                    ধন্যবাদ, <span className="font-semibold text-[#0B1F3A]">{formData.name}</span>।{' '}
                    {formData.subject} বিষয়ে আপনার প্রশ্নটি পর্যালোচনা করে শীঘ্রই উত্তর ও প্রাসঙ্গিক লেসন শেয়ার করা হবে।
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="min-h-[42px] px-5 py-2 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg transition-colors cursor-pointer"
                  >
                    আরেকটি প্রশ্ন পাঠান
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="student-name"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        শিক্ষার্থীর নাম *
                      </label>
                      <input
                        id="student-name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => {
                          setFormData({ ...formData, name: e.target.value });
                          if (errors.name) setErrors({ ...errors, name: undefined });
                        }}
                        placeholder="যেমন: তানভীর আহমেদ"
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                      />
                      {errors.name && (
                        <p className="text-xs text-red-600 mt-1">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="student-email"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        ইমেইল ঠিকানা *
                      </label>
                      <input
                        id="student-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: undefined });
                        }}
                        placeholder="student@example.com"
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                      />
                      {errors.email && (
                        <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="student-level"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        শ্রেণি / পর্যায়
                      </label>
                      <select
                        id="student-level"
                        value={formData.level}
                        onChange={(e) =>
                          setFormData({ ...formData, level: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                      >
                        <option value="SSC (নবম-দশম)">SSC (নবম-দশম)</option>
                        <option value="HSC (একাদশ-দ্বাদশ)">HSC (একাদশ-দ্বাদশ)</option>
                        <option value="বিবিএ / অনার্স">বিবিএ / অনার্স</option>
                        <option value="বিশ্ববিদ্যালয় ভর্তি">বিশ্ববিদ্যালয় ভর্তি</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="student-subject"
                        className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        সংশ্লিষ্ট বিষয়
                      </label>
                      <select
                        id="student-subject"
                        value={formData.subject}
                        onChange={(e) =>
                          setFormData({ ...formData, subject: e.target.value })
                        }
                        className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none"
                      >
                        <option value="ICT">ICT (তথ্য ও যোগাযোগ প্রযুক্তি)</option>
                        <option value="Accounting">Accounting (হিসাববিজ্ঞান)</option>
                        <option value="Finance">Finance (ফিন্যান্স ও ব্যাংকিং)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="student-message"
                      className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                    >
                      আপনার প্রশ্ন বা মতামত *
                    </label>
                    <textarea
                      id="student-message"
                      rows={4}
                      value={formData.message}
                      onChange={(e) => {
                        setFormData({ ...formData, message: e.target.value });
                        if (errors.message) setErrors({ ...errors, message: undefined });
                      }}
                      placeholder="কোন অধ্যায় বা অঙ্ক সম্পর্কে জানতে চান তা সংক্ষেপে লিখুন..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none resize-y"
                    />
                    {errors.message && (
                      <p className="text-xs text-red-600 mt-1">{errors.message}</p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <p className="text-xs text-slate-500">
                      এটি একটি সম্পূর্ণ বিনামূল্যের শিক্ষার্থী সহায়তা মাধ্যম।
                    </p>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#13315C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>বার্তা পাঠান</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
