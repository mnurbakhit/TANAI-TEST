import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User as FirebaseUser } from 'firebase/auth';
import type {
  Attempt,
  AttemptStatus,
  ChatMessage,
  LeaderboardEntry,
  OlympiadRegistration,
  Question,
  Quiz,
  QuizDraft,
  UserProfile,
} from '../types/olympiad';
import { BOOTSTRAPPED_ADMIN_EMAIL, db, handleFirestoreError, OperationType } from './firebase';
import { SAMPLE_OLYMPIAD_PACK } from './seedData';
import { clampNum, clampStr, gradeAttempt, LIMITS, makeSafeId } from './validation';

const SAMPLE_SEED_FLAG_ID = 'olympiad_pack_v1';

export async function ensureUserProfile(firebaseUser: FirebaseUser): Promise<UserProfile> {
  const uid = firebaseUser.uid;
  const userPath = `users/${uid}`;
  const isBootstrappedAdmin =
    Boolean(firebaseUser.emailVerified) &&
    firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  let profileSnap;
  try {
    profileSnap = await getDoc(doc(db, 'users', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  if (profileSnap.exists()) {
    const data = profileSnap.data() as UserProfile;
    return data;
  }

  const displayName = clampStr(
    firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
    LIMITS.DISPLAY_NAME_MAX,
  );
  const email = clampStr(firebaseUser.email || 'unknown@example.com', LIMITS.EMAIL_MAX);

  const newProfile = {
    uid,
    displayName,
    email,
    school: '',
    grade: '',
    role: isBootstrappedAdmin ? 'admin' : 'student',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid), newProfile);
    // Initialize non-PII leaderboard record lazily on first submission or profile edit
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, userPath);
  }

  const created = await getDoc(doc(db, 'users', uid));
  return created.data() as UserProfile;
}

export async function updateUserProfile(
  uid: string,
  updates: { displayName: string; school: string; grade: string; rdCode?: string },
): Promise<UserProfile> {
  const displayName = clampStr(updates.displayName || 'Сурагч', LIMITS.DISPLAY_NAME_MAX);
  const school = clampStr(updates.school, LIMITS.SCHOOL_MAX);
  const grade = clampStr(updates.grade, LIMITS.GRADE_MAX);
  const rdCode =
    updates.rdCode !== undefined ? clampStr(updates.rdCode.toUpperCase(), LIMITS.RD_CODE_MAX) : undefined;

  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName,
      school,
      grade,
      ...(rdCode !== undefined ? { rdCode } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }

  // Sync non-PII displayName/school to leaderboard if entry already exists
  try {
    const lbRef = doc(db, 'leaderboard', uid);
    const lbSnap = await getDoc(lbRef);
    if (lbSnap.exists()) {
      await updateDoc(lbRef, {
        displayName,
        school,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `leaderboard/${uid}`);
  }

  const refreshed = await getDoc(doc(db, 'users', uid));
  return refreshed.data() as UserProfile;
}

export async function checkIsAdmin(firebaseUser: FirebaseUser): Promise<boolean> {
  if (
    firebaseUser.emailVerified &&
    firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  ) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', firebaseUser.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchAccessibleQuizzes(uid: string, isAdmin: boolean): Promise<Quiz[]> {
  try {
    if (isAdmin) {
      const q = query(collection(db, 'quizzes'), orderBy('updatedAt', 'desc'), limit(100));
      const snap = await getDocs(q);
      return snap.docs.map((d) => d.data() as Quiz);
    }

    // Two explicit scoped queries matching firestore.rules `allow list`
    const [pubSnap, mineSnap] = await Promise.all([
      getDocs(query(collection(db, 'quizzes'), where('isPublished', '==', true), limit(100))),
      getDocs(query(collection(db, 'quizzes'), where('createdBy', '==', uid), limit(100))),
    ]);

    const map = new Map<string, Quiz>();
    for (const d of pubSnap.docs) {
      map.set(d.id, d.data() as Quiz);
    }
    for (const d of mineSnap.docs) {
      map.set(d.id, d.data() as Quiz);
    }

    return Array.from(map.values()).sort((a, b) => {
      const tA = a.updatedAt?.toMillis?.() ?? 0;
      const tB = b.updatedAt?.toMillis?.() ?? 0;
      return tB - tA;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'quizzes');
  }
}

export async function fetchQuizQuestions(quizId: string): Promise<Question[]> {
  const path = `quizzes/${quizId}/questions`;
  try {
    const snap = await getDocs(
      query(collection(db, 'quizzes', quizId, 'questions'), orderBy('order', 'asc'), limit(100)),
    );
    return snap.docs.map((d) => d.data() as Question);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveQuizWithQuestions(
  draft: QuizDraft,
  profile: UserProfile,
  isAdmin: boolean,
): Promise<Quiz> {
  const isEdit = Boolean(draft.id);
  const quizId = draft.id || makeSafeId('quiz');
  const existingQuestions = isEdit ? await fetchQuizQuestions(quizId) : [];

  const totalPoints = draft.questions.reduce((acc, q) => acc + clampNum(Math.round(q.points), 1, 100), 0);
  const batch = writeBatch(db);
  const quizRef = doc(db, 'quizzes', quizId);

  if (isEdit) {
    batch.update(quizRef, {
      title: clampStr(draft.title, LIMITS.QUIZ_TITLE_MAX),
      description: clampStr(draft.description, LIMITS.QUIZ_DESC_MAX),
      subject: draft.subject,
      mode: draft.mode,
      difficulty: draft.difficulty,
      durationMinutes: clampNum(Math.round(draft.durationMinutes), LIMITS.DURATION_MIN, LIMITS.DURATION_MAX),
      passingScore: clampNum(Math.round(draft.passingScore), LIMITS.PASSING_MIN, LIMITS.PASSING_MAX),
      questionCount: draft.questions.length,
      totalPoints,
      isPublished: draft.isPublished,
      ...(isAdmin ? { isOfficial: draft.isOfficial } : {}),
      shuffleQuestions: draft.shuffleQuestions,
      creatorName: clampStr(profile.displayName, LIMITS.DISPLAY_NAME_MAX),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(quizRef, {
      id: quizId,
      title: clampStr(draft.title, LIMITS.QUIZ_TITLE_MAX),
      description: clampStr(draft.description, LIMITS.QUIZ_DESC_MAX),
      subject: draft.subject,
      mode: draft.mode,
      difficulty: draft.difficulty,
      durationMinutes: clampNum(Math.round(draft.durationMinutes), LIMITS.DURATION_MIN, LIMITS.DURATION_MAX),
      passingScore: clampNum(Math.round(draft.passingScore), LIMITS.PASSING_MIN, LIMITS.PASSING_MAX),
      questionCount: draft.questions.length,
      totalPoints,
      isPublished: draft.isPublished,
      isOfficial: isAdmin ? draft.isOfficial : false,
      shuffleQuestions: draft.shuffleQuestions,
      createdBy: profile.uid,
      creatorName: clampStr(profile.displayName, LIMITS.DISPLAY_NAME_MAX),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const keepIds = new Set<string>();
  const existingMap = new Map(existingQuestions.map((q) => [q.id, q]));

  draft.questions.forEach((q, idx) => {
    const qId = q.id && LIMITS.ID_PATTERN.test(q.id) ? q.id : makeSafeId('q');
    keepIds.add(qId);
    const qRef = doc(db, 'quizzes', quizId, 'questions', qId);
    const options =
      q.type === 'mcq'
        ? q.options.map((o) => clampStr(o, 250)).filter(Boolean).slice(0, LIMITS.OPTION_MAX)
        : [];
    const payload = {
      order: idx,
      prompt: clampStr(q.prompt, LIMITS.QUESTION_PROMPT_MAX),
      type: q.type,
      options,
      correctAnswer: clampStr(q.correctAnswer, LIMITS.CORRECT_ANSWER_MAX),
      points: clampNum(Math.round(q.points), LIMITS.POINTS_MIN, LIMITS.POINTS_MAX),
      explanation: clampStr(q.explanation, LIMITS.EXPLANATION_MAX),
      updatedAt: serverTimestamp(),
    };

    if (existingMap.has(qId)) {
      batch.update(qRef, payload);
    } else {
      batch.set(qRef, {
        id: qId,
        quizId,
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
  });

  // Delete removed questions
  for (const oldQ of existingQuestions) {
    if (!keepIds.has(oldQ.id)) {
      batch.delete(doc(db, 'quizzes', quizId, 'questions', oldQ.id));
    }
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, isEdit ? OperationType.UPDATE : OperationType.CREATE, `quizzes/${quizId}`);
  }

  const saved = await getDoc(quizRef);
  return saved.data() as Quiz;
}

export async function deleteQuizAndQuestions(quizId: string): Promise<void> {
  const questions = await fetchQuizQuestions(quizId);
  const batch = writeBatch(db);
  for (const q of questions) {
    batch.delete(doc(db, 'quizzes', quizId, 'questions', q.id));
  }
  batch.delete(doc(db, 'quizzes', quizId));
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `quizzes/${quizId}`);
  }
}

export async function deleteQuestionDoc(quizId: string, questionId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'quizzes', quizId, 'questions', questionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `quizzes/${quizId}/questions/${questionId}`);
  }
}

export async function startAttempt(
  quiz: Quiz,
  questions: Question[],
  profile: UserProfile,
): Promise<Attempt> {
  const attemptId = makeSafeId('att');
  const maxScore = questions.reduce((sum, q) => sum + q.points, 0);
  const durationLimitSec = clampNum(quiz.durationMinutes * 60, 60, 14400);

  const payload = {
    id: attemptId,
    quizId: quiz.id,
    quizOwnerId: quiz.createdBy,
    quizTitle: clampStr(quiz.title, LIMITS.QUIZ_TITLE_MAX),
    subject: quiz.subject,
    mode: quiz.mode,
    userId: profile.uid,
    userName: clampStr(profile.displayName, LIMITS.DISPLAY_NAME_MAX),
    status: 'in_progress' as AttemptStatus,
    durationLimitSec,
    timeSpentSec: 0,
    score: 0,
    maxScore,
    percentage: 0,
    passed: false,
    correctCount: 0,
    totalQuestions: questions.length,
    tabSwitchCount: 0,
    fullscreenExitAttempts: 0,
    answers: {} as Record<string, string>,
    correctMap: {} as Record<string, boolean>,
    startedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'attempts', attemptId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `attempts/${attemptId}`);
  }

  const created = await getDoc(doc(db, 'attempts', attemptId));
  return created.data() as Attempt;
}

export async function submitAndGradeAttempt(params: {
  attemptId: string;
  quiz: Quiz;
  questions: Question[];
  profile: UserProfile;
  answers: Record<string, string>;
  timeSpentSec: number;
  tabSwitchCount: number;
  fullscreenExitAttempts: number;
  status: 'submitted' | 'timed_out';
}): Promise<Attempt> {
  const {
    attemptId,
    quiz,
    questions,
    profile,
    answers,
    timeSpentSec,
    tabSwitchCount,
    fullscreenExitAttempts,
    status,
  } = params;

  const cleanAnswers: Record<string, string> = {};
  for (const q of questions) {
    const raw = answers[q.id];
    if (typeof raw === 'string' && raw.trim().length > 0) {
      cleanAnswers[q.id] = clampStr(raw, LIMITS.CORRECT_ANSWER_MAX);
    }
  }

  const graded = gradeAttempt(questions, cleanAnswers, quiz.passingScore);
  const safeTime = clampNum(Math.round(timeSpentSec), 0, quiz.durationMinutes * 60);

  // Read current leaderboard doc before batch write
  const lbRef = doc(db, 'leaderboard', profile.uid);
  let currentLb: LeaderboardEntry | null = null;
  try {
    const lbSnap = await getDoc(lbRef);
    if (lbSnap.exists()) {
      currentLb = lbSnap.data() as LeaderboardEntry;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `leaderboard/${profile.uid}`);
  }

  const batch = writeBatch(db);
  const attemptRef = doc(db, 'attempts', attemptId);
  batch.update(attemptRef, {
    status,
    answers: cleanAnswers,
    correctMap: graded.correctMap,
    score: graded.score,
    maxScore: graded.maxScore,
    percentage: graded.percentage,
    passed: graded.passed,
    correctCount: graded.correctCount,
    totalQuestions: graded.totalQuestions,
    timeSpentSec: safeTime,
    tabSwitchCount: clampNum(tabSwitchCount, 0, 500),
    fullscreenExitAttempts: clampNum(fullscreenExitAttempts, 0, 500),
    submittedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  if (currentLb) {
    batch.update(lbRef, {
      displayName: clampStr(profile.displayName, LIMITS.DISPLAY_NAME_MAX),
      school: clampStr(profile.school, LIMITS.SCHOOL_MAX),
      totalPoints: clampNum(currentLb.totalPoints + graded.score, 0, 1000000),
      examsTaken: clampNum(currentLb.examsTaken + 1, 0, 10000),
      bestPercentage: Math.max(currentLb.bestPercentage, graded.percentage),
      totalCorrect: clampNum(currentLb.totalCorrect + graded.correctCount, 0, 100000),
      totalQuestions: clampNum(currentLb.totalQuestions + graded.totalQuestions, 0, 100000),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(lbRef, {
      uid: profile.uid,
      displayName: clampStr(profile.displayName, LIMITS.DISPLAY_NAME_MAX),
      school: clampStr(profile.school, LIMITS.SCHOOL_MAX),
      isPublic: true,
      totalPoints: graded.score,
      examsTaken: 1,
      bestPercentage: graded.percentage,
      totalCorrect: graded.correctCount,
      totalQuestions: graded.totalQuestions,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `attempts/${attemptId}`);
  }

  const finalSnap = await getDoc(attemptRef);
  return finalSnap.data() as Attempt;
}

export async function fetchMyAttempts(uid: string): Promise<Attempt[]> {
  try {
    const q = query(collection(db, 'attempts'), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Attempt)
      .sort((a, b) => (b.startedAt?.toMillis?.() ?? 0) - (a.startedAt?.toMillis?.() ?? 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'attempts');
  }
}

export async function fetchOwnedQuizAttempts(ownerUid: string, isAdmin: boolean): Promise<Attempt[]> {
  try {
    const q = isAdmin
      ? query(collection(db, 'attempts'), limit(100))
      : query(collection(db, 'attempts'), where('quizOwnerId', '==', ownerUid), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Attempt)
      .sort((a, b) => (b.startedAt?.toMillis?.() ?? 0) - (a.startedAt?.toMillis?.() ?? 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'attempts');
  }
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const q = query(collection(db, 'leaderboard'), where('isPublic', '==', true), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as LeaderboardEntry)
      .sort((a, b) => b.totalPoints - a.totalPoints || b.bestPercentage - a.bestPercentage);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'leaderboard');
  }
}

export async function loadSampleOlympiadPack(profile: UserProfile, isAdmin: boolean): Promise<number> {
  const flagRef = doc(db, 'seedMeta', SAMPLE_SEED_FLAG_ID);
  try {
    const flagSnap = await getDoc(flagRef);
    if (flagSnap.exists()) {
      return 0;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `seedMeta/${SAMPLE_SEED_FLAG_ID}`);
  }

  const batch = writeBatch(db);
  for (const seed of SAMPLE_OLYMPIAD_PACK) {
    const quizRef = doc(db, 'quizzes', seed.id);
    const totalPoints = seed.questions.reduce((s, q) => s + q.points, 0);
    batch.set(quizRef, {
      id: seed.id,
      title: seed.title,
      description: seed.description,
      subject: seed.subject,
      mode: seed.mode,
      difficulty: seed.difficulty,
      durationMinutes: seed.durationMinutes,
      passingScore: seed.passingScore,
      questionCount: seed.questions.length,
      totalPoints,
      isPublished: true,
      isOfficial: isAdmin,
      shuffleQuestions: seed.shuffleQuestions,
      createdBy: profile.uid,
      creatorName: clampStr(profile.displayName, LIMITS.DISPLAY_NAME_MAX),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const q of seed.questions) {
      batch.set(doc(db, 'quizzes', seed.id, 'questions', q.id), {
        id: q.id,
        quizId: seed.id,
        order: q.order,
        prompt: q.prompt,
        type: q.type,
        options: q.options,
        correctAnswer: q.correctAnswer,
        points: q.points,
        explanation: q.explanation,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  batch.set(flagRef, {
    id: SAMPLE_SEED_FLAG_ID,
    loadedBy: profile.uid,
    packName: 'National Olympiad Starter Pack',
    loadedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'seedMeta');
  }

  return SAMPLE_OLYMPIAD_PACK.length;
}

export function subscribeChatMessages(
  onData: (messages: ChatMessage[]) => void,
  onError: (err: unknown) => void,
): () => void {
  const q = query(
    collection(db, 'chatMessages'),
    where('channel', '==', 'general'),
    orderBy('createdAt', 'asc'),
    limit(80),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as ChatMessage));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'chatMessages');
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export async function sendChatMessage(params: {
  profile: UserProfile;
  role: 'student' | 'teacher' | 'admin';
  text: string;
}): Promise<void> {
  const msgId = makeSafeId('msg');
  const cleanText = clampStr(params.text, LIMITS.CHAT_TEXT_MAX);
  if (!cleanText) return;
  try {
    await setDoc(doc(db, 'chatMessages', msgId), {
      id: msgId,
      channel: 'general',
      senderId: params.profile.uid,
      senderName: clampStr(params.profile.displayName, LIMITS.DISPLAY_NAME_MAX),
      senderRole: params.role,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `chatMessages/${msgId}`);
  }
}

export async function fetchMyOlympiadRegistrations(uid: string): Promise<OlympiadRegistration[]> {
  try {
    const q = query(
      collection(db, 'olympiadRegistrations'),
      where('userId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as OlympiadRegistration);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'olympiadRegistrations');
  }
}

export async function registerForOlympiad(params: {
  olympiadId: string;
  olympiadTitle: string;
  profile: UserProfile;
}): Promise<OlympiadRegistration> {
  const regId = `${params.profile.uid}_${params.olympiadId}`.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, LIMITS.ID_MAX);
  const payload = {
    id: regId,
    olympiadId: params.olympiadId,
    olympiadTitle: clampStr(params.olympiadTitle, LIMITS.QUIZ_TITLE_MAX),
    userId: params.profile.uid,
    userName: clampStr(params.profile.displayName, LIMITS.DISPLAY_NAME_MAX),
    rdCode: clampStr(params.profile.rdCode || '', LIMITS.RD_CODE_MAX),
    registeredAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'olympiadRegistrations', regId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `olympiadRegistrations/${regId}`);
  }
  const snap = await getDoc(doc(db, 'olympiadRegistrations', regId));
  return snap.data() as OlympiadRegistration;
}

export async function cancelOlympiadRegistration(regId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'olympiadRegistrations', regId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `olympiadRegistrations/${regId}`);
  }
}
