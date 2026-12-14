import { useCallback, useEffect, useState } from 'react';
import { VISUAL_NOVEL_CHAPTERS } from '../data/visualNovelChapters';
import type { AudioSettings, CharacterId, VisualNovelSaveState } from '../types';
import { soundEngine } from '../utils/soundEngine';

const SAVE_KEY = 'sa-likod-ng-tabing-vn-save-v3';

const DEFAULT_SAVE: VisualNovelSaveState = {
  visitorName: '',
  hasSeenOpening: false,
  currentChapterIndex: 0,
  currentSceneIndex: 0,
  currentBeatId: VISUAL_NOVEL_CHAPTERS[0].scenes[0].startBeatId,
  completedChapters: [],
  visitedScenes: [],
  inspectedArtifacts: [],
  metCharacters: [],
  journeyCompleted: false,
  audio: {
    audioUnlocked: false,
    muted: false,
    musicEnabled: true,
    musicVolume: 0.42,
    sfxEnabled: true,
    sfxVolume: 0.72,
    voiceEnabled: true,
  },
};

function loadSave(): VisualNovelSaveState {
  if (typeof window === 'undefined') return DEFAULT_SAVE;
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<VisualNovelSaveState>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      audio: {
        ...DEFAULT_SAVE.audio,
        ...(parsed.audio || {}),
        // Never treat audio as unlocked until user interacts in current session
        audioUnlocked: false,
      },
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

export function useVisualNovelSave() {
  const [save, setSave] = useState<VisualNovelSaveState>(loadSave);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage quota issues
    }
  }, [save]);

  useEffect(() => {
    soundEngine.unlockAndConfigure(save.audio);
  }, [save.audio]);

  const enterStory = useCallback((visitorName: string, enableAudio: boolean) => {
    setSave((prev) => ({
      ...prev,
      visitorName: visitorName.trim() || prev.visitorName || 'Traveler',
      hasSeenOpening: true,
      audio: {
        ...prev.audio,
        audioUnlocked: enableAudio ? true : prev.audio.audioUnlocked,
        muted: !enableAudio,
      },
    }));
  }, []);

  const skipOpening = useCallback(() => {
    setSave((prev) => ({
      ...prev,
      hasSeenOpening: true,
    }));
  }, []);

  const updateAudio = useCallback((patch: Partial<AudioSettings>) => {
    setSave((prev) => ({
      ...prev,
      audio: {
        ...prev.audio,
        audioUnlocked: true,
        ...patch,
      },
    }));
  }, []);

  const setPosition = useCallback(
    (chapterIndex: number, sceneIndex: number, beatId: string) => {
      setSave((prev) => {
        const chapter = VISUAL_NOVEL_CHAPTERS[chapterIndex];
        const scene = chapter?.scenes[sceneIndex];
        const visitedScenes =
          scene && !prev.visitedScenes.includes(scene.id)
            ? [...prev.visitedScenes, scene.id]
            : prev.visitedScenes;

        return {
          ...prev,
          currentChapterIndex: chapterIndex,
          currentSceneIndex: sceneIndex,
          currentBeatId: beatId,
          visitedScenes,
        };
      });
    },
    []
  );

  const markChapterComplete = useCallback((chapterId: string, isFinalChapter: boolean) => {
    setSave((prev) => ({
      ...prev,
      completedChapters: prev.completedChapters.includes(chapterId)
        ? prev.completedChapters
        : [...prev.completedChapters, chapterId],
      journeyCompleted: prev.journeyCompleted || isFinalChapter,
    }));
  }, []);

  const markCharacterMet = useCallback((characterId: CharacterId) => {
    setSave((prev) =>
      prev.metCharacters.includes(characterId)
        ? prev
        : { ...prev, metCharacters: [...prev.metCharacters, characterId] }
    );
  }, []);

  const markArtifactInspected = useCallback((artifactId: string) => {
    setSave((prev) =>
      prev.inspectedArtifacts.includes(artifactId)
        ? prev
        : { ...prev, inspectedArtifacts: [...prev.inspectedArtifacts, artifactId] }
    );
  }, []);

  const resetJourney = useCallback(() => {
    soundEngine.stopVoice();
    setSave((prev) => ({
      ...DEFAULT_SAVE,
      visitorName: prev.visitorName,
      hasSeenOpening: true,
      audio: prev.audio,
    }));
  }, []);

  return {
    save,
    enterStory,
    skipOpening,
    updateAudio,
    setPosition,
    markChapterComplete,
    markCharacterMet,
    markArtifactInspected,
    resetJourney,
  };
}
