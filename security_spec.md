# Security Specification & Payload TDD — FrontendCore Mastery

## 1. Data Invariants
1. Regular students and parents can read/write only their own `/users/{userId}` document and cannot escalate `role` to `'admin'` or `'teacher'`.
2. Verified Admin (`asusadmin21@gmail.com` with `email_verified: true` or an entry in `/admins/{uid}`) can manage `/teacherGrants`, `/admins`, `/studentsRoster`, and view full platform analytics.
3. Teachers (verified users whose normalized email exists in active `/teacherGrants/{emailKey}`) can manage their `/studentsRoster`, `/parentCodes`, `/customTests`, `/assignments`, `/attendance`, and grade `/submissions` (`score`, `feedback`, `status`, `gradedByUid`, `gradedAt`).
4. Parents can only access a student's `/studentsRoster`, `/attendance`, `/submissions`, `/aiAssessments`, and `/parentNotes` when their `parentEmail` matches OR they hold a verified `/parentLinks/{parentUid}_{rosterId}` created with a valid `/parentCodes/{code}`.
5. Once a student creates `/users/{userId}/testAttempts/{questionId}`, they cannot `update` or `delete` it.
6. Every document ID passes `isValidId()` (`^[a-zA-Z0-9_\-]+$`, 1–128 chars), all strings/arrays have explicit `.size()` bounds, and all timestamps are enforced against `request.time`.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated read on `/users/{uid}` -> DENIED
2. Student A `get` or `list` on `/users/{studentB}` -> DENIED
3. Student self-escalation `create` `/users/{uid}` with `role: "admin"` or `role: "teacher"` -> DENIED
4. Student `update` `/users/{uid}` modifying `role` -> DENIED
5. Shadow field injection `update` `/users/{uid}` with ghost field `isVerified: true` -> DENIED
6. Student `create` `/teacherGrants/{grantId}` -> DENIED
7. Student `update` `/submissions/{subId}` modifying `score: 100` -> DENIED
8. Parent B reading Student A's `/attendance/{recordId}` without valid `/parentLinks/{parentB_rosterA}` -> DENIED
9. Unverified email spoofing admin email (`email_verified: false`) -> DENIED
10. Document ID poisoning (`rosterId` > 128 chars or containing `$`) -> DENIED
11. Client-forged timestamp (`createdAt` != `request.time`) -> DENIED
12. Oversized array (`completedLessons.size() > 100`) -> DENIED
