import React, { useState } from 'react';
import { SubjectKey } from '../data/educationalContent';

interface InteractiveLabWidgetProps {
  activeSubject: SubjectKey;
  onChangeSubject?: (subject: SubjectKey) => void;
}

const LAB_SUBJECTS: { id: SubjectKey; label: string }[] = [
  { id: 'ICT', label: 'ICT · সংখ্যা পদ্ধতি' },
  { id: 'Accounting', label: 'Accounting · জাবেদা বিশ্লেষক' },
  { id: 'Finance', label: 'Finance · সময়মূল্য (TVM)' },
];

const SAMPLE_TRANSACTIONS = [
  {
    id: 'cash-capital',
    label: 'নগদ ১,০০,০০০ টাকা নিয়ে ব্যবসায় শুরু করা হলো',
    debit: 'নগদান হিসাব (সম্পদ বৃদ্ধি)',
    credit: 'মূলধন হিসাব (মালিকানাস্বত্ব বৃদ্ধি)',
    equationImpact: 'সম্পদ (+১,০০,০০০) = দায় (০) + মালিকানাস্বত্ব (+১,০০,০০০)',
  },
  {
    id: 'credit-purchase',
    label: 'বাকিতে ৪০,০০০ টাকার পণ্য ক্রয় করা হলো',
    debit: 'ক্রয় হিসাব (ব্যয় বৃদ্ধি / মালিকানাস্বত্ব হ্রাস)',
    credit: 'প্রদেয় হিসাব / পাওনাদার (দায় বৃদ্ধি)',
    equationImpact: 'সম্পদ (০) = দায় (+৪০,০০০) + মালিকানাস্বত্ব (-৪০,০০০)',
  },
  {
    id: 'furniture-cash',
    label: 'নগদে ২৫,০০০ টাকার আসবাবপত্র ক্রয় করা হলো',
    debit: 'আসবাবপত্র হিসাব (স্থায়ী সম্পদ বৃদ্ধি)',
    credit: 'নগদান হিসাব (চলতি সম্পদ হ্রাস)',
    equationImpact: 'সম্পদ (+২৫,০০০ ও -২৫,০০০) = দায় (০) + মালিকানাস্বত্ব (০)',
  },
  {
    id: 'service-revenue',
    label: 'গ্রাহককে সেবা দিয়ে ১৫,০০০ টাকা নগদ পাওয়া গেল',
    debit: 'নগদান হিসাব (সম্পদ বৃদ্ধি)',
    credit: 'সেবা আয় হিসাব (মালিকানাস্বত্ব বৃদ্ধি)',
    equationImpact: 'সম্পদ (+১৫,০০০) = দায় (০) + মালিকানাস্বত্ব (+১৫,০০০)',
  },
];

export const InteractiveLabWidget: React.FC<InteractiveLabWidgetProps> = ({
  activeSubject,
  onChangeSubject,
}) => {
  // ICT state
  const [decimalInput, setDecimalInput] = useState<string>('45');
  // Accounting state
  const [selectedTxId, setSelectedTxId] = useState<string>(SAMPLE_TRANSACTIONS[0].id);
  // Finance state
  const [pv, setPv] = useState<number>(50000);
  const [rate, setRate] = useState<number>(10);
  const [years, setYears] = useState<number>(5);
  const [compounding, setCompounding] = useState<number>(1);

  const parsedDec = Number.parseInt(decimalInput, 10);
  const isValidDec = !Number.isNaN(parsedDec) && parsedDec >= 0 && parsedDec <= 65535;
  const binaryVal = isValidDec ? parsedDec.toString(2) : '—';
  const octalVal = isValidDec ? parsedDec.toString(8) : '—';
  const hexVal = isValidDec ? parsedDec.toString(16).toUpperCase() : '—';

  const selectedTx =
    SAMPLE_TRANSACTIONS.find((t) => t.id === selectedTxId) ?? SAMPLE_TRANSACTIONS[0];

  const r = rate / 100;
  const fv = pv * Math.pow(1 + r / compounding, years * compounding);
  const ear = (Math.pow(1 + r / compounding, compounding) - 1) * 100;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Segmented Lab Tabs */}
      {onChangeSubject && (
        <div className="border-b border-slate-200 bg-[#F4F9FF] p-2 flex flex-wrap gap-1.5">
          {LAB_SUBJECTS.map((tab) => {
            const active = activeSubject === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeSubject(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0B1F3A] text-white shadow-sm'
                    : 'text-slate-700 hover:bg-white hover:text-[#0B1F3A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="p-5 sm:p-6">
        {activeSubject === 'ICT' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-5">
              <label
                htmlFor="ict-decimal-input"
                className="block text-sm font-semibold text-[#0B1F3A] mb-2"
              >
                দশমিক (Decimal) পূর্ণসংখ্যা লিখুন (0 – 65535)
              </label>
              <input
                id="ict-decimal-input"
                type="number"
                min={0}
                max={65535}
                value={decimalInput}
                onChange={(e) => setDecimalInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base font-[var(--font-mono)] tabular-nums border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none bg-white"
              />
              <p className="text-xs text-slate-500 mt-2">
                HSC আইসিটি ৩য় অধ্যায় অনুযায়ী তাৎক্ষণিক ২, ৮ ও ১৬ ভিত্তিক রূপান্তর।
              </p>
            </div>
            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-lg bg-[#F4F9FF] border border-slate-200">
                <div className="text-xs text-slate-500 mb-1">বাইনারি (Base 2)</div>
                <div className="font-[var(--font-mono)] text-base font-semibold text-[#0B1F3A] tabular-nums break-all">
                  {binaryVal}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F4F9FF] border border-slate-200">
                <div className="text-xs text-slate-500 mb-1">অক্টাল (Base 8)</div>
                <div className="font-[var(--font-mono)] text-base font-semibold text-[#0B1F3A] tabular-nums">
                  {octalVal}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F4F9FF] border border-slate-200">
                <div className="text-xs text-slate-500 mb-1">হেক্সাডেসিমেল (Base 16)</div>
                <div className="font-[var(--font-mono)] text-base font-semibold text-[#1D4ED8] tabular-nums">
                  {hexVal}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSubject === 'Accounting' && (
          <div className="space-y-5">
            <div>
              <label
                htmlFor="acc-tx-select"
                className="block text-sm font-semibold text-[#0B1F3A] mb-2"
              >
                একটি ব্যবসায়িক লেনদেন নির্বাচন করুন:
              </label>
              <select
                id="acc-tx-select"
                value={selectedTxId}
                onChange={(e) => setSelectedTxId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm text-[#0B1F3A] border border-slate-300 rounded-lg bg-white focus:border-[#1D4ED8] focus:outline-none"
              >
                {SAMPLE_TRANSACTIONS.map((tx) => (
                  <option key={tx.id} value={tx.id}>
                    {tx.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-[#F4F9FF] border border-slate-200">
                <div className="text-xs font-semibold text-[#1D4ED8] mb-1">ডেবিট (Debit)</div>
                <div className="text-sm font-semibold text-[#0B1F3A]">{selectedTx.debit}</div>
              </div>
              <div className="p-4 rounded-lg bg-[#F4F9FF] border border-slate-200">
                <div className="text-xs font-semibold text-[#0B1F3A] mb-1">ক্রেডিট (Credit)</div>
                <div className="text-sm font-semibold text-[#0B1F3A]">{selectedTx.credit}</div>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 tabular-nums">
              <span className="font-semibold text-[#0B1F3A]">হিসাব সমীকরণ (A = L + E) প্রভাব: </span>
              {selectedTx.equationImpact}
            </div>
          </div>
        )}

        {activeSubject === 'Finance' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  বর্তমান মূল্য (PV — টাকা): <span className="font-[var(--font-mono)] tabular-nums">{pv.toLocaleString('en-US')}</span>
                </label>
                <input
                  type="range"
                  min={5000}
                  max={500000}
                  step={5000}
                  value={pv}
                  onChange={(e) => setPv(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  বার্ষিক সুদের হার (%): <span className="font-[var(--font-mono)] tabular-nums">{rate}%</span>
                </label>
                <input
                  type="range"
                  min={2}
                  max={20}
                  step={0.5}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  সময়কাল (বছর): <span className="font-[var(--font-mono)] tabular-nums">{years} বছর</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8] cursor-pointer"
                />
              </div>

              <div>
                <label
                  htmlFor="fin-m-select"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  চক্রবৃদ্ধির ধরন (m)
                </label>
                <select
                  id="fin-m-select"
                  value={compounding}
                  onChange={(e) => setCompounding(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white"
                >
                  <option value={1}>বার্ষিক (m = 1)</option>
                  <option value={2}>অর্ধবার্ষিক (m = 2)</option>
                  <option value={4}>ত্রৈমাসিক (m = 4)</option>
                  <option value={12}>মাসিক (m = 12)</option>
                </select>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <div className="p-4 rounded-lg bg-[#0B1F3A] text-white">
                <div className="text-xs text-sky-200 mb-1">ভবিষ্যৎ মূল্য (Future Value)</div>
                <div className="font-[var(--font-mono)] text-xl font-bold tabular-nums">
                  ৳ {Math.round(fv).toLocaleString('en-US')}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F4F9FF] border border-slate-200">
                <div className="text-xs text-slate-600 mb-0.5">প্রকৃত সুদের হার (EAR)</div>
                <div className="font-[var(--font-mono)] text-base font-bold text-[#1D4ED8] tabular-nums">
                  {ear.toFixed(2)}%
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
