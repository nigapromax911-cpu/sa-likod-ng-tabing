import {
  Archive,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FastForward,
  FileSearch,
  History,
  Layers,
  Pause,
  Play,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ARTIFACTS, CHARACTERS } from '../data/charactersAndArtifacts';
import { VISUAL_NOVEL_CHAPTERS } from '../data/visualNovelChapters';
import type {
  AudioSettings,
  CharacterBio,
  CharacterId,
  DialogueBeat,
  DialogueChoice,
  HistoricalArtifact,
  VisualNovelSaveState,
} from '../types';
import { soundEngine } from '../utils/soundEngine';
import { ArchiveChestModal } from './ArchiveChestModal';
import { ArchiveRoomOverlay } from './ArchiveRoomOverlay';
import { ArtifactModal } from './ArtifactModal';
import { AudioControlPopover } from './AudioControlPopover';
import { ChapterSelectModal } from './ChapterSelectModal';
import { ChapterSplash } from './ChapterSplash';
import { CharacterIntroOverlay } from './CharacterIntroOverlay';
import { JourneyCompletion } from './JourneyCompletion';

interface VisualNovelStageProps {
  save: VisualNovelSaveState;
  onUpdateAudio: (patch: Partial<AudioSettings>) => void;
  onSetPosition: (chapterIndex: number, sceneIndex: number, beatId: string) => void;
  onMarkChapterComplete: (chapterId: string, isFinalChapter: boolean) => void;
  onMarkCharacterMet: (characterId: CharacterId) => void;
  onMarkArtifactInspected: (artifactId: string) => void;
  onResetJourney: () => void;
}

interface HistoryLogItem {
  chapterTitle: string;
  sceneTitle: string;
  speakerName: string;
  text: string;
  basis: string;
}

export function VisualNovelStage({
  save,
  onUpdateAudio,
  onSetPosition,
  onMarkChapterComplete,
  onMarkCharacterMet,
  onMarkArtifactInspected,
  onResetJourney,
}: VisualNovelStageProps) {
  const chapterIndex = Math.min(
    Math.max(0, save.currentChapterIndex),
    VISUAL_NOVEL_CHAPTERS.length - 1
  );
  const chapter = VISUAL_NOVEL_CHAPTERS[chapterIndex];

  const sceneIndex = Math.min(Math.max(0, save.currentSceneIndex), chapter.scenes.length - 1);
  const scene = chapter.scenes[sceneIndex];

  const beat: DialogueBeat =
    scene.beats[save.currentBeatId] || scene.beats[scene.startBeatId];

  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [displayedChars, setDisplayedChars] = useState<number>(0);
  const [paused, setPaused] = useState<boolean>(false);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(false);
  const [fastForward, setFastForward] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [showSourceNote, setShowSourceNote] = useState<boolean>(false);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [historyLog, setHistoryLog] = useState<HistoryLogItem[]>([]);
  const [beatStack, setBeatStack] = useState<string[]>([]);

  // Overlays
  const [showAudioPopover, setShowAudioPopover] = useState<boolean>(false);
  const [showChapterSelect, setShowChapterSelect] = useState<boolean>(false);
  const [showArchiveChest, setShowArchiveChest] = useState<boolean>(false);
  const [showArchiveRoom, setShowArchiveRoom] = useState<boolean>(false);
  const [showCompletion, setShowCompletion] = useState<boolean>(false);
  const [activeArtifact, setActiveArtifact] = useState<HistoricalArtifact | null>(null);
  const [activeCharIntro, setActiveCharIntro] = useState<CharacterBio | null>(null);
  const [failedPortraitUrls, setFailedPortraitUrls] = useState<Record<string, boolean>>({});

  const tickCountRef = useRef(0);
  const isTypingComplete = displayedChars >= beat.text.length;
  const activeArtifactForBeat = beat.inspectArtifactId
    ? ARTIFACTS[beat.inspectArtifactId]
    : undefined;
  const speakerBio = CHARACTERS[beat.speakerId];

  // Sync ambient audio for the current scene when not showing splash
  useEffect(() => {
    if (showSplash || paused) {
      soundEngine.stopAmbient();
      return;
    }
    soundEngine.setAmbient(scene.ambientSound);
    return () => {
      soundEngine.stopAmbient();
    };
  }, [scene.ambientSound, showSplash, paused]);

  // Trigger beat entry effects: SFX, character discovery, voice acting
  useEffect(() => {
    setDisplayedChars(0);
    setShowSourceNote(false);
    tickCountRef.current = 0;

    if (showSplash) return;

    if (beat.speakerId !== 'narrator' && beat.speakerId !== 'archivist') {
      onMarkCharacterMet(beat.speakerId);
    }
    if (beat.revealCharacterIntro && !save.metCharacters.includes(beat.revealCharacterIntro)) {
      onMarkCharacterMet(beat.revealCharacterIntro);
      setActiveCharIntro(CHARACTERS[beat.revealCharacterIntro]);
    }

    if (beat.sfx) {
      soundEngine.playSfx(beat.sfx);
    }

    if (
      save.audio.audioUnlocked &&
      !save.audio.muted &&
      save.audio.voiceEnabled &&
      !paused &&
      !fastForward
    ) {
      void soundEngine.speakBeat({
        text: beat.text,
        characterId: beat.speakerId,
        voiceStyle: beat.voiceStyle,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    } else {
      soundEngine.stopVoice();
      setIsSpeaking(false);
    }

    return () => {
      soundEngine.stopVoice();
    };
    // Trigger per beat transition & splash state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.id, scene.id, beat.id, showSplash, save.audio.voiceEnabled, save.audio.muted]);

  // Typewriter text reveal
  useEffect(() => {
    if (showSplash || paused) return;
    if (displayedChars >= beat.text.length) return;

    const speedMs = fastForward ? 6 : 20;
    const step = fastForward ? 6 : 2;
    const timer = window.setTimeout(() => {
      setDisplayedChars((c) => Math.min(beat.text.length, c + step));
      tickCountRef.current += 1;
      if (tickCountRef.current % 3 === 0 && !save.audio.voiceEnabled) {
        soundEngine.playDialogueTick(beat.speakerId);
      }
    }, speedMs);

    return () => window.clearTimeout(timer);
  }, [
    displayedChars,
    beat.text.length,
    beat.speakerId,
    showSplash,
    paused,
    fastForward,
    save.audio.voiceEnabled,
  ]);

  const openArtifact = useCallback(
    (artifact: HistoricalArtifact) => {
      onMarkArtifactInspected(artifact.id);
      setActiveArtifact(artifact);
    },
    [onMarkArtifactInspected]
  );

  const pushHistory = useCallback(() => {
    setHistoryLog((prev) => [
      ...prev.slice(-60),
      {
        chapterTitle: `Chapter ${chapter.number}: ${chapter.title}`,
        sceneTitle: scene.title,
        speakerName: beat.speakerName,
        text: beat.text,
        basis: beat.historicalBasis,
      },
    ]);
  }, [chapter.number, chapter.title, scene.title, beat.speakerName, beat.text, beat.historicalBasis]);

  const advanceStory = useCallback(() => {
    if (paused) return;
    if (!isTypingComplete) {
      setDisplayedChars(beat.text.length);
      return;
    }

    if (beat.choices && beat.choices.length > 0) {
      // Wait for player choice
      return;
    }

    pushHistory();

    if (beat.nextBeatId && scene.beats[beat.nextBeatId]) {
      setBeatStack((prev) => [...prev, beat.id]);
      onSetPosition(chapterIndex, sceneIndex, beat.nextBeatId);
      return;
    }

    // End of current scene -> move to next scene in chapter or next chapter
    if (sceneIndex + 1 < chapter.scenes.length) {
      const nextScene = chapter.scenes[sceneIndex + 1];
      soundEngine.playSfx('pageTurn');
      setBeatStack([]);
      onSetPosition(chapterIndex, sceneIndex + 1, nextScene.startBeatId);
      return;
    }

    // End of chapter
    const isFinalChapter = chapterIndex === VISUAL_NOVEL_CHAPTERS.length - 1;
    onMarkChapterComplete(chapter.id, isFinalChapter);

    if (!isFinalChapter) {
      const nextChIdx = chapterIndex + 1;
      const nextChapter = VISUAL_NOVEL_CHAPTERS[nextChIdx];
      soundEngine.playSfx('curtainMove');
      setBeatStack([]);
      onSetPosition(nextChIdx, 0, nextChapter.scenes[0].startBeatId);
      setShowSplash(true);
    } else {
      soundEngine.playSfx('bellToll');
      setShowCompletion(true);
    }
  }, [
    paused,
    isTypingComplete,
    beat,
    pushHistory,
    scene.beats,
    sceneIndex,
    chapter,
    chapterIndex,
    onSetPosition,
    onMarkChapterComplete,
  ]);

  // Optional auto-advance when typing finishes and voice is not actively speaking
  useEffect(() => {
    if (!autoAdvance && !fastForward) return;
    if (showSplash || paused || !isTypingComplete || isSpeaking) return;
    if (beat.choices && beat.choices.length > 0) return;
    if (activeArtifact || activeCharIntro || showArchiveChest || showArchiveRoom) return;

    const delay = fastForward ? 350 : 2100;
    const timer = window.setTimeout(() => {
      advanceStory();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [
    autoAdvance,
    fastForward,
    showSplash,
    paused,
    isTypingComplete,
    isSpeaking,
    beat.choices,
    activeArtifact,
    activeCharIntro,
    showArchiveChest,
    showArchiveRoom,
    advanceStory,
  ]);

  const handleSelectChoice = (choice: DialogueChoice) => {
    soundEngine.playSfx('choiceSelect');
    pushHistory();
    setBeatStack((prev) => [...prev, beat.id]);
    onSetPosition(chapterIndex, sceneIndex, choice.nextBeatId);
  };

  const handleGoBack = () => {
    if (beatStack.length > 0) {
      const prevId = beatStack[beatStack.length - 1];
      setBeatStack((prev) => prev.slice(0, -1));
      soundEngine.playSfx('pageTurn');
      onSetPosition(chapterIndex, sceneIndex, prevId);
      return;
    }
    if (sceneIndex > 0) {
      const prevScene = chapter.scenes[sceneIndex - 1];
      soundEngine.playSfx('pageTurn');
      onSetPosition(chapterIndex, sceneIndex - 1, prevScene.startBeatId);
      return;
    }
    if (chapterIndex > 0) {
      const prevChapter = VISUAL_NOVEL_CHAPTERS[chapterIndex - 1];
      soundEngine.playSfx('curtainMove');
      onSetPosition(chapterIndex - 1, 0, prevChapter.scenes[0].startBeatId);
      setShowSplash(true);
    }
  };

  // Keyboard navigation (Space/ArrowRight advance, ArrowLeft back, P pause, H history)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        showSplash ||
        showChapterSelect ||
        showArchiveChest ||
        showArchiveRoom ||
        showCompletion ||
        activeArtifact ||
        activeCharIntro
      ) {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        advanceStory();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleGoBack();
      } else if (e.key.toLowerCase() === 'p') {
        setPaused((p) => !p);
      } else if (e.key.toLowerCase() === 'h') {
        setShowHistory((h) => !h);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const beatKeys = useMemo(() => Object.keys(scene.beats), [scene.beats]);
  const currentBeatPosition = Math.max(1, beatKeys.indexOf(beat.id) + 1);

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#171411] text-[#D7C6A5]">
      {/* =================================================================
          LAYER 1: FULL-SCREEN LAYERED HISTORICAL STAGE BACKGROUND & EFFECTS
      ================================================================= */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${chapter.id}-${scene.id}`}
          initial={{
            opacity: 0,
            scale: scene.transition === 'zoomReveal' ? 1.14 : 1.04,
          }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <img
            src={scene.backgroundUrl}
            alt={scene.title}
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover animate-vn-pan ${
              scene.isFlashback ? 'sepia-[.38] contrast-110 brightness-90' : 'brightness-90'
            }`}
          />

          {/* Cinematic vignette & contrast scrim for dialogue readability */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#110E0C] via-[#171411]/45 to-[#171411]/65"
          />

          {/* Environmental Particle & Lighting Overlays */}
          {scene.environment === 'candle' && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-vn-candle"
              style={{
                background:
                  'radial-gradient(circle at 62% 52%, rgba(177,138,80,0.22) 0%, transparent 55%)',
              }}
            />
          )}

          {scene.environment === 'rain' && (
            <div aria-hidden="true" className="absolute inset-0 overflow-hidden opacity-25">
              <div
                className="h-[200%] w-full animate-vn-rain"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(102deg, transparent 0px, transparent 18px, rgba(215,198,165,0.28) 19px, transparent 20px)',
                }}
              />
            </div>
          )}

          {(scene.environment === 'dust' || scene.environment === 'mist') && (
            <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
              <div
                className="absolute left-[18%] top-[28%] h-2 w-2 rounded-full bg-[#D7C6A5]/40 animate-vn-dust"
              />
              <div
                className="absolute left-[64%] top-[22%] h-1.5 w-1.5 rounded-full bg-[#B18A50]/50 animate-vn-dust"
                style={{ animationDelay: '1.8s' }}
              />
              <div
                className="absolute left-[42%] top-[44%] h-2 w-2 rounded-full bg-[#D7C6A5]/30 animate-vn-dust"
                style={{ animationDelay: '3.2s' }}
              />
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* =================================================================
          LAYER 2: MINIMAL VISUAL NOVEL TOP HUD BAR
      ================================================================= */}
      <header className="relative z-30 flex items-center justify-between gap-3 border-b border-[#B18A50]/20 bg-[#171411]/82 px-3 py-2.5 backdrop-blur-md sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('choiceHover');
              setShowChapterSelect(true);
            }}
            className="inline-flex min-h-[38px] items-center gap-2 rounded border border-[#B18A50]/35 bg-[#12100E] px-3 py-1.5 text-xs font-medium text-[#F5ECD9] transition-colors hover:border-[#B18A50] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5 text-[#B18A50]" />
            <span>Chapters</span>
          </button>

          <div className="min-w-0">
            <p className="truncate font-cinzel text-xs font-semibold tracking-wider text-[#F5ECD9] sm:text-sm">
              Chapter {chapter.number} · {chapter.title}
            </p>
            <p className="truncate text-[11px] text-[#A89880]">
              {scene.locationLabel} · {scene.dateLabel} · Scene {sceneIndex + 1}/
              {chapter.scenes.length}
            </p>
          </div>
        </div>

        {/* HUD Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('pageTurn');
              setShowArchiveChest(true);
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-[#B18A50]/35 bg-[#12100E] px-2.5 py-1.5 text-xs font-medium text-[#D7C6A5] transition-colors hover:border-[#B18A50] hover:text-[#F5ECD9] cursor-pointer"
            title="Open Historian's Desk & Archive Chest"
          >
            <Archive className="h-3.5 w-3.5 text-[#B18A50]" />
            <span className="hidden md:inline">Historian’s Desk</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSfx('pageTurn');
              setShowArchiveRoom(true);
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-white/15 bg-[#12100E] px-2.5 py-1.5 text-xs font-medium text-[#D7C6A5] transition-colors hover:border-[#B18A50] hover:text-[#F5ECD9] cursor-pointer"
            title="Open Archive Room"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#B18A50]" />
            <span className="hidden lg:inline">Archives</span>
          </button>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume story' : 'Pause story'}
            className={`inline-flex h-[38px] w-[38px] items-center justify-center rounded border transition-colors cursor-pointer ${
              paused
                ? 'border-[#B18A50] bg-[#4A1718] text-[#F5ECD9]'
                : 'border-white/15 bg-[#12100E] text-[#D7C6A5] hover:border-[#B18A50]'
            }`}
            title={paused ? 'Resume (P)' : 'Pause (P)'}
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setShowAudioPopover((v) => !v)}
            aria-label="Audio settings"
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded border border-white/15 bg-[#12100E] text-[#D7C6A5] transition-colors hover:border-[#B18A50] cursor-pointer"
            title="Audio & Volume Controls"
          >
            {save.audio.muted ? (
              <VolumeX className="h-4 w-4 text-[#C2746A]" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#B18A50]" />
            )}
          </button>
        </div>
      </header>

      {/* =================================================================
          LAYER 3: CHARACTER PORTRAIT STAGE & DIALOGUE BOX
      ================================================================= */}
      <main className="relative z-20 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-3 pb-4 pt-6 sm:px-6 sm:pb-7">
        {/* Character Portrait / Sprite Area above Dialogue Box */}
        <div className="pointer-events-none flex min-h-[240px] items-end justify-center sm:min-h-[328px] lg:min-h-[350px]">
          <AnimatePresence mode="wait">
            {beat.position !== 'narrator' && (
              <motion.div
                key={`${beat.speakerId}-${beat.position}`}
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className={`pointer-events-auto flex w-full ${
                  beat.position === 'left'
                    ? 'justify-start'
                    : beat.position === 'right'
                      ? 'justify-end'
                      : 'justify-center'
                }`}
              >
                <div
                  className={`relative overflow-hidden rounded-t-lg border border-b-0 bg-[#12100E]/95 shadow-[0_18px_50px_rgba(0,0,0,0.85)] transition-all duration-300 ${
                    isSpeaking
                      ? 'border-[#B18A50]/85 ring-1 ring-[#B18A50]/35'
                      : 'border-[#B18A50]/45'
                  }`}
                >
                  {speakerBio.portraitUrl && !failedPortraitUrls[speakerBio.portraitUrl] ? (
                    <img
                      src={speakerBio.portraitUrl}
                      alt={speakerBio.name}
                      referrerPolicy="no-referrer"
                      onError={() => {
                        const url = speakerBio.portraitUrl;
                        if (url) {
                          setFailedPortraitUrls((prev) => ({ ...prev, [url]: true }));
                        }
                      }}
                      className={`h-60 w-44 object-cover object-top transition-transform duration-300 sm:h-80 sm:w-60 lg:h-[340px] lg:w-[255px] ${
                        isSpeaking ? 'scale-[1.02]' : 'scale-100'
                      }`}
                    />
                  ) : (
                    <div className="flex h-60 w-44 flex-col items-center justify-center bg-gradient-to-b from-[#26364A]/45 to-[#171411] p-4 text-center sm:h-80 sm:w-60 lg:h-[340px] lg:w-[255px]">
                      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#B18A50]/50 bg-[#171411]/80">
                        <User className="h-10 w-10 text-[#B18A50]" />
                      </div>
                      <p className="mt-3 font-cinzel text-xs font-semibold text-[#F5ECD9]">
                        {speakerBio.name}
                      </p>
                      <p className="mt-1 text-[10px] text-[#A89880]">
                        {speakerBio.silhouetteLabel}
                      </p>
                    </div>
                  )}

                  {/* Subtle expression & speaking cue feathered into dialogue frame */}
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#171411] via-[#171411]/75 to-transparent px-3 pb-2 pt-7 text-[10px] text-[#D7C6A5]">
                    <span className="capitalize tracking-wide text-[#B18A50]">
                      {beat.expression}
                    </span>
                    {isSpeaking && (
                      <span className="font-medium text-[#F5ECD9]">Speaking</span>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Visual Novel Dialogue Box */}
        <motion.div
          key={beat.id}
          initial={{ opacity: 0.9, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-lg border border-[#B18A50]/50 bg-[#171411]/94 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.85)] backdrop-blur-md sm:p-6"
        >
          {/* Speaker Header + Attribution Tag */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#B18A50]/20 pb-3">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="font-cinzel text-lg font-semibold text-[#F5ECD9] sm:text-xl">
                {beat.speakerName}
              </h2>
              <span className="text-xs text-[#B18A50]">{beat.speakerRole}</span>
              {beat.speakerId !== 'narrator' && beat.speakerId !== 'archivist' && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSfx('pageTurn');
                    setActiveCharIntro(speakerBio);
                  }}
                  className="text-[11px] font-medium text-[#D7C6A5] underline decoration-[#B18A50]/50 underline-offset-4 hover:text-[#B18A50] cursor-pointer"
                >
                  View Biography
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-[#9C8B74]">{beat.historicalBasis}</span>
              <button
                type="button"
                onClick={() => setShowSourceNote((v) => !v)}
                className="font-medium text-[#B18A50] hover:underline cursor-pointer"
              >
                {showSourceNote ? 'Hide Note' : 'Source Note'}
              </button>
            </div>
          </div>

          {/* Dialogue Prose */}
          <div
            onClick={() => {
              if (!isTypingComplete) setDisplayedChars(beat.text.length);
            }}
            className="mt-3.5 min-h-[84px] cursor-pointer font-narrative text-base leading-relaxed text-[#F5ECD9] sm:min-h-[96px] sm:text-lg"
          >
            <p className={beat.historicalBasis === 'Authentic Historical Writing' ? 'italic text-[#EBDAB7]' : ''}>
              {beat.text.slice(0, displayedChars)}
              {!isTypingComplete && (
                <span
                  aria-hidden="true"
                  className="ml-1 inline-block h-4 w-1.5 animate-pulse bg-[#B18A50] align-middle"
                />
              )}
            </p>
          </div>

          {/* Expandable Source / Historical Method Note */}
          <AnimatePresence>
            {showSourceNote && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 overflow-hidden rounded border border-[#B18A50]/30 bg-[#12100E] px-4 py-2.5 text-xs leading-relaxed text-[#D7C6A5]"
              >
                <span className="font-semibold text-[#B18A50]">Archival Basis: </span>
                {beat.sourceNote}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Optional Natural Dialogue Choices */}
          {isTypingComplete && beat.choices && beat.choices.length > 0 && (
            <div className="mt-4 grid grid-cols-1 gap-2 border-t border-white/10 pt-4 sm:grid-cols-2">
              {beat.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  onMouseEnter={() => soundEngine.playSfx('choiceHover')}
                  onClick={() => handleSelectChoice(choice)}
                  className="flex min-h-[44px] items-center justify-between gap-3 rounded border border-[#B18A50]/40 bg-[#221B15] px-4 py-2.5 text-left text-xs font-medium text-[#F5ECD9] transition-colors hover:border-[#B18A50] hover:bg-[#4A1718]/65 cursor-pointer sm:text-sm"
                >
                  <span>{choice.label}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#B18A50]" />
                </button>
              ))}
            </div>
          )}

          {/* Player Navigation & Interactive Object Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
            {/* Left Playback Utilities */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleGoBack}
                disabled={chapterIndex === 0 && sceneIndex === 0 && beatStack.length === 0}
                className="inline-flex min-h-[38px] items-center gap-1 rounded border border-white/12 bg-[#12100E] px-2.5 py-1.5 text-xs text-[#D7C6A5] hover:border-[#B18A50] disabled:opacity-35 cursor-pointer"
                title="Previous dialogue or scene"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded border border-white/12 bg-[#12100E] px-2.5 py-1.5 text-xs text-[#D7C6A5] hover:border-[#B18A50] cursor-pointer"
                title="Dialogue History (H)"
              >
                <History className="h-3.5 w-3.5 text-[#B18A50]" />
                <span className="hidden sm:inline">History</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoAdvance((v) => !v)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                  autoAdvance
                    ? 'border-[#B18A50] bg-[#B18A50]/20 text-[#F5ECD9]'
                    : 'border-white/12 bg-[#12100E] text-[#D7C6A5] hover:border-[#B18A50]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#B18A50]" />
                <span>Auto: {autoAdvance ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => setFastForward((v) => !v)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                  fastForward
                    ? 'border-[#B18A50] bg-[#4A1718] text-[#F5ECD9]'
                    : 'border-white/12 bg-[#12100E] text-[#D7C6A5] hover:border-[#B18A50]'
                }`}
                title="Fast-forward dialogue"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Fast-Forward</span>
              </button>
            </div>

            {/* Right Interactive Artifact + Advance Button */}
            <div className="flex flex-wrap items-center gap-2 ml-auto">
              {activeArtifactForBeat && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSfx('pageTurn');
                    openArtifact(activeArtifactForBeat);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[#B18A50] bg-[#251E16] px-3.5 py-1.5 text-xs font-semibold text-[#F5ECD9] transition-colors hover:bg-[#33291E] cursor-pointer"
                >
                  <FileSearch className="h-3.5 w-3.5 text-[#B18A50]" />
                  <span>Inspect: {activeArtifactForBeat.title}</span>
                </button>
              )}

              {(!beat.choices || beat.choices.length === 0 || !isTypingComplete) && (
                <button
                  type="button"
                  disabled={paused}
                  onClick={advanceStory}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded bg-[#B18A50] px-5 py-1.5 font-cinzel text-xs font-semibold tracking-wider text-[#171411] uppercase transition-colors hover:bg-[#C69E63] disabled:opacity-45 cursor-pointer"
                >
                  <span>
                    {!isTypingComplete
                      ? 'Reveal'
                      : beat.nextBeatId
                        ? 'Continue'
                        : sceneIndex + 1 < chapter.scenes.length
                          ? 'Next Scene'
                          : chapterIndex + 1 < VISUAL_NOVEL_CHAPTERS.length
                            ? 'Next Chapter'
                            : 'Complete Journey'}
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Subtle Scene Progress Bar */}
          <div className="mt-3 flex items-center gap-3 text-[10px] text-[#8E7F6A]">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-[#B18A50] transition-all duration-300"
                style={{ width: `${(currentBeatPosition / beatKeys.length) * 100}%` }}
              />
            </div>
            <span className="tabular-nums">
              {currentBeatPosition} / {beatKeys.length}
            </span>
          </div>
        </motion.div>
      </main>

      {/* =================================================================
          LAYER 4: PAUSE INDICATOR & DIALOGUE HISTORY OVERLAY
      ================================================================= */}
      {paused && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0D0B09]/75 backdrop-blur-sm">
          <div className="rounded-lg border border-[#B18A50]/50 bg-[#171411] px-8 py-6 text-center shadow-2xl">
            <p className="font-cinzel text-xs tracking-[0.25em] text-[#B18A50] uppercase">
              Narrative Paused
            </p>
            <h3 className="mt-2 font-cinzel text-2xl text-[#F5ECD9]">
              Chapter {chapter.number}: {chapter.title}
            </h3>
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded bg-[#B18A50] px-6 py-2 text-xs font-semibold text-[#171411] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Resume Scene</span>
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B09]/88 p-4 backdrop-blur-md"
          >
            <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-lg border border-[#B18A50]/45 bg-[#171411] p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="font-cinzel text-lg font-semibold text-[#F5ECD9]">
                  Dialogue History
                </h3>
                <button
                  type="button"
                  onClick={() => setShowHistory(false)}
                  className="text-xs text-[#B18A50] hover:underline cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-2">
                {historyLog.length === 0 ? (
                  <p className="font-narrative text-sm text-[#9C8B74]">
                    As you advance through scenes, spoken dialogue and narration are recorded here.
                  </p>
                ) : (
                  historyLog.map((item, idx) => (
                    <div key={idx} className="border-b border-white/10 pb-3 last:border-b-0">
                      <p className="text-[10px] text-[#8E7F6A]">
                        {item.chapterTitle} · {item.sceneTitle} · {item.basis}
                      </p>
                      <p className="mt-1 font-cinzel text-xs font-semibold text-[#B18A50]">
                        {item.speakerName}
                      </p>
                      <p className="mt-1 font-narrative text-sm leading-relaxed text-[#D7C6A5]">
                        {item.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =================================================================
          LAYER 5: CINEMATIC SPLASHES, MODALS & COMPLETION
      ================================================================= */}
      <AnimatePresence>
        {showSplash && (
          <ChapterSplash
            chapter={chapter}
            sceneHeading={scene.splashHeading}
            sceneSubheading={scene.splashSubheading}
            onContinue={() => {
              soundEngine.playSfx('pageTurn');
              setShowSplash(false);
            }}
          />
        )}
      </AnimatePresence>

      {showAudioPopover && (
        <AudioControlPopover
          audio={save.audio}
          onUpdate={onUpdateAudio}
          onClose={() => setShowAudioPopover(false)}
        />
      )}

      <AnimatePresence>
        {showChapterSelect && (
          <ChapterSelectModal
            currentChapterIndex={chapterIndex}
            completedChapters={save.completedChapters}
            metCharacters={save.metCharacters}
            onSelectChapter={(idx) => {
              const target = VISUAL_NOVEL_CHAPTERS[idx];
              setBeatStack([]);
              onSetPosition(idx, 0, target.scenes[0].startBeatId);
              setShowChapterSelect(false);
              setShowCompletion(false);
              setShowSplash(true);
            }}
            onSelectCharacter={(char) => {
              setShowChapterSelect(false);
              setActiveCharIntro(char);
            }}
            onClose={() => setShowChapterSelect(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showArchiveChest && (
          <ArchiveChestModal
            chapter={chapter}
            inspectedArtifactIds={save.inspectedArtifacts}
            onInspectArtifact={(art) => {
              setShowArchiveChest(false);
              openArtifact(art);
            }}
            onClose={() => setShowArchiveChest(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showArchiveRoom && (
          <ArchiveRoomOverlay
            inspectedArtifactIds={save.inspectedArtifacts}
            onInspectArtifact={(art) => openArtifact(art)}
            onClose={() => setShowArchiveRoom(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeArtifact && (
          <ArtifactModal
            artifact={activeArtifact}
            onClose={() => setActiveArtifact(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeCharIntro && (
          <CharacterIntroOverlay
            character={activeCharIntro}
            onClose={() => setActiveCharIntro(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCompletion && (
          <JourneyCompletion
            save={save}
            onOpenArchiveRoom={() => {
              setShowCompletion(false);
              setShowArchiveRoom(true);
            }}
            onSelectChapters={() => {
              setShowCompletion(false);
              setShowChapterSelect(true);
            }}
            onReplayStart={() => {
              onResetJourney();
              setShowCompletion(false);
              setShowSplash(true);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
