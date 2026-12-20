import { useState } from 'react';
import { AlertTriangle, Clock, Lock, Play, ShieldCheck, X } from 'lucide-react';
import type { Quiz } from '../types/olympiad';

interface ExamBriefingModalProps {
  quiz: Quiz;
  launching: boolean;
  onCancel: () => void;
  onConfirmStart: () => void;
}

export function ExamBriefingModal({
  quiz,
  launching,
  onCancel,
  onConfirmStart,
}: ExamBriefingModalProps) {
  const isExam = quiz.mode === 'exam';
  const [acknowledged, setAcknowledged] = useState(!isExam);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="briefing-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 md:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] mb-1">
              {isExam ? 'Locked Fullscreen Exam' : 'Practice Quiz'} · {quiz.subject}
            </p>
            <h2 id="briefing-title" className="font-display text-2xl font-bold text-slate-900 leading-tight">
              {quiz.title}
            </h2>
          </div>
          <button
            type="button"
            disabled={launching}
            onClick={onCancel}
            aria-label="Close briefing"
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed mb-6">
          {quiz.description || 'Answer every question before the countdown reaches zero.'}
        </p>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <p className="text-xs text-slate-500 mb-0.5">Duration</p>
            <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {quiz.durationMinutes} min
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <p className="text-xs text-slate-500 mb-0.5">Questions</p>
            <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {quiz.questionCount}
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <p className="text-xs text-slate-500 mb-0.5">Passing</p>
            <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {quiz.passingScore}%
            </p>
          </div>
        </div>

        {isExam ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 space-y-2.5 text-sm text-amber-950">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
              Proctored Fullscreen Rules
            </div>
            <ul className="space-y-1.5 text-xs text-amber-900 leading-relaxed pl-6 list-disc">
              <li>
                No exit button is shown once started. You can leave only by clicking{' '}
                <strong>Submit Exam</strong> or when the countdown reaches 00:00.
              </li>
              <li>
                Exiting fullscreen or switching tabs immediately locks the screen behind a resume
                barrier and logs the attempt in your graded integrity record.
              </li>
              <li>When the countdown expires, your answers are automatically graded and saved.</li>
            </ul>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
            <Clock className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
            <span>
              Your timer starts when you click Start Quiz. Upon submission or timeout, you will
              receive instant grading and step-by-step explanations.
            </span>
          </div>
        )}

        {isExam && (
          <label className="flex items-start gap-2.5 mb-6 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
            />
            <span className="text-xs text-slate-700 leading-relaxed">
              I understand this Olympiad exam locks into fullscreen mode with no exit until I
              submit or the timer finishes.
            </span>
          </label>
        )}

        {isExam && !document.fullscreenEnabled && (
          <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Your browser restricts fullscreen in this frame. The locked exam overlay will still
              occupy 100% of the viewport and prevent navigation until submission.
            </span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={launching}
            onClick={onCancel}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!acknowledged || launching}
            onClick={onConfirmStart}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
          >
            {isExam ? <Lock className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {launching
              ? 'Preparing...'
              : isExam
                ? 'Start Fullscreen Exam'
                : 'Start Quiz'}
          </button>
        </div>
      </div>
    </div>
  );
}
