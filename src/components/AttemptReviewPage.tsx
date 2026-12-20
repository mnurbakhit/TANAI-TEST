import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { Attempt, Question } from '../types/olympiad';
import { formatCompactTime } from '../lib/validation';

interface AttemptReviewPageProps {
  attempt: Attempt;
  questions: Question[];
  loadingQuestions: boolean;
  onBack: () => void;
}

function displayMcqOption(question: Question, indexStr: string | undefined): string {
  if (!indexStr && indexStr !== '0') return 'Unanswered';
  if (question.type !== 'mcq') return indexStr || 'Unanswered';
  const idx = Number(indexStr);
  if (!Number.isInteger(idx) || idx < 0 || idx >= question.options.length) {
    return indexStr || 'Unanswered';
  }
  return `${String.fromCharCode(65 + idx)}. ${question.options[idx]}`;
}

export function AttemptReviewPage({
  attempt,
  questions,
  loadingQuestions,
  onBack,
}: AttemptReviewPageProps) {
  const totalAlerts = attempt.fullscreenExitAttempts + attempt.tabSwitchCount;

  return (
    <div className="max-w-[960px] mx-auto px-6 py-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Results
      </button>

      {/* Graded Summary Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">
              {attempt.subject} · {attempt.mode === 'exam' ? 'Fullscreen Exam' : 'Practice Quiz'} ·{' '}
              {attempt.status === 'timed_out' ? 'Auto-submitted on timeout' : 'Submitted'}
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              {attempt.quizTitle}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Candidate: <span className="font-medium text-slate-900">{attempt.userName}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {attempt.passed ? (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Passed
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm font-semibold">
                <XCircle className="w-4 h-4" />
                Below Threshold
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6">
          <div>
            <p className="text-xs text-slate-500 mb-1">Score</p>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {attempt.score} / {attempt.maxScore}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Percentage</p>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {attempt.percentage}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Correct Answers</p>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {attempt.correctCount} / {attempt.totalQuestions}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Time Used
            </p>
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {formatCompactTime(attempt.timeSpentSec)}
            </p>
          </div>
        </div>

        {attempt.mode === 'exam' && (
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              {totalAlerts === 0 ? (
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              )}
              Integrity Record: {totalAlerts === 0 ? 'Clean session' : `${totalAlerts} alert(s)`}
            </span>
            <span className="text-slate-500 tabular-nums">
              Fullscreen exits: {attempt.fullscreenExitAttempts}
            </span>
            <span className="text-slate-500 tabular-nums">
              Tab switches: {attempt.tabSwitchCount}
            </span>
          </div>
        )}
      </section>

      {/* Question-by-Question Review */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Question-by-Question Breakdown
        </h2>

        {loadingQuestions ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-500">
            Loading question solutions...
          </div>
        ) : questions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-600">
            The source quiz questions are no longer available, but your graded score is preserved above.
          </div>
        ) : (
          questions.map((q, idx) => {
            const givenRaw = attempt.answers[q.id];
            const isCorrect = Boolean(attempt.correctMap[q.id]);
            return (
              <article
                key={q.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs font-medium tabular-nums">
                    <span className="font-mono text-slate-900">Q{idx + 1}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-slate-500">{q.points} pts</span>
                  </div>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Correct (+{q.points})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                      <XCircle className="w-4 h-4" />
                      Incorrect (0)
                    </span>
                  )}
                </div>

                <p className="text-base font-medium text-slate-900 leading-relaxed whitespace-pre-wrap">
                  {q.prompt}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div
                    className={`rounded-lg p-3 border ${
                      isCorrect
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        : 'bg-red-50/70 border-red-200 text-red-950'
                    }`}
                  >
                    <p className="text-xs opacity-75 mb-0.5">Your Answer</p>
                    <p className="font-medium break-words">
                      {displayMcqOption(q, givenRaw)}
                    </p>
                  </div>

                  <div className="rounded-lg p-3 border bg-slate-50 border-slate-200 text-slate-900">
                    <p className="text-xs text-slate-500 mb-0.5">Correct Answer</p>
                    <p className="font-medium break-words">
                      {displayMcqOption(q, q.correctAnswer)}
                    </p>
                  </div>
                </div>

                {q.explanation && (
                  <div className="pt-3 border-t border-slate-100 text-sm text-slate-600 leading-relaxed">
                    <span className="font-semibold text-slate-900">Solution: </span>
                    {q.explanation}
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
