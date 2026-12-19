import { SECTIONS_PART_1 } from './curriculumPart1';
import { SECTIONS_PART_2 } from './curriculumPart2';
import type { GameSection, GameStage } from './curriculumTypes';

export type { GameSection, GameStage, LessonStep } from './curriculumTypes';

export const GAME_SECTIONS: GameSection[] = [...SECTIONS_PART_1, ...SECTIONS_PART_2];

export const ALL_STAGES: GameStage[] = GAME_SECTIONS.flatMap((s) => s.stages);

export const STAGE_MAP: Record<string, GameStage> = Object.fromEntries(
  ALL_STAGES.map((st) => [st.id, st])
);
