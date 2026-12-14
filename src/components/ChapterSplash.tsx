import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { VisualNovelChapter } from '../types';

interface ChapterSplashProps {
  chapter: VisualNovelChapter;
  sceneHeading?: string;
  sceneSubheading?: string;
  onContinue: () => void;
}

export function ChapterSplash({
  chapter,
  sceneHeading,
  sceneSubheading,
  onContinue,
}: ChapterSplashProps) {
  const isFlashback = chapter.splashTransition === 'flashback';
  const isCurtain = chapter.splashTransition === 'curtain';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65 }}
      className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#100E0C] px-6 text-center"
    >
      {/* Independent Animated Background */}
      <motion.img
        src={chapter.splashBackgroundUrl}
        alt={chapter.title}
        referrerPolicy="no-referrer"
        initial={{ scale: isFlashback ? 1.16 : 1.08, opacity: 0 }}
        animate={{ scale: 1.01, opacity: 0.44 }}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
          isFlashback ? 'sepia-[.35] contrast-110' : ''
        }`}
      />

      {isCurtain && (
        <>
          <motion.div
            aria-hidden="true"
            initial={{ x: '0%' }}
            animate={{ x: '-90%' }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2 bg-[#4A1718]/90"
          />
          <motion.div
            aria-hidden="true"
            initial={{ x: '0%' }}
            animate={{ x: '90%' }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-1/2 bg-[#4A1718]/90"
          />
        </>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/65 to-[#171411]/75"
      />

      {/* Chapter Title Sequence */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 max-w-2xl"
      >
        <p className="font-cinzel text-xs tracking-[0.3em] text-[#B18A50] uppercase">
          Chapter {chapter.number} · {chapter.era}
        </p>

        <h2
          className="mt-4 font-cinzel text-3xl font-semibold tracking-wide text-[#F5ECD9] sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          {chapter.title}
        </h2>

        <p className="mt-2 font-editorial text-lg italic text-[#D7C6A5] sm:text-2xl">
          {sceneHeading ? `${sceneHeading} — ${sceneSubheading || ''}` : chapter.subtitle}
        </p>

        <div className="mx-auto my-6 h-px w-20 bg-[#B18A50]/50" />

        <p className="mx-auto max-w-lg font-narrative text-sm leading-relaxed text-[#D7C6A5]/85 sm:text-base">
          {chapter.splashEpigraph}
        </p>

        <button
          type="button"
          onClick={onContinue}
          className="mt-8 inline-flex min-h-[46px] items-center gap-2 rounded border border-[#B18A50]/65 bg-[#171411]/85 px-7 py-2.5 font-cinzel text-xs font-semibold tracking-[0.18em] text-[#F5ECD9] uppercase transition-colors hover:bg-[#4A1718] cursor-pointer"
        >
          <span>Begin Scene</span>
          <ArrowRight className="h-4 w-4 text-[#B18A50]" />
        </button>
      </motion.div>
    </motion.div>
  );
}
