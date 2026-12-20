import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { CheckCircle2, Info, Trash2, X } from 'lucide-react';
import type {
  AppView,
  Attempt,
  ExamMode,
  LeaderboardEntry,
  Question,
  Quiz,
  QuizDraft,
  Subject,
  UserProfile,
} from './types/olympiad';
import { auth, googleProvider } from './lib/firebase';
import {
  checkIsAdmin,
  deleteQuizAndQuestions,
  ensureUserProfile,
  fetchAccessibleQuizzes,
  fetchLeaderboard,
  fetchMyAttempts,
  fetchOwnedQuizAttempts,
  fetchQuizQuestions,
  loadSampleOlympiadPack,
  saveQuizWithQuestions,
  startAttempt,
  submitAndGradeAttempt,
  updateUserProfile,
} from './lib/api';
import { parseFirestoreErrorMessage } from './lib/validation';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar } from './components/TopBar';
import { OverviewPage } from './components/OverviewPage';
import { CatalogPage } from './components/CatalogPage';
import { QuizBuilderPage } from './components/QuizBuilderPage';
import { ExamBriefingModal } from './components/ExamBriefingModal';
import { FullscreenExamRoom } from './components/FullscreenExamRoom';
import { AttemptReviewPage } from './components/AttemptReviewPage';
import { ResultsPage } from './components/ResultsPage';
import { LeaderboardPage } from './components/LeaderboardPage';
import { ProfileModal } from './components/ProfileModal';

interface ActiveSession {
  quiz: Quiz;
  questions: Question[];
  attempt: Attempt;
}

interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

function OlympiadApp() {
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('overview');
  const [catalogSubject, setCatalogSubject] = useState<Subject | 'All'>('All');
  const [builderDefaultMode, setBuilderDefaultMode] = useState<ExamMode>('quiz');

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [myAttempts, setMyAttempts] = useState<Attempt[]>([]);
  const [ownedSubmissions, setOwnedSubmissions] = useState<Attempt[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [editingQuestions, setEditingQuestions] = useState<Question[]>([]);
  const [savingQuiz, setSavingQuiz] = useState(false);

  const [briefingQuiz, setBriefingQuiz] = useState<Quiz | null>(null);
  const [launchingSession, setLaunchingSession] = useState(false);
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);

  const [reviewAttempt, setReviewAttempt] = useState<Attempt | null>(null);
  const [reviewQuestions, setReviewQuestions] = useState<Question[]>([]);
  const [loadingReview, setLoadingReview] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Quiz | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [profileOpen, setProfileOpen] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = useCallback((message: string, tone: Toast['tone'] = 'info') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4500);
  }, []);

  const refreshWorkspace = useCallback(
    async (profile: UserProfile, adminFlag: boolean) => {
      setLoadingData(true);
      try {
        const [qz, mine, subs, lb] = await Promise.all([
          fetchAccessibleQuizzes(profile.uid, adminFlag),
          fetchMyAttempts(profile.uid),
          fetchOwnedQuizAttempts(profile.uid, adminFlag),
          fetchLeaderboard(),
        ]);
        setQuizzes(qz);
        setMyAttempts(mine);
        setOwnedSubmissions(subs);
        setLeaderboard(lb);
      } catch (err) {
        showToast(parseFirestoreErrorMessage(err), 'error');
      } finally {
        setLoadingData(false);
      }
    },
    [showToast],
  );

  // Firebase Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUserProfile(null);
        setIsAdmin(false);
        setQuizzes([]);
        setMyAttempts([]);
        setOwnedSubmissions([]);
        setLeaderboard([]);
        setAuthReady(true);
        return;
      }

      try {
        const [profile, adminFlag] = await Promise.all([
          ensureUserProfile(firebaseUser),
          checkIsAdmin(firebaseUser),
        ]);
        setUserProfile(profile);
        setIsAdmin(adminFlag);
        setAuthReady(true);
        await refreshWorkspace(profile, adminFlag);
      } catch (err) {
        setAuthReady(true);
        showToast(parseFirestoreErrorMessage(err), 'error');
      }
    });
    return () => unsubscribe();
  }, [refreshWorkspace, showToast]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in successfully.', 'success');
    } catch (err) {
      const msg = parseFirestoreErrorMessage(err);
      if (!msg.includes('popup-closed-by-user')) {
        showToast(msg, 'error');
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setActiveView('overview');
      setReviewAttempt(null);
      setEditingQuiz(null);
      showToast('Signed out.', 'info');
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    }
  };

  const handleNavigate = (view: AppView, subjectFilter?: Subject | 'All') => {
    if (!userProfile && view !== 'overview') {
      void handleSignIn();
      return;
    }
    if (subjectFilter) setCatalogSubject(subjectFilter);
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleCreateQuiz = (defaultMode: ExamMode = 'quiz') => {
    if (!userProfile) {
      void handleSignIn();
      return;
    }
    setEditingQuiz(null);
    setEditingQuestions([]);
    setBuilderDefaultMode(defaultMode);
    setActiveView('builder');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleEditQuiz = async (quiz: Quiz) => {
    try {
      const qs = await fetchQuizQuestions(quiz.id);
      setEditingQuiz(quiz);
      setEditingQuestions(qs);
      setBuilderDefaultMode(quiz.mode);
      setActiveView('builder');
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    }
  };

  const handleSaveQuiz = async (draft: QuizDraft) => {
    if (!userProfile) return;
    setSavingQuiz(true);
    try {
      await saveQuizWithQuestions(draft, userProfile, isAdmin);
      await refreshWorkspace(userProfile, isAdmin);
      showToast(draft.isPublished ? 'Assessment published to database.' : 'Draft saved.', 'success');
      setActiveView(draft.mode === 'exam' ? 'exams' : 'quizzes');
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    } finally {
      setSavingQuiz(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !userProfile) return;
    setDeleting(true);
    try {
      await deleteQuizAndQuestions(deleteTarget.id);
      setQuizzes((prev) => prev.filter((q) => q.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast('Assessment deleted.', 'success');
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleLoadSamplePack = async () => {
    if (!userProfile) return;
    setSeeding(true);
    try {
      const count = await loadSampleOlympiadPack(userProfile, isAdmin);
      await refreshWorkspace(userProfile, isAdmin);
      if (count > 0) {
        showToast(`Loaded ${count} sample Olympiad assessments.`, 'success');
      } else {
        showToast('Sample Olympiad pack was already loaded.', 'info');
      }
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleConfirmStartSession = async () => {
    if (!briefingQuiz || !userProfile) return;
    setLaunchingSession(true);

    // Request browser fullscreen directly inside the user click gesture for locked exams
    if (briefingQuiz.mode === 'exam' && document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        // Fallback: locked viewport overlay remains enforced even if browser blocks fullscreen
      }
    }

    try {
      let qs = await fetchQuizQuestions(briefingQuiz.id);
      if (qs.length === 0) {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        showToast('This assessment has no questions yet.', 'error');
        setLaunchingSession(false);
        setBriefingQuiz(null);
        return;
      }

      if (briefingQuiz.shuffleQuestions) {
        qs = [...qs].sort(() => Math.random() - 0.5);
      }

      const attempt = await startAttempt(briefingQuiz, qs, userProfile);
      const quizRef = briefingQuiz;
      setBriefingQuiz(null);
      setActiveSession({ quiz: quizRef, questions: qs, attempt });
    } catch (err) {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      showToast(parseFirestoreErrorMessage(err), 'error');
    } finally {
      setLaunchingSession(false);
    }
  };

  const handleFinalizeSession = async (payload: {
    answers: Record<string, string>;
    timeSpentSec: number;
    tabSwitchCount: number;
    fullscreenExitAttempts: number;
    status: 'submitted' | 'timed_out';
  }) => {
    if (!activeSession || !userProfile) return;
    try {
      const graded = await submitAndGradeAttempt({
        attemptId: activeSession.attempt.id,
        quiz: activeSession.quiz,
        questions: activeSession.questions,
        profile: userProfile,
        ...payload,
      });
      const qs = activeSession.questions;
      setActiveSession(null);
      setReviewAttempt(graded);
      setReviewQuestions(qs);
      setActiveView('review');
      showToast(
        payload.status === 'timed_out'
          ? 'Time expired — attempt automatically graded.'
          : 'Submitted and graded instantly.',
        'success',
      );
      void refreshWorkspace(userProfile, isAdmin);
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    }
  };

  const handleOpenReview = async (attempt: Attempt) => {
    setReviewAttempt(attempt);
    setReviewQuestions([]);
    setActiveView('review');
    setLoadingReview(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
    try {
      const qs = await fetchQuizQuestions(attempt.quizId);
      setReviewQuestions(qs);
    } catch {
      setReviewQuestions([]);
    } finally {
      setLoadingReview(false);
    }
  };

  const handleSaveProfile = async (updates: {
    displayName: string;
    school: string;
    grade: string;
  }) => {
    if (!userProfile) return;
    setSavingProfile(true);
    try {
      const updated = await updateUserProfile(userProfile.uid, updates);
      setUserProfile(updated);
      setProfileOpen(false);
      showToast('Profile updated.', 'success');
      void fetchLeaderboard().then(setLeaderboard).catch(() => {});
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const hasOwnedQuizzes =
    isAdmin || (userProfile ? quizzes.some((q) => q.createdBy === userProfile.uid) : false);

  // When inside an active exam/quiz session, render ONLY the locked room
  if (activeSession) {
    return (
      <FullscreenExamRoom
        quiz={activeSession.quiz}
        questions={activeSession.questions}
        attempt={activeSession.attempt}
        onFinalize={handleFinalizeSession}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9]">
      <TopBar
        activeView={activeView}
        onNavigate={(v) => handleNavigate(v)}
        userProfile={userProfile}
        authLoading={!authReady}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
        onOpenProfile={() => setProfileOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'overview' && (
          <OverviewPage
            userProfile={userProfile}
            quizzes={quizzes}
            myAttempts={myAttempts}
            loadingData={loadingData}
            seeding={seeding}
            onSignIn={() => void handleSignIn()}
            onNavigate={handleNavigate}
            onCreateQuiz={() => handleCreateQuiz('quiz')}
            onLoadSamplePack={() => void handleLoadSamplePack()}
          />
        )}

        {userProfile && (activeView === 'exams' || activeView === 'quizzes') && (
          <CatalogPage
            key={`${activeView}-${catalogSubject}`}
            modeView={activeView === 'exams' ? 'exam' : 'all'}
            initialSubject={catalogSubject}
            quizzes={quizzes}
            userProfile={userProfile}
            isAdmin={isAdmin}
            loading={loadingData}
            seeding={seeding}
            onStartQuiz={(q) => setBriefingQuiz(q)}
            onCreateQuiz={handleCreateQuiz}
            onEditQuiz={(q) => void handleEditQuiz(q)}
            onDeleteQuiz={(q) => setDeleteTarget(q)}
            onLoadSamplePack={() => void handleLoadSamplePack()}
          />
        )}

        {userProfile && activeView === 'builder' && (
          <QuizBuilderPage
            existingQuiz={editingQuiz}
            existingQuestions={editingQuestions}
            defaultMode={builderDefaultMode}
            isAdmin={isAdmin}
            saving={savingQuiz}
            onCancel={() => setActiveView(builderDefaultMode === 'exam' ? 'exams' : 'quizzes')}
            onSave={handleSaveQuiz}
          />
        )}

        {userProfile && activeView === 'results' && (
          <ResultsPage
            myAttempts={myAttempts}
            studentSubmissions={ownedSubmissions}
            canViewSubmissions={hasOwnedQuizzes}
            loading={loadingData}
            onOpenReview={(att) => void handleOpenReview(att)}
          />
        )}

        {userProfile && activeView === 'review' && reviewAttempt && (
          <AttemptReviewPage
            attempt={reviewAttempt}
            questions={reviewQuestions}
            loadingQuestions={loadingReview}
            onBack={() => setActiveView('results')}
          />
        )}

        {userProfile && activeView === 'leaderboard' && (
          <LeaderboardPage
            entries={leaderboard}
            currentUid={userProfile.uid}
            loading={loadingData}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-[1200px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span className="font-display font-semibold text-slate-800">Olympiad Arena</span>
          <span>Custom quizzes, locked fullscreen exams, instant grading, and standings.</span>
        </div>
      </footer>

      {briefingQuiz && (
        <ExamBriefingModal
          quiz={briefingQuiz}
          launching={launchingSession}
          onCancel={() => setBriefingQuiz(null)}
          onConfirmStart={() => void handleConfirmStartSession()}
        />
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-2">
              Delete assessment?
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              This permanently removes <strong>{deleteTarget.title}</strong> and all of its
              questions from the database.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {profileOpen && userProfile && (
        <ProfileModal
          profile={userProfile}
          saving={savingProfile}
          onClose={() => setProfileOpen(false)}
          onSave={handleSaveProfile}
        />
      )}

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[80] max-w-sm flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ${
            toast.tone === 'error'
              ? 'bg-red-50 border-red-200 text-red-900'
              : toast.tone === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <Info className={`w-4 h-4 shrink-0 ${toast.tone === 'error' ? 'text-red-600' : 'text-[#1D4ED8]'}`} />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <OlympiadApp />
    </ErrorBoundary>
  );
}
