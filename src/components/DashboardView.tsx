import {
  ArrowUpRight,
  Atom,
  BookOpen,
  Calculator,
  Code2,
  FlaskConical,
  Lock,
  Microscope,
  Plus,
  QrCode,
  Trophy,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  SUBJECT_LABELS,
  type AppView,
  type Attempt,
  type Quiz,
  type Subject,
  type UserProfile,
} from '../types/olympiad';

interface DashboardViewProps {
  userProfile: UserProfile | null;
  viewRole: 'student' | 'teacher';
  quizzes: Quiz[];
  myAttempts: Attempt[];
  searchQuery: string;
  loading: boolean;
  seeding: boolean;
  onSignIn: () => void;
  onNavigate: (view: AppView) => void;
  onOpenQr: () => void;
  onOpenExamShield: () => void;
  onCreateQuiz: () => void;
  onStartQuiz: (quiz: Quiz) => void;
  onLoadSamplePack: () => void;
}

export function getSubjectMeta(subject: Subject): {
  icon: typeof Calculator;
  bgClass: string;
  textClass: string;
} {
  switch (subject) {
    case 'Mathematics':
      return { icon: Calculator, bgClass: 'bg-blue-100', textClass: 'text-blue-600' };
    case 'Physics':
      return { icon: Atom, bgClass: 'bg-emerald-100', textClass: 'text-emerald-600' };
    case 'Informatics':
      return { icon: Code2, bgClass: 'bg-amber-100', textClass: 'text-amber-600' };
    case 'Chemistry':
      return { icon: FlaskConical, bgClass: 'bg-purple-100', textClass: 'text-purple-600' };
    case 'Biology':
      return { icon: Microscope, bgClass: 'bg-teal-100', textClass: 'text-teal-600' };
    default:
      return { icon: BookOpen, bgClass: 'bg-rose-100', textClass: 'text-rose-600' };
  }
}

export function DashboardView({
  userProfile,
  viewRole,
  quizzes,
  myAttempts,
  searchQuery,
  loading,
  seeding,
  onSignIn,
  onNavigate,
  onOpenQr,
  onOpenExamShield,
  onCreateQuiz,
  onStartQuiz,
  onLoadSamplePack,
}: DashboardViewProps) {
  const qLower = searchQuery.trim().toLowerCase();
  const visibleQuizzes = quizzes.filter((item) => {
    if (!qLower) return true;
    return `${item.title} ${item.creatorName} ${SUBJECT_LABELS[item.subject]}`
      .toLowerCase()
      .includes(qLower);
  });

  const completedAttempts = myAttempts
    .filter((a) => a.status !== 'in_progress')
    .sort((a, b) => (a.submittedAt?.toMillis?.() ?? 0) - (b.submittedAt?.toMillis?.() ?? 0));

  const avgScore =
    completedAttempts.length > 0
      ? (
          completedAttempts.reduce((acc, a) => acc + a.percentage, 0) / completedAttempts.length
        ).toFixed(1)
      : '—';

  const chartData =
    completedAttempts.length > 0
      ? completedAttempts.slice(-8).map((att, idx) => ({
          label: `#${idx + 1}`,
          score: att.percentage,
          title: att.quizTitle,
        }))
      : [
          { label: '1', score: 0, title: 'Оролт байхгүй' },
          { label: '2', score: 0, title: 'Оролт байхгүй' },
        ];

  return (
    <section className="fade-in space-y-8">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Миний Кабинет <span className="text-[#1B4DB8]">.</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            {userProfile ? (
              <>
                Өнөөдөр өөрийгөө сорих{' '}
                <span className="text-[#1B4DB8] font-bold tabular-nums">
                  {quizzes.length} идэвхтэй тест
                </span>{' '}
                байна.
              </>
            ) : (
              'Бодит өгөгдлийн сан, бүтэн дэлгэцийн шалгалтын хамгаалалттай олимпиадын платформ.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {userProfile && viewRole === 'teacher' && (
            <button
              type="button"
              onClick={onCreateQuiz}
              className="bg-[#1B4DB8] text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-blue-700 transition flex items-center gap-2 shadow-lg shadow-blue-500/25 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Шинэ тест үүсгэх
            </button>
          )}
          <button
            type="button"
            onClick={onOpenExamShield}
            className="bg-amber-50 text-amber-700 border border-amber-200 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-amber-100 transition flex items-center gap-2 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            Шалгалтын хамгаалалт
          </button>
        </div>
      </div>

      {/* Sign-In or Empty Pack Banner */}
      {!userProfile && (
        <div className="bg-white border border-blue-200/80 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">
              Google бүртгэлээрээ нэвтэрч эхлээрэй
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Өөрийн тест үүсгэх, бүтэн дэлгэцийн шалгалт өгөх, автомат дүн ба чатаа бодит
              баазад хадгалах боломжтой.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="px-5 py-2.5 rounded-xl bg-[#1B4DB8] hover:bg-blue-700 text-white text-xs font-bold transition shadow-md cursor-pointer shrink-0"
          >
            Google-ээр нэвтрэх
          </button>
        </div>
      )}

      {userProfile && !loading && quizzes.length === 0 && (
        <div className="bg-white border border-blue-200/80 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">
              Олимпиадын жишиг багц ачаалах
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Математик, Физик, Мэдээлэл зүйн 3 бүрэн тестийг бодит өгөгдлийн санд нэг товшилтоор
              нэмээрэй.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              disabled={seeding}
              onClick={onLoadSamplePack}
              className="px-4 py-2.5 rounded-xl bg-[#1B4DB8] hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold transition cursor-pointer"
            >
              {seeding ? 'Ачаалж байна...' : 'Жишиг тестүүд ачаалах'}
            </button>
            <button
              type="button"
              onClick={onCreateQuiz}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
            >
              Шинэ тест үүсгэх
            </button>
          </div>
        </div>
      )}

      {/* Quick Access Folder Cards */}
      <div>
        <h3 className="text-[11px] font-extrabold text-slate-400 tracking-widest uppercase mb-6">
          ШУУРХАЙ ХАНДАЛТ
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
          {/* Card 1: Blue gradient */}
          <button
            type="button"
            onClick={() => onNavigate('tests')}
            className="folder-card folder-card-blue text-left bg-gradient-to-br from-[#1B4DB8] to-[#2563EB] text-white rounded-2xl p-5 shadow-xl cursor-pointer flex flex-col justify-between min-h-[162px]"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                ИДЭВХТЭЙ ТЕСТ
              </span>
              <span className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
            <div className="flex -space-x-2 my-2">
              <span className="w-9 h-9 rounded-full bg-white/20 border-2 border-[#1B4DB8] flex items-center justify-center">
                <Calculator className="w-4 h-4" />
              </span>
              <span className="w-9 h-9 rounded-full bg-white/20 border-2 border-[#1B4DB8] flex items-center justify-center">
                <Atom className="w-4 h-4" />
              </span>
              <span className="w-9 h-9 rounded-full bg-white/20 border-2 border-[#1B4DB8] flex items-center justify-center">
                <Code2 className="w-4 h-4" />
              </span>
            </div>
            <div>
              <p className="font-extrabold text-base">Хичээлийн тестүүд</p>
              <p className="text-[11px] text-blue-200">6–12-р ангийн бүх сурагчдад</p>
            </div>
          </button>

          {/* Card 2: QR Code */}
          <button
            type="button"
            onClick={() => (userProfile ? onOpenQr() : onSignIn())}
            className="folder-card folder-card-white text-left bg-white border border-slate-200/80 text-slate-800 rounded-2xl p-5 shadow-sm cursor-pointer flex flex-col justify-between min-h-[162px]"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                АНГИЙН БАГШИД
              </span>
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#1B4DB8] flex items-center justify-center mt-3">
                <QrCode className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="font-extrabold text-base text-slate-900">Миний QR Код</p>
              <p className="text-[11px] text-slate-400">Дүн оруулах нууц түлхүүр</p>
            </div>
          </button>

          {/* Card 3: 1v1 Duel */}
          <button
            type="button"
            onClick={() => onNavigate('duel')}
            className="folder-card folder-card-white text-left bg-white border border-slate-200/80 text-slate-800 rounded-2xl p-5 shadow-sm cursor-pointer flex flex-col justify-between min-h-[162px]"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                ДУЭЛЬ & ӨРСӨЛДӨӨН
              </span>
              <div className="flex -space-x-2 mt-3">
                <span className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 border-2 border-white flex items-center justify-center text-xs font-extrabold">
                  А
                </span>
                <span className="w-9 h-9 rounded-full bg-purple-100 text-purple-700 border-2 border-white flex items-center justify-center text-xs font-extrabold">
                  Б
                </span>
                <span className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 border-2 border-white flex items-center justify-center text-xs font-extrabold">
                  +8
                </span>
              </div>
            </div>
            <div>
              <p className="font-extrabold text-base text-slate-900">1 vs 1 Тест Дуэль</p>
              <p className="text-[11px] text-slate-400">Найзтайгаа хурдаар өрсөлд</p>
            </div>
          </button>

          {/* Card 4: Olympiad */}
          <button
            type="button"
            onClick={() => onNavigate('olympiad')}
            className="folder-card folder-card-white text-left bg-white border border-slate-200/80 text-slate-800 rounded-2xl p-5 shadow-sm cursor-pointer flex flex-col justify-between min-h-[162px]"
          >
            <div className="flex items-start justify-between w-full">
              <span className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Trophy className="w-5 h-5" />
              </span>
              <span className="text-[10px] font-extrabold bg-rose-50 text-rose-600 px-2.5 py-1 rounded-full">
                АЙМГИЙН
              </span>
            </div>
            <div>
              <p className="font-extrabold text-base text-slate-900 leading-snug">
                Баян-Өлгий Олимпиад
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Бүртгэл нээлттэй • 2027</p>
            </div>
          </button>
        </div>
      </div>

      {/* Bento Grid: All Tests Table + Progress Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-3xl border border-slate-200/70 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-extrabold text-slate-400 tracking-widest uppercase">
              БҮХ ТЕСТ & ШАЛГАЛТУУД
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('tests')}
              className="text-xs font-bold text-[#1B4DB8] hover:underline cursor-pointer"
            >
              Бүгдийг харах
            </button>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="py-10 text-center text-sm text-slate-400">Ачаалж байна...</div>
            ) : visibleQuizzes.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                {userProfile
                  ? 'Одоогоор тохирох тест алга байна. Дээрээс жишиг багц ачаалах эсвэл шинэ тест үүсгээрэй.'
                  : 'Google бүртгэлээрээ нэвтэрсний дараа бодит тестүүд энд харагдана.'}
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[10px] font-extrabold text-slate-400 uppercase border-b border-slate-100">
                    <th className="py-3 pr-3">ТЕСТИЙН НЭР</th>
                    <th className="py-3 px-3">БАГШ</th>
                    <th className="py-3 px-3">ХУГАЦАА</th>
                    <th className="py-3 px-3">ТӨЛӨВ</th>
                    <th className="py-3 pl-3 text-right">ҮЙЛДЭЛ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {visibleQuizzes.slice(0, 6).map((quiz) => {
                    const meta = getSubjectMeta(quiz.subject);
                    const Icon = meta.icon;
                    const badgeClass =
                      quiz.mode === 'exam'
                        ? 'bg-rose-50 text-rose-600'
                        : !quiz.isPublished
                          ? 'bg-slate-100 text-slate-500'
                          : 'bg-emerald-50 text-emerald-600';
                    const badgeLabel =
                      quiz.mode === 'exam' ? 'Шалгалт' : !quiz.isPublished ? 'Ноорог' : 'Идэвхтэй';

                    return (
                      <tr key={quiz.id} className="hover:bg-blue-50/50 transition">
                        <td className="py-3.5 pr-3">
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-9 h-9 rounded-xl ${meta.bgClass} ${meta.textClass} flex items-center justify-center shrink-0`}
                            >
                              <Icon className="w-4 h-4" />
                            </span>
                            <span className="font-bold text-slate-800">{quiz.title}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-slate-500 font-medium whitespace-nowrap">
                          {quiz.creatorName}
                        </td>
                        <td className="py-3.5 px-3 text-slate-500 font-medium whitespace-nowrap tabular-nums">
                          {SUBJECT_LABELS[quiz.subject]} • {quiz.durationMinutes} мин
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${badgeClass}`}
                          >
                            {badgeLabel}
                          </span>
                        </td>
                        <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            disabled={quiz.questionCount === 0}
                            onClick={() => onStartQuiz(quiz)}
                            className="text-xs font-bold text-[#1B4DB8] bg-blue-50 hover:bg-[#1B4DB8] hover:text-white disabled:opacity-40 px-3.5 py-1.5 rounded-xl transition cursor-pointer"
                          >
                            Эхлэх
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Progress Chart Card */}
        <div className="bg-white rounded-3xl border border-slate-200/70 p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-xs font-extrabold text-slate-400 tracking-widest uppercase">
                АХИЦ ДЭВШИЛ
              </h3>
              <p className="text-lg font-extrabold text-slate-900 mt-0.5 tabular-nums">
                Дундаж: <span className="text-[#1B4DB8]">{avgScore === '—' ? '—' : `${avgScore}%`}</span>
              </p>
            </div>
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </span>
          </div>

          <div className="h-[195px] w-full mt-2">
            {completedAttempts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1B4DB8" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#1B4DB8" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value: unknown) => [`${String(value)}%`, 'Оноо']}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#1B4DB8"
                    strokeWidth={3}
                    fill="url(#scoreGrad)"
                    dot={{ r: 4, fill: '#fff', stroke: '#1B4DB8', strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-2xl bg-slate-50 border border-dashed border-slate-200 flex flex-col items-center justify-center p-5 text-center">
                <p className="text-xs font-bold text-slate-600 mb-1">
                  Онооны график энд гарна
                </p>
                <p className="text-[11px] text-slate-400">
                  Эхний тест эсвэл шалгалтаа өгөхөд таны бодит ахиц автоматаар зурагдана.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
