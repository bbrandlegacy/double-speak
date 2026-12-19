export type AccentColor = 'indigo' | 'violet' | 'gold' | 'emerald' | 'rose';

export type QuadrantId = 'soften' | 'zoom' | 'perspective' | 'test';

export type AppTab = 'learn' | 'forge' | 'atlas' | 'crucible' | 'profile';

export interface QuadrantMeta {
  id: QuadrantId;
  title: string;
  tagline: string;
  plainSummary: string;
  color: AccentColor;
  moveIds: string[];
}

export interface FrameMove {
  id: string;
  number: number;
  name: string;
  shortName: string;
  subtitle: string;
  quadrant: QuadrantId;
  section: number;
  color: AccentColor;
  shapeLabel: string;
  geometricOp: string;
  plainMeaning: string;
  whenToUse: string;
  keyQuestion: string;
  exampleClaim: string;
  exampleReframe: string;
  debateClaim: string;
  debateReframe: string;
  formulaTemplate: string;
}

export interface ConceptStep {
  type: 'concept';
  badge: string;
  title: string;
  body: string;
  deepDive: string;
  keyPoints?: string[];
  patternId?: string;
  compare?: {
    beforeLabel: string;
    beforeText: string;
    afterLabel: string;
    afterText: string;
  };
}

export interface SwapStep {
  type: 'swap';
  badge: string;
  prompt: string;
  clauseFirst: string;
  clauseSecond: string;
  allowFlip?: boolean;
  targetConnective: 'even though' | 'and';
  explanations: {
    but: string;
    and: string;
    'even though': string;
  };
}

export interface DialStepOption {
  word: string;
  tag: string;
  slant: 'negative' | 'neutral' | 'positive';
  note: string;
}

export interface DialStep {
  type: 'dial';
  badge: string;
  prompt: string;
  sentencePrefix: string;
  sentenceSuffix: string;
  targetIndex: number;
  options: DialStepOption[];
}

export interface ChoiceStepOption {
  id: string;
  text: string;
  tag?: string;
  correct: boolean;
  feedback: string;
}

export interface ChoiceStep {
  type: 'choice';
  badge: string;
  incomingQuote?: string;
  prompt: string;
  patternId?: string;
  options: ChoiceStepOption[];
}

export interface BuildStep {
  type: 'build';
  badge: string;
  incomingQuote: string;
  prompt: string;
  patternId?: string;
  correctSequence: string[];
  distractorChips: string[];
  successNote: string;
}

export interface DissectHotspot {
  id: 'partA' | 'connector' | 'partB';
  label: string;
  correct: boolean;
  feedback: string;
}

export interface DissectStep {
  type: 'dissect';
  badge: string;
  prompt: string;
  partA: string;
  connector: string;
  partB: string;
  patternId?: string;
  hotspots: DissectHotspot[];
}

export interface RepunctuateOption {
  id: string;
  text: string;
  correct: boolean;
  feedback: string;
}

export interface RepunctuateStep {
  type: 'repunctuate';
  badge: string;
  prompt: string;
  cycleA: string;
  cycleB: string;
  speakerAQuote: string;
  speakerBQuote: string;
  options: RepunctuateOption[];
}

export type LessonStep =
  | ConceptStep
  | SwapStep
  | DialStep
  | ChoiceStep
  | BuildStep
  | DissectStep
  | RepunctuateStep;

export interface GameStage {
  id: string;
  sectionId: number;
  order: number;
  title: string;
  subtitle: string;
  xpReward: number;
  kind: 'lesson' | 'practice' | 'boss';
  patternIds: string[];
  estimatedMinutes?: number;
  steps: LessonStep[];
}

export interface GameSection {
  id: number;
  title: string;
  subtitle: string;
  color: AccentColor;
  description: string;
  stages: GameStage[];
}

export interface CoursePack {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  status: 'live' | 'coming-soon';
  sections: GameSection[];
  previewTopics?: string[];
}

export interface ForgeSwappableSlot {
  label: string;
  negative: string;
  neutral: string;
  positive: string;
}

export interface ForgeLogicalLevel {
  level: string;
  floor?: number;
  label: string;
  reframe: string;
}

export interface ForgeScenario {
  id: string;
  category: string;
  title: string;
  beliefType: 'complex-equivalence' | 'cause-effect';
  partA: string;
  connector: string;
  partB: string;
  clausePair: {
    first: string;
    second: string;
  };
  swappableSlots: ForgeSwappableSlot[];
  logicalLevels: ForgeLogicalLevel[];
  chunking: {
    up: string;
    down: string;
    sideways: string;
  };
  patternReframes: Record<string, string>;
}

export interface ReflexDrill {
  id: string;
  incomingStatement: string;
  reframeResponse: string;
  correctPatternId: string;
  distractorPatternIds: string[];
  explanation: string;
  contextTag?: string;
}

export interface BossMoveOption {
  id: string;
  patternId: string;
  text: string;
  damage: number;
  effectiveness: 'critical' | 'solid' | 'weak';
  feedback: string;
}

export interface BossRound {
  id: string;
  bossLine: string;
  hiddenTrap: string;
  options: BossMoveOption[];
}

export interface BossEncounter {
  id: string;
  name: string;
  title: string;
  tagline: string;
  color: AccentColor;
  maxHp: number;
  xpReward: number;
  unlockRequirement?: string;
  isLiveSparring?: boolean;
  rounds: BossRound[];
}

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  avatarId: string;
  createdAt?: string;
}

export interface PlayerState {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  soundEnabled: boolean;
  onboardingCompleted: boolean;
  activeCourseId: string;
  completedStages: string[];
  stageCheckpoints: Record<string, number>;
  moveMastery: Record<string, number>;
  reviewQueue: string[];
  bossesDefeated: string[];
  totalCorrect: number;
  totalAnswered: number;
}

export interface LeaderboardEntry {
  id: string;
  displayName: string;
  avatarId: string;
  xp: number;
  streakDays: number;
  stagesCount: number;
  isCurrentUser?: boolean;
}

export interface CustomReframe {
  id: string;
  belief: string;
  patternId: string;
  reframe: string;
  notes?: string;
  createdAt: string;
}

export interface ProxmoxSparReply {
  jobId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'fallback';
  adversaryReply?: string;
  detectedMove?: string;
  frameScore?: number;
  coachingTip?: string;
  source?: 'proxmox' | 'local-engine';
}

export interface RankInfo {
  title: string;
  tier: number;
  minXp: number;
  nextXp: number | null;
  color: AccentColor;
  badge: string;
}
