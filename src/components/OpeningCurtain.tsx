import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { STAGE_ASSETS } from '../data/charactersAndArtifacts';
import { soundEngine } from '../utils/soundEngine';

interface OpeningCurtainProps {
  initialName: string;
  onEnter: (visitorName: string, enableAudio: boolean) => void;
  onSkip: () => void;
}

export function OpeningCurtain({ initialName, onEnter, onSkip }: OpeningCurtainProps) {
  const [stagePhase, setStagePhase] = useState<'dark' | 'curtains' | 'parted'>('dark');
  const [nameInput, setNameInput] = useState(initialName);
  const [enableAudio, setEnableAudio] = useState(true);

  useEffect(() => {
    const t1 = window.setTimeout(() => setStagePhase('curtains'), 350);
    const t2 = window.setTimeout(() => setStagePhase('parted'), 1650);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onEnter(nameInput, enableAudio);
    if (enableAudio) {
      soundEngine.playSfx('curtainMove');
    }
  };

  const handlePartNow = () => {
    setStagePhase('parted');
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#0E0C0A] text-[#D7C6A5]">
      {/* Illuminated Stage Backdrop behind the curtains */}
      <motion.img
        src={STAGE_ASSETS.curtainStage}
        alt="Late nineteenth-century Manila stage behind velvet curtains"
        referrerPolicy="no-referrer"
        initial={{ scale: 1.08, opacity: 0 }}
        animate={{
          scale: stagePhase === 'parted' ? 1.02 : 1.08,
          opacity: stagePhase === 'parted' ? 0.55 : 0.12,
        }}
        transition={{ duration: 2.0, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      {/* Golden central spotlight shining through the parting */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: stagePhase === 'parted' ? 0.9 : 0.25 }}
        transition={{ duration: 1.8 }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 65% at 50% 44%, rgba(177, 138, 80, 0.28) 0%, rgba(23, 20, 17, 0.85) 62%, #0E0C0A 100%)',
        }}
      />

      {/* Left Crimson Velvet Curtain */}
      <motion.div
        aria-hidden="true"
        initial={{ x: '0%', opacity: 0 }}
        animate={{
          x: stagePhase === 'parted' ? '-84%' : '0%',
          opacity: stagePhase === 'dark' ? 0 : 1,
        }}
        transition={{ duration: 1.85, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[52%] shadow-[20px_0_60px_rgba(0,0,0,0.85)]"
        style={{
          background:
            'repeating-linear-gradient(90deg, #320E10 0px, #4A1718 22px, #611F21 44px, #2A0B0D 68px)',
        }}
      >
        <div className="h-full w-full bg-gradient-to-r from-black/45 via-transparent to-black/60" />
      </motion.div>

      {/* Right Crimson Velvet Curtain */}
      <motion.div
        aria-hidden="true"
        initial={{ x: '0%', opacity: 0 }}
        animate={{
          x: stagePhase === 'parted' ? '84%' : '0%',
          opacity: stagePhase === 'dark' ? 0 : 1,
        }}
        transition={{ duration: 1.85, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[52%] shadow-[-20px_0_60px_rgba(0,0,0,0.85)]"
        style={{
          background:
            'repeating-linear-gradient(90deg, #2A0B0D 0px, #611F21 24px, #4A1718 48px, #320E10 72px)',
        }}
      >
        <div className="h-full w-full bg-gradient-to-l from-black/45 via-transparent to-black/60" />
      </motion.div>

      {/* Top Skip Intro Control */}
      <div className="absolute right-4 top-4 z-40 sm:right-8 sm:top-6">
        <button
          type="button"
          onClick={onSkip}
          className="min-h-[40px] rounded border border-[#B18A50]/35 bg-[#171411]/85 px-3.5 py-1.5 text-xs font-medium text-[#D7C6A5] backdrop-blur-sm transition-colors hover:border-[#B18A50] hover:text-[#F5ECD9] cursor-pointer"
        >
          Skip Intro
        </button>
      </div>

      {/* Center Stage Title & Visitor Introduction */}
      <div className="relative z-30 mx-auto w-full max-w-xl px-5 py-10 text-center">
        {stagePhase !== 'parted' ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <p className="font-cinzel text-xs tracking-[0.28em] text-[#B18A50] uppercase">
              A Historical Visual Novel
            </p>
            <button
              type="button"
              onClick={handlePartNow}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded border border-[#B18A50]/50 bg-[#171411]/80 px-6 py-2.5 text-xs font-medium tracking-wider text-[#D7C6A5] uppercase transition-colors hover:border-[#B18A50] hover:text-[#F5ECD9] cursor-pointer"
            >
              Part the Curtain
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-lg border border-[#B18A50]/35 bg-[#171411]/92 p-7 shadow-2xl backdrop-blur-md sm:p-10"
          >
            <p className="text-[11px] font-medium tracking-[0.26em] text-[#B18A50] uppercase">
              Ang Kuwento sa Likod ng Himagsikan
            </p>
            <h1
              className="mt-3 font-cinzel text-3xl font-semibold tracking-[0.06em] text-[#F5ECD9] sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              SA LIKOD NG TABING
            </h1>
            <p className="mt-2 font-editorial text-xl italic text-[#D7C6A5] sm:text-2xl">
              The Story Behind the Curtain
            </p>

            <div className="mx-auto my-6 h-px w-24 bg-[#B18A50]/45" />

            <p className="font-narrative text-sm leading-relaxed text-[#D7C6A5]/85">
              Step behind the curtain into nineteenth-century Manila, Tondo, and Cavite. Meet the
              people, inspect preserved records, and witness eight connected chapters of the
              Philippine Revolution.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left">
              <div>
                <label
                  htmlFor="vn-visitor-name"
                  className="block text-xs font-medium tracking-wide text-[#B18A50]"
                >
                  Visitor Introduction · Name or Nickname
                </label>
                <input
                  id="vn-visitor-name"
                  type="text"
                  maxLength={40}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter your name (optional)"
                  className="mt-1.5 w-full rounded border border-[#B18A50]/35 bg-[#100E0C] px-4 py-3 font-narrative text-sm text-[#F5ECD9] placeholder-[#7B6D58] focus:border-[#B18A50] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between rounded border border-[#B18A50]/20 bg-[#12100E] px-3.5 py-2.5">
                <div className="flex items-center gap-2.5 text-xs text-[#D7C6A5]">
                  {enableAudio ? (
                    <Volume2 className="h-4 w-4 text-[#B18A50]" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-[#8E7F6A]" />
                  )}
                  <span>Enable period score, ambient sound & character voices</span>
                </div>
                <button
                  type="button"
                  onClick={() => setEnableAudio((v) => !v)}
                  className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    enableAudio
                      ? 'bg-[#B18A50] text-[#171411]'
                      : 'bg-white/10 text-[#A89880]'
                  }`}
                >
                  {enableAudio ? 'On' : 'Muted'}
                </button>
              </div>

              <button
                type="submit"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded bg-[#4A1718] border border-[#B18A50]/55 px-6 py-3 font-cinzel text-sm font-semibold tracking-wider text-[#F5ECD9] uppercase transition-colors hover:bg-[#5E1E20] cursor-pointer"
              >
                <span>Enter the Story</span>
                <ArrowRight className="h-4 w-4 text-[#B18A50]" />
              </button>
            </form>

            <p className="mt-4 text-[11px] text-[#8E7F6A]">
              Visitor greeting only — progress stays locally in your browser with no account
              required.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
