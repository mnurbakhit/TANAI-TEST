import { useMemo, useState } from 'react';
import {
  Edit3,
  Lock,
  Play,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  SUBJECTS,
  type ExamMode,
  type Quiz,
  type Subject,
  type UserProfile,
} from '../types/olympiad';

interface CatalogPageProps {
  modeView: 'all' | ExamMode;
  initialSubject: Subject | 'All';
  quizzes: Quiz[];
  userProfile: UserProfile;
  isAdmin: boolean;
  loading: boolean;
  seeding: boolean;
  onStartQuiz: (quiz: Quiz) => void;
  onCreateQuiz: (defaultMode: ExamMode) => void;
  onEditQuiz: (quiz: Quiz) => void;
  onDeleteQuiz: (quiz: Quiz) => void;
  onLoadSamplePack: () => void;
}

export function CatalogPage({
  modeView,
  initialSubject,
  quizzes,
  userProfile,
  isAdmin,
  loading,
  seeding,
  onStartQuiz,
  onCreateQuiz,
  onEditQuiz,
  onDeleteQuiz,
  onLoadSamplePack,
}: CatalogPageProps) {
  const [filterMode, setFilterMode] = useState<'all' | ExamMode>(modeView);
  const [subject, setSubject] = useState<Subject | 'All'>(initialSubject);
  const [search, setSearch] = useState('');
  const [onlyMine, setOnlyMine] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quizzes.filter((item) => {
      if (filterMode !== 'all' && item.mode !== filterMode) return false;
      if (subject !== 'All' && item.subject !== subject) return false;
      if (onlyMine && item.createdBy !== userProfile.uid) return false;
      if (q) {
        const hay = `${item.title} ${item.description} ${item.subject} ${item.creatorName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [quizzes, filterMode, subject, onlyMine, search, userProfile.uid]);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            {modeView === 'exam' ? 'Olympiad Exam Hall' : 'Custom Quizzes & Assessments'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {modeView === 'exam'
              ? 'Timed exams lock into fullscreen until submitted or countdown completes.'
              : 'Author, publish, and take instant-graded quizzes across all Olympiad disciplines.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {quizzes.length === 0 && !loading && (
            <button
              type="button"
              disabled={seeding}
              onClick={onLoadSamplePack}
              className="px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {seeding ? 'Loading...' : 'Load Sample Pack'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onCreateQuiz(modeView === 'exam' ? 'exam' : 'quiz')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {modeView === 'exam' ? 'New Exam' : 'Create Quiz'}
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'exam', label: 'Locked Exams' },
                { id: 'quiz', label: 'Practice Quizzes' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterMode === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value as Subject | 'All')}
            className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 border border-transparent hover:border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] cursor-pointer"
          >
            <option value="All">All Subjects</option>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyMine((prev) => !prev)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyMine
                ? 'bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/30'
                : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
            }`}
          >
            Created by Me
          </button>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exams or authors..."
            className="w-full pl-9 pr-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          />
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white border border-slate-200 rounded-xl p-6 h-52 animate-pulse">
              <div className="h-3 w-32 bg-slate-200 rounded mb-4" />
              <div className="h-5 w-3/4 bg-slate-200 rounded mb-3" />
              <div className="h-4 w-full bg-slate-100 rounded mb-2" />
              <div className="h-4 w-2/3 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-1.5">
            No matching assessments found
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            {quizzes.length === 0
              ? 'Load the sample Olympiad pack or author your first custom quiz.'
              : 'Adjust your filters or create a new custom quiz.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {quizzes.length === 0 && (
              <button
                type="button"
                disabled={seeding}
                onClick={onLoadSamplePack}
                className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
              >
                {seeding ? 'Loading Pack...' : 'Load Sample Olympiad Pack'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onCreateQuiz(modeView === 'exam' ? 'exam' : 'quiz')}
              className="px-4 py-2 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Create Custom Quiz
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((quiz) => {
            const canManage = isAdmin || quiz.createdBy === userProfile.uid;
            return (
              <article
                key={quiz.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500 mb-2">
                    <span className="font-medium text-slate-700">{quiz.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{quiz.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-slate-700">
                      {quiz.mode === 'exam' ? 'Fullscreen Exam' : 'Practice Quiz'}
                    </span>
                    {!quiz.isPublished && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 font-medium">Draft</span>
                      </>
                    )}
                  </div>

                  <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug mb-2">
                    {quiz.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 mb-5">
                    {quiz.description || 'Custom assessment created on Olympiad Arena.'}
                  </p>
                </div>

                <div>
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums pb-4 mb-4 border-b border-slate-100">
                    <span>{quiz.questionCount} questions</span>
                    <span aria-hidden="true">·</span>
                    <span>{quiz.durationMinutes} min</span>
                    <span aria-hidden="true">·</span>
                    <span>{quiz.totalPoints} pts</span>
                    <span aria-hidden="true">·</span>
                    <span>Pass {quiz.passingScore}%</span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={quiz.questionCount === 0}
                      onClick={() => onStartQuiz(quiz)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {quiz.mode === 'exam' ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          Enter Exam
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          Start Quiz
                        </>
                      )}
                    </button>

                    {canManage && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label={`Edit ${quiz.title}`}
                          onClick={() => onEditQuiz(quiz)}
                          className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${quiz.title}`}
                          onClick={() => onDeleteQuiz(quiz)}
                          className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
