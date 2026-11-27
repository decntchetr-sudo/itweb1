import React from 'react';
import { STORY_CHAPTERS, StoryChapter } from '../data/chapters';

interface TopNavProgressProps {
  scrollProgress: number;
  activeChapter: StoryChapter;
  onJumpToChapter: (chapter: StoryChapter) => void;
  onOpenAudit: () => void;
}

export const TopNavProgress: React.FC<TopNavProgressProps> = ({
  scrollProgress,
  activeChapter,
  onJumpToChapter,
  onOpenAudit,
}) => {
  const accentColor = activeChapter.accentHex;

  return (
    <header className="fixed top-0 left-0 right-0 z-30 bg-[#050811]/88 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onJumpToChapter(STORY_CHAPTERS[0]);
          }}
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] rounded"
        >
          AegisNode
        </a>

        {/* Zone 2: Single-line chapter jump links */}
        <nav
          aria-label="Story chapters"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          {STORY_CHAPTERS.map((chapter) => {
            const isActive = chapter.id === activeChapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onJumpToChapter(chapter)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] rounded ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{chapter.navLabel}</span>
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-0.5 h-[2px] origin-left transition-transform duration-200"
                  style={{
                    backgroundColor: chapter.accentHex,
                    transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                  }}
                />
              </button>
            );
          })}
        </nav>

        {/* Mobile/Tablet compact chapter indicator */}
        <div className="lg:hidden flex items-center gap-2 text-xs font-mono text-slate-300 truncate">
          <span style={{ color: accentColor }} className="font-semibold">
            0{activeChapter.id}/05
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="truncate">{activeChapter.title}</span>
        </div>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenAudit}
            className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#00F0FF] text-[#050811] hover:bg-[#38F5FF] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Book Free Audit
          </button>
        </div>
      </div>

      {/* Top Scroll Progress Bar */}
      <div
        className="w-full h-[3px] bg-white/5 overflow-hidden"
        role="progressbar"
        aria-valuenow={Math.round(scrollProgress * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Scroll progress through story chapters"
      >
        <div
          className="h-full origin-left transition-colors duration-300"
          style={{
            transform: `scaleX(${Math.max(0.02, scrollProgress)})`,
            background: `linear-gradient(90deg, #EF4444 0%, #00F0FF 52%, #10B981 100%)`,
          }}
        />
      </div>
    </header>
  );
};
