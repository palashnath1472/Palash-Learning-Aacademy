# Firestore Security Specification — Palash Learning Academy

## 1. Data Invariants
1. **Profile Identity & Anti-Privilege Escalation**: A user may only create `/users/{userId}` where `userId == request.auth.uid`, `uid == request.auth.uid`, and `role == 'student'` (unless `isAdmin()`). Non-admins can never modify `role`, `uid`, `email`, or `createdAt`.
2. **PII Isolation**: `/users/{userId}` holds `email` and `phone` and is strictly readable (`get`) only by `userId == request.auth.uid` or `isAdmin()`, and `list` is restricted solely to `isAdmin()`.
3. **Enrollment Ownership**: `/enrollments/{enrollmentId}` records must carry `studentId == request.auth.uid` on create, valid `subjectId` (`ICT`, `Accounting`, `Finance`), and deterministic document IDs. `list` queries enforce `resource.data.studentId == request.auth.uid || isAdmin()`.
4. **Lesson Progress Integrity**: `/lessonProgress/{progressId}` requires `studentId == request.auth.uid` on create; updates may only mutate `completed` and `completedAt` (`request.time`), keeping `studentId`, `lessonId`, and `subjectId` immutable.
5. **Quiz Score Validity & Immutability**: `/quizResults/{resultId}` enforces `0 <= score <= totalQuestions <= 100`, `totalQuestions >= 1`, `studentId == request.auth.uid`, and `submittedAt == request.time`. Records are immutable on update.
6. **Lesson Video Admin Gate**: `/lessonVideos/{lessonId}` permits public reads (`get`, `list`) for course playback without PII, while `create`, `update`, and `delete` strictly require verified `isAdmin()` and an `https://` `videoUrl`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Self-Role Escalation**: Student sends `POST /users/{uid}` with `{ role: "admin" }`.
2. **Unverified Admin Spoof**: Token has `email: "palashnath1472@gmail.com"` with `email_verified: false`.
3. **Shadow Field Injection on Profile**: Student updates `/users/{uid}` with extra field `{ isVerified: true }`.
4. **Cross-Student PII Read**: Student A calls `get /users/{studentB}` or `list /users`.
5. **Cross-Student Progress Write**: Student A writes `/lessonProgress/{studentB}_l-ict-1-1` with `studentId: studentB`.
6. **Progress Lesson Hijack on Update**: Student updates `/lessonProgress/{uid}_l-ict-1-1` changing `lessonId` or `subjectId`.
7. **Forged Timestamp**: Client sends `completedAt` or `submittedAt` in the past instead of `request.time` (`serverTimestamp()`).
8. **Score Exceeds Total Questions**: Student writes `/quizResults/{id}` with `{ score: 15, totalQuestions: 10 }`.
9. **Unauthorized Subject Code**: Enrollment or quiz payload uses `{ subjectId: "Mathematics" }`.
10. **Student Video Tampering**: Authenticated student attempts `setDoc` or `deleteDoc` on `/lessonVideos/l-ict-1-1`.
11. **Non-HTTPS Video Injection**: Admin attempts to save `{ videoUrl: "javascript:alert(1)" }` in `/lessonVideos/l-ict-1-1`.
12. **ID Poisoning**: Client writes a 1,500-character document ID containing invalid characters (`/../`).
