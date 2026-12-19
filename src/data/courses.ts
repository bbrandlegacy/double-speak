import type { CoursePack, GameSection, GameStage } from '../types/game';
import { COURSE_1_PART_1 } from './course1Part1';
import { COURSE_1_PART_2 } from './course1Part2';

export const GAME_SECTIONS: GameSection[] = [...COURSE_1_PART_1, ...COURSE_1_PART_2];

export const ALL_STAGES: GameStage[] = GAME_SECTIONS.flatMap((section) => section.stages);

export const STAGE_MAP: Record<string, GameStage> = Object.fromEntries(
  ALL_STAGES.map((stage) => [stage.id, stage])
);

export const COURSES: CoursePack[] = [
  {
    id: 'frame-craft',
    title: 'Frame-Craft',
    subtitle: '14 Tactical Moves to Turn Heat, Criticism & Self-Doubt Into Calm Clarity',
    badge: 'Flagship Campaign · 10 Sections',
    status: 'live',
    sections: GAME_SECTIONS,
  },
  {
    id: 'nlp-mastery',
    title: 'Precision & Influence Architecture',
    subtitle: 'Deep Questioning, Artful Framing, Sensory Coding & State Engineering',
    badge: 'Expansion Track · Coming Soon',
    status: 'coming-soon',
    sections: [],
    previewTopics: [
      'Meta Model Precision — Spot deletions, distortions & generalizations in 1 second',
      'Milton Model Hypnotic Frames — Pace resistance cleanly and unlock creative trance states',
      'Submodality Engineering — Rewire how inner movies, volume & emotional weight feel live',
      'Anchoring & Timeline Design — Install rapid composure cues and future-pace peak performance',
      'Perceptual Calibration — Read micro-shifts in voice tempo, breathing & congruence',
    ],
  },
];
