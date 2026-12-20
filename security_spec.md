# Security Specification — Olympiad Arena

## 1. Data Invariants
1. **PII Isolation**: User emails reside exclusively in `/users/{uid}` and are readable only by the owning user or verified admins (`email_verified == true`). `/leaderboard/{uid}` stores zero email or contact PII.
2. **No Self-Assigned Admin**: Users creating `/users/{uid}` may only assign `role: "student"` unless verified as the bootstrapped admin or present in `/admins/{uid}`. Users may never modify `role` or `uid`.
3. **Quiz Ownership**: Only verified signed-in creators or admins can create `/quizzes/{quizId}` with `createdBy == request.auth.uid`. Only the quiz creator or an admin can edit/delete a quiz or its `/questions/{questionId}` subcollection.
4. **Master Gate on Questions**: Reading `/quizzes/{quizId}/questions/{questionId}` requires the parent quiz to exist and be either published, owned by the caller, or accessed by an admin.
5. **Attempt Integrity & Terminal Locking**: Every `/attempts/{attemptId}` references an existing quiz (`exists()`), enforces `quizOwnerId == parentQuiz.createdBy`, binds `userId == request.auth.uid`, and forbids any non-admin client update once `status` is `'submitted'` or `'timed_out'`.
6. **Temporal Integrity**: `createdAt`, `startedAt`, `grantedAt`, `loadedAt`, and `updatedAt` are strictly validated against `request.time`.
7. **ID & Payload Bounds**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (<= 128 chars). Every string, list, and map enforces explicit size limits.
8. **Secure List Queries**: No blanket `allow list: if isSignedIn();` rules exist. Every `allow list` validates `resource.data`.

## 2. Dirty Dozen Adversarial Payloads
1. **Role Escalation**: User creates `/users/alice` with `{"uid":"alice","role":"admin",...}` -> DENIED.
2. **Email Spoofing**: Unverified token (`email_verified: false`) matching admin email writes `/admins/eve` -> DENIED.
3. **PII Cross-Read**: Signed-in user `bob` reads `/users/alice` -> DENIED.
4. **Shadow Field Injection**: User updates `/users/alice` with extra field `isVerified: true` -> DENIED (`hasOnly` + `affectedKeys`).
5. **Impersonated Quiz Owner**: `bob` creates `/quizzes/q1` with `createdBy: "alice"` -> DENIED.
6. **Unauthorized Official Flag**: Non-admin student sets `isOfficial: true` on `/quizzes/q1` -> DENIED.
7. **Draft Question Leak**: Student `bob` reads `/quizzes/draft_q/questions/p1` where parent `isPublished == false` -> DENIED.
8. **Orphan Attempt**: `bob` creates `/attempts/a1` referencing nonexistent `quizId: "ghost_quiz"` -> DENIED (`exists()`).
9. **Spoofed Quiz Owner on Attempt**: `bob` sets `quizOwnerId: "bob"` on an attempt for Alice's quiz -> DENIED.
10. **Terminal State Tampering**: `bob` updates `/attempts/a1` from `status: "submitted"` to higher `score` -> DENIED.
11. **Oversized Prompt / Resource Poisoning**: Author writes a `prompt` > 2000 chars or `options` list > 6 items -> DENIED.
12. **Client Timestamp Forgery**: `bob` creates `/attempts/a1` with backdated `startedAt` != `request.time` -> DENIED.
