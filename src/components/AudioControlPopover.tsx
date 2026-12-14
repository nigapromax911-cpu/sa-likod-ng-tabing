import { Volume2, VolumeX } from 'lucide-react';
import type { AudioSettings } from '../types';
import { soundEngine } from '../utils/soundEngine';

interface AudioControlPopoverProps {
  audio: AudioSettings;
  onUpdate: (patch: Partial<AudioSettings>) => void;
  onClose: () => void;
}

export function AudioControlPopover({
  audio,
  onUpdate,
  onClose,
}: AudioControlPopoverProps) {
  const cloudStatus = soundEngine.getCloudVoiceStatus();

  return (
    <div className="fixed right-3 top-14 z-50 w-72 rounded-lg border border-[#B18A50]/45 bg-[#171411]/95 p-4 shadow-2xl backdrop-blur-md sm:right-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
        <span className="font-cinzel text-xs font-semibold tracking-wider text-[#B18A50] uppercase">
          Audio & Atmosphere
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-[#A89880] hover:text-[#F5ECD9] cursor-pointer"
        >
          Done
        </button>
      </div>

      <div className="mt-3 space-y-4 text-xs text-[#D7C6A5]">
        {/* Master Mute */}
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-medium">
            {audio.muted ? (
              <VolumeX className="h-4 w-4 text-[#C2746A]" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#B18A50]" />
            )}
            Master Audio
          </span>
          <button
            type="button"
            onClick={() => onUpdate({ muted: !audio.muted })}
            className={`rounded px-2.5 py-1 font-semibold cursor-pointer ${
              audio.muted
                ? 'bg-[#4A1718] text-[#F5ECD9]'
                : 'bg-[#B18A50] text-[#171411]'
            }`}
          >
            {audio.muted ? 'Muted' : 'Active'}
          </button>
        </div>

        {/* Music & Ambience Volume */}
        <div className="space-y-1.5 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between">
            <span>Music & Ambience</span>
            <button
              type="button"
              onClick={() => onUpdate({ musicEnabled: !audio.musicEnabled })}
              className="text-[11px] font-semibold text-[#B18A50] cursor-pointer"
            >
              {audio.musicEnabled ? 'On' : 'Off'}
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            aria-label="Music volume"
            value={audio.musicVolume}
            onChange={(e) => onUpdate({ musicVolume: Number(e.target.value) })}
            className="w-full accent-[#B18A50]"
          />
        </div>

        {/* Sound Effects Volume */}
        <div className="space-y-1.5 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between">
            <span>Sound Effects</span>
            <button
              type="button"
              onClick={() => onUpdate({ sfxEnabled: !audio.sfxEnabled })}
              className="text-[11px] font-semibold text-[#B18A50] cursor-pointer"
            >
              {audio.sfxEnabled ? 'On' : 'Off'}
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            aria-label="Sound effects volume"
            value={audio.sfxVolume}
            onChange={(e) => onUpdate({ sfxVolume: Number(e.target.value) })}
            className="w-full accent-[#B18A50]"
          />
        </div>

        {/* Character Voice Acting */}
        <div className="space-y-2 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between">
            <span>Character Voice Acting</span>
            <button
              type="button"
              onClick={() => onUpdate({ voiceEnabled: !audio.voiceEnabled })}
              className={`rounded px-2.5 py-1 font-semibold cursor-pointer ${
                audio.voiceEnabled
                  ? 'bg-[#B18A50]/20 text-[#B18A50] border border-[#B18A50]/45'
                  : 'bg-white/10 text-[#9C8B74]'
              }`}
            >
              {audio.voiceEnabled ? 'On' : 'Off'}
            </button>
          </div>
          {cloudStatus.quotaExceeded && (
            <p className="rounded border border-[#B18A50]/30 bg-[#12100E] px-2.5 py-2 text-[11px] leading-relaxed text-[#A89880]">
              {cloudStatus.notice ||
                'Cloud voice daily free-tier limit reached. Using local browser character voices; select a billing-enabled key in Settings > Secrets for cloud TTS.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
