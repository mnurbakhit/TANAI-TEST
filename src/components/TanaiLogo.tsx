export function TanaiLogo() {
  return (
    <div className="bg-[#0B232B] text-white px-6 py-5 flex items-center gap-3.5 border-b border-white/10 shrink-0">
      <div className="w-12 h-12 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 120 120" className="w-full h-full" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="tanaiOrange" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
            <linearGradient id="tanaiBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <path d="M22,42 A42,42 0 1,0 98,52 A38,38 0 1,1 22,42 Z" fill="url(#tanaiBlue)" />
          <path
            d="M58,18 C32,20 18,44 26,70 C32,88 52,96 70,92 C52,92 38,80 35,62 C32,42 42,26 58,18 Z"
            fill="url(#tanaiOrange)"
          />
          <path
            d="M40,68 C50,58 68,58 84,32 C80,62 66,78 44,98 L40,94 C52,82 56,74 56,68 C48,68 44,72 40,68 Z"
            fill="url(#tanaiBlue)"
          />
          <circle cx="58" cy="48" r="9" fill="url(#tanaiBlue)" />
          <polygon points="38,44 58,34 74,40 54,50" fill="url(#tanaiBlue)" />
          <path d="M42,42 L42,54" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="42" cy="55" r="2" fill="#38BDF8" />
          <polygon
            points="88,10 92,20 103,20 94,26 97,36 88,30 79,36 82,26 73,20 84,20"
            fill="url(#tanaiOrange)"
          />
        </svg>
      </div>
      <div className="min-w-0">
        <p className="font-extrabold text-[19px] leading-tight tracking-wide text-white whitespace-nowrap">
          TANAI TEST
        </p>
        <p className="text-[10px] font-semibold text-amber-400 uppercase tracking-[0.22em] mt-0.5 whitespace-nowrap">
          SINCE 2026
        </p>
      </div>
    </div>
  );
}
