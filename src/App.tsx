import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { STORY_CHAPTERS, StoryChapter } from './data/chapters';
import { ThreeScrollyCanvas } from './components/ThreeScrollyCanvas';
import { TopNavProgress } from './components/TopNavProgress';
import { StoryCard } from './components/StoryCard';
import { AuditModal } from './components/AuditModal';

export default function App() {
  const scrollProgressRef = useRef<number>(0);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [auditModalOpen, setAuditModalOpen] = useState<boolean>(false);

  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const raw = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      const clamped = Math.min(1, Math.max(0, raw));
      scrollProgressRef.current = clamped;
      setScrollProgress(clamped);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const activeChapter = useMemo<StoryChapter>(() => {
    for (let i = STORY_CHAPTERS.length - 1; i >= 0; i--) {
      if (scrollProgress >= STORY_CHAPTERS[i].start) {
        return STORY_CHAPTERS[i];
      }
    }
    return STORY_CHAPTERS[0];
  }, [scrollProgress]);

  const jumpToChapter = useCallback((chapter: StoryChapter) => {
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const targetY = chapter.center * maxScroll;
    window.scrollTo({
      top: targetY,
      behavior: 'smooth',
    });
  }, []);

  return (
    <div id="top" className="relative min-h-screen bg-[#050811] text-slate-100">
      {/* Fixed 3D WebGL Scrollytelling Background */}
      <ThreeScrollyCanvas scrollProgressRef={scrollProgressRef} />

      {/* Top Navigation Bar & Scroll Progress Indicator */}
      <TopNavProgress
        scrollProgress={scrollProgress}
        activeChapter={activeChapter}
        onJumpToChapter={jumpToChapter}
        onOpenAudit={() => setAuditModalOpen(true)}
      />

      {/* Right-Edge Desktop Quick Chapter Scrubber */}
      <aside
        aria-label="Chapter quick navigation"
        className="hidden md:flex fixed right-6 top-1/2 -translate-y-1/2 z-20 flex-col items-end gap-3"
      >
        {STORY_CHAPTERS.map((chapter) => {
          const isActive = chapter.id === activeChapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => jumpToChapter(chapter)}
              aria-label={`Jump to Chapter ${chapter.id}: ${chapter.title}`}
              className="group flex items-center gap-2.5 py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF] rounded"
            >
              <span
                className={`text-[11px] font-mono transition-opacity duration-200 ${
                  isActive
                    ? 'opacity-100 text-white font-semibold'
                    : 'opacity-0 group-hover:opacity-90 text-slate-400'
                }`}
              >
                0{chapter.id} · {chapter.title}
              </span>
              <span
                className="block rounded-full transition-all duration-200"
                style={{
                  width: isActive ? '24px' : '10px',
                  height: '3px',
                  backgroundColor: isActive
                    ? chapter.accentHex
                    : 'rgba(148, 163, 184, 0.35)',
                }}
              />
            </button>
          );
        })}
      </aside>

      {/* Foreground Floating Story Cards */}
      <main className="relative z-10 pointer-events-none">
        {STORY_CHAPTERS.map((chapter) => (
          <StoryCard
            key={chapter.id}
            chapter={chapter}
            scrollProgress={scrollProgress}
            onOpenAudit={() => setAuditModalOpen(true)}
            onNextChapter={jumpToChapter}
          />
        ))}

        {/* 5-Chapter Vertical Scroll Track (0% - 100%) */}
        <div className="relative w-full" aria-hidden="true">
          {STORY_CHAPTERS.map((chapter) => (
            <div
              key={chapter.id}
              id={chapter.slug}
              className="h-[110vh] w-full"
            />
          ))}
        </div>
      </main>

      {/* Book Free 15-Min IT Audit Modal */}
      <AuditModal
        isOpen={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
      />
    </div>
  );
}
