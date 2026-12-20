import { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Lock, Plus, ShieldCheck } from 'lucide-react';
import {
  HERO_IMAGE,
  SUBJECT_IMAGES,
  type AppView,
  type Attempt,
  type Quiz,
  type Subject,
  type UserProfile,
} from '../types/olympiad';

interface OverviewPageProps {
  userProfile: UserProfile | null;
  quizzes: Quiz[];
  myAttempts: Attempt[];
  loadingData: boolean;
  seeding: boolean;
  onSignIn: () => void;
  onNavigate: (view: AppView, subjectFilter?: Subject | 'All') => void;
  onCreateQuiz: () => void;
  onLoadSamplePack: () => void;
}

const FEATURED_SUBJECTS: { subject: Subject; subtitle: string; detail: string }[] = [
  {
    subject: 'Mathematics',
    subtitle: 'Number Theory & Geometry',
    detail: 'Proof-inspired numeric and multiple-choice sets tuned for timed national rounds.',
  },
  {
    subject: 'Physics',
    subtitle: 'Mechanics & Optics',
    detail: 'Quantitative problems covering kinematics, conservation laws, waves, and circuits.',
  },
  {
    subject: 'Informatics',
    subtitle: 'Algorithms & Graphs',
    detail: 'Fast sprints covering complexity analysis, dynamic programming, and discrete structures.',
  },
];

export function OverviewPage({
  userProfile,
  quizzes,
  myAttempts,
  loadingData,
  seeding,
  onSignIn,
  onNavigate,
  onCreateQuiz,
  onLoadSamplePack,
}: OverviewPageProps) {
  const [heroBroken, setHeroBroken] = useState(false);
  const [brokenSubjects, setBrokenSubjects] = useState<Record<string, boolean>>({});

  const examCount = quizzes.filter((q) => q.mode === 'exam').length;
  const quizCount = quizzes.filter((q) => q.mode === 'quiz').length;
  const completedCount = myAttempts.filter((a) => a.status !== 'in_progress').length;
  const avgScore =
    completedCount > 0
      ? Math.round(
          myAttempts
            .filter((a) => a.status !== 'in_progress')
            .reduce((acc, a) => acc + a.percentage, 0) / completedCount,
        )
      : 0;

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-10 md:py-14 space-y-16">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-medium tracking-wide text-[#1D4ED8] mb-3">
            Academic Olympiad Testing Platform
          </p>
          <h1
            className="font-display font-bold text-slate-900 tracking-tight leading-[1.1] mb-5"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)', textWrap: 'balance' }}
          >
            Run locked Olympiad exams and custom graded quizzes
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-[54ch] mb-8">
            Author multiple-choice, numeric, and short-answer assessments stored in a live
            database. Conduct timed fullscreen exams that lock out navigation until submission
            or countdown finish, with instant question-by-question grading.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {userProfile ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('exams')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Exam Hall
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onCreateQuiz}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Create Custom Quiz
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In with Google
                  <ArrowRight className="w-4 h-4" />
                </button>
                <span className="text-sm text-slate-500">
                  Real database accounts, grading history, and standings
                </span>
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative w-full h-full min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden bg-slate-200 border border-slate-200">
            {!heroBroken ? (
              <img
                src={HERO_IMAGE}
                alt="Sunlit university examination hall prepared for Olympiad competition"
                referrerPolicy="no-referrer"
                onError={() => setHeroBroken(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950 flex flex-col items-center justify-center p-8 text-center text-white">
                <ShieldCheck className="w-10 h-10 mb-3 text-blue-300" />
                <p className="font-display text-lg font-semibold">Proctored Exam Environment</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full-width 4-column summary strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 bg-white rounded-xl overflow-hidden border">
        <div className="p-6 border-b lg:border-b-0 border-r border-slate-200">
          <p className="text-xs font-medium text-slate-500 mb-1.5">Locked Fullscreen Exams</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {userProfile ? (loadingData ? '—' : examCount) : 'Enforced'}
          </p>
        </div>
        <div className="p-6 border-b lg:border-b-0 lg:border-r border-slate-200">
          <p className="text-xs font-medium text-slate-500 mb-1.5">Custom Practice Quizzes</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {userProfile ? (loadingData ? '—' : quizCount) : 'Unlimited'}
          </p>
        </div>
        <div className="p-6 border-r border-slate-200">
          <p className="text-xs font-medium text-slate-500 mb-1.5">Completed Attempts</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {userProfile ? (loadingData ? '—' : completedCount) : 'Instant'}
          </p>
        </div>
        <div className="p-6">
          <p className="text-xs font-medium text-slate-500 mb-1.5">Average Score</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {userProfile ? (loadingData ? '—' : completedCount > 0 ? `${avgScore}%` : '—') : 'Auto-Graded'}
          </p>
        </div>
      </section>

      {/* Empty database helper CTA when signed in */}
      {userProfile && !loadingData && quizzes.length === 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
              Start with ready-to-run Olympiad exams
            </h2>
            <p className="text-sm text-slate-600 max-w-[60ch]">
              Load three curated assessments (Mathematics, Physics, and Informatics — 18 competition
              questions with step-by-step solutions) directly into your database, or build your own.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={seeding}
              onClick={onLoadSamplePack}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {seeding ? 'Loading Pack...' : 'Load Sample Olympiad Pack'}
            </button>
            <button
              type="button"
              onClick={onCreateQuiz}
              className="px-4 py-2 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Build Custom Quiz
            </button>
          </div>
        </section>
      )}

      {/* Subject Showcase */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 tracking-tight">
              Olympiad Disciplines
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select a subject to filter exams and practice sets in the catalog.
            </p>
          </div>
          {userProfile && (
            <button
              type="button"
              onClick={() => onNavigate('exams', 'All')}
              className="text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All Assessments
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURED_SUBJECTS.map((item) => {
            const imgSrc = SUBJECT_IMAGES[item.subject];
            const isBroken = brokenSubjects[item.subject];
            const count = quizzes.filter((q) => q.subject === item.subject).length;
            return (
              <button
                key={item.subject}
                type="button"
                onClick={() => (userProfile ? onNavigate('exams', item.subject) : onSignIn())}
                className="group text-left bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-slate-300 transition-colors flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
              >
                <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                  {imgSrc && !isBroken ? (
                    <img
                      src={imgSrc}
                      alt={`${item.subject} Olympiad discipline visual`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenSubjects((prev) => ({ ...prev, [item.subject]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-500">
                      <BookOpen className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                    <span>{item.subtitle}</span>
                    {userProfile && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {count} {count === 1 ? 'set' : 'sets'}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 mb-1.5 group-hover:text-[#1D4ED8] transition-colors">
                    {item.subject}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-slate-200">
        <div>
          <Lock className="w-5 h-5 text-[#1D4ED8] mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900 mb-1.5">
            Locked Fullscreen Exam Mode
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Launches directly into browser fullscreen with navigation hidden, exit attempts
            paused behind a re-entry gate, and automatic submission when the countdown ends.
          </p>
        </div>
        <div>
          <BookOpen className="w-5 h-5 text-[#1D4ED8] mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900 mb-1.5">
            Custom Quiz Authoring
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Create multiple-choice, numeric, and short-answer questions with custom point weights,
            time limits, passing thresholds, and full solution explanations.
          </p>
        </div>
        <div>
          <CheckCircle2 className="w-5 h-5 text-[#1D4ED8] mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900 mb-1.5">
            Instant Grading & Standings
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every submitted or timed-out attempt is graded immediately, persisted permanently in
            Firestore, and rolled into the live Olympiad standings table.
          </p>
        </div>
      </section>
    </div>
  );
}
