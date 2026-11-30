"use client";

import { useEffect, useRef, useState } from "react";

interface IndustriesBounceStripProps {
  locale?: "en" | "si";
}

interface SectorItem {
  title: string;
  description: string;
  animClass: string;
}

const SECTORS_EN: SectorItem[] = [
  {
    title: "Hospitality & Tourism",
    description:
      "Direct booking engines, automated guest journeys, and multilingual digital showcases.",
    animClass: "vardhel-pill-tl-near",
  },
  {
    title: "Real Estate & Architecture",
    description:
      "Interactive property portals, lead capture funnels, and CRM-connected inquiry workflows.",
    animClass: "vardhel-pill-tl-far",
  },
  {
    title: "Professional Services",
    description:
      "Authority websites, client onboarding portals, and automated consultation booking.",
    animClass: "vardhel-pill-top-center",
  },
  {
    title: "Events & Entertainment",
    description:
      "High-traffic ticketing, live event schedules, and sponsor/attendee management.",
    animClass: "vardhel-pill-tr-far",
  },
  {
    title: "E-Commerce & Retail",
    description:
      "Fast custom storefronts, inventory sync, and conversion-focused checkout flows.",
    animClass: "vardhel-pill-tr-near",
  },
];

const SECTORS_SI: SectorItem[] = [
  {
    title: "සංචාරක සහ ආගන්තුක සත්කාර",
    description:
      "සෘජු වෙන්කරවා ගැනීමේ පද්ධති, ස්වයංක්‍රීය අමුත්තන්ගේ සේවා සහ බහුභාෂා වෙබ් අඩවි.",
    animClass: "vardhel-pill-tl-near",
  },
  {
    title: "නිශ්චල දේපල සහ ඉදිකිරීම්",
    description:
      "අන්තර්ක්‍රියාකාරී දේපල පද්ධති, පාරිභෝගික ආකර්ෂණ පුනීල සහ CRM සම්බන්ධිත විමසීම්.",
    animClass: "vardhel-pill-tl-far",
  },
  {
    title: "වෘත්තීය සේවා සහ ආයතනික",
    description:
      "විශ්වාසනීය ආයතනික වෙබ් අඩවි, පාරිභෝගික පද්ධති සහ ස්වයංක්‍රීය හමුවීම් වෙන්කරවා ගැනීම.",
    animClass: "vardhel-pill-top-center",
  },
  {
    title: "උත්සව සහ විනෝදාස්වාදය",
    description:
      "ඉහළ තදබදයකට ඔරොත්තු දෙන ටිකට්පත් පද්ධති, සජීවී කාලසටහන් සහ සහභාගිවන්නන් කළමනාකරණය.",
    animClass: "vardhel-pill-tr-far",
  },
  {
    title: "ඊ-වාණිජ්‍යය සහ සිල්ලර",
    description:
      "වේගවත් සුවිශේෂී අන්තර්ජාල වෙළඳසැල්, තොග සමමුහුර්තකරණය සහ පහසු ගෙවීම් පද්ධති.",
    animClass: "vardhel-pill-tr-near",
  },
];

export function IndustriesBounceStrip({ locale = "en" }: IndustriesBounceStripProps) {
  const sectors = locale === "si" ? SECTORS_SI : SECTORS_EN;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hasEntered, setHasEntered] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeSector = sectors[selectedIndex] ?? sectors[0];

  return (
    <div ref={stageRef} className="space-y-4">
      <style>{`
        @keyframes vardhelTlNear {
          0%   { opacity: 0; transform: translate(-110px, -62px) rotate(-6deg) scale(0.88); }
          72%  { opacity: 1; transform: translate(4px, 3px) rotate(0.5deg) scale(1.02); }
          100% { opacity: 1; transform: translate(0, 0) rotate(0) scale(1); }
        }
        @keyframes vardhelTlFar {
          0%   { opacity: 0; transform: translate(-185px, -74px) rotate(-8deg) scale(0.86); }
          72%  { opacity: 1; transform: translate(5px, 3px) rotate(0.5deg) scale(1.02); }
          100% { opacity: 1; transform: translate(0, 0) rotate(0) scale(1); }
        }
        @keyframes vardhelTopCenter {
          0%   { opacity: 0; transform: translate(0, -52px) scale(0.9); }
          72%  { opacity: 1; transform: translate(0, 4px) scale(1.02); }
          100% { opacity: 1; transform: translate(0, 0) scale(1); }
        }
        @keyframes vardhelTrFar {
          0%   { opacity: 0; transform: translate(185px, -74px) rotate(8deg) scale(0.86); }
          72%  { opacity: 1; transform: translate(-5px, 3px) rotate(-0.5deg) scale(1.02); }
          100% { opacity: 1; transform: translate(0, 0) rotate(0) scale(1); }
        }
        @keyframes vardhelTrNear {
          0%   { opacity: 0; transform: translate(110px, -62px) rotate(6deg) scale(0.88); }
          72%  { opacity: 1; transform: translate(-4px, 3px) rotate(-0.5deg) scale(1.02); }
          100% { opacity: 1; transform: translate(0, 0) rotate(0) scale(1); }
        }
        @keyframes vardhelBottomUp {
          0%   { opacity: 0; transform: translate(0, 44px) scale(0.96); }
          75%  { opacity: 1; transform: translate(0, -2px) scale(1.01); }
          100% { opacity: 1; transform: translate(0, 0) scale(1); }
        }
        @keyframes vardhelMobTl {
          0%   { opacity: 0; transform: translate(-52px, -36px) scale(0.9); }
          100% { opacity: 1; transform: translate(0, 0) scale(1); }
        }
        @keyframes vardhelMobTr {
          0%   { opacity: 0; transform: translate(52px, -36px) scale(0.9); }
          100% { opacity: 1; transform: translate(0, 0) scale(1); }
        }
        .vardhel-entered .vardhel-pill-tl-near   { animation: vardhelTlNear 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0s both; }
        .vardhel-entered .vardhel-pill-tl-far    { animation: vardhelTlFar 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0s both; }
        .vardhel-entered .vardhel-pill-top-center{ animation: vardhelTopCenter 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0s both; }
        .vardhel-entered .vardhel-pill-tr-far    { animation: vardhelTrFar 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0s both; }
        .vardhel-entered .vardhel-pill-tr-near   { animation: vardhelTrNear 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0s both; }
        .vardhel-entered .vardhel-detail-up      { animation: vardhelBottomUp 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0s both; }
        @media (max-width: 639px) {
          .vardhel-entered .vardhel-pill-tl-near { animation: vardhelMobTl 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0s both; }
          .vardhel-entered .vardhel-pill-tl-far  { animation: vardhelMobTr 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0s both; }
          .vardhel-entered .vardhel-pill-tr-far  { animation: vardhelMobTl 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0s both; }
          .vardhel-entered .vardhel-pill-tr-near { animation: vardhelMobTr 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0s both; }
        }
        @keyframes vardhelTextSwap {
          0%   { opacity: 0; transform: translateY(6px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .vardhel-text-swap {
          animation: vardhelTextSwap 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .vardhel-entered .vardhel-pill-tl-near,
          .vardhel-entered .vardhel-pill-tl-far,
          .vardhel-entered .vardhel-pill-top-center,
          .vardhel-entered .vardhel-pill-tr-far,
          .vardhel-entered .vardhel-pill-tr-near,
          .vardhel-entered .vardhel-detail-up,
          .vardhel-text-swap {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Centered Top Label */}
      <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
        <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
          {locale === "si" ? "ඉලක්කගත ක්ෂේත්‍ර" : "Industries We Power"}
        </span>
      </div>

      {/* Interactive Pills + Simultaneous Directional Entrance */}
      <div className={hasEntered ? "vardhel-entered" : ""}>
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {sectors.map((sector, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={sector.title}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-pressed={isSelected}
                className={`${sector.animClass} ${
                  hasEntered ? "" : "opacity-0"
                } inline-flex items-center gap-2 rounded-full border px-3.5 py-2 sm:px-4 sm:py-2 text-xs sm:text-[13.5px] font-semibold transition-colors cursor-pointer ${
                  isSelected
                    ? "border-emerald-600/70 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/60 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-emerald-500/50 hover:text-emerald-700 dark:hover:text-emerald-300"
                }`}
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>{sector.title}</span>
              </button>
            );
          })}
        </div>

        {/* Active Sector Outcome Box */}
        {activeSector && (
          <div
            className={`vardhel-detail-up ${
              hasEntered ? "" : "opacity-0"
            } mx-auto mt-4 flex min-h-[56px] max-w-2xl items-center justify-center rounded-2xl border border-emerald-600/25 bg-[var(--bg-surface)] px-4 py-3 sm:px-5 sm:py-3.5 text-center text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)] shadow-xs transition-all duration-300`}
          >
            <p key={selectedIndex} className="vardhel-text-swap">
              <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                {activeSector.title}:
              </strong>{" "}
              {activeSector.description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
