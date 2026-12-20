import { useState } from 'react';
import { Award, Lock, QrCode } from 'lucide-react';
import type { Attempt, LeaderboardEntry } from '../types/olympiad';

interface GradesViewProps {
  myAttempts: Attempt[];
  studentSubmissions: Attempt[];
  leaderboard: LeaderboardEntry[];
  currentUid: string;
  canViewSubmissions: boolean;
  loading: boolean;
  onOpenQr: () => void;
  onOpenReview: (attempt: Attempt) => void;
}

export function GradesView({
  myAttempts,
  studentSubmissions,
  leaderboard,
  currentUid,
  canViewSubmissions,
  loading,
  onOpenQr,
  onOpenReview,
}: GradesViewProps) {
  const [tab, setTab] = useState<'mine' | 'submissions' | 'ranking'>('mine');

  const completedMine = myAttempts.filter((a) => a.status !== 'in_progress');
  const completedSubs = studentSubmissions.filter((a) => a.status !== 'in_progress');

  const avgScore =
    completedMine.length > 0
      ? (
          completedMine.reduce((sum, a) => sum + a.percentage, 0) / completedMine.length
        ).toFixed(1)
      : '—';

  const myRankIdx = leaderboard.findIndex((e) => e.uid === currentUid);
  const myRankLabel = myRankIdx >= 0 ? `#${myRankIdx + 1}` : '—';

  return (
    <section className="fade-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Миний Дүн & Чансаа
          </h2>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-500" />
            <span>
              Бүх мэдээлэл болон шалгалтын дүн <strong>зөвхөн танд (эзэндээ)</strong> харагдана.
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex gap-1 bg-white p-1 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => setTab('mine')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                tab === 'mine' ? 'bg-[#1B4DB8] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Миний дүн
            </button>
            {canViewSubmissions && (
              <button
                type="button"
                onClick={() => setTab('submissions')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  tab === 'submissions'
                    ? 'bg-[#1B4DB8] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Сурагчдын дүн
              </button>
            )}
            <button
              type="button"
              onClick={() => setTab('ranking')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                tab === 'ranking' ? 'bg-[#1B4DB8] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Нийт чансаа
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenQr}
            className="bg-blue-50 text-[#1B4DB8] px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-blue-100 transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5" />
            Багшид QR үзүүлэх
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <p className="text-xs font-extrabold text-slate-400 uppercase">Дундаж оноо</p>
          <p className="text-3xl font-extrabold text-[#1B4DB8] mt-1.5 tabular-nums">
            {avgScore === '—' ? '—' : `${avgScore}%`}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <p className="text-xs font-extrabold text-slate-400 uppercase">Өгсөн тестүүд</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1.5 tabular-nums">
            {completedMine.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <p className="text-xs font-extrabold text-slate-400 uppercase">Хувийн чансаа</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1.5 tabular-nums">
            {myRankLabel}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-sm text-slate-400">
          Ачаалж байна...
        </div>
      ) : tab === 'ranking' ? (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          {leaderboard.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              <Award className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              Одоогоор чансааны бүртгэл алга байна.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-[10px] font-extrabold text-slate-400 uppercase">
                  <tr>
                    <th className="py-3.5 px-5">БАЙР</th>
                    <th className="py-3.5 px-5">СУРАГЧ</th>
                    <th className="py-3.5 px-5">СУРГУУЛЬ</th>
                    <th className="py-3.5 px-5 text-right">ТЕСТ</th>
                    <th className="py-3.5 px-5 text-right">ОНОО</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leaderboard.map((row, idx) => (
                    <tr
                      key={row.uid}
                      className={row.uid === currentUid ? 'bg-blue-50/60' : 'hover:bg-slate-50'}
                    >
                      <td className="py-3.5 px-5 font-mono font-bold text-slate-900 tabular-nums">
                        #{idx + 1}
                      </td>
                      <td className="py-3.5 px-5 font-bold text-slate-800">
                        {row.displayName}
                        {row.uid === currentUid && (
                          <span className="ml-2 text-xs text-[#1B4DB8]">(Та)</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-slate-500">{row.school || '—'}</td>
                      <td className="py-3.5 px-5 text-right font-mono text-slate-700 tabular-nums">
                        {row.examsTaken}
                      </td>
                      <td className="py-3.5 px-5 text-right font-extrabold text-[#1B4DB8] tabular-nums">
                        {row.totalPoints}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          {(tab === 'mine' ? completedMine : completedSubs).length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              {tab === 'mine'
                ? 'Та одоогоор тест өгөөгүй байна. Тест & Шалгалт хэсгээс эхлүүлээрэй.'
                : 'Сурагчдын илгээсэн хариу хараахан алга байна.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-[10px] font-extrabold text-slate-400 uppercase">
                  <tr>
                    <th className="py-3.5 px-5">ХИЧЭЭЛ / ТЕСТ</th>
                    {tab === 'submissions' && <th className="py-3.5 px-5">СУРАГЧ</th>}
                    <th className="py-3.5 px-5">ОГНОО</th>
                    <th className="py-3.5 px-5">ХЭЛБЭР</th>
                    <th className="py-3.5 px-5 text-right">ОНОО</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(tab === 'mine' ? completedMine : completedSubs).map((att) => {
                    const dateStr = att.submittedAt?.toDate
                      ? att.submittedAt.toDate().toISOString().slice(0, 10).replace(/-/g, '.')
                      : '—';
                    return (
                      <tr
                        key={att.id}
                        onClick={() => onOpenReview(att)}
                        className="hover:bg-blue-50/50 transition cursor-pointer"
                      >
                        <td className="py-3.5 px-5 font-bold text-slate-800">{att.quizTitle}</td>
                        {tab === 'submissions' && (
                          <td className="py-3.5 px-5 text-slate-600">{att.userName}</td>
                        )}
                        <td className="py-3.5 px-5 text-slate-500 tabular-nums">{dateStr}</td>
                        <td className="py-3.5 px-5 text-slate-500">
                          {att.mode === 'exam' ? 'Шалгалт (Бүтэн дэлгэц)' : 'Автомат систем'}
                          {att.mode === 'exam' && att.fullscreenExitAttempts + att.tabSwitchCount > 0
                            ? ` • ${att.fullscreenExitAttempts + att.tabSwitchCount} анхааруулга`
                            : ''}
                        </td>
                        <td
                          className={`py-3.5 px-5 text-right font-extrabold tabular-nums ${
                            att.passed ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {att.score} / {att.maxScore} ({att.percentage}%)
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
