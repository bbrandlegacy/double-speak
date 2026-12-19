import type { AccentColor } from './patterns';

export type LessonStep =
  | {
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
  | {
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
  | {
      type: 'dial';
      badge: string;
      prompt: string;
      sentencePrefix: string;
      sentenceSuffix: string;
      targetIndex: number;
      options: Array<{
        word: string;
        tag: string;
        slant: 'negative' | 'neutral' | 'positive';
        note: string;
      }>;
    }
  | {
      type: 'choice';
      badge: string;
      incomingQuote?: string;
      prompt: string;
      patternId?: string;
      options: Array<{
        id: string;
        text: string;
        tag?: string;
        correct: boolean;
        feedback: string;
      }>;
    }
  | {
      type: 'build';
      badge: string;
      incomingQuote: string;
      prompt: string;
      patternId?: string;
      correctSequence: string[];
      distractorChips: string[];
      successNote: string;
    };

export interface GameStage {
  id: string;
  sectionNumber: number;
  stageIndex: number;
  kind: 'lesson' | 'practice' | 'boss';
  title: string;
  subtitle: string;
  xpReward: number;
  movesPracticed: string[];
  steps: LessonStep[];
}

export interface GameSection {
  number: number;
  id: string;
  title: string;
  subtitle: string;
  color: AccentColor;
  stages: GameStage[];
}
