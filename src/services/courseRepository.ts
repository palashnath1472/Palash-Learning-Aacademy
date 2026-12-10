import {
  LMS_CHAPTERS,
  LMS_LESSONS,
  LMS_SUBJECTS,
} from '../data/lmsCatalogData';
import {
  ChapterEntity,
  CourseFilterOptions,
  LessonEntity,
  SubjectCode,
  SubjectEntity,
} from '../types/lms';

/**
 * CourseRepository
 * ------------------
 * Clean data-access abstraction for Palash Learning Academy.
 * Currently serves typed demonstration content from lmsCatalogData.ts.
 *
 * Future Supabase Integration Guide:
 * 1. Create PostgreSQL tables: `subjects`, `chapters`, `lessons`
 *    matching the interfaces in `src/types/lms.ts`.
 * 2. Initialize a typed Supabase client (`@supabase/supabase-js`) in `src/lib/supabase.ts`.
 * 3. Replace the synchronous lookups below with `supabase.from('...').select(...)`
 *    while keeping component contracts unchanged.
 */
export const courseRepository = {
  getAllSubjects(): SubjectEntity[] {
    return LMS_SUBJECTS;
  },

  getSubjectById(subjectId: SubjectCode): SubjectEntity | undefined {
    return LMS_SUBJECTS.find((subject) => subject.id === subjectId);
  },

  getChaptersBySubject(subjectId: SubjectCode): ChapterEntity[] {
    return LMS_CHAPTERS.filter((chapter) => chapter.subjectId === subjectId).sort(
      (a, b) => a.orderIndex - b.orderIndex
    );
  },

  getChapterById(chapterId: string): ChapterEntity | undefined {
    return LMS_CHAPTERS.find((chapter) => chapter.id === chapterId);
  },

  getLessonsByChapter(chapterId: string): LessonEntity[] {
    return LMS_LESSONS.filter((lesson) => lesson.chapterId === chapterId).sort(
      (a, b) => a.orderIndex - b.orderIndex
    );
  },

  getLessonsBySubject(subjectId: SubjectCode): LessonEntity[] {
    return LMS_LESSONS.filter((lesson) => lesson.subjectId === subjectId).sort(
      (a, b) => a.orderIndex - b.orderIndex
    );
  },

  getLessonById(lessonId: string): LessonEntity | undefined {
    return LMS_LESSONS.find((lesson) => lesson.id === lessonId);
  },

  filterLessons(
    lessons: LessonEntity[],
    options: CourseFilterOptions
  ): LessonEntity[] {
    const normalizedQuery = (options.query ?? '').trim().toLowerCase();

    return lessons.filter((lesson) => {
      const matchesQuery =
        normalizedQuery === '' ||
        lesson.title.toLowerCase().includes(normalizedQuery) ||
        lesson.summary.toLowerCase().includes(normalizedQuery) ||
        lesson.videoSection.keyTopics.some((t) =>
          t.toLowerCase().includes(normalizedQuery)
        );

      const matchesDifficulty =
        !options.difficulty ||
        options.difficulty === 'ALL' ||
        lesson.difficulty === options.difficulty;

      const matchesResourceType =
        !options.resourceType ||
        options.resourceType === 'ALL' ||
        (options.resourceType === 'video' && lesson.hasVideo) ||
        (options.resourceType === 'pdf' && lesson.hasPdf) ||
        (options.resourceType === 'mcq' && lesson.mcqQuestions.length > 0);

      return matchesQuery && matchesDifficulty && matchesResourceType;
    });
  },
};
