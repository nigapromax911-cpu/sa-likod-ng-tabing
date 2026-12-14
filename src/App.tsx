/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { OpeningCurtain } from './components/OpeningCurtain';
import { VisualNovelStage } from './components/VisualNovelStage';
import { useVisualNovelSave } from './hooks/useVisualNovelSave';

export default function App() {
  const {
    save,
    enterStory,
    skipOpening,
    updateAudio,
    setPosition,
    markChapterComplete,
    markCharacterMet,
    markArtifactInspected,
    resetJourney,
  } = useVisualNovelSave();

  if (!save.hasSeenOpening) {
    return (
      <OpeningCurtain
        initialName={save.visitorName}
        onEnter={enterStory}
        onSkip={skipOpening}
      />
    );
  }

  return (
    <VisualNovelStage
      save={save}
      onUpdateAudio={updateAudio}
      onSetPosition={setPosition}
      onMarkChapterComplete={markChapterComplete}
      onMarkCharacterMet={markCharacterMet}
      onMarkArtifactInspected={markArtifactInspected}
      onResetJourney={resetJourney}
    />
  );
}
