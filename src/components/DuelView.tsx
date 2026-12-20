import { Zap } from 'lucide-react';
import { SUBJECT_LABELS, type Quiz } from '../types/olympiad';

interface DuelViewProps {
  quizzes: Quiz[];
  onStartDuel: (quiz: Quiz) => void;
  onBrowseTests: () => void;
}

const ACCENT_PALETTE = [
  'bg-emerald-100 text-emerald-700',
  'bg-purple-100 text-purple-700',
  'bg-blue-100 text-[#1B4DB8]',
  'bg-amber-100 text-amber-700',
];

export function DuelView({ quizzes, onStartDuel, onBrowseTests }: DuelViewProps) {
  const readyQuizzes = quizzes.filter((q) => q.questionCount > 0);
  const featured = readyQuizzes[0];

  return (
    <section className="fade-in space-y-6">
      <div className="bg-gradient-to-r from-[#1B4DB8] via-blue-600 to-indigo-600 rounded-3xl p-7 sm:p-9 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2.5 text-center sm:text-left">
          <span className="inline-block bg-white/20 backdrop-blur-md text-[10px] font-extrabold tracking-widest px-3.5 py-1 rounded-full">
            1 vs 1 ОЮУНЫ ӨРСӨЛДӨӨН
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            Нэг нэгэнтэйгээ өрсөлдөөрэй!
          </h2>
          <p className="text-blue-100 text-sm max-w-md">
            Мэдлэгээ шалгаж, ангийнхаа болон аймгийнхаа сурагчидтай хугацаатай горимоор хурд
            хүчээ сорь. Бүх үр дүн чансаанд шууд орно.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (featured ? onStartDuel(featured) : onBrowseTests())}
          className="bg-white text-[#1B4DB8] font-extrabold px-7 py-3.5 rounded-2xl shadow-lg hover:bg-blue-50 transition shrink-0 inline-flex items-center gap-2 cursor-pointer"
        >
          <Zap className="w-4 h-4" />
          Өрсөлдөөн эхлүүлэх
        </button>
      </div>

      {readyQuizzes.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-sm text-slate-500">
          Одоогоор дуэль хийх идэвхтэй тест алга байна. Нүүр хуудаснаас жишиг багц ачаалж эсвэл
          шинэ тест үүсгэнэ үү.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {readyQuizzes.map((quiz, idx) => {
            const avatarTone = ACCENT_PALETTE[idx % ACCENT_PALETTE.length];
            const letter = SUBJECT_LABELS[quiz.subject].charAt(0).toUpperCase();
            return (
              <div
                key={quiz.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between gap-4 shadow-sm hover:border-blue-300 transition"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl ${avatarTone} flex items-center justify-center font-extrabold text-lg shrink-0`}
                  >
                    {letter}
                  </div>
                  <div className="min-w-0">
                    <p className="font-extrabold text-slate-900 truncate">{quiz.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      Хичээл: {SUBJECT_LABELS[quiz.subject]} • {quiz.questionCount} асуулт •{' '}
                      {quiz.durationMinutes} мин
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartDuel(quiz)}
                  className="bg-[#1B4DB8] text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-blue-700 transition shrink-0 cursor-pointer"
                >
                  Эхлүүлэх
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
