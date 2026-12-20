import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  DIFFICULTIES,
  SUBJECTS,
  type Difficulty,
  type ExamMode,
  type Question,
  type QuestionDraft,
  type QuestionType,
  type Quiz,
  type QuizDraft,
  type Subject,
} from '../types/olympiad';
import { LIMITS, makeSafeId, validateQuizDraft } from '../lib/validation';

interface QuizBuilderPageProps {
  existingQuiz: Quiz | null;
  existingQuestions: Question[];
  defaultMode: ExamMode;
  isAdmin: boolean;
  saving: boolean;
  onCancel: () => void;
  onSave: (draft: QuizDraft) => Promise<void>;
}

function makeEmptyQuestion(): QuestionDraft {
  return {
    id: makeSafeId('q'),
    prompt: '',
    type: 'mcq',
    options: ['', '', '', ''],
    correctAnswer: '0',
    points: 10,
    explanation: '',
  };
}

export function QuizBuilderPage({
  existingQuiz,
  existingQuestions,
  defaultMode,
  isAdmin,
  saving,
  onCancel,
  onSave,
}: QuizBuilderPageProps) {
  const [title, setTitle] = useState(existingQuiz?.title ?? '');
  const [description, setDescription] = useState(existingQuiz?.description ?? '');
  const [subject, setSubject] = useState<Subject>(existingQuiz?.subject ?? 'Mathematics');
  const [mode, setMode] = useState<ExamMode>(existingQuiz?.mode ?? defaultMode);
  const [difficulty, setDifficulty] = useState<Difficulty>(existingQuiz?.difficulty ?? 'National');
  const [durationMinutes, setDurationMinutes] = useState(existingQuiz?.durationMinutes ?? 20);
  const [passingScore, setPassingScore] = useState(existingQuiz?.passingScore ?? 60);
  const [isPublished, setIsPublished] = useState(existingQuiz?.isPublished ?? true);
  const [isOfficial, setIsOfficial] = useState(existingQuiz?.isOfficial ?? false);
  const [shuffleQuestions, setShuffleQuestions] = useState(existingQuiz?.shuffleQuestions ?? false);
  const [questions, setQuestions] = useState<QuestionDraft[]>(() => {
    if (existingQuestions.length > 0) {
      return existingQuestions.map((q) => ({
        id: q.id,
        prompt: q.prompt,
        type: q.type,
        options: q.type === 'mcq' ? (q.options.length >= 2 ? [...q.options] : ['', '']) : [],
        correctAnswer: q.correctAnswer,
        points: q.points,
        explanation: q.explanation,
      }));
    }
    return [makeEmptyQuestion()];
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const totalPoints = questions.reduce((sum, q) => sum + (Number.isFinite(q.points) ? q.points : 0), 0);

  const updateQuestion = (idx: number, patch: Partial<QuestionDraft>) => {
    setQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, ...patch } : q)));
  };

  const changeQuestionType = (idx: number, newType: QuestionType) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== idx) return q;
        if (newType === 'mcq') {
          return {
            ...q,
            type: 'mcq',
            options: q.options.length >= 2 ? q.options : ['', '', '', ''],
            correctAnswer: '0',
          };
        }
        return {
          ...q,
          type: newType,
          options: [],
          correctAnswer: '',
        };
      }),
    );
  };

  const addOption = (idx: number) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== idx || q.options.length >= LIMITS.OPTION_MAX) return q;
        return { ...q, options: [...q.options, ''] };
      }),
    );
  };

  const removeOption = (qIdx: number, optIdx: number) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx || q.options.length <= 2) return q;
        const nextOpts = q.options.filter((_, k) => k !== optIdx);
        let nextCorrect = Number(q.correctAnswer);
        if (nextCorrect === optIdx) nextCorrect = 0;
        else if (nextCorrect > optIdx) nextCorrect -= 1;
        return { ...q, options: nextOpts, correctAnswer: String(nextCorrect) };
      }),
    );
  };

  const updateOption = (qIdx: number, optIdx: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? { ...q, options: q.options.map((o, k) => (k === optIdx ? value : o)) }
          : q,
      ),
    );
  };

  const moveQuestion = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= questions.length) return;
    setQuestions((prev) => {
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const duplicateQuestion = (idx: number) => {
    if (questions.length >= LIMITS.QUESTIONS_MAX) return;
    setQuestions((prev) => {
      const src = prev[idx];
      const clone: QuestionDraft = {
        ...src,
        id: makeSafeId('q'),
        options: [...src.options],
      };
      const next = [...prev];
      next.splice(idx + 1, 0, clone);
      return next;
    });
  };

  const removeQuestion = (idx: number) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (publishOverride?: boolean) => {
    const draft: QuizDraft = {
      id: existingQuiz?.id,
      title,
      description,
      subject,
      mode,
      difficulty,
      durationMinutes: Number(durationMinutes),
      passingScore: Number(passingScore),
      isPublished: publishOverride ?? isPublished,
      isOfficial: isAdmin ? isOfficial : false,
      shuffleQuestions,
      questions,
    };

    const validationError = validateQuizDraft(draft);
    if (validationError) {
      setErrorMsg(validationError);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setErrorMsg(null);
    await onSave(draft);
  };

  return (
    <div className="max-w-[960px] mx-auto px-6 py-10">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Catalog
      </button>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            {existingQuiz ? 'Edit Assessment' : 'Create Custom Quiz or Exam'}
          </h1>
          <p className="text-sm text-slate-600 mt-1 tabular-nums">
            {questions.length} {questions.length === 1 ? 'question' : 'questions'} · {totalPoints} total points
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSubmit(false)}
            className="px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSubmit(true)}
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Publish'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-800 text-sm rounded-xl px-4 py-3">
          {errorMsg}
        </div>
      )}

      {/* Assessment Metadata */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 mb-8 space-y-6">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Assessment Settings
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label htmlFor="quiz-title" className="block text-xs font-medium text-slate-600 mb-1.5">
              Title
            </label>
            <input
              id="quiz-title"
              type="text"
              maxLength={LIMITS.QUIZ_TITLE_MAX}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Regional Mathematics Qualifier 2026"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="quiz-desc" className="block text-xs font-medium text-slate-600 mb-1.5">
              Description
            </label>
            <textarea
              id="quiz-desc"
              rows={2}
              maxLength={LIMITS.QUIZ_DESC_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline topics covered, instructions, and scoring details..."
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>

          <div>
            <label htmlFor="quiz-subject" className="block text-xs font-medium text-slate-600 mb-1.5">
              Subject
            </label>
            <select
              id="quiz-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value as Subject)}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="quiz-difficulty" className="block text-xs font-medium text-slate-600 mb-1.5">
              Difficulty Tier
            </label>
            <select
              id="quiz-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 mb-1.5">Delivery Mode</span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setMode('quiz')}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'quiz' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Practice Quiz
              </button>
              <button
                type="button"
                onClick={() => setMode('exam')}
                className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'exam' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Locked Fullscreen Exam
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="quiz-dur" className="block text-xs font-medium text-slate-600 mb-1.5">
                Duration (min)
              </label>
              <input
                id="quiz-dur"
                type="number"
                min={LIMITS.DURATION_MIN}
                max={LIMITS.DURATION_MAX}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2.5 font-mono text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="quiz-pass" className="block text-xs font-medium text-slate-600 mb-1.5">
                Pass Score (%)
              </label>
              <input
                id="quiz-pass"
                type="number"
                min={0}
                max={100}
                value={passingScore}
                onChange={(e) => setPassingScore(Number(e.target.value))}
                className="w-full px-3 py-2.5 font-mono text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] tabular-nums"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-2">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={shuffleQuestions}
              onChange={(e) => setShuffleQuestions(e.target.checked)}
              className="rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
            />
            Shuffle question order
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
            />
            Published to catalog
          </label>
          {isAdmin && (
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isOfficial}
                onChange={(e) => setIsOfficial(e.target.checked)}
                className="rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
              />
              Mark as official Olympiad
            </label>
          )}
        </div>
      </section>

      {/* Questions List */}
      <section className="space-y-5 mb-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Questions
          </h2>
          <button
            type="button"
            onClick={() => setQuestions((prev) => [...prev, makeEmptyQuestion()])}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D4ED8] bg-[#1D4ED8]/10 hover:bg-[#1D4ED8]/15 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Question
          </button>
        </div>

        {questions.map((q, idx) => (
          <div key={q.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                Question {idx + 1}
              </span>

              <div className="flex items-center gap-2 flex-wrap">
                <select
                  aria-label={`Question ${idx + 1} type`}
                  value={q.type}
                  onChange={(e) => changeQuestionType(idx, e.target.value as QuestionType)}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  <option value="mcq">Multiple Choice</option>
                  <option value="numeric">Numeric Exact</option>
                  <option value="short">Short Answer</option>
                </select>

                <div className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                  <span>Pts:</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    aria-label={`Question ${idx + 1} points`}
                    value={q.points}
                    onChange={(e) => updateQuestion(idx, { points: Number(e.target.value) })}
                    className="w-16 px-2 py-1.5 font-mono text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>

                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveQuestion(idx, -1)}
                  aria-label="Move question up"
                  className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === questions.length - 1}
                  onClick={() => moveQuestion(idx, 1)}
                  aria-label="Move question down"
                  className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => duplicateQuestion(idx)}
                  aria-label="Duplicate question"
                  className="p-1.5 text-slate-500 hover:text-slate-900 rounded cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={questions.length <= 1}
                  onClick={() => removeQuestion(idx)}
                  aria-label="Remove question"
                  className="p-1.5 text-slate-500 hover:text-red-700 disabled:opacity-30 rounded cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Problem Statement
              </label>
              <textarea
                rows={2}
                maxLength={LIMITS.QUESTION_PROMPT_MAX}
                value={q.prompt}
                onChange={(e) => updateQuestion(idx, { prompt: e.target.value })}
                placeholder="Write the Olympiad problem clearly..."
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>

            {q.type === 'mcq' ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600">
                    Choices (select the correct option)
                  </span>
                  {q.options.length < LIMITS.OPTION_MAX && (
                    <button
                      type="button"
                      onClick={() => addOption(idx)}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      + Add choice
                    </button>
                  )}
                </div>
                {q.options.map((opt, optIdx) => {
                  const isCorrect = q.correctAnswer === String(optIdx);
                  return (
                    <div key={optIdx} className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name={`correct-${q.id}`}
                        checked={isCorrect}
                        onChange={() => updateQuestion(idx, { correctAnswer: String(optIdx) })}
                        aria-label={`Mark choice ${String.fromCharCode(65 + optIdx)} correct`}
                        className="h-4 w-4 text-emerald-600 focus:ring-emerald-600 cursor-pointer"
                      />
                      <span className="w-6 font-mono text-xs font-semibold text-slate-500">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <input
                        type="text"
                        maxLength={250}
                        value={opt}
                        onChange={(e) => updateOption(idx, optIdx, e.target.value)}
                        placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                        className={`flex-1 px-3 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] ${
                          isCorrect
                            ? 'bg-emerald-50/60 border-emerald-300 text-slate-900'
                            : 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white'
                        }`}
                      />
                      {q.options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeOption(idx, optIdx)}
                          aria-label="Remove choice"
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  {q.type === 'numeric' ? 'Exact Numeric Answer' : 'Exact Short Answer (case-insensitive)'}
                </label>
                <input
                  type="text"
                  maxLength={LIMITS.CORRECT_ANSWER_MAX}
                  value={q.correctAnswer}
                  onChange={(e) => updateQuestion(idx, { correctAnswer: e.target.value })}
                  placeholder={q.type === 'numeric' ? 'e.g. 49' : 'e.g. Bellman-Ford'}
                  className="w-full max-w-sm px-3.5 py-2 font-mono text-sm text-slate-900 bg-emerald-50/50 border border-emerald-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Solution Explanation (shown after instant grading)
              </label>
              <textarea
                rows={2}
                maxLength={LIMITS.EXPLANATION_MAX}
                value={q.explanation}
                onChange={(e) => updateQuestion(idx, { explanation: e.target.value })}
                placeholder="Optional step-by-step derivation..."
                className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>
          </div>
        ))}
      </section>

      <div className="flex items-center justify-between pt-6 border-t border-slate-200">
        <button
          type="button"
          onClick={() => setQuestions((prev) => [...prev, makeEmptyQuestion()])}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Another Question
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSubmit(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save & Publish'}
        </button>
      </div>
    </div>
  );
}
