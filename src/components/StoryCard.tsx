import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ChevronDown,
  DatabaseBackup,
  Headphones,
  ShieldCheck,
} from 'lucide-react';
import { COVERAGE_SERVICES, STORY_CHAPTERS, StoryChapter } from '../data/chapters';

interface StoryCardProps {
  chapter: StoryChapter;
  scrollProgress: number;
  onOpenAudit: () => void;
  onNextChapter: (next: StoryChapter) => void;
}

const SERVICE_ICONS = {
  monitoring: Activity,
  backups: DatabaseBackup,
  security: ShieldCheck,
  support: Headphones,
} as const;

function computeChapterVisibility(progress: number, chapter: StoryChapter): number {
  const fadeMargin = 0.045;
  if (chapter.id === 1) {
    if (progress <= chapter.end - fadeMargin) return 1;
    if (progress >= chapter.end) return 0;
    return 1 - (progress - (chapter.end - fadeMargin)) / fadeMargin;
  }
  if (chapter.id === 5) {
    if (progress >= chapter.start + fadeMargin) return 1;
    if (progress <= chapter.start) return 0;
    return (progress - chapter.start) / fadeMargin;
  }

  if (progress < chapter.start || progress > chapter.end) return 0;
  if (progress < chapter.start + fadeMargin) {
    return (progress - chapter.start) / fadeMargin;
  }
  if (progress > chapter.end - fadeMargin) {
    return 1 - (progress - (chapter.end - fadeMargin)) / fadeMargin;
  }
  return 1;
}

export const StoryCard: React.FC<StoryCardProps> = ({
  chapter,
  scrollProgress,
  onOpenAudit,
  onNextChapter,
}) => {
  const [monthlySpend, setMonthlySpend] = useState<number>(3000);

  const visibility = computeChapterVisibility(scrollProgress, chapter);
  const isInteractive = visibility > 0.2;

  const accentStyles = useMemo(() => {
    switch (chapter.accent) {
      case 'red':
        return {
          kickerText: 'text-[#F87171]',
          border: 'border-[#EF4444]/30',
          glow: '0 24px 60px -15px rgba(239, 68, 68, 0.16), 0 0 0 1px rgba(239, 68, 68, 0.14)',
        };
      case 'emerald':
        return {
          kickerText: 'text-[#34D399]',
          border: 'border-[#10B981]/35',
          glow: '0 24px 60px -15px rgba(16, 185, 129, 0.2), 0 0 0 1px rgba(16, 185, 129, 0.18)',
        };
      default:
        return {
          kickerText: 'text-[#22D3EE]',
          border: 'border-[#00F0FF]/35',
          glow: '0 24px 60px -15px rgba(0, 240, 255, 0.18), 0 0 0 1px rgba(0, 240, 255, 0.16)',
        };
    }
  }, [chapter.accent]);

  // Chapter 2 animated bar width (scales in as user reaches chapter 2)
  const ch2Progress =
    chapter.id === 2
      ? Math.min(1, Math.max(0.25, (scrollProgress - 0.18) / 0.1))
      : 1;

  // Chapter 4 calculator numbers
  const virtualCost = Math.round(monthlySpend * 0.1);
  const monthlySavings = monthlySpend - virtualCost;
  const annualSavings = monthlySavings * 12;
  const sliderPercent = ((monthlySpend - 1000) / (10000 - 1000)) * 100;

  const nextChapter = STORY_CHAPTERS.find((c) => c.id === chapter.id + 1);

  return (
    <section
      aria-hidden={!isInteractive}
      className={`fixed z-20 left-4 right-4 bottom-5 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:left-12 lg:right-auto lg:w-[500px] xl:w-[530px] ${
        isInteractive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div
        className={`rounded-2xl bg-[#090F1E]/92 border ${accentStyles.border} p-5 sm:p-7`}
        style={{
          boxShadow: accentStyles.glow,
          opacity: visibility,
          transform: `translate3d(0, ${(1 - visibility) * 20}px, 0)`,
          transition: 'opacity 120ms linear',
        }}
      >
        {/* Clean Editorial Kicker + Chapter Counter (Zero-Pill discipline) */}
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2 text-xs font-mono tracking-wider font-semibold">
            <span className={accentStyles.kickerText}>{chapter.badge}</span>
          </div>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            Chapter 0{chapter.id} / 05
          </span>
        </div>

        {/* Headline */}
        <h2
          className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight tracking-tight mb-3"
          style={{ textWrap: 'balance' }}
        >
          {chapter.headline}
        </h2>

        {/* Description */}
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-5">
          {chapter.description}
        </p>

        {/* Chapter 1 Extra Context */}
        {chapter.id === 1 && (
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span>Zero Backups</span>
              <span aria-hidden="true">·</span>
              <span>Unpatched Endpoints</span>
              <span aria-hidden="true">·</span>
              <span>Costly Downtime</span>
            </div>
            {nextChapter && (
              <button
                type="button"
                onClick={() => onNextChapter(nextChapter)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00F0FF] hover:text-white transition-colors cursor-pointer"
              >
                <span>Scroll to explore</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Chapter 2: Animated Cost Bar */}
        {chapter.id === 2 && (
          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between text-xs sm:text-sm font-medium">
              <span className="text-slate-200">
                Traditional Agency: <strong className="text-[#F87171] font-mono tabular-nums">3,000 SAR</strong>
              </span>
              <span className="font-mono text-xs text-[#F87171] tabular-nums">
                100% Cost
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-800/90 overflow-hidden border border-white/10">
              <div
                className="h-full rounded-full origin-left transition-transform duration-300"
                style={{
                  transform: `scaleX(${ch2Progress})`,
                  background: 'linear-gradient(90deg, #DC2626 0%, #EF4444 70%, #F97316 100%)',
                }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span>Office Lease</span>
              <span aria-hidden="true">·</span>
              <span>Sales Commissions</span>
              <span aria-hidden="true">·</span>
              <span>Account Managers</span>
            </div>
          </div>
        )}

        {/* Chapter 3: Direct Architecture Contrast */}
        {chapter.id === 3 && (
          <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-3 text-center">
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="font-mono text-base sm:text-lg font-bold text-[#00F0FF] tabular-nums">
                1:1
              </div>
              <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                Senior Architect
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="font-mono text-base sm:text-lg font-bold text-white tabular-nums">
                0
              </div>
              <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                Middlemen
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
              <div className="font-mono text-base sm:text-lg font-bold text-[#10B981] tabular-nums">
                &lt; 15m
              </div>
              <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                Remote Triage
              </div>
            </div>
          </div>
        )}

        {/* Chapter 4: Interactive Savings Calculator Slider */}
        {chapter.id === 4 && (
          <div className="pt-4 border-t border-white/10 space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="it-spend-slider"
                  className="text-xs font-medium text-slate-300"
                >
                  Current Monthly IT Spend
                </label>
                <span className="font-mono text-sm font-bold text-white tabular-nums">
                  {monthlySpend.toLocaleString()} SAR / mo
                </span>
              </div>
              <input
                id="it-spend-slider"
                type="range"
                min={1000}
                max={10000}
                step={250}
                value={monthlySpend}
                onChange={(e) => setMonthlySpend(Number(e.target.value))}
                className="cyber-slider"
                style={{
                  background: `linear-gradient(90deg, #10B981 0%, #10B981 ${sliderPercent}%, rgba(255,255,255,0.14) ${sliderPercent}%, rgba(255,255,255,0.14) 100%)`,
                }}
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1 tabular-nums">
                <span>1,000 SAR</span>
                <span>10,000 SAR</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[11px] text-slate-400 mb-1">
                  Agency Cost (100%)
                </div>
                <div className="font-mono text-base sm:text-lg font-bold text-[#F87171] tabular-nums">
                  {monthlySpend.toLocaleString()} SAR
                  <span className="text-xs font-normal text-slate-400">/mo</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-[#00F0FF]/25">
                <div className="text-[11px] text-slate-400 mb-1">
                  Virtual IT Cost (10%)
                </div>
                <div className="font-mono text-base sm:text-lg font-bold text-[#00F0FF] tabular-nums">
                  {virtualCost.toLocaleString()} SAR
                  <span className="text-xs font-normal text-slate-400">/mo</span>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#10B981]/12 border border-[#10B981]/40 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-[#6EE7B7]">
                  Total Annual Savings
                </div>
                <div className="text-[11px] text-slate-300">
                  Kept inside your operating budget
                </div>
              </div>
              <div
                className="font-mono text-xl sm:text-2xl font-bold text-[#10B981] tabular-nums shrink-0"
                style={{ textShadow: '0 0 18px rgba(16, 185, 129, 0.5)' }}
              >
                {annualSavings.toLocaleString()} SAR
              </div>
            </div>
          </div>
        )}

        {/* Chapter 5: 4 Mini Service Pills + Primary CTA */}
        {chapter.id === 5 && (
          <div className="pt-4 border-t border-white/10 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COVERAGE_SERVICES.map((svc) => {
                const Icon = SERVICE_ICONS[svc.id];
                return (
                  <div
                    key={svc.id}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-xs sm:text-sm font-medium text-slate-100"
                  >
                    <Icon className="w-4 h-4 text-[#00F0FF] shrink-0" aria-hidden="true" />
                    <span className="truncate">{svc.label}</span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenAudit}
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#00F0FF] to-[#10B981] text-[#050811] font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 hover:brightness-110 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              style={{
                boxShadow: '0 10px 30px -8px rgba(0, 240, 255, 0.45)',
              }}
            >
              <span>Book Free 15-Min IT Audit</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
