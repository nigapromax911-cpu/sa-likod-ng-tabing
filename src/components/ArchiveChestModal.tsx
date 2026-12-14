import { Archive, Lock, Unlock, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { ARTIFACTS } from '../data/charactersAndArtifacts';
import type { HistoricalArtifact, VisualNovelChapter } from '../types';
import { soundEngine } from '../utils/soundEngine';

interface ArchiveChestModalProps {
  chapter: VisualNovelChapter;
  inspectedArtifactIds: string[];
  onInspectArtifact: (artifact: HistoricalArtifact) => void;
  onClose: () => void;
}

export function ArchiveChestModal({
  chapter,
  inspectedArtifactIds,
  onInspectArtifact,
  onClose,
}: ArchiveChestModalProps) {
  const [chestOpen, setChestOpen] = useState(false);

  const artifacts = chapter.chestArtifactIds
    .map((id) => ARTIFACTS[id])
    .filter(Boolean);

  const toggleChest = () => {
    if (chestOpen) {
      soundEngine.playSfx('chestClose');
      setChestOpen(false);
    } else {
      soundEngine.playSfx('chestUnlock');
      setChestOpen(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B09]/90 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#B18A50]/45 bg-[#171411] p-6 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Historian's Desk"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded border border-white/15 bg-[#12100E] text-[#D7C6A5] hover:border-[#B18A50] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="font-cinzel text-[11px] tracking-[0.2em] text-[#B18A50] uppercase">
          The Historian’s Desk · Chapter {chapter.number}
        </p>
        <h3 className="mt-1 font-cinzel text-2xl font-semibold text-[#F5ECD9]">
          {chapter.chestTitle}
        </h3>
        <p className="mt-2 font-narrative text-sm text-[#D7C6A5]/85">
          {chapter.chestDescription}
        </p>

        {/* Interactive Chest Latch & Lid */}
        <div className="mt-6 rounded-lg border border-[#B18A50]/35 bg-[#110F0D] p-5 text-center">
          <motion.div
            animate={{
              rotateX: chestOpen ? -16 : 0,
              scale: chestOpen ? 1.02 : 1,
            }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto flex max-w-sm flex-col items-center rounded border border-[#B18A50]/40 bg-gradient-to-b from-[#2A2118] to-[#1A140F] p-5 shadow-inner"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#B18A50]/60 bg-[#171411]">
              {chestOpen ? (
                <Unlock className="h-5 w-5 text-[#B18A50]" />
              ) : (
                <Lock className="h-5 w-5 text-[#9C8B74]" />
              )}
            </div>
            <p className="mt-3 font-cinzel text-sm font-semibold text-[#F5ECD9]">
              {chestOpen ? 'Archive Chest Unsealed' : 'Sealed Historical Chest'}
            </p>
            <button
              type="button"
              onClick={toggleChest}
              className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded bg-[#B18A50] px-5 py-2 text-xs font-semibold text-[#171411] transition-colors hover:bg-[#C69E63] cursor-pointer"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>{chestOpen ? 'Close Chest' : 'Open Archive Chest'}</span>
            </button>
          </motion.div>

          {/* Revealed Materials */}
          <AnimatePresence>
            {chestOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35 }}
                className="mt-5 overflow-hidden text-left"
              >
                <div className="space-y-2.5 border-t border-[#B18A50]/25 pt-4">
                  <p className="text-xs font-medium text-[#B18A50]">
                    Select a historical item to inspect:
                  </p>
                  {artifacts.map((art) => {
                    const seen = inspectedArtifactIds.includes(art.id);
                    return (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playSfx('pageTurn');
                          onInspectArtifact(art);
                        }}
                        className="flex w-full items-center justify-between gap-4 rounded border border-[#B18A50]/25 bg-[#1B1713] px-4 py-3 text-left transition-colors hover:border-[#B18A50] cursor-pointer"
                      >
                        <div>
                          <p className="text-[11px] text-[#B18A50]">
                            {art.category} · {art.year} · {art.provenanceClass}
                          </p>
                          <p className="mt-0.5 font-editorial text-lg font-semibold text-[#F5ECD9]">
                            {art.title}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-[#D7C6A5]">
                          {seen ? 'Inspected · Open' : 'Inspect'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
