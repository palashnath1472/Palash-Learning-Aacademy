import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isPermissionDeniedError,
  OperationType,
  toIsoTimestamp,
} from '../lib/firebaseClient';
import { SubjectCode } from '../types/lms';
import { parseVideoUrl } from '../utils/videoUrl';

export interface LessonVideoRecord {
  lessonId: string;
  subjectId: SubjectCode;
  videoUrl: string | null;
  updatedAt: string;
}

export interface FetchLessonVideosResult {
  videosByLessonId: Record<string, string | null>;
  updatedAtByLessonId: Record<string, string>;
  errorMessage?: string;
  schemaMissing?: boolean;
}

export interface MutateLessonVideoResult {
  success: boolean;
  errorMessage?: string;
}

function mapFirebaseVideoError(error: unknown): string {
  if (isPermissionDeniedError(error)) {
    return 'অনুমতি নেই: শুধুমাত্র যাচাইকৃত Admin অ্যাকাউন্ট ভিডিও URL যোগ, পরিবর্তন বা মুছতে পারবে।';
  }
  return error instanceof Error
    ? error.message
    : 'Cloud Firestore ডাটাবেসের সাথে সংযোগে সমস্যা হয়েছে।';
}

export const lessonVideoService = {
  async fetchAllLessonVideos(): Promise<FetchLessonVideosResult> {
    if (!db) {
      return {
        videosByLessonId: {},
        updatedAtByLessonId: {},
        errorMessage: 'Firebase কনফিগার করা হয়নি।',
      };
    }

    const path = 'lessonVideos';
    try {
      const snapshot = await getDocs(query(collection(db, path), limit(100)));
      const videosByLessonId: Record<string, string | null> = {};
      const updatedAtByLessonId: Record<string, string> = {};

      for (const docSnap of snapshot.docs) {
        const row = docSnap.data();
        const lessonId = String(row.lessonId ?? docSnap.id);
        videosByLessonId[lessonId] =
          typeof row.videoUrl === 'string' ? row.videoUrl : null;
        if (row.updatedAt) {
          updatedAtByLessonId[lessonId] = toIsoTimestamp(row.updatedAt);
        }
      }

      return {
        videosByLessonId,
        updatedAtByLessonId,
      };
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.LIST, path);
      }
      return {
        videosByLessonId: {},
        updatedAtByLessonId: {},
        errorMessage: mapFirebaseVideoError(error),
      };
    }
  },

  async saveLessonVideo(params: {
    lessonId: string;
    subjectId: SubjectCode;
    rawUrl: string;
    adminUserId: string;
  }): Promise<MutateLessonVideoResult> {
    if (!db) {
      return {
        success: false,
        errorMessage: 'Firebase কনফিগার করা হয়নি।',
      };
    }

    const authUid = auth?.currentUser?.uid;
    if (!authUid || authUid !== params.adminUserId) {
      return {
        success: false,
        errorMessage: 'অনুগ্রহ করে যাচাইকৃত Admin অ্যাকাউন্ট দিয়ে পুনরায় লগইন করুন।',
      };
    }

    const trimmed = params.rawUrl.trim();
    const parsed = parseVideoUrl(trimmed);

    if (parsed.status === 'missing') {
      return {
        success: false,
        errorMessage:
          'অনুগ্রহ করে একটি বৈধ ভিডিও URL লিখুন অথবা ভিডিও সরাতে "মুছে ফেলুন" ব্যবহার করুন।',
      };
    }

    if (parsed.status === 'invalid') {
      return {
        success: false,
        errorMessage: parsed.reason,
      };
    }

    if (!trimmed.startsWith('https://') || trimmed.length > 500 || trimmed.length < 10) {
      return {
        success: false,
        errorMessage: 'ভিডিও URL অবশ্যই https:// দিয়ে শুরু হতে হবে এবং ৫০০ অক্ষরের মধ্যে হতে হবে।',
      };
    }

    const docPath = `lessonVideos/${params.lessonId}`;
    const docRef = doc(db, 'lessonVideos', params.lessonId);

    try {
      const existing = await getDoc(docRef);
      if (!existing.exists()) {
        await setDoc(docRef, {
          lessonId: params.lessonId.slice(0, 64),
          subjectId: params.subjectId,
          videoUrl: trimmed,
          updatedBy: authUid,
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(docRef, {
          subjectId: params.subjectId,
          videoUrl: trimmed,
          updatedBy: authUid,
          updatedAt: serverTimestamp(),
        });
      }

      return { success: true };
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.WRITE, docPath);
      }
      return {
        success: false,
        errorMessage: mapFirebaseVideoError(error),
      };
    }
  },

  async removeLessonVideo(lessonId: string): Promise<MutateLessonVideoResult> {
    if (!db) {
      return {
        success: false,
        errorMessage: 'Firebase কনফিগার করা হয়নি।',
      };
    }

    const docPath = `lessonVideos/${lessonId}`;
    try {
      await deleteDoc(doc(db, 'lessonVideos', lessonId));
      return { success: true };
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.DELETE, docPath);
      }
      return {
        success: false,
        errorMessage: mapFirebaseVideoError(error),
      };
    }
  },
};
