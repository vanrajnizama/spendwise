import React from 'react';

interface AuthLayoutProps {
  children: React.ReactNode;
  illustration: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, illustration }) => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col lg:flex-row bg-[#F6FBF8] text-[#142B36] relative">
      {/* Left Side — Mint-White Login Section (~48% on desktop) */}
      <main className="relative w-full lg:w-[48%] min-h-screen lg:min-h-0 flex items-center justify-center px-5 py-10 sm:px-10 md:px-14 lg:px-12 xl:px-16 bg-gradient-to-br from-[#FAFCFB] via-[#F6FBF8] to-[#ECF7F1] overflow-hidden z-10">
        {/* Soft Mint Organic Ambient Shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#D5F2E3]/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-16 w-[420px] h-72 rounded-[100%] bg-gradient-to-tr from-[#C2ECD7]/75 via-[#DCF5E8]/50 to-transparent blur-2xl"
        />

        <div className="relative z-10 w-full max-w-[400px] animate-auth-enter">{children}</div>
      </main>

      {/* Right Side — Deep Emerald Studio Scene (~52% on desktop, hidden on mobile) */}
      <aside
        aria-label="SpendWise financial overview illustration"
        className="hidden md:flex relative w-full lg:w-[52%] bg-[radial-gradient(ellipse_at_65%_35%,#0A4D3D_0%,#042E24_48%,#021A14_100%)] overflow-visible items-center justify-center px-8 py-14 lg:pl-16 lg:pr-10 lg:py-10"
      >
        {/* Sculpted Curved Seam with Subtle Studio Shadow */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 900"
          preserveAspectRatio="none"
          className="hidden lg:block absolute top-0 bottom-0 -left-14 w-24 h-full pointer-events-none z-20 drop-shadow-[-12px_0_24px_rgba(2,26,20,0.22)]"
        >
          <path
            d="M42,0 C-6,280 86,560 44,900 L120,900 L120,0 Z"
            fill="#16A878"
            fillOpacity="0.14"
          />
          <path
            d="M54,0 C6,290 94,570 56,900 L120,900 L120,0 Z"
            fill="#042C22"
          />
        </svg>

        {illustration}
      </aside>
    </div>
  );
};
