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
  DIFFICULTY_LABELS,
  SUBJECTS,
  SUBJECT_LABELS,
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
        return { ...q, type: newType, options: [], correctAnswer: '' };
      }),
    );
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
      return;
    }

    setErrorMsg(null);
    await onSave(draft);
  };

  return (
    <section className="fade-in space-y-6 max-w-4xl">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#1B4DB8] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Тестүүд рүү буцах
      </button>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {existingQuiz ? 'Тест засах' : 'Шинэ тест үүсгэх (Багш)'}
          </h1>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {questions.length} асуулт • {totalPoints} нийт оноо
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSubmit(false)}
            className="px-4 py-2.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition cursor-pointer"
          >
            Ноорог хадгалах
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSubmit(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1B4DB8] hover:bg-blue-700 disabled:opacity-60 rounded-xl transition shadow-md cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Хадгалж байна...' : 'Нийтлэх'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-2xl px-4 py-3">
          {errorMsg}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
        <h2 className="text-sm font-extrabold text-slate-900">Ерөнхий тохиргоо</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-500 mb-1">Тестийн нэр</label>
            <input
              type="text"
              maxLength={LIMITS.QUIZ_TITLE_MAX}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Жишээ: Геометр — Аймгийн шалгалт"
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-500 mb-1">Тайлбар</label>
            <textarea
              rows={2}
              maxLength={LIMITS.QUIZ_DESC_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Шалгалтын зорилго ба сэдвүүд..."
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Хичээл</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as Subject)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {SUBJECT_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Түвшин</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {DIFFICULTY_LABELS[d]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-500 mb-1">Горим</span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setMode('quiz')}
                className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                  mode === 'quiz' ? 'bg-white text-[#1B4DB8] shadow-sm' : 'text-slate-600'
                }`}
              >
                Дадлага тест
              </button>
              <button
                type="button"
                onClick={() => setMode('exam')}
                className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                  mode === 'exam' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600'
                }`}
              >
                Шалгалт (Fullscreen)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Хугацаа (мин)</label>
              <input
                type="number"
                min={LIMITS.DURATION_MIN}
                max={LIMITS.DURATION_MAX}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2.5 font-mono text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Тэнцэх (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={passingScore}
                onChange={(e) => setPassingScore(Number(e.target.value))}
                className="w-full px-3 py-2.5 font-mono text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-1 text-xs font-semibold text-slate-700">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={shuffleQuestions}
              onChange={(e) => setShuffleQuestions(e.target.checked)}
              className="rounded border-slate-300 text-[#1B4DB8]"
            />
            Асуулт хольж гаргах
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="rounded border-slate-300 text-[#1B4DB8]"
            />
            Нийтэд харагдана
          </label>
          {isAdmin && (
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isOfficial}
                onChange={(e) => setIsOfficial(e.target.checked)}
                className="rounded border-slate-300 text-[#1B4DB8]"
              />
              Албан ёсны олимпиад
            </label>
          )}
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">Асуултууд</h2>
          <button
            type="button"
            onClick={() => setQuestions((prev) => [...prev, makeEmptyQuestion()])}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#1B4DB8] bg-blue-50 hover:bg-blue-100 rounded-xl transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Асуулт нэмэх
          </button>
        </div>

        {questions.map((q, idx) => (
          <div key={q.id} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                Асуулт {idx + 1}
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={q.type}
                  onChange={(e) => changeQuestionType(idx, e.target.value as QuestionType)}
                  className="px-2.5 py-1.5 text-xs font-bold bg-slate-100 rounded-lg outline-none"
                >
                  <option value="mcq">Сонгох хариу</option>
                  <option value="numeric">Тоон хариу</option>
                  <option value="short">Товч хариу</option>
                </select>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={q.points}
                  onChange={(e) => updateQuestion(idx, { points: Number(e.target.value) })}
                  className="w-16 px-2 py-1.5 font-mono text-xs bg-slate-50 border border-slate-200 rounded-lg tabular-nums"
                  title="Оноо"
                />
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() =>
                    setQuestions((prev) => {
                      const c = [...prev];
                      [c[idx - 1], c[idx]] = [c[idx], c[idx - 1]];
                      return c;
                    })
                  }
                  className="p-1.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === questions.length - 1}
                  onClick={() =>
                    setQuestions((prev) => {
                      const c = [...prev];
                      [c[idx + 1], c[idx]] = [c[idx], c[idx + 1]];
                      return c;
                    })
                  }
                  className="p-1.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setQuestions((prev) => {
                      const clone = { ...prev[idx], id: makeSafeId('q'), options: [...prev[idx].options] };
                      const next = [...prev];
                      next.splice(idx + 1, 0, clone);
                      return next;
                    })
                  }
                  className="p-1.5 text-slate-400 hover:text-slate-800 cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={questions.length <= 1}
                  onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <textarea
              rows={2}
              maxLength={LIMITS.QUESTION_PROMPT_MAX}
              value={q.prompt}
              onChange={(e) => updateQuestion(idx, { prompt: e.target.value })}
              placeholder="Бодлогын өгүүлбэр..."
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            />

            {q.type === 'mcq' ? (
              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isCorrect = q.correctAnswer === String(optIdx);
                  return (
                    <div key={optIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${q.id}`}
                        checked={isCorrect}
                        onChange={() => updateQuestion(idx, { correctAnswer: String(optIdx) })}
                        className="h-4 w-4 text-emerald-600 cursor-pointer"
                      />
                      <span className="w-5 font-mono text-xs font-bold text-slate-400">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <input
                        type="text"
                        maxLength={250}
                        value={opt}
                        onChange={(e) =>
                          updateQuestion(idx, {
                            options: q.options.map((o, k) => (k === optIdx ? e.target.value : o)),
                          })
                        }
                        placeholder={`Сонголт ${String.fromCharCode(65 + optIdx)}`}
                        className={`flex-1 px-3 py-2 text-sm rounded-xl border outline-none ${
                          isCorrect
                            ? 'bg-emerald-50/70 border-emerald-300'
                            : 'bg-slate-50 border-slate-200 focus:bg-white'
                        }`}
                      />
                    </div>
                  );
                })}
                {q.options.length < LIMITS.OPTION_MAX && (
                  <button
                    type="button"
                    onClick={() => updateQuestion(idx, { options: [...q.options, ''] })}
                    className="text-xs font-bold text-[#1B4DB8] hover:underline cursor-pointer"
                  >
                    + Сонголт нэмэх
                  </button>
                )}
              </div>
            ) : (
              <input
                type="text"
                maxLength={LIMITS.CORRECT_ANSWER_MAX}
                value={q.correctAnswer}
                onChange={(e) => updateQuestion(idx, { correctAnswer: e.target.value })}
                placeholder={q.type === 'numeric' ? 'Зөв тоон хариу (Жишээ: 49)' : 'Зөв товч хариу'}
                className="w-full max-w-sm px-4 py-2 font-mono text-sm bg-emerald-50/60 border border-emerald-300 rounded-xl outline-none"
              />
            )}

            <textarea
              rows={2}
              maxLength={LIMITS.EXPLANATION_MAX}
              value={q.explanation}
              onChange={(e) => updateQuestion(idx, { explanation: e.target.value })}
              placeholder="Дүн гарсны дараа харагдах бодолтын тайлбар..."
              className="w-full px-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white outline-none"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
