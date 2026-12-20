import { Bell, GraduationCap, HelpCircle, Presentation, Search } from 'lucide-react';
import type { UserProfile } from '../types/olympiad';

interface DashboardHeaderProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  viewRole: 'student' | 'teacher';
  onToggleRole: () => void;
  onNotify: () => void;
  onOpenAbout: () => void;
  onOpenProfile: () => void;
  onSignIn: () => void;
  userProfile: UserProfile | null;
  authReady: boolean;
}

export function DashboardHeader({
  searchQuery,
  onSearchChange,
  viewRole,
  onToggleRole,
  onNotify,
  onOpenAbout,
  onOpenProfile,
  onSignIn,
  userProfile,
  authReady,
}: DashboardHeaderProps) {
  const initial = userProfile?.displayName?.trim()?.charAt(0)?.toUpperCase() || 'Т';
  const rdText = userProfile?.rdCode
    ? `РД: ${userProfile.rdCode}`
    : userProfile?.grade
      ? userProfile.grade
      : 'РД оруулаагүй';

  return (
    <header className="bg-white/90 backdrop-blur-md px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/70 sticky top-0 z-20 shrink-0">
      {/* Search bar */}
      <div className="relative flex-1 min-w-[200px] max-w-md">
        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Тест, хичээл, олимпиадаар хайх..."
          className="w-full bg-slate-100 hover:bg-slate-200/60 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none rounded-2xl py-2.5 pl-11 pr-4 text-sm text-slate-700 transition font-medium"
        />
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
        {userProfile && (
          <button
            type="button"
            onClick={onToggleRole}
            className="flex items-center gap-2 bg-blue-50 text-[#1B4DB8] hover:bg-blue-100 border border-blue-200/70 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            {viewRole === 'teacher' ? (
              <Presentation className="w-3.5 h-3.5" />
            ) : (
              <GraduationCap className="w-3.5 h-3.5" />
            )}
            <span>{viewRole === 'teacher' ? 'Багш (Админ)' : `Сурагч${userProfile.grade ? ` (${userProfile.grade})` : ''}`}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onNotify}
          aria-label="Мэдэгдэл"
          className="relative w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Bell className="w-[18px] h-[18px]" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
        </button>

        <button
          type="button"
          onClick={onOpenAbout}
          aria-label="Платформын тухай"
          title="Платформын тухай"
          className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition flex items-center justify-center shrink-0 cursor-pointer"
        >
          <HelpCircle className="w-[18px] h-[18px]" />
        </button>

        {userProfile ? (
          <button
            type="button"
            onClick={onOpenProfile}
            className="flex items-center gap-3 pl-3 border-l border-slate-200 text-left cursor-pointer shrink-0"
          >
            <div className="text-right hidden sm:block max-w-[140px]">
              <p className="text-xs font-extrabold text-slate-800 leading-none truncate">
                {userProfile.displayName}
              </p>
              <p className="text-[10px] font-semibold text-blue-600 mt-1 truncate">{rdText}</p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-extrabold flex items-center justify-center text-sm shadow-md shadow-blue-500/25 shrink-0">
              {initial}
            </div>
          </button>
        ) : (
          <button
            type="button"
            disabled={!authReady}
            onClick={onSignIn}
            className="px-4 py-2.5 rounded-xl bg-[#1B4DB8] hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold transition shadow-md shadow-blue-500/20 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {authReady ? 'Google-ээр нэвтрэх' : 'Ачаалж байна...'}
          </button>
        )}
      </div>
    </header>
  );
}
