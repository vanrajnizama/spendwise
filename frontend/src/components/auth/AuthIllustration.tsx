import React from 'react';
import { Eye, ArrowDown, ArrowUp } from 'lucide-react';

interface CoinStackProps {
  x: number;
  count: number;
  idPrefix: string;
}

const CoinStack: React.FC<CoinStackProps> = ({ x, count, idPrefix }) => {
  const rx = 20;
  const ry = 6.2;
  const step = 6.5;
  const baseY = 132;
  const ridges = [-14, -10, -6, -2, 2, 6, 10, 14];

  return (
    <g>
      {/* Contact Shadow under stack */}
      <ellipse cx={x} cy={baseY + 8} rx={rx + 4} ry={ry + 2} fill="rgba(1, 14, 10, 0.72)" filter="url(#softShadow)" />

      {/* Mirrored Faint Floor Reflection */}
      <g opacity="0.22" transform={`translate(0, ${(baseY + 7) * 2}) scale(1, -0.38)`}>
        {[0, 1].map((idx) => {
          const y = baseY - idx * step;
          return (
            <path
              key={`${idPrefix}-ref-${idx}`}
              d={`M${x - rx},${y} L${x - rx},${y + 6} A${rx},${ry} 0 0,0 ${x + rx},${y + 6} L${x + rx},${y} Z`}
              fill="#EAB308"
            />
          );
        })}
      </g>

      {/* Coin Layers Bottom-to-Top */}
      {Array.from({ length: count }).map((_, i) => {
        const y = baseY - i * step;
        const isTop = i === count - 1;
        return (
          <g key={`${idPrefix}-coin-${i}`}>
            {/* Coin Cylindrical Rim */}
            <path
              d={`M${x - rx},${y} L${x - rx},${y + 6.2} A${rx},${ry} 0 0,0 ${x + rx},${y + 6.2} L${x + rx},${y} Z`}
              fill="url(#realCoinSide)"
            />
            {/* Milled Edge Ridges for Metallic Realism */}
            {ridges.map((dx, rIdx) => (
              <line
                key={rIdx}
                x1={x + dx}
                y1={y + 3.2}
                x2={x + dx}
                y2={y + 8.6}
                stroke="rgba(120, 53, 15, 0.45)"
                strokeWidth="0.7"
              />
            ))}
            {/* Ambient Occlusion Shadow Between Coins */}
            {!isTop && (
              <path
                d={`M${x - rx},${y} A${rx},${ry} 0 0,0 ${x + rx},${y}`}
                fill="none"
                stroke="rgba(69, 26, 3, 0.65)"
                strokeWidth="1.2"
              />
            )}
            {/* Top Face of Coin */}
            <ellipse
              cx={x}
              cy={y}
              rx={rx}
              ry={ry}
              fill="url(#realCoinFace)"
              stroke="#FEF08A"
              strokeWidth="0.65"
            />
            {/* Embossed Inner Rim on Topmost Coin */}
            {isTop && (
              <>
                <ellipse
                  cx={x}
                  cy={y}
                  rx={rx - 4.2}
                  ry={ry - 1.6}
                  fill="none"
                  stroke="#B45309"
                  strokeOpacity="0.45"
                  strokeWidth="0.8"
                />
                <ellipse
                  cx={x - 3}
                  cy={y - 1}
                  rx={rx - 7}
                  ry={ry - 2.6}
                  fill="rgba(255, 255, 255, 0.18)"
                />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
};

export const AuthIllustration: React.FC = () => {
  return (
    <div className="relative w-full max-w-[545px] flex flex-col justify-between gap-6 lg:gap-8 z-10 py-4">
      {/* Studio Ambient Rim Spotlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-4 w-80 h-80 rounded-full bg-[#16A878]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-10 w-64 h-44 rounded-full bg-emerald-400/20 blur-3xl"
      />

      {/* Subtle Top-Left Architectural Grid */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-72 h-72 opacity-[0.09]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="auth-fintech-grid" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#6EE7B7" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#auth-fintech-grid)" />
      </svg>

      {/* Floating 3D-Angled Glassmorphic Dashboard Cards */}
      <div className="relative pt-7 pb-2" style={{ perspective: '1300px' }}>
        {/* Floating Glowing 3D Wallet Medallion */}
        <div
          aria-hidden="true"
          className="absolute -top-1 right-6 lg:right-9 z-30 animate-auth-float-delayed"
        >
          <div className="relative w-[68px] h-[68px] rounded-full bg-gradient-to-br from-[#34D399]/45 via-[#0B5A45]/90 to-[#03241B] border border-emerald-200/50 shadow-[0_14px_34px_rgba(0,0,0,0.55),0_0_42px_rgba(22,168,120,0.65),inset_0_2px_5px_rgba(255,255,255,0.45)] flex items-center justify-center backdrop-blur-xl">
            {/* Realistic SVG Wallet inside Medallion */}
            <svg viewBox="0 0 32 32" className="w-8 h-8 drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]">
              <path
                d="M6 10.5C6 8.567 7.567 7 9.5 7H22.5C23.88 7 25 8.12 25 9.5V11H9.5C8.12 11 7 12.12 7 13.5V10.5H6Z"
                fill="#A7F3D0"
                opacity="0.7"
              />
              <rect x="5" y="10" width="21" height="16" rx="4.5" fill="#FFFFFF" />
              <rect x="19" y="15" width="9" height="6" rx="3" fill="#064E3B" />
              <circle cx="22.2" cy="18" r="1.4" fill="#FFFFFF" />
            </svg>
            {/* Subtle Rim Spark Ticks */}
            <span className="absolute -top-2 right-1 w-2.5 h-[1.5px] bg-emerald-200/80 rotate-[-45deg] rounded-full" />
            <span className="absolute top-1 -right-3 w-3 h-[1.5px] bg-emerald-200/80 rotate-[-15deg] rounded-full" />
          </div>
        </div>

        {/* Main Floating Balance Card with Specular Bevel & Diagonal Glass Sheen */}
        <div
          className="relative z-20 rounded-[22px] bg-gradient-to-br from-[#125B4A]/80 via-[#0A3E32]/88 to-[#052920]/95 backdrop-blur-xl border border-emerald-200/25 p-5 sm:p-6 shadow-[0_32px_70px_-14px_rgba(0,0,0,0.72),inset_0_1px_1px_rgba(255,255,255,0.28)] overflow-hidden animate-auth-float"
          style={{
            transform: 'rotateY(-7deg) rotateX(4deg) rotateZ(1.4deg)',
          }}
        >
          {/* Specular Diagonal Glass Reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.12)_0%,rgba(255,255,255,0.03)_34%,transparent_55%)]"
          />

          <div className="relative z-10 grid grid-cols-12 gap-3 items-end">
            <div className="col-span-7 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-100/85">
                <span>Total balance</span>
                <Eye className="w-3.5 h-3.5 text-emerald-200/75" aria-hidden="true" />
              </div>

              <div className="text-3xl sm:text-[38px] font-extrabold text-white font-outfit tracking-tight tabular-nums leading-none pt-1 drop-shadow-sm">
                ₹1,24,500
              </div>

              <div className="pt-2 flex items-center gap-1.5 text-xs font-semibold text-[#34D399] tabular-nums">
                <span>↑ +12.5%</span>
                <span className="text-emerald-100/65 font-normal">than last month</span>
              </div>
            </div>

            {/* Glowing Upward Trend Line Chart */}
            <div className="col-span-5">
              <svg viewBox="0 0 160 76" className="w-full h-20 overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="refBalanceFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34D399" stopOpacity="0.48" />
                    <stop offset="100%" stopColor="#16A878" stopOpacity="0" />
                  </linearGradient>
                  <filter id="glowLine" x="-25%" y="-25%" width="150%" height="150%">
                    <feGaussianBlur stdDeviation="2.8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <path
                  d="M0 68 L26 56 L50 61 L78 44 L100 47 L122 28 L138 31 L154 12 L154 76 L0 76 Z"
                  fill="url(#refBalanceFill)"
                />
                <path
                  d="M0 68 L26 56 L50 61 L78 44 L100 47 L122 28 L138 31 L154 12"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#glowLine)"
                />
                <circle cx="154" cy="12" r="5" fill="#6EE7B7" opacity="0.45" />
                <circle cx="154" cy="12" r="3.2" fill="#FFFFFF" filter="url(#glowLine)" />
              </svg>
            </div>
          </div>
        </div>

        {/* Lower Floating Cards Row (Total Income & Total Expenses) */}
        <div
          className="mt-4 grid grid-cols-2 gap-4 relative z-20"
          style={{
            transform: 'rotateY(-6deg) rotateX(3deg) rotateZ(1deg)',
          }}
        >
          {/* Total Income Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#115546]/82 to-[#062C23]/95 backdrop-blur-xl border border-emerald-200/20 p-4 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.68),inset_0_1px_1px_rgba(255,255,255,0.22)] animate-auth-float-delayed flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#22C58B] to-[#0E8F64] text-white flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(22,168,120,0.5),inset_0_1px_1px_rgba(255,255,255,0.35)]">
              <ArrowDown className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-emerald-100/75">Total Income</span>
              <span className="block text-lg sm:text-xl font-extrabold text-white font-outfit tabular-nums leading-tight">
                ₹78,000
              </span>
              <span className="block text-[11px] font-semibold text-[#34D399] tabular-nums mt-0.5">
                ↑ +8.2%
              </span>
            </div>
          </div>

          {/* Total Expenses Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#115546]/82 to-[#062C23]/95 backdrop-blur-xl border border-emerald-200/20 p-4 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.68),inset_0_1px_1px_rgba(255,255,255,0.22)] animate-auth-float flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E14B5A] to-[#9F2535] text-white flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(225,75,90,0.45),inset_0_1px_1px_rgba(255,255,255,0.3)]">
              <ArrowUp className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-emerald-100/75">Total Expenses</span>
              <span className="block text-lg sm:text-xl font-extrabold text-white font-outfit tabular-nums leading-tight">
                ₹52,500
              </span>
              <span className="block text-[11px] font-semibold text-rose-300 tabular-nums mt-0.5">
                ↑ +4.1%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Area: Handwritten Script Tagline + Realistic Metallic Coin Stacks & Botanical Sprout */}
      <div className="relative flex items-end justify-between gap-4 pt-2">
        {/* Script Marketing Tagline */}
        <div className="relative z-10 pb-3">
          <p
            style={{ fontFamily: '"Caveat", cursive' }}
            className="text-2xl sm:text-[28px] lg:text-[31px] text-white/95 leading-[1.15] tracking-wide -rotate-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
          >
            Plan Better. Spend Smarter.
            <span className="block">Grow Wealthier.</span>
          </p>
          <svg viewBox="0 0 210 14" className="w-44 h-3.5 mt-1 -rotate-1" aria-hidden="true">
            <path
              d="M2 10 Q 95 2, 206 6"
              fill="none"
              stroke="#16A878"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="block text-[10px] text-emerald-200/45 mt-2 tracking-wider uppercase">
            Sample dashboard preview
          </span>
        </div>

        {/* Realistic Metallic Gold Coin Stacks & Dual-Tone Sprout on Reflective Surface */}
        <div aria-hidden="true" className="relative shrink-0 w-48 sm:w-56 h-40 flex items-end justify-end">
          <svg viewBox="0 0 235 160" className="w-full h-full overflow-visible">
            <defs>
              {/* Brushed Radial Gold Top Face */}
              <linearGradient id="realCoinFace" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FEF9C3" />
                <stop offset="35%" stopColor="#FDE047" />
                <stop offset="72%" stopColor="#EAB308" />
                <stop offset="100%" stopColor="#A16207" />
              </linearGradient>

              {/* Specular Cylindrical Coin Side */}
              <linearGradient id="realCoinSide" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#713F12" />
                <stop offset="22%" stopColor="#D97706" />
                <stop offset="48%" stopColor="#FEF08A" />
                <stop offset="68%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#78350F" />
              </linearGradient>

              {/* Botanical Leaf Gradients */}
              <linearGradient id="leafLeftGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#86EFAC" />
                <stop offset="55%" stopColor="#22C55E" />
                <stop offset="100%" stopColor="#15803D" />
              </linearGradient>
              <linearGradient id="leafRightGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#BBF7D0" />
                <stop offset="50%" stopColor="#4ADE80" />
                <stop offset="100%" stopColor="#16A34A" />
              </linearGradient>

              {/* Floor Horizon Reflection */}
              <radialGradient id="studioFloorGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#16A878" stopOpacity="0.45" />
                <stop offset="60%" stopColor="#064E3B" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#021A14" stopOpacity="0" />
              </radialGradient>

              <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3" />
              </filter>
            </defs>

            {/* Dark Reflective Studio Table Plane */}
            <ellipse cx="122" cy="142" rx="112" ry="15" fill="url(#studioFloorGlow)" />

            {/* 4 Ascending Metallic Gold Coin Stacks */}
            <CoinStack x={34} count={2} idPrefix="c1" />
            <CoinStack x={80} count={4} idPrefix="c2" />
            <CoinStack x={128} count={7} idPrefix="c3" />
            <CoinStack x={176} count={11} idPrefix="c4" />

            {/* Realistic Growing Botanical Sprout Emerging from Tallest Stack */}
            <g>
              {/* Stem Shadow on Top Coin */}
              <ellipse cx="176" cy="67" rx="4.5" ry="1.6" fill="rgba(69, 26, 3, 0.45)" />
              {/* Curved Organic Stem */}
              <path
                d="M176 67 C176 52, 175 40, 176 26"
                stroke="#22C55E"
                strokeWidth="3.1"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M175.3 67 C175.3 52, 174.5 40, 175.4 26"
                stroke="#86EFAC"
                strokeWidth="0.9"
                strokeLinecap="round"
                fill="none"
              />

              {/* Left Leaf with Midrib Vein */}
              <path
                d="M175.5 39 C155 37, 146 21, 160 15 C170 12, 175 26, 175.5 39 Z"
                fill="url(#leafLeftGrad)"
              />
              <path
                d="M175 38 Q166 28 159 20"
                stroke="#DCFCE7"
                strokeOpacity="0.65"
                strokeWidth="0.9"
                fill="none"
                strokeLinecap="round"
              />

              {/* Right Leaf with Midrib Vein & Gloss */}
              <path
                d="M176 31 C196 27, 206 10, 191 5 C180 2, 176 18, 176 31 Z"
                fill="url(#leafRightGrad)"
              />
              <path
                d="M176.5 30 Q186 19 193 11"
                stroke="#ECFDF5"
                strokeOpacity="0.7"
                strokeWidth="0.9"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};
