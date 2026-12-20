import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Lock,
  Maximize2,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { SUBJECT_LABELS, type Attempt, type Question, type Quiz } from '../types/olympiad';
import { formatDuration } from '../lib/validation';

interface FullscreenExamRoomProps {
  quiz: Quiz;
  questions: Question[];
  attempt: Attempt;
  onFinalize: (payload: {
    answers: Record<string, string>;
    timeSpentSec: number;
    tabSwitchCount: number;
    fullscreenExitAttempts: number;
    status: 'submitted' | 'timed_out';
  }) => Promise<void>;
}

export function FullscreenExamRoom({
  quiz,
  questions,
  attempt,
  onFinalize,
}: FullscreenExamRoomProps) {
  const isLockedExam = quiz.mode === 'exam';
  const totalDurationSec = attempt.durationLimitSec;

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(totalDurationSec);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [fsExitAttempts, setFsExitAttempts] = useState(0);
  const [fullscreenLost, setFullscreenLost] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  const tabSwitchesRef = useRef(tabSwitches);
  tabSwitchesRef.current = tabSwitches;
  const fsExitsRef = useRef(fsExitAttempts);
  fsExitsRef.current = fsExitAttempts;
  const finalizingRef = useRef(false);
  const startedAtMsRef = useRef(Date.now());
  const wasFullscreenRef = useRef(Boolean(document.fullscreenElement));

  const performFinalize = useCallback(
    async (status: 'submitted' | 'timed_out') => {
      if (finalizingRef.current) return;
      finalizingRef.current = true;
      setSubmitting(true);
      const elapsedSec = Math.min(
        totalDurationSec,
        Math.max(1, Math.round((Date.now() - startedAtMsRef.current) / 1000)),
      );
      try {
        await onFinalize({
          answers: answersRef.current,
          timeSpentSec: elapsedSec,
          tabSwitchCount: tabSwitchesRef.current,
          fullscreenExitAttempts: fsExitsRef.current,
          status,
        });
      } finally {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      }
    },
    [onFinalize, totalDurationSec],
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAtMsRef.current) / 1000);
      const remaining = Math.max(0, totalDurationSec - elapsed);
      setSecondsLeft(remaining);
      if (remaining <= 0 && !finalizingRef.current) {
        window.clearInterval(id);
        void performFinalize('timed_out');
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [totalDurationSec, performFinalize]);

  useEffect(() => {
    if (!isLockedExam) return;

    const handleFullscreenChange = () => {
      const inFs = Boolean(document.fullscreenElement);
      if (inFs) {
        wasFullscreenRef.current = true;
        setFullscreenLost(false);
      } else if (!finalizingRef.current && wasFullscreenRef.current) {
        setFsExitAttempts((prev) => prev + 1);
        setFullscreenLost(true);
      }
    };

    const handleVisibility = () => {
      if (document.hidden && !finalizingRef.current) {
        setTabSwitches((prev) => prev + 1);
      }
    };

    const handleWindowBlur = () => {
      if (!finalizingRef.current) {
        setTabSwitches((prev) => prev + 1);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      if (
        e.key === 'Escape' ||
        e.key === 'F11' ||
        e.key === 'F12' ||
        e.key === 'F5' ||
        (isCtrlOrMeta && ['w', 'r', 't', 'n', 'p', 's', 'u'].includes(key))
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!finalizingRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    const guardState = { tanaiExamLocked: true };
    window.history.pushState(guardState, '');
    const handlePopState = () => {
      if (!finalizingRef.current) {
        window.history.pushState(guardState, '');
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    document.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      document.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isLockedExam]);

  const reEnterFullscreen = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      wasFullscreenRef.current = Boolean(document.fullscreenElement);
      setFullscreenLost(false);
    } catch {
      setFullscreenLost(false);
    }
  };

  const currentQuestion = questions[currentIdx];
  const answeredCount = useMemo(
    () => questions.filter((q) => Boolean(answers[q.id]?.trim())).length,
    [questions, answers],
  );
  const flaggedCount = useMemo(
    () => questions.filter((q) => Boolean(flagged[q.id])).length,
    [questions, flagged],
  );
  const unansweredCount = questions.length - answeredCount;
  const timerUrgency = secondsLeft <= 60 ? 'critical' : secondsLeft <= 300 ? 'warning' : 'normal';

  if (!currentQuestion) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#F8FAFC] flex flex-col exam-lock-surface overflow-hidden">
      {/* Locked Header — NO Exit/Cancel button */}
      <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {isLockedExam && <Lock className="w-4 h-4 text-[#1B4DB8] shrink-0" />}
          <div className="min-w-0">
            <h1 className="text-sm md:text-base font-extrabold text-slate-900 truncate">
              {quiz.title}
            </h1>
            <p className="text-xs text-slate-500 tabular-nums">
              {SUBJECT_LABELS[quiz.subject]} • {answeredCount}/{questions.length} хариулсан
              {isLockedExam && fsExitAttempts + tabSwitches > 0 && (
                <span className="text-amber-700 font-semibold">
                  {' '}
                  • {fsExitAttempts + tabSwitches} анхааруулга
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono text-sm font-bold tabular-nums ${
              timerUrgency === 'critical'
                ? 'bg-rose-50 border-rose-300 text-rose-700'
                : timerUrgency === 'warning'
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-slate-100 border-slate-200 text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span>{formatDuration(secondsLeft)}</span>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => setConfirmSubmit(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#1B4DB8] hover:bg-blue-700 disabled:opacity-60 rounded-xl transition shadow-md cursor-pointer"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Дүгнэж байна...' : 'Илгээх'}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <main className="lg:col-span-9 overflow-y-auto px-4 md:px-10 py-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums font-semibold">
                <span className="text-slate-900">
                  Асуулт {currentIdx + 1} / {questions.length}
                </span>
                <span>•</span>
                <span>{currentQuestion.points} оноо</span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setFlagged((prev) => ({ ...prev, [currentQuestion.id]: !prev[currentQuestion.id] }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl border transition cursor-pointer ${
                  flagged[currentQuestion.id]
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {flagged[currentQuestion.id] ? 'Тэмдэглэсэн' : 'Тэмдэглэх'}
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm mb-6">
              <p className="text-lg md:text-xl font-bold text-slate-900 leading-relaxed whitespace-pre-wrap mb-8">
                {currentQuestion.prompt}
              </p>

              {currentQuestion.type === 'mcq' ? (
                <div className="space-y-3" role="radiogroup">
                  {currentQuestion.options.map((opt, optIdx) => {
                    const selected = answers[currentQuestion.id] === String(optIdx);
                    const letter = String.fromCharCode(65 + optIdx);
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [currentQuestion.id]: String(optIdx) }))
                        }
                        className={`w-full text-left px-4 py-3.5 rounded-2xl border transition flex items-center gap-3.5 cursor-pointer ${
                          selected
                            ? 'bg-blue-50 border-[#1B4DB8] text-slate-900'
                            : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-xl font-mono text-xs font-bold flex items-center justify-center shrink-0 border ${
                            selected
                              ? 'bg-[#1B4DB8] border-[#1B4DB8] text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="text-sm md:text-base font-medium leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              ) : currentQuestion.type === 'numeric' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2">
                    Тоон хариугаа оруулна уу
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={answers[currentQuestion.id] ?? ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))
                    }
                    placeholder="Жишээ: 42 эсвэл 3.14"
                    className="w-full max-w-sm px-4 py-3 font-mono text-base bg-slate-50 border border-slate-300 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2">
                    Товч хариугаа бичнэ үү
                  </label>
                  <input
                    type="text"
                    autoComplete="off"
                    value={answers[currentQuestion.id] ?? ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))
                    }
                    placeholder="Хариултаа бичих..."
                    className="w-full max-w-lg px-4 py-3 text-base bg-slate-50 border border-slate-300 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-xl transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Өмнөх
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition cursor-pointer"
                >
                  Дараагийнх
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-[#1B4DB8] hover:bg-blue-700 rounded-xl transition cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Шалгах & Илгээх
                </button>
              )}
            </div>
          </div>
        </main>

        <aside className="lg:col-span-3 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-6 overflow-y-auto flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 mb-4">Асуултын самбар</h2>
            <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-4 gap-2 mb-6">
              {questions.map((q, idx) => {
                const isAnswered = Boolean(answers[q.id]?.trim());
                const isFlagged = Boolean(flagged[q.id]);
                const isActive = idx === currentIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`relative h-10 rounded-xl font-mono text-sm font-bold tabular-nums border transition cursor-pointer ${
                      isActive
                        ? 'bg-[#1B4DB8] border-[#1B4DB8] text-white'
                        : isFlagged
                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                          : isAnswered
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 text-xs text-slate-600 pt-4 border-t border-slate-100 tabular-nums">
              <div className="flex justify-between">
                <span>Хариулсан</span>
                <span className="font-bold text-emerald-700">{answeredCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Хариулаагүй</span>
                <span className="font-bold text-slate-700">{unansweredCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Тэмдэглэсэн</span>
                <span className="font-bold text-amber-700">{flaggedCount}</span>
              </div>
            </div>
          </div>

          {isLockedExam && (
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 text-xs text-[#1B4DB8] leading-relaxed">
              <p className="font-extrabold flex items-center gap-1.5 mb-1">
                <Lock className="w-3.5 h-3.5" />
                Хамгаалалттай горим
              </p>
              <p className="text-slate-600">
                Зөвхөн илгээх эсвэл цаг дууссаны дараа шалгалтаас гарна.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Confirm Submit Modal */}
      {confirmSubmit && (
        <div
          className="fixed inset-0 z-[60] bg-slate-900/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-7 shadow-2xl space-y-5">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">Хариугаа илгээх үү?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Илгээсний дараа засах боломжгүй бөгөөд тэр даруй дүгнэгдэнэ.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-600">Хариулсан</span>
                <span className="font-bold text-emerald-700">
                  {answeredCount} / {questions.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Хариулаагүй</span>
                <span className={`font-bold ${unansweredCount > 0 ? 'text-amber-700' : 'text-slate-900'}`}>
                  {unansweredCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Үлдсэн хугацаа</span>
                <span className="font-mono font-bold text-slate-900">
                  {formatDuration(secondsLeft)}
                </span>
              </div>
            </div>

            {unansweredCount > 0 && (
              <div className="flex items-start gap-2 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>Танд {unansweredCount} хариулаагүй асуулт байна.</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmSubmit(false)}
                className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Үргэлжлүүлэх
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void performFinalize('submitted')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1B4DB8] hover:bg-blue-700 disabled:opacity-60 rounded-xl cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Илгээж байна...' : 'Баталгаажуулан илгээх'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Opaque Fullscreen Lock Curtain */}
      {isLockedExam && fullscreenLost && !submitting && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950 text-white flex items-center justify-center p-6"
          role="alertdialog"
          aria-modal="true"
        >
          <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-extrabold mb-2">Бүтэн дэлгэц шаардлагатай</h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              Та бүтэн дэлгэцээс гарсан байна (оролдлого #{fsExitAttempts}). Цаг үргэлжлэн гүйж
              байна:{' '}
              <span className="font-mono font-bold text-white tabular-nums">
                {formatDuration(secondsLeft)}
              </span>
              .
            </p>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => void reEnterFullscreen()}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#1B4DB8] hover:bg-blue-600 rounded-xl transition cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
                Бүтэн дэлгэцэд буцаж орох
              </button>
              <button
                type="button"
                onClick={() => void performFinalize('submitted')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition cursor-pointer"
              >
                Шалгалтыг шууд илгээх
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
