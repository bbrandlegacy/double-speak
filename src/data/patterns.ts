export type AccentColor = 'cyan' | 'violet' | 'gold' | 'emerald' | 'crimson';

export type PatternGroup = 'core-reframe' | 'chunking' | 'perspective' | 'meta-logic';

export interface FrameMove {
  id: string;
  number: number;
  name: string;        // Upgraded indicative Mind-Craft name (e.g. "Boomerang")
  shortName: string;   // Compact label
  subtitle: string;    // Functional descriptor (e.g. "Self-Reference Loop")
  section: number;
  group: PatternGroup;
  color: AccentColor;
  shapeLabel: string;
  geometricOp: string;
  tagline: string;
  definition: string;
  keyQuestion: string;
  corePrinciple?: string;
  exampleClaim: string;
  exampleReframe: string;
  debateClaim: string;
  debateReframe: string;
  formulaTemplate: string;
}

export const FRAME_MOVES: FrameMove[] = [
  {
    id: 'intention',
    number: 1,
    name: 'Heart-Read',
    shortName: 'Heart-Read',
    subtitle: 'Align With Hidden Purpose',
    section: 2,
    group: 'core-reframe',
    color: 'gold',
    shapeLabel: 'Core Diamond',
    geometricOp: 'Extracts the glowing positive motive hidden behind [A → B]',
    tagline: 'Align with the purpose behind the objection, not the surface attack.',
    definition:
      'Redirect attention to the deeper positive intention (safety, fairness, clarity, respect) driving a harsh objection or belief so defensiveness melts immediately.',
    keyQuestion: 'What noble purpose is this person trying to protect underneath their attack?',
    corePrinciple:
      'Every stubborn stance is trying to protect something valuable. When you honor the motive first, the armor drops.',
    exampleClaim: 'I’ve held this belief for so long that changing it will be impossible.',
    exampleReframe:
      'I respect how much you value being honest and realistic with yourself — let’s look realistically at the fastest way to update it.',
    debateClaim: 'This proposal is way too expensive.',
    debateReframe:
      'I hear how important it is to you that every dollar delivers clear, measurable return.',
    formulaTemplate: 'I respect that your real goal here is [positive purpose] — and because of that, [new direction].',
  },
  {
    id: 'redefining',
    number: 2,
    name: 'Word-Flip',
    shortName: 'Word-Flip',
    subtitle: 'Swap Loaded Meaning',
    section: 2,
    group: 'core-reframe',
    color: 'cyan',
    shapeLabel: 'Overlapping Venn',
    geometricOp: 'Replaces a loaded term in [A] or [B] with an overlapping word carrying a sharper implication',
    tagline: 'Change one word, tilt the entire emotional landscape.',
    definition:
      'Replace a single heavy or negative label with a closely overlapping word that describes the same reality while triggering completely different implications and choices.',
    keyQuestion: 'What word describes the exact same reality yet puts a stronger, cleaner slant on it?',
    exampleClaim: 'I’m afraid this option is too expensive.',
    exampleReframe:
      'Is it that you think it’s overpriced, or are you thinking carefully about cash-flow timing this quarter?',
    debateClaim: 'You’re being stubborn and refusing to compromise.',
    debateReframe:
      'I’m being firm about core quality standards so we don’t ship something fragile.',
    formulaTemplate: 'It isn’t [loaded word] — it’s actually [redefined term], which opens up [new implication].',
  },
  {
    id: 'consequence',
    number: 3,
    name: 'Domino Cast',
    shortName: 'Domino Cast',
    subtitle: 'Project Future Effects',
    section: 5,
    group: 'core-reframe',
    color: 'emerald',
    shapeLabel: 'Forward Vector',
    geometricOp: 'Extends [A → B] forward into an unexamined future effect [C]',
    tagline: 'Fast-forward their belief until its own ripple flips the argument.',
    definition:
      'Direct attention to the unavoidable future effect of holding a belief or acting on an objection — showing how it either sabotages or accelerates what they truly want.',
    keyQuestion: 'If you keep holding this belief, what surprising consequence happens next?',
    corePrinciple:
      'No idea lives in a vacuum — its true worth is revealed by the chain reaction it creates next.',
    exampleClaim: 'I feel like a coward whenever I hesitate under pressure.',
    exampleReframe:
      'That hesitation stops you from rushing blindly — over time, it makes you far more deliberate and strategic.',
    debateClaim: 'We shouldn’t launch until every single edge case is 100% spotless.',
    debateReframe:
      'Waiting for perfection guarantees competitors learn from real users months before we collect a single piece of feedback.',
    formulaTemplate: 'Holding onto [belief] directly triggers [consequence C], which [helps/hurts] what you actually want.',
  },
  {
    id: 'chunk-down',
    number: 4,
    name: 'Shatter',
    shortName: 'Shatter',
    subtitle: 'Fracture Into Micro-Parts',
    section: 3,
    group: 'chunking',
    color: 'cyan',
    shapeLabel: 'Fractal Split',
    geometricOp: 'Breaks a sweeping block [A] or [B] into concrete micro-parts [a1, a2, a3]',
    tagline: 'Break broad blanket claims into tiny pieces until the generalization falls apart.',
    definition:
      'Zoom down from an overwhelming label or sweeping criticism into its exact smaller components or steps so it shifts from a verdict into a solvable puzzle.',
    keyQuestion: 'If we break this sweeping label into its actual moving parts, which tiny piece is actually true?',
    exampleClaim: 'I’m just bad at learning complex subjects.',
    exampleReframe:
      'Learning has four parts: taking notes, visualizing, practicing, and recalling. Which one tiny step trips you up?',
    debateClaim: 'This car is way too expensive.',
    debateReframe:
      'The tires, glass, and cabin cost the same as any car — it’s specifically the reinforced braking and safety engineering you’re paying for.',
    formulaTemplate: 'If we split [broad claim] into [piece 1], [piece 2], and [piece 3], which exact piece are we talking about?',
  },
  {
    id: 'chunk-up',
    number: 5,
    name: 'Ascend',
    shortName: 'Ascend',
    subtitle: 'Elevate to Parent Class',
    section: 3,
    group: 'chunking',
    color: 'violet',
    shapeLabel: 'Parent Canopy',
    geometricOp: 'Lifts [A] or [B] upward into a larger abstract parent category',
    tagline: 'Zoom up to a bigger category where the narrow rule breaks down.',
    definition:
      'Lift a specific objection or label up into a broader classification where a much healthier, wider principle governs the outcome.',
    keyQuestion: 'What larger category does this belong to where the whole equation changes?',
    exampleClaim: 'Our campaign completely failed.',
    exampleReframe:
      'Every bold campaign is a market experiment — this just bought us priceless feedback before scaling.',
    debateClaim: 'We’re spending too much time debating this design.',
    debateReframe:
      'Rigorous stress-testing is how high-trust teams prevent costly mistakes downstream.',
    formulaTemplate: 'Stepping up a level, [term] is really a form of [broader category], and [broader principle].',
  },
  {
    id: 'analogy',
    number: 6,
    name: 'Mirror Leap',
    shortName: 'Mirror Leap',
    subtitle: 'Lateral Metaphor Bridge',
    section: 3,
    group: 'chunking',
    color: 'gold',
    shapeLabel: 'Lateral Bridge',
    geometricOp: 'Mirrors [A → B] sideways onto an undeniable parallel domain [A′ → B′]',
    tagline: 'Bypass defensive logic with a vivid sideways metaphor.',
    definition:
      'Map the exact structure of an argument onto a familiar story or domain outside the debate so the listener immediately feels the flaw or insight themselves.',
    keyQuestion: 'What vivid parallel situation has this exact shape but an obvious, different conclusion?',
    exampleClaim: 'I’ve held this habit for ten years, so it’ll take forever to change.',
    exampleReframe:
      'A habit is like software code — how fast you rewrite it has nothing to do with how old the file is, only whether you know the language.',
    debateClaim: 'Focusing on past failures keeps us safe.',
    debateReframe:
      'You can drive quite safely staring only in the rearview mirror — as long as the road ahead never curves.',
    formulaTemplate: '[Claim] is just like [vivid parallel] — and in that situation, [clear twist].',
  },
  {
    id: 'change-frame-size',
    number: 7,
    name: 'Time-Zoom',
    shortName: 'Time-Zoom',
    subtitle: 'Expand or Contract Scope',
    section: 2,
    group: 'perspective',
    color: 'cyan',
    shapeLabel: 'Zoom Aperture',
    geometricOp: 'Widens or narrows the time, crowd size, or system boundary around [A → B]',
    tagline: 'Zoom the camera out across years or crowds — or lock onto one tiny moment.',
    definition:
      'Re-evaluate a statement by changing the timeframe (minutes vs. decades), headcount (one person vs. everyone), or zoom lens until its meaning completely shifts.',
    keyQuestion: 'How does this look 10 years from now, if everyone did it, or zoomed into just today?',
    exampleClaim: 'Losing this deal is devastating.',
    exampleReframe:
      'Five years from now, when you’re running fifty stronger accounts, this week will barely be a footnote.',
    debateClaim: 'Skipping tests today saves us two hours this afternoon.',
    debateReframe:
      'If every engineer skipped tests every sprint for a year, we’d spend months firefighting outages.',
    formulaTemplate: 'Viewed across [longer/shorter timeframe or larger/smaller group], [claim] immediately becomes [new meaning].',
  },
  {
    id: 'another-outcome',
    number: 8,
    name: 'Scoreboard Swap',
    shortName: 'Scoreboard',
    subtitle: 'Pivot to a Better Goal',
    section: 2,
    group: 'perspective',
    color: 'emerald',
    shapeLabel: 'Vector Pivot',
    geometricOp: 'Deflects the target vector off the old scoreboard onto a higher-leverage outcome',
    tagline: 'Change what game is being played so their objection becomes irrelevant.',
    definition:
      'Shift attention away from the goal implied by a criticism onto a more meaningful outcome where the exact same situation counts as progress.',
    keyQuestion: 'What bigger or smarter goal actually matters here instead of the one they assumed?',
    exampleClaim: 'I stumbled on that practice round — I messed it up.',
    exampleReframe:
      'The point of practice isn’t looking flawless on rep one — it’s exposing blind spots safely before game day.',
    debateClaim: 'This approach won’t win over every single skeptic on day one.',
    debateReframe:
      'The real goal isn’t instant unanimous applause — it’s building undeniable proof with our first ten champions.',
    formulaTemplate: 'The real game isn’t [old implied goal] — what actually wins is [new outcome].',
  },
  {
    id: 'model-of-the-world',
    number: 9,
    name: 'Lens Shift',
    shortName: 'Lens Shift',
    subtitle: 'Step Into Another Map',
    section: 2,
    group: 'perspective',
    color: 'violet',
    shapeLabel: 'Tri-Lens Prism',
    geometricOp: 'Views [A → B] through a different observer position, profession, or worldview',
    tagline: 'Show that their certainty is only one lens — not reality itself.',
    definition:
      'Re-evaluate the exact same event through another person’s shoes, an outside expert’s framework, or a different cultural worldview to instantly widen choices.',
    keyQuestion: 'How would a strategist, scientist, rival, or mentor interpret this exact same fact?',
    corePrinciple:
      'No single mental map owns reality — the sharpest minds carry the widest library of lenses.',
    exampleClaim: 'All this disagreement is tearing the team apart.',
    exampleReframe:
      'A scientist would call this peer review — sharp friction is how strong ideas survive contact with reality.',
    debateClaim: 'Everyone knows you can’t launch without massive funding.',
    debateReframe:
      'Bootstrapped founders see tight constraints as their unfair advantage — it forces laser focus on what customers actually pay for.',
    formulaTemplate: 'Through the lens of [different role/perspective], [claim] actually signals [new insight].',
  },
  {
    id: 'reality-strategy',
    number: 10,
    name: 'Truth Audit',
    shortName: 'Truth Audit',
    subtitle: 'Inspect Internal Proof',
    section: 4,
    group: 'perspective',
    color: 'gold',
    shapeLabel: 'Sensory Scanner',
    geometricOp: 'Probes the sensory tests (images, voices, feelings) used to treat [A → B] as "real"',
    tagline: 'Expose how they decided it’s "true" inside their own head.',
    definition:
      'Gently question the exact mental pictures, internal narration, or sensory evidence someone used to build certainty — revealing that their "fact" is just an editable assumption.',
    keyQuestion: 'How specifically do you know that’s true — what are you seeing, hearing, or measuring?',
    exampleClaim: 'Everyone in that room thought my pitch fell flat.',
    exampleReframe:
      'How specifically do you know that — did anyone say so aloud, or are you replaying an imagined worst-case movie in your head?',
    debateClaim: 'The market will never trust a newcomer.',
    debateReframe:
      'What concrete evidence are you looking at — actual customer interviews from this month, or a hunch from three years ago?',
    formulaTemplate: 'How specifically do you know [claim] is true — what concrete evidence are you seeing or hearing right now?',
  },
  {
    id: 'counter-example',
    number: 11,
    name: 'Rule-Breaker',
    shortName: 'Rule-Breaker',
    subtitle: 'Shatter With an Exception',
    section: 6,
    group: 'meta-logic',
    color: 'crimson',
    shapeLabel: 'Link Fracture',
    geometricOp: 'Snaps the universal link A ──✕──▶ B with an undeniable exception (A without B, or B without A)',
    tagline: 'One living exception collapses every "always," "never," and "impossible."',
    definition:
      'Introduce a concrete example that violates the claimed rule — either showing A happening without B, or B happening without A.',
    keyQuestion: 'When has A happened WITHOUT B — or when has B happened WITHOUT A?',
    exampleClaim: 'If you don’t work 80-hour weeks, you can’t build something extraordinary.',
    exampleReframe:
      'Plenty of 80-hour teams burn out and fail, while focused small teams working smart hours ship category-defining products.',
    debateClaim: 'You can never trust someone who made a mistake twice.',
    debateReframe:
      'Every world-class surgeon, pilot, and founder stumbled more than once while mastering their craft.',
    formulaTemplate: 'Haven’t there been clear cases where [A] happened without [B] — like [concrete exception]?',
  },
  {
    id: 'hierarchy-of-criteria',
    number: 12,
    name: 'Trump Card',
    shortName: 'Trump Card',
    subtitle: 'Override With Higher Value',
    section: 4,
    group: 'meta-logic',
    color: 'gold',
    shapeLabel: 'Override Crown',
    geometricOp: 'Stacks a higher-priority value tier directly above [A → B] to override it',
    tagline: 'Honor their value, then drop a value they care about even more.',
    definition:
      'Re-evaluate an objection against a deeper criterion that sits higher on the listener’s priority ladder, naturally overriding lower-level resistance.',
    keyQuestion: 'What principle matters even MORE to them than the objection they just raised?',
    exampleClaim: 'I don’t have time to train consistently and it’s uncomfortable.',
    exampleReframe:
      'Being strong, energized, and present for the people who count on you matters far more than 30 minutes of comfort.',
    debateClaim: 'Upgrading our security workflow adds ten seconds to every login.',
    debateReframe:
      'Protecting customer trust and preventing a catastrophic breach is infinitely more important than ten seconds of convenience.',
    formulaTemplate: 'Isn’t [higher value] far more important than [lower concern in their claim]?',
  },
  {
    id: 'apply-to-self',
    number: 13,
    name: 'Boomerang',
    shortName: 'Boomerang',
    subtitle: 'Turn the Rule on Itself',
    section: 8,
    group: 'meta-logic',
    color: 'crimson',
    shapeLabel: 'Recursive Loop',
    geometricOp: 'Loops the exact rule or criterion of [A → B] right back onto the statement itself',
    tagline: 'Turn their weapon straight back onto their own sentence.',
    definition:
      'Apply the exact generalization, judgment, or rule inside someone’s statement directly back onto the statement itself — exposing circular traps and double standards in one stroke.',
    keyQuestion: 'What happens if we apply the exact rule of your sentence back onto your own sentence?',
    exampleClaim: 'You can never trust words.',
    exampleReframe: 'If you can never trust words, I guess we shouldn’t trust what you just said either.',
    debateClaim: 'It’s wrong to make generalizations about people.',
    debateReframe: 'Are you completely sure it isn’t wrong to make *that* generalization?',
    formulaTemplate: 'If [their rule] is true, then doesn’t [their own statement] fail its own test?',
  },
  {
    id: 'meta-frame',
    number: 14,
    name: 'Outframe',
    shortName: 'Outframe',
    subtitle: 'Frame Why They Hold It',
    section: 8,
    group: 'meta-logic',
    color: 'violet',
    shapeLabel: 'Outer Enclave',
    geometricOp: 'Wraps an outer frame box [Belief ABOUT (A → B)] completely around their claim',
    tagline: 'Step above the chessboard and explain *why* they see it that way.',
    definition:
      'Establish a calm, higher-level perspective *about* the belief itself — naming its origin, hidden assumption, or stage of growth — so you command the entire context.',
    keyQuestion: 'What higher-level truth *about* why they hold this belief reframes the whole conversation?',
    exampleClaim: 'You have to be ruthless to survive.',
    exampleReframe:
      'That mindset usually comes from old zero-sum environments that hadn’t yet seen how reputation and high-trust alliances compound over time.',
    debateClaim: 'You’re just trying to spin me with clever wording.',
    debateReframe:
      'It’s totally smart to stay alert when someone offers a new angle — that’s just your critical filter checking whether the idea holds real weight.',
    formulaTemplate: 'It makes sense that you’d see it that way when [higher context], and once you zoom above that, [wider truth].',
  },
];

// Keep aliases for backward compatibility across components
export const SLEIGHT_PATTERNS = FRAME_MOVES;
export const PATTERN_MAP: Record<string, FrameMove> = Object.fromEntries(
  FRAME_MOVES.map((m) => [m.id, m])
);

export const ACCENT_STYLES: Record<
  AccentColor,
  {
    text: string;
    border: string;
    bg: string;
    glow: string;
    hex: string;
    badge: string;
  }
> = {
  cyan: {
    text: 'text-indigo-700 dark:text-indigo-300',
    border: 'border-indigo-300 dark:border-indigo-400/45',
    bg: 'bg-indigo-50/90 dark:bg-indigo-500/12',
    glow: 'glow-cyan',
    hex: '#4F46E5',
    badge:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-200 dark:border-indigo-400/35',
  },
  violet: {
    text: 'text-violet-700 dark:text-violet-300',
    border: 'border-violet-300 dark:border-violet-400/45',
    bg: 'bg-violet-50/90 dark:bg-violet-500/12',
    glow: 'glow-violet',
    hex: '#7C3AED',
    badge:
      'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-200 dark:border-violet-400/35',
  },
  gold: {
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-300 dark:border-amber-400/45',
    bg: 'bg-amber-50/90 dark:bg-amber-500/12',
    glow: 'glow-gold',
    hex: '#D97706',
    badge:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-400/35',
  },
  emerald: {
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-300 dark:border-emerald-400/45',
    bg: 'bg-emerald-50/90 dark:bg-emerald-500/12',
    glow: 'glow-emerald',
    hex: '#059669',
    badge:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-400/35',
  },
  crimson: {
    text: 'text-rose-700 dark:text-rose-300',
    border: 'border-rose-300 dark:border-rose-400/45',
    bg: 'bg-rose-50/90 dark:bg-rose-500/12',
    glow: 'glow-crimson',
    hex: '#E11D48',
    badge:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-400/35',
  },
};
