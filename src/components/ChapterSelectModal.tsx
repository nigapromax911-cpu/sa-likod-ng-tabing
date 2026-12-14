import { Check, User, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { CHARACTERS } from '../data/charactersAndArtifacts';
import { VISUAL_NOVEL_CHAPTERS } from '../data/visualNovelChapters';
import type { CharacterBio, CharacterId } from '../types';
import { soundEngine } from '../utils/soundEngine';

interface ChapterSelectModalProps {
  currentChapterIndex: number;
  completedChapters: string[];
  metCharacters: CharacterId[];
  onSelectChapter: (chapterIndex: number) => void;
  onSelectCharacter: (character: CharacterBio) => void;
  onClose: () => void;
}

const HISTORICAL_CAST: CharacterId[] = [
  'bonifacio',
  'gregoria',
  'jacinto',
  'arellano',
  'diwa',
  'plata',
];

export function ChapterSelectModal({
  currentChapterIndex,
  completedChapters,
  metCharacters,
  onSelectChapter,
  onSelectCharacter,
  onClose,
}: ChapterSelectModalProps) {
  const [tab, setTab] = useState<'chapters' | 'cast'>('chapters');
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B09]/92 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-[#B18A50]/45 bg-[#171411] shadow-2xl"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#B18A50]/25 px-6 py-4">
          <div>
            <p className="font-cinzel text-[11px] tracking-[0.22em] text-[#B18A50] uppercase">
              Sa Likod ng Tabing · Chronicle Index
            </p>
            <h2 className="mt-0.5 font-cinzel text-xl font-semibold text-[#F5ECD9] sm:text-2xl">
              {tab === 'chapters' ? 'Select Chapter' : 'Historical Figures'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex rounded border border-white/15 bg-[#100E0C] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSfx('choiceHover');
                  setTab('chapters');
                }}
                className={`rounded px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                  tab === 'chapters'
                    ? 'bg-[#B18A50] text-[#171411]'
                    : 'text-[#D7C6A5] hover:text-[#F5ECD9]'
                }`}
              >
                Chapters (8)
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSfx('choiceHover');
                  setTab('cast');
                }}
                className={`rounded px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                  tab === 'cast'
                    ? 'bg-[#B18A50] text-[#171411]'
                    : 'text-[#D7C6A5] hover:text-[#F5ECD9]'
                }`}
              >
                Characters
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close chapter selection"
              className="flex h-9 w-9 items-center justify-center rounded border border-white/15 bg-[#12100E] text-[#D7C6A5] hover:border-[#B18A50] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-6">
          {tab === 'chapters' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {VISUAL_NOVEL_CHAPTERS.map((ch, idx) => {
                const isCurrent = idx === currentChapterIndex;
                const isDone = completedChapters.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playSfx('curtainMove');
                      onSelectChapter(idx);
                    }}
                    className={`group relative flex overflow-hidden rounded-lg border text-left transition-all cursor-pointer ${
                      isCurrent
                        ? 'border-[#B18A50] bg-[#211B15]'
                        : 'border-white/12 bg-[#12100E] hover:border-[#B18A50]/60'
                    }`}
                  >
                    <img
                      src={ch.splashBackgroundUrl}
                      alt={ch.title}
                      referrerPolicy="no-referrer"
                      className="h-28 w-24 shrink-0 object-cover opacity-80 transition-transform duration-300 group-hover:scale-105 sm:w-28"
                    />
                    <div className="flex flex-1 flex-col justify-between p-3.5">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-cinzel font-semibold text-[#B18A50]">
                            Chapter {ch.number}
                          </span>
                          {isDone && (
                            <span className="inline-flex items-center gap-1 text-[#A4C39E]">
                              <Check className="h-3 w-3" />
                              Completed
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 font-cinzel text-base font-semibold text-[#F5ECD9]">
                          {ch.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#9C8B74]">{ch.subtitle}</p>
                      </div>
                      <p className="mt-2 text-[11px] font-medium text-[#B18A50]">
                        {isCurrent ? 'Current Chapter · Replay' : 'Enter Chapter →'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {HISTORICAL_CAST.map((charId) => {
                const char = CHARACTERS[charId];
                const isMet = metCharacters.includes(charId);
                return (
                  <button
                    key={charId}
                    type="button"
                    onClick={() => {
                      soundEngine.playSfx('pageTurn');
                      onSelectCharacter(char);
                    }}
                    className="flex items-center gap-3.5 rounded-lg border border-white/12 bg-[#12100E] p-3 text-left transition-colors hover:border-[#B18A50]/65 cursor-pointer"
                  >
                    <div className="flex h-20 w-15 shrink-0 items-center justify-center overflow-hidden rounded border border-[#B18A50]/35 bg-[#1B1713]">
                      {char.portraitUrl && !failedUrls[char.portraitUrl] ? (
                        <img
                          src={char.portraitUrl}
                          alt={char.name}
                          referrerPolicy="no-referrer"
                          onError={() => {
                            const url = char.portraitUrl;
                            if (url) {
                              setFailedUrls((prev) => ({ ...prev, [url]: true }));
                            }
                          }}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <User className="h-7 w-7 text-[#B18A50]/75" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] text-[#B18A50]">
                        {char.era}
                        <span className="text-[#9C8B74]">
                          {' · '}
                          {isMet ? 'Encountered' : 'Archival Dossier'}
                        </span>
                      </p>
                      <h3 className="mt-0.5 truncate font-cinzel text-sm font-semibold text-[#F5ECD9]">
                        {char.name}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-[#9C8B74]">{char.title}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
