import { useMemo, useState } from 'react';
import { Award, Search } from 'lucide-react';
import type { LeaderboardEntry } from '../types/olympiad';

interface LeaderboardPageProps {
  entries: LeaderboardEntry[];
  currentUid: string;
  loading: boolean;
}

export function LeaderboardPage({ entries, currentUid, loading }: LeaderboardPageProps) {
  const [search, setSearch] = useState('');

  const ranked = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries
      .map((e, idx) => ({ ...e, rank: idx + 1 }))
      .filter((e) => {
        if (!q) return true;
        return `${e.displayName} ${e.school}`.toLowerCase().includes(q);
      });
  }, [entries, search]);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            Olympiad Standings
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Live leaderboard ranked by cumulative points across all graded quizzes and exams.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or school..."
            className="w-full pl-9 pr-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          />
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-sm text-slate-500">
          Loading standings...
        </div>
      ) : ranked.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Award className="w-8 h-8 text-slate-300 mx-auto mb-3" />
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
            No standings recorded yet
          </h2>
          <p className="text-sm text-slate-600">
            Complete an Olympiad exam or custom quiz to claim the top rank.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3.5 px-5 w-20">Rank</th>
                  <th className="py-3.5 px-4">Competitor</th>
                  <th className="py-3.5 px-4">School</th>
                  <th className="py-3.5 px-4 text-right">Attempts</th>
                  <th className="py-3.5 px-4 text-right">Accuracy</th>
                  <th className="py-3.5 px-4 text-right">Best Score</th>
                  <th className="py-3.5 px-5 text-right">Total Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {ranked.map((row) => {
                  const isMe = row.uid === currentUid;
                  const accuracy =
                    row.totalQuestions > 0
                      ? Math.round((row.totalCorrect / row.totalQuestions) * 100)
                      : 0;
                  return (
                    <tr
                      key={row.uid}
                      className={isMe ? 'bg-[#1D4ED8]/[0.04]' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-4 px-5 font-mono font-semibold tabular-nums text-slate-900">
                        {row.rank === 1 ? '01' : String(row.rank).padStart(2, '0')}
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-medium text-slate-900">{row.displayName}</span>
                        {isMe && (
                          <span className="ml-2 text-xs text-[#1D4ED8] font-medium">(You)</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-slate-600">{row.school || '—'}</td>
                      <td className="py-4 px-4 text-right font-mono tabular-nums text-slate-700">
                        {row.examsTaken}
                      </td>
                      <td className="py-4 px-4 text-right font-mono tabular-nums text-slate-700">
                        {accuracy}%
                      </td>
                      <td className="py-4 px-4 text-right font-mono tabular-nums text-slate-700">
                        {row.bestPercentage}%
                      </td>
                      <td className="py-4 px-5 text-right font-mono font-semibold tabular-nums text-slate-900">
                        {row.totalPoints}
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
