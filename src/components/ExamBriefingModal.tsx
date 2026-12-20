import { useState } from 'react';
import { AlertTriangle, Clock, Lock, Play, ShieldCheck, X } from 'lucide-react';
import { SUBJECT_LABELS, type Quiz } from '../types/olympiad';

interface ExamBriefingModalProps {
  quiz: Quiz;
  launching: boolean;
  onCancel: () => void;
  onConfirmStart: () => void;
}

export function ExamBriefingModal({
  quiz,
  launching,
  onCancel,
  onConfirmStart,
}: ExamBriefingModalProps) {
  const isExam = quiz.mode === 'exam';
  const [acknowledged, setAcknowledged] = useState(!isExam);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="briefing-title"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full p-7 shadow-2xl fade-in relative">
        <button
          type="button"
          disabled={launching}
          onClick={onCancel}
          aria-label="Хаах"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="pr-10 mb-4">
          <span
            className={`inline-block text-[10px] font-extrabold px-2.5 py-1 rounded-full mb-2 ${
              isExam ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-[#1B4DB8]'
            }`}
          >
            {isExam ? 'ХАМГААЛАЛТТАЙ ШАЛГАЛТ' : 'ДАДЛАГА ТЕСТ'} • {SUBJECT_LABELS[quiz.subject]}
          </span>
          <h2 id="briefing-title" className="text-xl font-extrabold text-slate-900 leading-snug">
            {quiz.title}
          </h2>
        </div>

        <p className="text-sm text-slate-500 leading-relaxed mb-5">
          {quiz.description || 'Хугацаа дуусахаас өмнө бүх асуултад хариулж илгээнэ үү.'}
        </p>

        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
            <p className="text-[11px] text-slate-400 font-semibold">Хугацаа</p>
            <p className="font-mono text-sm font-extrabold text-slate-900 tabular-nums mt-0.5">
              {quiz.durationMinutes} мин
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
            <p className="text-[11px] text-slate-400 font-semibold">Асуулт</p>
            <p className="font-mono text-sm font-extrabold text-slate-900 tabular-nums mt-0.5">
              {quiz.questionCount}
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
            <p className="text-[11px] text-slate-400 font-semibold">Тэнцэх</p>
            <p className="font-mono text-sm font-extrabold text-slate-900 tabular-nums mt-0.5">
              {quiz.passingScore}%
            </p>
          </div>
        </div>

        {isExam ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 space-y-2 text-amber-950">
            <div className="flex items-center gap-2 text-xs font-extrabold">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
              Бүтэн дэлгэцийн хамгаалалтын журам
            </div>
            <ul className="space-y-1 text-xs text-amber-900 leading-relaxed pl-5 list-disc">
              <li>
                Шалгалт эхэлсний дараа гарах товч байхгүй — зөвхөн <strong>Илгээх</strong> эсвэл
                хугацаа <strong>00:00</strong> болоход дуусна.
              </li>
              <li>
                Бүтэн дэлгэцээс гарах, цонх солих оролдлого хийвэл дэлгэц түгжигдэж анхааруулга
                бүртгэгдэнэ.
              </li>
              <li>Хугацаа дуусахад таны хариулт автоматаар дүгнэгдэж хадгалагдана.</li>
            </ul>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-5 flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
            <Clock className="w-4 h-4 text-[#1B4DB8] shrink-0 mt-0.5" />
            <span>
              Тест илгээсний дараа таны оноо, зөв хариулт болон алхамчилсан тайлбар тэр даруй
              гарна.
            </span>
          </div>
        )}

        {isExam && (
          <label className="flex items-start gap-2.5 mb-5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1B4DB8] focus:ring-[#1B4DB8]"
            />
            <span className="text-xs text-slate-700 leading-relaxed">
              Шалгалт бүтэн дэлгэцийн түгжээтэй горимд явагдахыг зөвшөөрч байна.
            </span>
          </label>
        )}

        {isExam && !document.fullscreenEnabled && (
          <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Таны хөтөч энэ цонхонд бүтэн дэлгэцийг хязгаарлаж байж магадгүй. Түгжээтэй горим
              100% дэлгэц эзлэн үргэлжилнэ.
            </span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={launching}
            onClick={onCancel}
            className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
          >
            Болих
          </button>
          <button
            type="button"
            disabled={!acknowledged || launching}
            onClick={onConfirmStart}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-[#1B4DB8] hover:bg-blue-700 disabled:opacity-50 rounded-xl transition shadow-md cursor-pointer"
          >
            {isExam ? <Lock className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {launching
              ? 'Бэлтгэж байна...'
              : isExam
                ? 'Шалгалт эхлүүлэх'
                : 'Тест эхлүүлэх'}
          </button>
        </div>
      </div>
    </div>
  );
}
