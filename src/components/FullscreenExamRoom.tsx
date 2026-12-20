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
import type { Attempt, Question, Quiz } from '../types/olympiad';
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

  // Monotonic countdown timer — auto-submits when reaching 00:00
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

  // Strict fullscreen & integrity lock listeners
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
      // Block common escape, refresh, tab-close, copy/paste, devtools, print shortcuts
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

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!finalizingRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    // Push a history guard so browser Back button stays inside the exam
    const guardState = { olympiadExamLocked: true };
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
      // Even if iframe blocks fullscreen re-entry, allow resuming only after explicit button press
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

  const timerUrgency =
    secondsLeft <= 60 ? 'critical' : secondsLeft <= 300 ? 'warning' : 'normal';

  const setAnswerValue = (qId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
  };

  const toggleFlag = (qId: string) => {
    setFlagged((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  if (!currentQuestion) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#F6F7F9] flex flex-col exam-lock-surface overflow-hidden">
      {/* Locked Exam Header — NO Cancel, Back, or Exit button */}
      <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {isLockedExam && <Lock className="w-4 h-4 text-[#1D4ED8] shrink-0" />}
          <div className="min-w-0">
            <h1 className="font-display text-sm md:text-base font-semibold text-slate-900 truncate">
              {quiz.title}
            </h1>
            <p className="text-xs text-slate-500 tabular-nums">
              {quiz.subject} · {answeredCount}/{questions.length} answered
              {isLockedExam && (fsExitAttempts > 0 || tabSwitches > 0) && (
                <span>
                  {' '}
                  · {fsExitAttempts + tabSwitches} integrity{' '}
                  {fsExitAttempts + tabSwitches === 1 ? 'alert' : 'alerts'}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border font-mono text-sm font-semibold tabular-nums ${
              timerUrgency === 'critical'
                ? 'bg-red-50 border-red-300 text-red-700'
                : timerUrgency === 'warning'
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-slate-100 border-slate-200 text-slate-900'
            }`}
            aria-live="polite"
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span>{formatDuration(secondsLeft)}</span>
            {timerUrgency === 'critical' && (
              <span className="hidden sm:inline font-sans text-xs font-medium">Final min</span>
            )}
            {timerUrgency === 'warning' && (
              <span className="hidden sm:inline font-sans text-xs font-medium">Low time</span>
            )}
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => setConfirmSubmit(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Grading...' : isLockedExam ? 'Submit Exam' : 'Submit Quiz'}
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Question Canvas */}
        <main className="lg:col-span-9 overflow-y-auto px-4 md:px-10 py-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                <span className="font-semibold text-slate-900">
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.points} pts</span>
                <span aria-hidden="true">·</span>
                <span>
                  {currentQuestion.type === 'mcq'
                    ? 'Multiple Choice'
                    : currentQuestion.type === 'numeric'
                      ? 'Numeric Answer'
                      : 'Short Answer'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => toggleFlag(currentQuestion.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  flagged[currentQuestion.id]
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {flagged[currentQuestion.id] ? 'Flagged' : 'Flag for Review'}
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 mb-6">
              <p className="text-lg md:text-xl font-medium text-slate-900 leading-relaxed whitespace-pre-wrap mb-8">
                {currentQuestion.prompt}
              </p>

              {currentQuestion.type === 'mcq' ? (
                <div className="space-y-3" role="radiogroup" aria-label="Answer options">
                  {currentQuestion.options.map((opt, optIdx) => {
                    const selected = answers[currentQuestion.id] === String(optIdx);
                    const letter = String.fromCharCode(65 + optIdx);
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setAnswerValue(currentQuestion.id, String(optIdx))}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors flex items-center gap-3.5 cursor-pointer ${
                          selected
                            ? 'bg-[#1D4ED8]/5 border-[#1D4ED8] text-slate-900'
                            : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 border ${
                            selected
                              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="text-sm md:text-base leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              ) : currentQuestion.type === 'numeric' ? (
                <div>
                  <label
                    htmlFor={`ans-${currentQuestion.id}`}
                    className="block text-xs font-medium text-slate-500 mb-2"
                  >
                    Enter your numeric answer
                  </label>
                  <input
                    id={`ans-${currentQuestion.id}`}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={answers[currentQuestion.id] ?? ''}
                    onChange={(e) => setAnswerValue(currentQuestion.id, e.target.value)}
                    placeholder="e.g. 42 or 3.14"
                    className="w-full max-w-sm px-4 py-3 font-mono text-base text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
              ) : (
                <div>
                  <label
                    htmlFor={`ans-${currentQuestion.id}`}
                    className="block text-xs font-medium text-slate-500 mb-2"
                  >
                    Enter your short answer
                  </label>
                  <input
                    id={`ans-${currentQuestion.id}`}
                    type="text"
                    autoComplete="off"
                    value={answers[currentQuestion.id] ?? ''}
                    onChange={(e) => setAnswerValue(currentQuestion.id, e.target.value)}
                    placeholder="Type a concise exact answer..."
                    className="w-full max-w-lg px-4 py-3 text-base text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
              )}
            </div>

            {/* Bottom Step Controls */}
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  Next Question
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Review & Submit
                </button>
              )}
            </div>
          </div>
        </main>

        {/* Right Question Navigator Rail */}
        <aside className="lg:col-span-3 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-6 overflow-y-auto flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 mb-4">
              Question Navigator
            </h2>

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
                    aria-label={`Question ${idx + 1}${isAnswered ? ', answered' : ', unanswered'}${isFlagged ? ', flagged' : ''}`}
                    className={`relative h-10 rounded-lg font-mono text-sm font-medium tabular-nums border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                        : isFlagged
                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                          : isAnswered
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {idx + 1}
                    {isFlagged && !isActive && (
                      <Flag className="w-2.5 h-2.5 text-amber-700 absolute top-1 right-1" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 text-xs text-slate-600 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span>Answered</span>
                <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                  {answeredCount}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Unanswered</span>
                <span className="font-mono font-semibold text-slate-700 tabular-nums">
                  {unansweredCount}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Flagged</span>
                <span className="font-mono font-semibold text-amber-700 tabular-nums">
                  {flaggedCount}
                </span>
              </div>
            </div>
          </div>

          {isLockedExam && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 leading-relaxed">
              <p className="font-semibold text-slate-900 flex items-center gap-1.5 mb-1">
                <Lock className="w-3.5 h-3.5 text-[#1D4ED8]" />
                Fullscreen Lock Active
              </p>
              <p>
                Exit is disabled. Submit your answers when ready or continue until the countdown
                reaches 00:00.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Inline Submit Confirmation Modal */}
      {confirmSubmit && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="font-display text-xl font-bold text-slate-900 mb-2">
              Finish and grade now?
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-5">
              Once submitted, your answers are locked permanently and graded immediately.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-600">Answered questions</span>
                <span className="font-semibold text-emerald-700">
                  {answeredCount} / {questions.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Unanswered questions</span>
                <span className={`font-semibold ${unansweredCount > 0 ? 'text-amber-700' : 'text-slate-900'}`}>
                  {unansweredCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Time remaining</span>
                <span className="font-mono font-semibold text-slate-900">
                  {formatDuration(secondsLeft)}
                </span>
              </div>
            </div>
            {unansweredCount > 0 && (
              <div className="flex items-start gap-2 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>You still have {unansweredCount} unanswered question(s).</span>
              </div>
            )}
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmSubmit(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                Keep Working
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void performFinalize('submitted')}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Opaque Fullscreen Enforcement Curtain — blocks exam content until re-entered */}
      {isLockedExam && fullscreenLost && !submitting && (
        <div
          className="fixed inset-0 z-[70] bg-slate-950 text-white flex items-center justify-center p-6"
          role="alertdialog"
          aria-modal="true"
        >
          <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-2xl p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-bold mb-2">
              Exam Paused — Fullscreen Required
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              Fullscreen mode was exited before submission. This event has been recorded
              (attempt #{fsExitAttempts}). The countdown continues running:{' '}
              <span className="font-mono font-semibold text-white tabular-nums">
                {formatDuration(secondsLeft)}
              </span>
              .
            </p>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => void reEnterFullscreen()}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#2563EB] rounded-lg transition-colors cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
                Re-Enter Fullscreen & Resume
              </button>
              <button
                type="button"
                onClick={() => void performFinalize('submitted')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                Submit Exam Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
