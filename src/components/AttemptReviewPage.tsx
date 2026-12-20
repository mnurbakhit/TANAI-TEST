import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { SUBJECT_LABELS, type Attempt, type Question } from '../types/olympiad';
import { formatCompactTime } from '../lib/validation';

interface AttemptReviewPageProps {
  attempt: Attempt;
  questions: Question[];
  loadingQuestions: boolean;
  onBack: () => void;
}

function displayMcqOption(question: Question, indexStr: string | undefined): string {
  if (!indexStr && indexStr !== '0') return 'Хариулаагүй';
  if (question.type !== 'mcq') return indexStr || 'Хариулаагүй';
  const idx = Number(indexStr);
  if (!Number.isInteger(idx) || idx < 0 || idx >= question.options.length) {
    return indexStr || 'Хариулаагүй';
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
    <section className="fade-in space-y-6 max-w-4xl">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#1B4DB8] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Дүнгийн жагсаалт руу буцах
      </button>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <p className="text-xs font-bold text-slate-400 mb-1">
              {SUBJECT_LABELS[attempt.subject]} •{' '}
              {attempt.mode === 'exam' ? 'Шалгалт (Бүтэн дэлгэц)' : 'Дадлага тест'} •{' '}
              {attempt.status === 'timed_out' ? 'Хугацаа дуусаж илгээгдсэн' : 'Илгээсэн'}
            </p>
            <h1 className="text-2xl font-extrabold text-slate-900">{attempt.quizTitle}</h1>
            <p className="text-xs text-slate-500 mt-1">
              Сурагч: <span className="font-bold text-slate-800">{attempt.userName}</span>
            </p>
          </div>

          {attempt.passed ? (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold shrink-0">
              <CheckCircle2 className="w-4 h-4" />
              Тэнцсэн
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-extrabold shrink-0">
              <XCircle className="w-4 h-4" />
              Дахин оролдох
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-6 tabular-nums">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase mb-1">Оноо</p>
            <p className="font-mono text-2xl font-extrabold text-[#1B4DB8]">
              {attempt.score}/{attempt.maxScore}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase mb-1">Хувь</p>
            <p className="font-mono text-2xl font-extrabold text-slate-900">{attempt.percentage}%</p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase mb-1">Зөв хариулт</p>
            <p className="font-mono text-2xl font-extrabold text-emerald-600">
              {attempt.correctCount}/{attempt.totalQuestions}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Хугацаа
            </p>
            <p className="font-mono text-2xl font-extrabold text-slate-900">
              {formatCompactTime(attempt.timeSpentSec)}
            </p>
          </div>
        </div>

        {attempt.mode === 'exam' && (
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-700">
              {totalAlerts === 0 ? (
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              )}
              Хяналтын бүртгэл:{' '}
              {totalAlerts === 0 ? 'Зөрчилгүй' : `${totalAlerts} анхааруулга`}
            </span>
            <span className="text-slate-500 tabular-nums">
              Бүтэн дэлгэцээс гарсан: {attempt.fullscreenExitAttempts}
            </span>
            <span className="text-slate-500 tabular-nums">
              Цонх сольсон: {attempt.tabSwitchCount}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">Асуулт тус бүрийн задлан шинжилгээ</h2>
        {loadingQuestions ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-8 text-sm text-slate-400">
            Тайлбар ачаалж байна...
          </div>
        ) : questions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-8 text-sm text-slate-500">
            Үндсэн асуултууд устсан боловч таны эцсийн дүн хадгалагдсан байна.
          </div>
        ) : (
          questions.map((q, idx) => {
            const givenRaw = attempt.answers[q.id];
            const isCorrect = Boolean(attempt.correctMap[q.id]);
            return (
              <article
                key={q.id}
                className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-extrabold text-slate-400 tabular-nums">
                    Асуулт {idx + 1} • {q.points} оноо
                  </span>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                      <CheckCircle2 className="w-4 h-4" />
                      Зөв (+{q.points})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-600">
                      <XCircle className="w-4 h-4" />
                      Буруу (0)
                    </span>
                  )}
                </div>

                <p className="text-base font-bold text-slate-900 leading-relaxed whitespace-pre-wrap">
                  {q.prompt}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div
                    className={`rounded-2xl p-3.5 border ${
                      isCorrect
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50/70 border-rose-200 text-rose-950'
                    }`}
                  >
                    <p className="text-[11px] opacity-75 mb-0.5 font-semibold">Таны хариулт</p>
                    <p className="font-bold break-words">{displayMcqOption(q, givenRaw)}</p>
                  </div>
                  <div className="rounded-2xl p-3.5 border bg-slate-50 border-slate-200 text-slate-900">
                    <p className="text-[11px] text-slate-500 mb-0.5 font-semibold">Зөв хариулт</p>
                    <p className="font-bold break-words">{displayMcqOption(q, q.correctAnswer)}</p>
                  </div>
                </div>

                {q.explanation && (
                  <div className="pt-3 border-t border-slate-100 text-sm text-slate-600 leading-relaxed">
                    <span className="font-extrabold text-[#1B4DB8]">Тайлбар: </span>
                    {q.explanation}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
