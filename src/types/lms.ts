export type SubjectCode = 'ICT' | 'Accounting' | 'Finance';

export type LessonDifficulty = 'মৌলিক' | 'মধ্যম' | 'বোর্ড মান';

export interface VideoTimestamp {
  time: string;
  topic: string;
  note: string;
}

export interface VideoLessonSection {
  title: string;
  duration: string;
  /** Future Supabase Storage / external stream URL */
  videoUrl: string | null;
  lectureSummary: string;
  keyTopics: string[];
  timestamps: VideoTimestamp[];
}

export interface PdfNoteKeyPoint {
  heading: string;
  explanation: string;
  formulaOrSyntax?: string;
}

export interface PdfStudyNoteSection {
  title: string;
  fileName: string;
  pagesCount: number;
  fileSizeLabel: string;
  /** Future Supabase Storage public/signed PDF URL */
  pdfUrl: string | null;
  keyPoints: PdfNoteKeyPoint[];
  examTip: string;
}

export interface PracticeQuestionItem {
  id: string;
  question: string;
  marksLabel: string;
  hint: string;
  solutionSteps: string[];
  finalAnswer: string;
}

export interface McqQuestionItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonEntity {
  id: string;
  subjectId: SubjectCode;
  chapterId: string;
  lessonNumber: string;
  orderIndex: number;
  title: string;
  summary: string;
  duration: string;
  difficulty: LessonDifficulty;
  hasVideo: boolean;
  hasPdf: boolean;
  videoSection: VideoLessonSection;
  pdfNotes: PdfStudyNoteSection;
  practiceQuestions: PracticeQuestionItem[];
  mcqQuestions: McqQuestionItem[];
}

export interface ChapterEntity {
  id: string;
  subjectId: SubjectCode;
  chapterNumber: string;
  orderIndex: number;
  title: string;
  englishSubtitle: string;
  description: string;
  estimatedDuration: string;
  objectives: string[];
}

export interface SubjectEntity {
  id: SubjectCode;
  code: string;
  title: string;
  bengaliTitle: string;
  level: string;
  description: string;
  coverImage: string;
  instructorName: string;
  instructorDesignation: string;
  highlights: string[];
  totalDurationLabel: string;
}

export interface CourseFilterOptions {
  query?: string;
  difficulty?: 'ALL' | LessonDifficulty;
  resourceType?: 'ALL' | 'video' | 'pdf' | 'mcq';
}
