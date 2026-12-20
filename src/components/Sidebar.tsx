import {
  FileSignature,
  IdCard,
  LayoutGrid,
  Lock,
  MessageSquare,
  QrCode,
  Shield,
  Trophy,
  Zap,
} from 'lucide-react';
import type { AppView, LeaderboardEntry, UserProfile } from '../types/olympiad';
import { TanaiLogo } from './TanaiLogo';

interface SidebarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenQr: () => void;
  onOpenRdModal: () => void;
  userProfile: UserProfile | null;
  myRankEntry: LeaderboardEntry | null;
  myRankPosition: number | null;
  totalRanked: number;
  onSignIn: () => void;
}

const NAV_ITEMS: { id: AppView; label: string; icon: typeof LayoutGrid; badge?: string }[] = [
  { id: 'dashboard', label: 'Нүүр хуудас', icon: LayoutGrid },
  { id: 'tests', label: 'Тест & Шалгалт', icon: FileSignature },
  { id: 'duel', label: 'Өрсөлдөөн (1v1)', icon: Zap },
  { id: 'olympiad', label: 'Олимпиадууд', icon: Trophy, badge: 'ШИНЭ' },
  { id: 'chat', label: 'Тестийн Чат', icon: MessageSquare },
  { id: 'grades', label: 'Миний Дүн (Private)', icon: Shield },
];

export function Sidebar({
  activeView,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  onOpenQr,
  onOpenRdModal,
  userProfile,
  myRankEntry,
  myRankPosition,
  totalRanked,
  onSignIn,
}: SidebarProps) {
  const isCurrent = (id: AppView) =>
    activeView === id ||
    (id === 'tests' && activeView === 'builder') ||
    (id === 'grades' && activeView === 'review');

  const points = myRankEntry?.totalPoints ?? 0;
  const targetPoints = Math.max(200, Math.ceil((points + 50) / 100) * 100);
  const progressPct = points > 0 ? Math.min(100, Math.round((points / targetPoints) * 100)) : 8;
  const rankText =
    myRankPosition && totalRanked > 0
      ? `Топ ${Math.max(1, Math.round((myRankPosition / totalRanked) * 100))}%`
      : '#—';

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-[275px] sidebar-curve text-white flex flex-col justify-between transition-transform duration-300 shrink-0 shadow-2xl md:shadow-none ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          <TanaiLogo />

          {/* Primary QR Code Button */}
          <div className="px-5 pt-7 pb-4">
            <button
              type="button"
              onClick={() => {
                if (userProfile) onOpenQr();
                else onSignIn();
                onCloseMobile();
              }}
              className="w-full bg-white text-[#1B4DB8] font-bold py-3.5 px-4 rounded-2xl shadow-lg hover:bg-blue-50 transition flex items-center justify-center gap-2.5 text-sm active:scale-[0.98] cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>Миний QR Код</span>
            </button>
          </div>

          {/* Navigation */}
          <nav className="px-3.5 space-y-1.5 mt-2" aria-label="Үндсэн цэс">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isCurrent(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm transition cursor-pointer ${
                    active
                      ? 'font-semibold glass-pill text-white'
                      : 'font-medium text-blue-100 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto bg-amber-400 text-amber-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Private Rank Card */}
        <div className="p-5 m-3.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] font-bold tracking-widest text-blue-200 uppercase">
              ХУВИЙН ЧАНСАА
            </p>
            <span title="Зөвхөн танд харагдана">
              <Lock className="w-3 h-3 text-emerald-300" />
            </span>
          </div>

          <div className="mb-3.5">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-blue-100 font-medium">Аймгийн ранк</span>
              <span className="font-extrabold text-white tabular-nums">
                {userProfile ? rankText : 'Нэвтрэх'}
              </span>
            </div>
            <div className="w-full h-2 bg-blue-950/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-300 to-white rounded-full transition-all duration-500"
                style={{ width: `${userProfile ? progressPct : 25}%` }}
              />
            </div>
            <p className="text-[10px] text-blue-200 mt-1 tabular-nums">
              {userProfile
                ? `${points.toLocaleString()} / ${targetPoints.toLocaleString()} оноо (Зөвхөн өөрт)`
                : 'Google-ээр нэвтэрч дүнгээ харна уу'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (userProfile) onOpenRdModal();
              else onSignIn();
              onCloseMobile();
            }}
            className="w-full py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold text-white flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <IdCard className="w-3.5 h-3.5" />
            <span>{userProfile ? 'РД солих / Гарах' : 'Google-ээр нэвтрэх'}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
