import React, { useEffect } from 'react';
import { X, Printer } from 'lucide-react';
import { ResourceItem } from '../data/educationalContent';

interface ResourceModalProps {
  resource: ResourceItem | null;
  onClose: () => void;
}

export const ResourceModal: React.FC<ResourceModalProps> = ({
  resource,
  onClose,
}) => {
  useEffect(() => {
    if (!resource) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resource, onClose]);

  if (!resource) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071426]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resource-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-xl border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[#1D4ED8]">{resource.subject}</span>
              <span aria-hidden="true">·</span>
              <span>{resource.category}</span>
              <span aria-hidden="true">·</span>
              <span>{resource.boardTag}</span>
            </div>
            <h2
              id="resource-modal-title"
              className="text-lg sm:text-xl font-bold text-[#0B1F3A] mt-1 leading-snug"
            >
              {resource.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] bg-[#EBF4FF] hover:bg-[#DBEAFE] rounded-lg transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <span>প্রিন্ট / সংরক্ষণ</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-[#0B1F3A] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          <p className="text-sm font-medium text-slate-600">
            {resource.noteContent.subtitle}
          </p>

          <div className="space-y-4">
            {resource.noteContent.keyPoints.map((point) => (
              <div
                key={point.title}
                className="p-4 sm:p-5 rounded-lg bg-[#F8FAFC] border border-slate-200 space-y-2"
              >
                <h3 className="text-sm sm:text-base font-bold text-[#0B1F3A]">
                  {point.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-700">{point.detail}</p>
                {point.formula && (
                  <div className="p-3 rounded bg-[#0B1F3A] text-sky-100 font-[var(--font-mono)] text-xs sm:text-sm overflow-x-auto tabular-nums">
                    {point.formula}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Exam Tip */}
          <div className="p-4 sm:p-5 rounded-lg bg-[#EBF4FF] border border-[#BFDBFE]">
            <p className="text-xs font-bold text-[#1D4ED8] mb-1">
              বোর্ড পরীক্ষার বিশেষ পরামর্শ
            </p>
            <p className="text-sm leading-relaxed text-[#0B1F3A]">
              {resource.noteContent.examTip}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
