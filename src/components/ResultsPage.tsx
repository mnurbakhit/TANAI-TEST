import { useState } from 'react';
import { CheckCircle2, ChevronRight, XCircle } from 'lucide-react';
import type { Attempt } from '../types/olympiad';
import { formatCompactTime } from '../lib/validation';

interface ResultsPageProps {
  myAttempts: Attempt[];
  studentSubmissions: Attempt[];
  canViewSubmissions: boolean;
  loading: boolean;
  onOpenReview: (attempt: Attempt) => void;
}

export function ResultsPage({
  myAttempts,
  studentSubmissions,
  canViewSubmissions,
  loading,
  onOpenReview,
}: ResultsPageProps) {
  const [tab, setTab] = useState<'mine' | 'submissions'>('mine');

  const list = tab === 'mine' ? myAttempts : studentSubmissions;
  const completed = list.filter((a) => a.status !== 'in_progress');

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            Graded Results
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Review instant scores, solution breakdowns, and fullscreen exam integrity logs.
          </p>
        </div>

        {canViewSubmissions && (
          <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setTab('mine')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'mine' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              My Attempts
            </button>
            <button
              type="button"
              onClick={() => setTab('submissions')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'submissions'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Student Submissions
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-sm text-slate-500">
          Loading graded attempts...
        </div>
      ) : completed.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-1.5">
            {tab === 'mine' ? 'No completed attempts yet' : 'No student submissions yet'}
          </h2>
          <p className="text-sm text-slate-600">
            {tab === 'mine'
              ? 'Take an Olympiad exam or practice quiz to see your instant graded report here.'
              : 'Share your published quizzes so students can submit attempts for grading.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3.5 px-5">Assessment</th>
                  {tab === 'submissions' && <th className="py-3.5 px-4">Student</th>}
                  <th className="py-3.5 px-4">Mode</th>
                  <th className="py-3.5 px-4">Score</th>
                  <th className="py-3.5 px-4">Outcome</th>
                  <th className="py-3.5 px-4">Time</th>
                  <th className="py-3.5 px-4">Alerts</th>
                  <th className="py-3.5 px-5 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {completed.map((att) => {
                  const alerts = att.fullscreenExitAttempts + att.tabSwitchCount;
                  const dateText = att.submittedAt?.toDate
                    ? att.submittedAt.toDate().toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : '';
                  return (
                    <tr
                      key={att.id}
                      onClick={() => onOpenReview(att)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-4 px-5">
                        <p className="font-medium text-slate-900">{att.quizTitle}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {att.subject}
                          {dateText ? ` · ${dateText}` : ''}
                        </p>
                      </td>
                      {tab === 'submissions' && (
                        <td className="py-4 px-4 text-slate-700">{att.userName}</td>
                      )}
                      <td className="py-4 px-4 text-slate-600 text-xs whitespace-nowrap">
                        {att.mode === 'exam' ? 'Fullscreen Exam' : 'Practice Quiz'}
                      </td>
                      <td className="py-4 px-4 font-mono text-slate-900 tabular-nums whitespace-nowrap">
                        {att.score}/{att.maxScore} ({att.percentage}%)
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {att.passed ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="w-4 h-4" />
                            Passed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                            <XCircle className="w-4 h-4" />
                            Below Pass
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {formatCompactTime(att.timeSpentSec)}
                      </td>
                      <td className="py-4 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                        <span className={alerts > 0 ? 'text-amber-700 font-semibold' : 'text-slate-500'}>
                          {att.mode === 'exam' ? alerts : '—'}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <ChevronRight className="w-4 h-4 text-slate-400 inline-block" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
