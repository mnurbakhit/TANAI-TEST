import { useMemo, useState } from 'react';
import { Edit3, Lock, Plus, Trash2 } from 'lucide-react';
import {
  SUBJECT_LABELS,
  type ExamMode,
  type Quiz,
  type UserProfile,
} from '../types/olympiad';
import { getSubjectMeta } from './DashboardView';

interface TestsGridViewProps {
  quizzes: Quiz[];
  searchQuery: string;
  userProfile: UserProfile;
  isAdmin: boolean;
  viewRole: 'student' | 'teacher';
  loading: boolean;
  seeding: boolean;
  onStartQuiz: (quiz: Quiz) => void;
  onCreateQuiz: (mode: ExamMode) => void;
  onEditQuiz: (quiz: Quiz) => void;
  onDeleteQuiz: (quiz: Quiz) => void;
  onLoadSamplePack: () => void;
}

export function TestsGridView({
  quizzes,
  searchQuery,
  userProfile,
  isAdmin,
  viewRole,
  loading,
  seeding,
  onStartQuiz,
  onCreateQuiz,
  onEditQuiz,
  onDeleteQuiz,
  onLoadSamplePack,
}: TestsGridViewProps) {
  const [filter, setFilter] = useState<'all' | 'exam' | 'quiz'>('all');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return quizzes.filter((item) => {
      if (filter !== 'all' && item.mode !== filter) return false;
      if (q) {
        const hay = `${item.title} ${item.creatorName} ${SUBJECT_LABELS[item.subject]} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [quizzes, filter, searchQuery]);

  return (
    <section className="fade-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Тест & Шалгалтууд
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200">
            {(
              [
                { id: 'all', label: 'Бүгд' },
                { id: 'exam', label: 'Шалгалт' },
                { id: 'quiz', label: 'Өөрийгөө сорих' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#1B4DB8] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {(viewRole === 'teacher' || isAdmin) && (
            <button
              type="button"
              onClick={() => onCreateQuiz(filter === 'exam' ? 'exam' : 'quiz')}
              className="inline-flex items-center gap-1.5 bg-[#1B4DB8] hover:bg-blue-700 text-white px-4 py-2.5 rounded-2xl text-xs font-bold transition shadow-md shadow-blue-500/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Шинэ тест
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white border border-slate-200/80 rounded-3xl p-5 h-52 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-12 text-center space-y-4">
          <p className="font-extrabold text-slate-900 text-lg">Тохирох тест олдсонгүй</p>
          <p className="text-sm text-slate-500">
            {quizzes.length === 0
              ? 'Жишиг багц ачаалах эсвэл өөрийн шинэ тест үүсгээд эхлээрэй.'
              : 'Хайлт эсвэл шүүлтүүрээ өөрчилж үзнэ үү.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {quizzes.length === 0 && (
              <button
                type="button"
                disabled={seeding}
                onClick={onLoadSamplePack}
                className="px-5 py-2.5 rounded-xl bg-[#1B4DB8] hover:bg-blue-700 text-white text-xs font-bold transition cursor-pointer"
              >
                {seeding ? 'Ачаалж байна...' : 'Жишиг тестүүд ачаалах'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onCreateQuiz('quiz')}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
            >
              Шинэ тест үүсгэх
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((quiz) => {
            const meta = getSubjectMeta(quiz.subject);
            const Icon = meta.icon;
            const canManage = isAdmin || quiz.createdBy === userProfile.uid;
            const badgeClass =
              quiz.mode === 'exam'
                ? 'bg-rose-50 text-rose-600'
                : !quiz.isPublished
                  ? 'bg-slate-100 text-slate-500'
                  : 'bg-emerald-50 text-emerald-600';
            const badgeLabel =
              quiz.mode === 'exam' ? 'Шалгалт' : !quiz.isPublished ? 'Ноорог' : 'Идэвхтэй';

            return (
              <article
                key={quiz.id}
                className="bg-white border border-slate-200/80 hover:shadow-lg rounded-3xl p-5 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span
                      className={`w-11 h-11 rounded-2xl ${meta.bgClass} ${meta.textClass} flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>

                    <div className="flex items-center gap-1.5">
                      {canManage && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditQuiz(quiz)}
                            aria-label={`${quiz.title} засах`}
                            className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteQuiz(quiz)}
                            aria-label={`${quiz.title} устгах`}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${badgeClass}`}
                      >
                        {badgeLabel}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-extrabold text-slate-900 leading-snug text-base">
                    {quiz.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 font-medium tabular-nums">
                    {quiz.creatorName} • {SUBJECT_LABELS[quiz.subject]} • {quiz.durationMinutes} мин
                  </p>
                </div>

                <button
                  type="button"
                  disabled={quiz.questionCount === 0}
                  onClick={() => onStartQuiz(quiz)}
                  className="mt-5 w-full bg-[#1B4DB8] text-white text-xs font-bold py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {quiz.mode === 'exam' && <Lock className="w-3.5 h-3.5" />}
                  {quiz.mode === 'exam' ? 'Шалгалт эхлүүлэх' : 'Тест өгөх'}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
