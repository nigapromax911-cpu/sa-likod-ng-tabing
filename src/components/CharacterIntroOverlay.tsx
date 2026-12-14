import { ArrowRight, User, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { CharacterBio } from '../types';
import { soundEngine } from '../utils/soundEngine';

interface CharacterIntroOverlayProps {
  character: CharacterBio;
  onClose: () => void;
}

export function CharacterIntroOverlay({ character, onClose }: CharacterIntroOverlayProps) {
  const [revealed, setRevealed] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
    const timer = window.setTimeout(() => {
      setRevealed(true);
      soundEngine.playSfx('choiceSelect');
    }, 680);
    return () => window.clearTimeout(timer);
  }, [character.id]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B09]/92 p-4 backdrop-blur-md"
    >
      <div className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-lg border border-[#B18A50]/45 bg-[#171411] shadow-2xl md:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close character introduction"
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded border border-white/15 bg-[#171411]/80 text-[#D7C6A5] hover:border-[#B18A50] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Portrait / Silhouette Reveal Column */}
        <div className="relative flex min-h-[280px] items-end justify-center overflow-hidden bg-[#100E0C] md:col-span-5 md:min-h-[430px]">
          {character.portraitUrl && !imgError ? (
            <motion.img
              src={character.portraitUrl}
              alt={character.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              initial={{ filter: 'brightness(0) contrast(1.5)', scale: 1.06 }}
              animate={{
                filter: revealed
                  ? 'brightness(1) contrast(1.02)'
                  : 'brightness(0) contrast(1.5)',
                scale: revealed ? 1 : 1.06,
              }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <motion.div
              initial={{ opacity: 0.2 }}
              animate={{ opacity: revealed ? 1 : 0.25 }}
              transition={{ duration: 0.8 }}
              className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#26364A]/35 to-[#171411] p-6 text-center"
            >
              <div className="flex h-28 w-28 items-center justify-center rounded-full border border-[#B18A50]/45 bg-[#171411]/80">
                <User className="h-14 w-14 text-[#B18A50]/80" />
              </div>
              <p className="mt-4 font-cinzel text-xs tracking-[0.2em] text-[#B18A50] uppercase">
                Historical Figure
              </p>
              <p className="mt-1 text-xs text-[#A89880]">{character.silhouetteLabel}</p>
            </motion.div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171411] via-transparent to-transparent"
          />
        </div>

        {/* Biographical Dossier */}
        <motion.div
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: revealed ? 1 : 0.2, x: revealed ? 0 : 14 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7"
        >
          <div className="space-y-3">
            <p className="font-cinzel text-[11px] tracking-[0.22em] text-[#B18A50] uppercase">
              Character Introduction · {character.era}
            </p>
            <h3 className="font-cinzel text-2xl font-semibold text-[#F5ECD9] sm:text-3xl">
              {character.name}
            </h3>
            <p className="font-editorial text-lg italic text-[#D7C6A5]">{character.title}</p>

            <div className="space-y-2.5 border-t border-[#B18A50]/25 pt-3 font-narrative text-xs leading-relaxed text-[#D7C6A5]/90 sm:text-sm">
              <p>
                <span className="font-sans text-[11px] font-semibold text-[#B18A50] uppercase">
                  Background:{' '}
                </span>
                {character.background}
              </p>
              <p>
                <span className="font-sans text-[11px] font-semibold text-[#B18A50] uppercase">
                  Evidence & Temperament:{' '}
                </span>
                {character.personality}
              </p>
              <p>
                <span className="font-sans text-[11px] font-semibold text-[#B18A50] uppercase">
                  Historical Contribution:{' '}
                </span>
                {character.contribution}
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] items-center gap-2 rounded bg-[#B18A50] px-5 py-2 text-xs font-semibold text-[#171411] transition-colors hover:bg-[#C69E63] cursor-pointer"
            >
              <span>Return to Scene</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
