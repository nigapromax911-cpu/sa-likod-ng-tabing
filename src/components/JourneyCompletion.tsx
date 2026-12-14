import { Archive, BookOpen, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { STAGE_ASSETS } from '../data/charactersAndArtifacts';
import type { VisualNovelSaveState } from '../types';

interface JourneyCompletionProps {
  save: VisualNovelSaveState;
  onOpenArchiveRoom: () => void;
  onSelectChapters: () => void;
  onReplayStart: () => void;
}

export function JourneyCompletion({
  save,
  onOpenArchiveRoom,
  onSelectChapters,
  onReplayStart,
}: JourneyCompletionProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#0E0C0A] p-4 sm:p-8"
    >
      <img
        src={STAGE_ASSETS.ch07Legacy}
        alt="Dawn mist across stone colonnade"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-t from-[#171411] via-[#171411]/80 to-[#171411]/70"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-2xl rounded-lg border border-[#B18A50]/45 bg-[#171411]/95 p-7 text-center shadow-2xl backdrop-blur-md sm:p-10"
      >
        <p className="font-cinzel text-xs tracking-[0.26em] text-[#B18A50] uppercase">
          Curtain Call · Journey Complete
        </p>
        <h2 className="mt-3 font-cinzel text-3xl font-semibold text-[#F5ECD9] sm:text-4xl">
          SA LIKOD NG TABING
        </h2>
        <p className="mt-2 font-editorial text-xl italic text-[#D7C6A5]">
          {save.visitorName
            ? `Thank you for walking behind the curtain, ${save.visitorName}.`
            : 'Thank you for walking behind the curtain.'}
        </p>

        <div className="mx-auto my-6 h-px w-24 bg-[#B18A50]/45" />

        <p className="font-narrative text-sm leading-relaxed text-[#D7C6A5]/90 sm:text-base">
          You have traveled from nineteenth-century Tondo and Intramuros through the founding of
          the Katipunan, the press of Kalayaan, the August 1896 uprising, and the solemn hills of
          Maragondon—meeting historical figures and examining primary sources along the way.
        </p>

        <div className="mt-7 grid grid-cols-3 gap-3 border-y border-[#B18A50]/25 py-4 text-center">
          <div>
            <p className="font-cinzel text-xl font-semibold tabular-nums text-[#F5ECD9]">
              {save.completedChapters.length} / 8
            </p>
            <p className="mt-0.5 text-[11px] text-[#9C8B74]">Chapters Completed</p>
          </div>
          <div>
            <p className="font-cinzel text-xl font-semibold tabular-nums text-[#F5ECD9]">
              {save.metCharacters.length}
            </p>
            <p className="mt-0.5 text-[11px] text-[#9C8B74]">Characters Met</p>
          </div>
          <div>
            <p className="font-cinzel text-xl font-semibold tabular-nums text-[#F5ECD9]">
              {save.inspectedArtifacts.length}
            </p>
            <p className="mt-0.5 text-[11px] text-[#9C8B74]">Artifacts Inspected</p>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onOpenArchiveRoom}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded bg-[#B18A50] px-5 py-2.5 text-xs font-semibold text-[#171411] transition-colors hover:bg-[#C69E63] cursor-pointer"
          >
            <Archive className="h-4 w-4" />
            <span>Open Archive Room</span>
          </button>
          <button
            type="button"
            onClick={onSelectChapters}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded border border-[#B18A50]/45 bg-[#1B1713] px-5 py-2.5 text-xs font-medium text-[#F5ECD9] transition-colors hover:border-[#B18A50] cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-[#B18A50]" />
            <span>Revisit Chapters</span>
          </button>
          <button
            type="button"
            onClick={onReplayStart}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded border border-white/15 bg-[#12100E] px-5 py-2.5 text-xs font-medium text-[#D7C6A5] transition-colors hover:border-white/30 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Replay Chapter 01</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
