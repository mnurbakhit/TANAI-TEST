import type { GradingSummary, Question, QuestionDraft, QuizDraft } from '../types/olympiad';

// Exact bounds synchronized with firebase-blueprint.json & firestore.rules
export const LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  DISPLAY_NAME_MAX: 100,
  EMAIL_MAX: 160,
  SCHOOL_MAX: 120,
  GRADE_MAX: 40,
  RD_CODE_MAX: 32,
  CHAT_TEXT_MAX: 600,
  QUIZ_TITLE_MAX: 140,
  QUIZ_DESC_MAX: 1000,
  DURATION_MIN: 1,
  DURATION_MAX: 240,
  PASSING_MIN: 0,
  PASSING_MAX: 100,
  QUESTIONS_MAX: 100,
  QUESTION_PROMPT_MAX: 2000,
  OPTION_MAX: 6,
  CORRECT_ANSWER_MAX: 300,
  POINTS_MIN: 1,
  POINTS_MAX: 100,
  EXPLANATION_MAX: 1500,
};

export function clampStr(val: string, max: number): string {
  return val.trim().slice(0, max);
}

export function clampNum(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function makeSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'id';
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return `${cleanPrefix}_${rand}`.slice(0, LIMITS.ID_MAX);
}

export function normalizeTextAnswer(val: string): string {
  return val.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function isQuestionAnswerCorrect(question: Question, rawGiven: string | undefined): boolean {
  if (!rawGiven || !rawGiven.trim()) return false;
  if (question.type === 'mcq') {
    return rawGiven.trim() === question.correctAnswer.trim();
  }
  if (question.type === 'numeric') {
    const cleanGiven = rawGiven.trim().replace(/,/g, '');
    const cleanExpected = question.correctAnswer.trim().replace(/,/g, '');
    const givenNum = Number(cleanGiven);
    const expectedNum = Number(cleanExpected);
    if (Number.isFinite(givenNum) && Number.isFinite(expectedNum)) {
      return Math.abs(givenNum - expectedNum) <= 1e-4;
    }
    return normalizeTextAnswer(rawGiven) === normalizeTextAnswer(question.correctAnswer);
  }
  return normalizeTextAnswer(rawGiven) === normalizeTextAnswer(question.correctAnswer);
}

export function gradeAttempt(
  questions: Question[],
  answers: Record<string, string>,
  passingScore: number,
): GradingSummary {
  let score = 0;
  let maxScore = 0;
  let correctCount = 0;
  const correctMap: Record<string, boolean> = {};

  for (const q of questions) {
    maxScore += q.points;
    const ok = isQuestionAnswerCorrect(q, answers[q.id]);
    correctMap[q.id] = ok;
    if (ok) {
      correctCount += 1;
      score += q.points;
    }
  }

  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 1000) / 10 : 0;
  const passed = percentage >= passingScore;

  return {
    score,
    maxScore,
    percentage,
    passed,
    correctCount,
    totalQuestions: questions.length,
    correctMap,
  };
}

export function validateQuizDraft(draft: QuizDraft): string | null {
  if (!draft.title.trim()) return 'Enter a title for this quiz or exam.';
  if (draft.title.trim().length > LIMITS.QUIZ_TITLE_MAX) {
    return `Title must be ${LIMITS.QUIZ_TITLE_MAX} characters or fewer.`;
  }
  if (draft.description.length > LIMITS.QUIZ_DESC_MAX) {
    return `Description must be ${LIMITS.QUIZ_DESC_MAX} characters or fewer.`;
  }
  if (draft.durationMinutes < LIMITS.DURATION_MIN || draft.durationMinutes > LIMITS.DURATION_MAX) {
    return `Duration must be between ${LIMITS.DURATION_MIN} and ${LIMITS.DURATION_MAX} minutes.`;
  }
  if (draft.passingScore < LIMITS.PASSING_MIN || draft.passingScore > LIMITS.PASSING_MAX) {
    return 'Passing score must be between 0% and 100%.';
  }
  if (draft.questions.length === 0) {
    return 'Add at least one question before saving.';
  }
  if (draft.questions.length > LIMITS.QUESTIONS_MAX) {
    return `Maximum ${LIMITS.QUESTIONS_MAX} questions per quiz.`;
  }

  for (let i = 0; i < draft.questions.length; i += 1) {
    const q: QuestionDraft = draft.questions[i];
    const num = i + 1;
    if (!q.prompt.trim()) return `Question ${num} needs a prompt.`;
    if (q.prompt.length > LIMITS.QUESTION_PROMPT_MAX) {
      return `Question ${num} prompt exceeds ${LIMITS.QUESTION_PROMPT_MAX} characters.`;
    }
    if (q.points < LIMITS.POINTS_MIN || q.points > LIMITS.POINTS_MAX) {
      return `Question ${num} points must be between 1 and 100.`;
    }
    if (q.type === 'mcq') {
      const validOpts = q.options.map((o) => o.trim()).filter(Boolean);
      if (validOpts.length < 2) {
        return `Question ${num} requires at least 2 non-empty choices.`;
      }
      if (validOpts.length > LIMITS.OPTION_MAX) {
        return `Question ${num} allows at most ${LIMITS.OPTION_MAX} choices.`;
      }
      const correctIdx = Number(q.correctAnswer);
      if (!Number.isInteger(correctIdx) || correctIdx < 0 || correctIdx >= q.options.length || !q.options[correctIdx]?.trim()) {
        return `Question ${num} needs a valid correct option selected.`;
      }
    } else if (!q.correctAnswer.trim()) {
      return `Question ${num} needs a correct answer.`;
    }
  }

  return null;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCompactTime(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export function parseFirestoreErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed?.error) {
      if (parsed.error.includes('Quota exceeded')) {
        return 'Daily database quota exceeded. It resets at midnight Pacific.';
      }
      if (parsed.error.toLowerCase().includes('permission')) {
        return 'You do not have permission for this action. Sign in with a verified Google account.';
      }
      return parsed.error;
    }
  } catch {
    // Plain error message
  }
  if (raw.includes('Quota exceeded')) {
    return 'Daily database quota exceeded. It resets at midnight Pacific.';
  }
  return raw;
}
