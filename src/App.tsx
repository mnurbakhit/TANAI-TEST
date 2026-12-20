import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { CheckCircle2, Info, Menu, Trash2, X } from 'lucide-react';
import type {
  AppView,
  Attempt,
  ChatMessage,
  ExamMode,
  LeaderboardEntry,
  OlympiadEventInfo,
  OlympiadRegistration,
  Question,
  Quiz,
  QuizDraft,
  UserProfile,
} from './types/olympiad';
import { auth, googleProvider } from './lib/firebase';
import {
  cancelOlympiadRegistration,
  checkIsAdmin,
  deleteQuizAndQuestions,
  ensureUserProfile,
  fetchAccessibleQuizzes,
  fetchLeaderboard,
  fetchMyAttempts,
  fetchMyOlympiadRegistrations,
  fetchOwnedQuizAttempts,
  fetchQuizQuestions,
  loadSampleOlympiadPack,
  registerForOlympiad,
  saveQuizWithQuestions,
  sendChatMessage,
  startAttempt,
  submitAndGradeAttempt,
  subscribeChatMessages,
  updateUserProfile,
} from './lib/api';
import { parseFirestoreErrorMessage } from './lib/validation';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar } from './components/Sidebar';
import { DashboardHeader } from './components/DashboardHeader';
import { DashboardView } from './components/DashboardView';
import { TestsGridView } from './components/TestsGridView';
import { DuelView } from './components/DuelView';
import { OlympiadView } from './components/OlympiadView';
import { ChatView } from './components/ChatView';
import { GradesView } from './components/GradesView';
import { QuizBuilderPage } from './components/QuizBuilderPage';
import { ExamBriefingModal } from './components/ExamBriefingModal';
import { FullscreenExamRoom } from './components/FullscreenExamRoom';
import { AttemptReviewPage } from './components/AttemptReviewPage';
import { TanaiModals, type TanaiModalType } from './components/TanaiModals';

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

function TanaiTestApp() {
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [viewRole, setViewRole] = useState<'student' | 'teacher'>('student');

  const [activeView, setActiveView] = useState<AppView>('tests');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<TanaiModalType>(null);

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [myAttempts, setMyAttempts] = useState<Attempt[]>([]);
  const [ownedSubmissions, setOwnedSubmissions] = useState<Attempt[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [registrations, setRegistrations] = useState<OlympiadRegistration[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [sendingChat, setSendingChat] = useState(false);
  const [busyOlympiadId, setBusyOlympiadId] = useState<string | null>(null);

  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [editingQuestions, setEditingQuestions] = useState<Question[]>([]);
  const [builderDefaultMode, setBuilderDefaultMode] = useState<ExamMode>('quiz');
  const [savingQuiz, setSavingQuiz] = useState(false);

  const [briefingQuiz, setBriefingQuiz] = useState<Quiz | null>(null);
  const [launchingSession, setLaunchingSession] = useState(false);
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);

  const [reviewAttempt, setReviewAttempt] = useState<Attempt | null>(null);
  const [reviewQuestions, setReviewQuestions] = useState<Question[]>([]);
  const [loadingReview, setLoadingReview] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Quiz | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = useCallback((message: string, tone: Toast['tone'] = 'info') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3800);
  }, []);

  const refreshWorkspace = useCallback(
    async (profile: UserProfile, adminFlag: boolean) => {
      setLoadingData(true);
      try {
        const [qz, mine, subs, lb, regs] = await Promise.all([
          fetchAccessibleQuizzes(profile.uid, adminFlag),
          fetchMyAttempts(profile.uid),
          fetchOwnedQuizAttempts(profile.uid, adminFlag),
          fetchLeaderboard(),
          fetchMyOlympiadRegistrations(profile.uid),
        ]);
        setQuizzes(qz);
        setMyAttempts(mine);
        setOwnedSubmissions(subs);
        setLeaderboard(lb);
        setRegistrations(regs);
      } catch (err) {
        showToast(parseFirestoreErrorMessage(err), 'error');
      } finally {
        setLoadingData(false);
      }
    },
    [showToast],
  );

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUserProfile(null);
        setIsAdmin(false);
        setQuizzes([]);
        setMyAttempts([]);
        setOwnedSubmissions([]);
        setLeaderboard([]);
        setRegistrations([]);
        setChatMessages([]);
        setAuthReady(true);
        setActiveView('dashboard');
        return;
      }

      try {
        const [profile, adminFlag] = await Promise.all([
          ensureUserProfile(firebaseUser),
          checkIsAdmin(firebaseUser),
        ]);
        setUserProfile(profile);
        setIsAdmin(adminFlag);
        if (adminFlag) setViewRole('teacher');
        setAuthReady(true);
        await refreshWorkspace(profile, adminFlag);
      } catch (err) {
        setAuthReady(true);
        showToast(parseFirestoreErrorMessage(err), 'error');
      }
    });
    return () => unsub();
  }, [refreshWorkspace, showToast]);

  // Live Firestore chat subscription when authenticated and viewing chat
  const uid = userProfile?.uid;
  useEffect(() => {
    if (!authReady || !uid || activeView !== 'chat') return;
    const unsub = subscribeChatMessages(
      (msgs) => setChatMessages(msgs),
      (err) => showToast(parseFirestoreErrorMessage(err), 'error'),
    );
    return () => unsub();
  }, [authReady, uid, activeView, showToast]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Амжилттай нэвтэрлээ!', 'success');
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
      setActiveModal(null);
      setActiveView('dashboard');
      setReviewAttempt(null);
      setEditingQuiz(null);
      showToast('Системээс гарлаа.', 'info');
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    }
  };

  const handleNavigate = (view: AppView) => {
    if (!userProfile && view !== 'dashboard') {
      void handleSignIn();
      return;
    }
    setActiveView(view);
  };

  const handleToggleRole = () => {
    if (viewRole === 'student') {
      setViewRole('teacher');
      showToast('Багш горим идэвхжлээ: Шинэ тест үүсгэж болно!', 'success');
    } else {
      setViewRole('student');
      showToast('Сурагч горимд шилжлээ.', 'info');
    }
  };

  const handleCreateQuiz = (mode: ExamMode = 'quiz') => {
    if (!userProfile) {
      void handleSignIn();
      return;
    }
    setEditingQuiz(null);
    setEditingQuestions([]);
    setBuilderDefaultMode(mode);
    setActiveView('builder');
  };

  const handleEditQuiz = async (quiz: Quiz) => {
    try {
      const qs = await fetchQuizQuestions(quiz.id);
      setEditingQuiz(quiz);
      setEditingQuestions(qs);
      setBuilderDefaultMode(quiz.mode);
      setActiveView('builder');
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
      showToast(draft.isPublished ? 'Тест амжилттай нийтлэгдлээ!' : 'Ноорог хадгалагдлаа.', 'success');
      setActiveView('tests');
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    } finally {
      setSavingQuiz(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteQuizAndQuestions(deleteTarget.id);
      setQuizzes((prev) => prev.filter((q) => q.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast('Тест устгагдлаа.', 'success');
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
        showToast(`${count} жишиг тест амжилттай ачаалагдлаа!`, 'success');
      } else {
        showToast('Жишиг багц өмнө нь ачаалагдсан байна.', 'info');
      }
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleStartSession = async () => {
    if (!briefingQuiz || !userProfile) return;
    setLaunchingSession(true);

    if (briefingQuiz.mode === 'exam' && document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        // Fallback overlay lock remains active
      }
    }

    try {
      let qs = await fetchQuizQuestions(briefingQuiz.id);
      if (qs.length === 0) {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        showToast('Энэ тестэд асуулт алга байна.', 'error');
        setBriefingQuiz(null);
        return;
      }
      if (briefingQuiz.shuffleQuestions) {
        qs = [...qs].sort(() => Math.random() - 0.5);
      }
      const attempt = await startAttempt(briefingQuiz, qs, userProfile);
      const qRef = briefingQuiz;
      setBriefingQuiz(null);
      setActiveSession({ quiz: qRef, questions: qs, attempt });
    } catch (err) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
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
          ? 'Хугацаа дууссан — автоматаар дүгнэгдлээ!'
          : `Амжилттай илгээгдлээ! Оноо: ${graded.score}/${graded.maxScore}`,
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
    rdCode: string;
  }) => {
    if (!userProfile) return;
    setSavingProfile(true);
    try {
      const updated = await updateUserProfile(userProfile.uid, updates);
      setUserProfile(updated);
      setActiveModal(null);
      showToast('Мэдээлэл & QR код шинэчлэгдлээ!', 'success');
      void fetchLeaderboard().then(setLeaderboard).catch(() => {});
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSendChat = async (text: string) => {
    if (!userProfile) return;
    setSendingChat(true);
    try {
      const role = isAdmin ? 'admin' : viewRole;
      await sendChatMessage({ profile: userProfile, role, text });
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    } finally {
      setSendingChat(false);
    }
  };

  const handleRegisterOlympiad = async (event: OlympiadEventInfo) => {
    if (!userProfile) {
      void handleSignIn();
      return;
    }
    setBusyOlympiadId(event.id);
    try {
      const reg = await registerForOlympiad({
        olympiadId: event.id,
        olympiadTitle: event.title,
        profile: userProfile,
      });
      setRegistrations((prev) => [...prev.filter((r) => r.olympiadId !== event.id), reg]);
      showToast('Амжилттай бүртгэгдлээ! Таны QR кодонд урилга хадгалагдсан.', 'success');
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    } finally {
      setBusyOlympiadId(null);
    }
  };

  const handleCancelOlympiad = async (reg: OlympiadRegistration) => {
    setBusyOlympiadId(reg.olympiadId);
    try {
      await cancelOlympiadRegistration(reg.id);
      setRegistrations((prev) => prev.filter((r) => r.id !== reg.id));
      showToast('Бүртгэл цуцлагдлаа.', 'info');
    } catch (err) {
      showToast(parseFirestoreErrorMessage(err), 'error');
    } finally {
      setBusyOlympiadId(null);
    }
  };

  const myRankIdx = userProfile ? leaderboard.findIndex((e) => e.uid === userProfile.uid) : -1;
  const myRankEntry = myRankIdx >= 0 ? leaderboard[myRankIdx] : null;
  const myRankPosition = myRankIdx >= 0 ? myRankIdx + 1 : null;
  const canViewSubmissions =
    isAdmin || (userProfile ? quizzes.some((q) => q.createdBy === userProfile.uid) : false);

  // Fullscreen Locked Exam Room overrides entire viewport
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
    <div className="min-h-screen p-2 sm:p-4 md:p-7 flex items-center justify-center">
      <div className="w-full max-w-[1440px] bg-white rounded-[30px] md:rounded-[40px] app-shell overflow-hidden flex flex-col md:flex-row min-h-[88vh] relative">
        {/* Mobile floating menu trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Цэс нээх"
          className="md:hidden fixed bottom-5 right-5 z-50 bg-[#1B4DB8] text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:bg-blue-700 transition cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Left Blue Sidebar */}
        <Sidebar
          activeView={activeView}
          onNavigate={handleNavigate}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onOpenQr={() => setActiveModal('qr')}
          onOpenRdModal={() => setActiveModal('rd')}
          userProfile={userProfile}
          myRankEntry={myRankEntry}
          myRankPosition={myRankPosition}
          totalRanked={leaderboard.length}
          onSignIn={() => void handleSignIn()}
        />

        {/* Right Main Content */}
        <main className="flex-1 flex flex-col bg-[#F8FAFC] overflow-hidden min-w-0">
          <DashboardHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            viewRole={viewRole}
            onToggleRole={handleToggleRole}
            onNotify={() =>
              showToast('Мэдэгдэл: Баян-Өлгий аймгийн Математикийн олимпиадын бүртгэл нээгдлээ!', 'info')
            }
            onOpenAbout={() => setActiveModal('about')}
            onOpenProfile={() => setActiveModal('rd')}
            onSignIn={() => void handleSignIn()}
            userProfile={userProfile}
            authReady={authReady}
          />

          <div className="flex-1 overflow-y-auto p-6 sm:p-8">
            {activeView === 'dashboard' && (
              <DashboardView
                userProfile={userProfile}
                viewRole={viewRole}
                quizzes={quizzes}
                myAttempts={myAttempts}
                searchQuery={searchQuery}
                loading={loadingData}
                seeding={seeding}
                onSignIn={() => void handleSignIn()}
                onNavigate={handleNavigate}
                onOpenQr={() => setActiveModal('qr')}
                onOpenExamShield={() => setActiveModal('examShield')}
                onCreateQuiz={() => handleCreateQuiz('quiz')}
                onStartQuiz={(q) => setBriefingQuiz(q)}
                onLoadSamplePack={() => void handleLoadSamplePack()}
              />
            )}

            {userProfile && activeView === 'tests' && (
              <TestsGridView
                quizzes={quizzes}
                searchQuery={searchQuery}
                userProfile={userProfile}
                isAdmin={isAdmin}
                viewRole={viewRole}
                loading={loadingData}
                seeding={seeding}
                onStartQuiz={(q) => setBriefingQuiz(q)}
                onCreateQuiz={handleCreateQuiz}
                onEditQuiz={(q) => void handleEditQuiz(q)}
                onDeleteQuiz={(q) => setDeleteTarget(q)}
                onLoadSamplePack={() => void handleLoadSamplePack()}
              />
            )}

            {userProfile && activeView === 'duel' && (
              <DuelView
                quizzes={quizzes}
                onStartDuel={(q) => setBriefingQuiz(q)}
                onBrowseTests={() => setActiveView('tests')}
              />
            )}

            {userProfile && activeView === 'olympiad' && (
              <OlympiadView
                registrations={registrations}
                busyId={busyOlympiadId}
                onRegister={(ev) => void handleRegisterOlympiad(ev)}
                onCancelRegistration={(reg) => void handleCancelOlympiad(reg)}
              />
            )}

            {userProfile && activeView === 'chat' && (
              <ChatView
                messages={chatMessages}
                userProfile={userProfile}
                sending={sendingChat}
                onSend={handleSendChat}
              />
            )}

            {userProfile && activeView === 'grades' && (
              <GradesView
                myAttempts={myAttempts}
                studentSubmissions={ownedSubmissions}
                leaderboard={leaderboard}
                currentUid={userProfile.uid}
                canViewSubmissions={canViewSubmissions}
                loading={loadingData}
                onOpenQr={() => setActiveModal('qr')}
                onOpenReview={(att) => void handleOpenReview(att)}
              />
            )}

            {userProfile && activeView === 'builder' && (
              <QuizBuilderPage
                existingQuiz={editingQuiz}
                existingQuestions={editingQuestions}
                defaultMode={builderDefaultMode}
                isAdmin={isAdmin}
                saving={savingQuiz}
                onCancel={() => setActiveView('tests')}
                onSave={handleSaveQuiz}
              />
            )}

            {userProfile && activeView === 'review' && reviewAttempt && (
              <AttemptReviewPage
                attempt={reviewAttempt}
                questions={reviewQuestions}
                loadingQuestions={loadingReview}
                onBack={() => setActiveView('grades')}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      <TanaiModals
        modal={activeModal}
        userProfile={userProfile}
        savingProfile={savingProfile}
        onClose={() => setActiveModal(null)}
        onSaveProfile={handleSaveProfile}
        onSignOut={() => void handleSignOut()}
      />

      {briefingQuiz && (
        <ExamBriefingModal
          quiz={briefingQuiz}
          launching={launchingSession}
          onCancel={() => setBriefingQuiz(null)}
          onConfirmStart={() => void handleStartSession()}
        />
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-7 shadow-2xl space-y-5">
            <h2 className="text-lg font-extrabold text-slate-900">Тестийг устгах уу?</h2>
            <p className="text-sm text-slate-600">
              <strong>{deleteTarget.title}</strong> болон бүх асуултууд өгөгдлийн сангаас бүрэн
              устгагдана.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Болих
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 rounded-xl cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {deleting ? 'Устгаж байна...' : 'Устгах'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] text-xs font-bold px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-2.5 max-w-[90vw] ${
            toast.tone === 'error'
              ? 'bg-rose-900 text-white'
              : toast.tone === 'success'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-900 text-white'
          }`}
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <Info className={`w-4 h-4 shrink-0 ${toast.tone === 'error' ? 'text-rose-400' : 'text-blue-400'}`} />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TanaiTestApp />
    </ErrorBoundary>
  );
}
