import type { AccentColor } from './patterns';

export interface MindNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  cluster: 'core' | 'foundations' | 'reframe' | 'chunking' | 'perspective' | 'meta' | 'nlp-future';
  color: AccentColor;
  shape: 'hexagon' | 'diamond' | 'venn' | 'split' | 'canopy' | 'bridge' | 'aperture' | 'vector' | 'prism' | 'scanner' | 'fracture' | 'crown' | 'loop' | 'enclave' | 'orbit';
  patternId?: string;
  sectionNum?: number;
  summary: string;
  formula?: string;
  futureModule?: boolean;
}

export interface MindEdge {
  from: string;
  to: string;
  dashed?: boolean;
}

export const MIND_MAP_NODES: MindNode[] = [
  {
    id: 'belief-core',
    label: 'BELIEF EQUATION',
    sublabel: '[A] means / causes [B]',
    x: 500,
    y: 360,
    cluster: 'core',
    color: 'cyan',
    shape: 'hexagon',
    sectionNum: 6,
    summary:
      'Every argument or belief links a premise [A] to a judgment or effect [B]. All 14 Frame-Craft Moves reshape this exact geometry.',
    formula: 'Premise [A]  ──( means / causes )──▶  Judgment [B]',
  },

  // FOUNDATIONS RING
  {
    id: 'map-territory',
    label: 'Map ≠ Reality',
    sublabel: 'Sec. 1 · Spotlight Switch',
    x: 170,
    y: 120,
    cluster: 'foundations',
    color: 'cyan',
    shape: 'orbit',
    sectionNum: 1,
    summary:
      'Words are mental maps, never raw reality. Swapping connectives (but / and / even though) and clause order steers the attention spotlight.',
    formula: 'Swap "but" → "even though" to lock the empowering clause in foreground.',
  },
  {
    id: 'three-frames',
    label: '3 Master Shifts',
    sublabel: 'Sec. 2 · Outcome / Feedback / As If',
    x: 350,
    y: 120,
    cluster: 'foundations',
    color: 'emerald',
    shape: 'vector',
    sectionNum: 2,
    summary:
      'The unifying target of every move: Problem → Outcome, Failure → Feedback, Impossibility → "As If."',
  },
  {
    id: 'values-causes',
    label: 'Values & 4 Causes',
    sublabel: 'Sec. 4 & 6 · Deep Drivers',
    x: 500,
    y: 195,
    cluster: 'foundations',
    color: 'gold',
    shape: 'diamond',
    sectionNum: 4,
    summary:
      'Values fuel motivation; criteria judge outcomes. Four invisible causes (Past Trigger, Present Constraint, Future Goal, Definition) hold every belief upright.',
  },
  {
    id: 'belief-cycle',
    label: 'The Belief Wheel',
    sublabel: 'Sec. 7 · 6 States & Chaining',
    x: 680,
    y: 120,
    cluster: 'foundations',
    color: 'emerald',
    shape: 'orbit',
    sectionNum: 7,
    summary:
      'Want → Open to Believe → Currently Believe → Open to Doubt → Personal Museum, anchored by calm Trust in the center.',
  },
  {
    id: 'thought-viruses',
    label: 'Thought Viruses',
    sublabel: 'Sec. 8 · Hidden Traps & Heat',
    x: 840,
    y: 120,
    cluster: 'meta',
    color: 'crimson',
    shape: 'enclave',
    sectionNum: 8,
    summary:
      'Rigid beliefs cut off from reality and armored by hidden presuppositions and circular loops. Immunized via Trojan X-Ray, Boomerang, and Outframe.',
  },

  // CLUSTER 1: CORE MOVES
  {
    id: 'p-intention',
    label: '1. Heart-Read',
    sublabel: 'Hidden Purpose',
    x: 135,
    y: 265,
    cluster: 'reframe',
    color: 'gold',
    shape: 'diamond',
    patternId: 'intention',
    sectionNum: 2,
    summary: 'Align with the positive motive hidden underneath a harsh objection.',
  },
  {
    id: 'p-redefining',
    label: '2. Word-Flip',
    sublabel: 'Overlapping Swap',
    x: 115,
    y: 375,
    cluster: 'reframe',
    color: 'cyan',
    shape: 'venn',
    patternId: 'redefining',
    sectionNum: 2,
    summary: 'Replace a loaded term with an overlapping word carrying a cleaner slant.',
  },
  {
    id: 'p-consequence',
    label: '3. Domino Cast',
    sublabel: 'Future Ripple [C]',
    x: 145,
    y: 490,
    cluster: 'reframe',
    color: 'emerald',
    shape: 'vector',
    patternId: 'consequence',
    sectionNum: 5,
    summary: 'Fast-forward a belief to reveal the chain reaction it creates next.',
  },

  // CLUSTER 2: ZOOM MATRIX (CHUNKING)
  {
    id: 'p-chunk-down',
    label: '4. Shatter',
    sublabel: 'Micro-Parts ↓',
    x: 270,
    y: 590,
    cluster: 'chunking',
    color: 'cyan',
    shape: 'split',
    patternId: 'chunk-down',
    sectionNum: 3,
    summary: 'Break broad blanket generalizations into small, concrete pieces.',
  },
  {
    id: 'p-chunk-up',
    label: '5. Ascend',
    sublabel: 'Parent Class ↑',
    x: 410,
    y: 635,
    cluster: 'chunking',
    color: 'violet',
    shape: 'canopy',
    patternId: 'chunk-up',
    sectionNum: 3,
    summary: 'Elevate a narrow objection into a broader category where the logic flips.',
  },
  {
    id: 'p-analogy',
    label: '6. Mirror Leap',
    sublabel: 'Parallel Bridge ↔',
    x: 560,
    y: 635,
    cluster: 'chunking',
    color: 'gold',
    shape: 'bridge',
    patternId: 'analogy',
    sectionNum: 3,
    summary: 'Sidestep defenses by mapping the exact claim onto an undeniable metaphor.',
  },

  // CLUSTER 3: PERSPECTIVE LENSES
  {
    id: 'p-frame-size',
    label: '7. Time-Zoom',
    sublabel: 'Aperture Scope',
    x: 705,
    y: 590,
    cluster: 'perspective',
    color: 'cyan',
    shape: 'aperture',
    patternId: 'change-frame-size',
    sectionNum: 2,
    summary: 'Zoom time, crowd size, or system scale wider or tighter.',
  },
  {
    id: 'p-another-outcome',
    label: '8. Scoreboard Swap',
    sublabel: 'Goal Pivot',
    x: 845,
    y: 515,
    cluster: 'perspective',
    color: 'emerald',
    shape: 'vector',
    patternId: 'another-outcome',
    sectionNum: 2,
    summary: 'Switch to a higher-leverage goal so the criticism loses relevance.',
  },
  {
    id: 'p-model-world',
    label: '9. Lens Shift',
    sublabel: 'Another Mind',
    x: 885,
    y: 405,
    cluster: 'perspective',
    color: 'violet',
    shape: 'prism',
    patternId: 'model-of-the-world',
    sectionNum: 2,
    summary: 'Evaluate the exact same fact through an expert, rival, or outsider lens.',
  },
  {
    id: 'p-reality-strategy',
    label: '10. Truth Audit',
    sublabel: 'Proof Check',
    x: 865,
    y: 295,
    cluster: 'perspective',
    color: 'gold',
    shape: 'scanner',
    patternId: 'reality-strategy',
    sectionNum: 4,
    summary: 'Inspect the sensory evidence and mental tests making a claim feel "real."',
  },

  // CLUSTER 4: META-LOGIC OVERRIDES
  {
    id: 'p-counter-example',
    label: '11. Rule-Breaker',
    sublabel: 'Exception Strike',
    x: 330,
    y: 455,
    cluster: 'meta',
    color: 'crimson',
    shape: 'fracture',
    patternId: 'counter-example',
    sectionNum: 6,
    summary: 'Shatter any "always" or "never" with one undeniable living exception.',
  },
  {
    id: 'p-hierarchy',
    label: '12. Trump Card',
    sublabel: 'Higher Value',
    x: 340,
    y: 265,
    cluster: 'meta',
    color: 'gold',
    shape: 'crown',
    patternId: 'hierarchy-of-criteria',
    sectionNum: 4,
    summary: 'Override resistance by appealing to a value they care about even more.',
  },
  {
    id: 'p-apply-self',
    label: '13. Boomerang',
    sublabel: 'Recursive Loop',
    x: 665,
    y: 455,
    cluster: 'meta',
    color: 'crimson',
    shape: 'loop',
    patternId: 'apply-to-self',
    sectionNum: 8,
    summary: 'Turn the exact rule of a statement back onto the statement itself.',
  },
  {
    id: 'p-meta-frame',
    label: '14. Outframe',
    sublabel: 'Outer Context',
    x: 675,
    y: 265,
    cluster: 'meta',
    color: 'violet',
    shape: 'enclave',
    patternId: 'meta-frame',
    sectionNum: 8,
    summary: 'Step outside the board and frame why they hold that belief in the first place.',
  },

  // PHASE 2 EXPANSION
  {
    id: 'nlp-expansion',
    label: 'MIND-CRAFT PHASE II',
    sublabel: 'Upcoming Mastery Track',
    x: 500,
    y: 720,
    cluster: 'nlp-future',
    color: 'violet',
    shape: 'orbit',
    futureModule: true,
    summary:
      'Upcoming expansion wing: Precision Questioning, Conversational Trance, Sensory Dials, Calibration Cues, and State Anchoring.',
  },
];

export const MIND_MAP_EDGES: MindEdge[] = [
  { from: 'belief-core', to: 'values-causes' },
  { from: 'values-causes', to: 'three-frames' },
  { from: 'three-frames', to: 'map-territory' },
  { from: 'values-causes', to: 'belief-cycle' },
  { from: 'belief-cycle', to: 'thought-viruses' },
  { from: 'belief-core', to: 'p-hierarchy' },
  { from: 'belief-core', to: 'p-counter-example' },
  { from: 'belief-core', to: 'p-apply-self' },
  { from: 'belief-core', to: 'p-meta-frame' },
  { from: 'belief-core', to: 'p-intention' },
  { from: 'belief-core', to: 'p-redefining' },
  { from: 'belief-core', to: 'p-consequence' },
  { from: 'belief-core', to: 'p-chunk-down' },
  { from: 'belief-core', to: 'p-chunk-up' },
  { from: 'belief-core', to: 'p-analogy' },
  { from: 'belief-core', to: 'p-frame-size' },
  { from: 'belief-core', to: 'p-another-outcome' },
  { from: 'belief-core', to: 'p-model-world' },
  { from: 'belief-core', to: 'p-reality-strategy' },
  { from: 'p-intention', to: 'three-frames', dashed: true },
  { from: 'p-redefining', to: 'map-territory', dashed: true },
  { from: 'p-hierarchy', to: 'values-causes', dashed: true },
  { from: 'p-counter-example', to: 'p-hierarchy', dashed: true },
  { from: 'p-apply-self', to: 'thought-viruses', dashed: true },
  { from: 'p-meta-frame', to: 'thought-viruses', dashed: true },
  { from: 'p-chunk-down', to: 'p-chunk-up', dashed: true },
  { from: 'p-chunk-up', to: 'p-analogy', dashed: true },
  { from: 'p-chunk-up', to: 'nlp-expansion', dashed: true },
  { from: 'p-analogy', to: 'nlp-expansion', dashed: true },
];
