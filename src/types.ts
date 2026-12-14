export type CharacterId =
  | 'bonifacio'
  | 'gregoria'
  | 'jacinto'
  | 'arellano'
  | 'diwa'
  | 'plata'
  | 'archivist'
  | 'narrator';

export type CharacterExpression =
  | 'resolute'
  | 'reflective'
  | 'urgent'
  | 'somber'
  | 'poised'
  | 'scholarly';

export type TransitionStyle =
  | 'curtain'
  | 'fadeBlack'
  | 'crossfade'
  | 'zoomReveal'
  | 'flashback'
  | 'pageTurn'
  | 'slowDissolve';

export type EnvironmentEffect = 'candle' | 'rain' | 'dust' | 'mist' | 'smoke' | 'none';

export type AmbientSoundType = 'none' | 'rain' | 'wind' | 'night' | 'printshop';

export type SfxCue =
  | 'curtainMove'
  | 'pageTurn'
  | 'chestUnlock'
  | 'chestClose'
  | 'choiceHover'
  | 'choiceSelect'
  | 'dramaticStinger'
  | 'quillScratch'
  | 'pressStamp'
  | 'bellToll'
  | 'footsteps'
  | 'doorCreak'
  | 'flashbackShimmer'
  | 'windGust';

export type HistoricalBasisLabel =
  | 'Verified Historical Context'
  | 'Authentic Historical Writing'
  | 'Dramatized Reconstruction (Not a Verbatim Quote)'
  | 'Historiographical Debate';

export interface CharacterBio {
  id: CharacterId;
  name: string;
  title: string;
  era: string;
  portraitUrl?: string;
  silhouetteLabel: string;
  accentHex: string;
  background: string;
  personality: string;
  relationships: string;
  contribution: string;
  events: string[];
}

export interface HistoricalArtifact {
  id: string;
  title: string;
  year: string;
  provenanceClass:
    | 'Original Historical Material'
    | 'Archival Reproduction'
    | 'Artistic Reconstruction';
  category: 'Document' | 'Newspaper' | 'Symbol' | 'Map' | 'Photograph' | 'Personal Item';
  previewImageUrl?: string;
  excerptTitle?: string;
  authenticExcerpt?: string;
  description: string;
  significance: string;
  sourceNote: string;
}

export interface DialogueChoice {
  id: string;
  label: string;
  nextBeatId: string;
}

export interface DialogueBeat {
  id: string;
  speakerId: CharacterId;
  speakerName: string;
  speakerRole: string;
  expression: CharacterExpression;
  position: 'left' | 'right' | 'center' | 'narrator';
  text: string;
  voiceStyle: string;
  historicalBasis: HistoricalBasisLabel;
  sourceNote: string;
  sfx?: SfxCue;
  revealCharacterIntro?: CharacterId;
  inspectArtifactId?: string;
  choices?: DialogueChoice[];
  nextBeatId?: string;
}

export interface VisualNovelScene {
  id: string;
  title: string;
  locationLabel: string;
  dateLabel: string;
  backgroundUrl: string;
  transition: TransitionStyle;
  environment: EnvironmentEffect;
  ambientSound: AmbientSoundType;
  isFlashback?: boolean;
  splashHeading?: string;
  splashSubheading?: string;
  beats: Record<string, DialogueBeat>;
  startBeatId: string;
}

export interface VisualNovelChapter {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  era: string;
  splashBackgroundUrl: string;
  splashTransition: TransitionStyle;
  splashEpigraph: string;
  accentColor: string;
  scenes: VisualNovelScene[];
  chestTitle: string;
  chestDescription: string;
  chestArtifactIds: string[];
}

export interface ArchiveSourceLink {
  id: string;
  institution: string;
  title: string;
  materialType:
    | 'Original Historical Material'
    | 'Archival Reproduction'
    | 'Scholarly Reference';
  description: string;
  url: string;
}

export interface AudioSettings {
  audioUnlocked: boolean;
  muted: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  sfxEnabled: boolean;
  sfxVolume: number;
  voiceEnabled: boolean;
}

export interface VisualNovelSaveState {
  visitorName: string;
  hasSeenOpening: boolean;
  currentChapterIndex: number;
  currentSceneIndex: number;
  currentBeatId: string;
  completedChapters: string[];
  visitedScenes: string[];
  inspectedArtifacts: string[];
  metCharacters: CharacterId[];
  journeyCompleted: boolean;
  audio: AudioSettings;
}
