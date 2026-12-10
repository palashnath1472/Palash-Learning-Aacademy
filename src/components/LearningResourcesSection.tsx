import React, { useState } from 'react';
import { FileText, ArrowUpRight, Search } from 'lucide-react';
import {
  LEARNING_RESOURCES,
  ResourceItem,
  SubjectKey,
} from '../data/educationalContent';
import { InteractiveLabWidget } from './InteractiveLabWidget';

interface LearningResourcesSectionProps {
  onOpenResource: (resource: ResourceItem) => void;
  labSubject: SubjectKey;
  onChangeLabSubject: (subject: SubjectKey) => void;
}

const RESOURCE_CATEGORIES = [
  'সবগুলো',
  'হ্যান্ডনোট',
  'বোর্ড সমাধান',
  'সূত্রের শিট',
  'প্র্যাকটিস শিট',
] as const;

export const LearningResourcesSection: React.FC<LearningResourcesSectionProps> = ({
  onOpenResource,
  labSubject,
  onChangeLabSubject,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('সবগুলো');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredResources = LEARNING_RESOURCES.filter((res) => {
    const matchesCategory =
      selectedCategory === 'সবগুলো' || res.category === selectedCategory;
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const matchesSearch =
      normalizedQuery === '' ||
      res.title.toLowerCase().includes(normalizedQuery) ||
      res.description.toLowerCase().includes(normalizedQuery) ||
      res.subject.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="notes" className="py-16 lg:py-20 bg-[#F4F9FF] border-b border-slate-200/80">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#1D4ED8] mb-2">
              শিক্ষা উপকরণ ও নোটস · Learning Resources
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
              অধ্যায়ভিত্তিক হ্যান্ডনোট, সূত্রের শিট ও বোর্ড সমাধান
            </h2>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="নোট বা বিষয় খুঁজুন..."
              aria-label="নোট বা বিষয় খুঁজুন"
              className="w-full min-h-[42px] pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-[#1D4ED8] focus:outline-none text-[#0B1F3A]"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-lg mb-8 w-fit max-w-full">
          {RESOURCE_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-600 hover:bg-[#F4F9FF] hover:text-[#0B1F3A]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Resources Grid */}
        {filteredResources.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-14">
            {filteredResources.map((resource) => (
              <article
                key={resource.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-[#93C5FD] p-6 flex flex-col justify-between transition-colors duration-150"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span className="font-semibold text-[#1D4ED8]">{resource.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>{resource.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{resource.pagesLabel}</span>
                    </div>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#0B1F3A] leading-snug mb-2">
                    {resource.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    {resource.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <span className="text-xs text-slate-500">{resource.boardTag}</span>
                  <button
                    type="button"
                    onClick={() => onOpenResource(resource)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-[#EBF4FF] hover:bg-[#DBEAFE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>নোট পড়ুন</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center mb-14">
            <p className="text-sm font-medium text-slate-700 mb-2">
              আপনার খোঁজা তথ্য অনুযায়ী কোনো নোট পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('সবগুলো');
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
            >
              সকল নোট পুনরায় দেখুন
            </button>
          </div>
        )}

        {/* Interactive Concept Lab Anchor */}
        <div id="interactive-lab" className="pt-4">
          <div className="mb-5">
            <p className="text-xs sm:text-sm font-semibold text-[#1D4ED8] mb-1">
              অনুশীলন ল্যাব · Interactive Practice Lab
            </p>
            <h3 className="text-xl sm:text-2xl font-bold text-[#0B1F3A]">
              তিনটি বিষয়ের গাণিতিক ও ব্যবহারিক কনসেপ্ট হাতে-কলমে পরীক্ষা করুন
            </h3>
          </div>

          <InteractiveLabWidget
            activeSubject={labSubject}
            onChangeSubject={onChangeLabSubject}
          />
        </div>
      </div>
    </section>
  );
};
