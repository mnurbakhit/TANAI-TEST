import { Calendar, CheckCircle2 } from 'lucide-react';
import {
  OLYMPIAD_EVENTS,
  type OlympiadEventInfo,
  type OlympiadRegistration,
} from '../types/olympiad';

interface OlympiadViewProps {
  registrations: OlympiadRegistration[];
  busyId: string | null;
  onRegister: (event: OlympiadEventInfo) => void;
  onCancelRegistration: (reg: OlympiadRegistration) => void;
}

export function OlympiadView({
  registrations,
  busyId,
  onRegister,
  onCancelRegistration,
}: OlympiadViewProps) {
  const regByEvent = new Map(registrations.map((r) => [r.olympiadId, r]));

  return (
    <section className="fade-in space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Баян-Өлгий Аймгийн Олимпиадууд
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Бүртгэлүүд таны бодит өгөгдлийн сан болон хувийн QR кодонд хадгалагдана.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {OLYMPIAD_EVENTS.map((ev) => {
          const existingReg = regByEvent.get(ev.id);
          const isBusy = busyId === ev.id;
          return (
            <div
              key={ev.id}
              className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-blue-300 transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className={`text-[10px] font-extrabold px-3 py-1 rounded-full ${
                      ev.badgeTone === 'blue'
                        ? 'bg-blue-50 text-[#1B4DB8]'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {ev.badge}
                  </span>
                  <span className="text-xs font-semibold text-slate-400 inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" />
                    {ev.date}
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-slate-900 leading-snug">{ev.title}</h3>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">{ev.description}</p>
              </div>

              {existingReg ? (
                <div className="mt-6 space-y-2">
                  <div className="w-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Бүртгэгдсэн
                  </div>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onCancelRegistration(existingReg)}
                    className="w-full text-[11px] font-semibold text-slate-400 hover:text-rose-600 py-1 transition cursor-pointer"
                  >
                    {isBusy ? 'Цуцалж байна...' : 'Бүртгэл цуцлах'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onRegister(ev)}
                  className="mt-6 w-full bg-[#1B4DB8] text-white font-bold py-3 rounded-xl text-sm hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
                >
                  {isBusy ? 'Бүртгэж байна...' : 'Олимпиадад бүртгүүлэх'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
