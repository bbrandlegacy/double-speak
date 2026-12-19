import type { FrameMove, QuadrantMeta } from '../types/game';

export const QUADRANTS: QuadrantMeta[] = [
  {
    id: 'soften',
    title: 'Soften & Redirect',
    tagline: 'Disarm tension before it escalates',
    plainSummary:
      'Acknowledge the positive motive behind harsh words, swap loaded labels for constructive ones, or show the real-world ripple effects of holding onto a claim.',
    color: 'gold',
    moveIds: ['intention', 'redefining', 'consequence'],
  },
  {
    id: 'zoom',
    title: 'Zoom & Refocus',
    tagline: 'Change the altitude or mirror the pattern',
    plainSummary:
      'Break a vague accusation into concrete specifics, rise to a bigger shared principle, or use a vivid everyday analogy that makes the truth obvious.',
    color: 'indigo',
    moveIds: ['chunk-down', 'chunk-up', 'analogy'],
  },
  {
    id: 'perspective',
    title: 'Shift Perspective',
    tagline: 'Step into a wider lens, timeline, or goal',
    plainSummary:
      'Stretch or shrink the time horizon, switch to a more useful scoreboard, or view the exact same event through another person’s eyes.',
    color: 'emerald',
    moveIds: ['change-frame-size', 'another-outcome', 'model-of-the-world'],
  },
  {
    id: 'test',
    title: 'Test & Outframe',
    tagline: 'Stress-test rigid rules and rise above traps',
    plainSummary:
      'Audit how someone actually knows a claim is true, surface a rule-breaking exception, play a higher-value trump card, boomerang a rule onto itself, or step above the whole frame.',
    color: 'violet',
    moveIds: [
      'reality-strategy',
      'counter-example',
      'hierarchy-of-criteria',
      'apply-to-self',
      'meta-frame',
    ],
  },
];

export const FRAME_MOVES: FrameMove[] = [
  {
    id: 'intention',
    number: 1,
    name: 'Heart-Read',
    shortName: 'Heart-Read',
    subtitle: 'Honor the positive motive beneath the complaint',
    quadrant: 'soften',
    section: 2,
    color: 'gold',
    shapeLabel: 'Core Anchor',
    geometricOp: 'Locate the protective intent driving the claim',
    plainMeaning:
      'Look past the sharp tone of a statement and name the healthy goal the speaker is trying to protect—like safety, fairness, quality, or peace of mind.',
    whenToUse:
      'When someone sounds defensive, harsh, or critical and you want to lower their guard immediately without caving in.',
    keyQuestion: 'What positive need or safeguard is this person trying to protect right now?',
    exampleClaim: 'This proposal is way too expensive for our budget.',
    exampleReframe:
      'I can tell you are protecting our budget so every dollar delivers real value—let’s look at how this actually lowers total cost.',
    debateClaim: 'You never listen when I bring up concerns.',
    debateReframe:
      'You want to feel certain your voice genuinely shapes our decisions, and I want that too—walk me through your top concern first.',
    formulaTemplate: 'I can see you want to protect [positive intent]—here is how we honor that.',
  },
  {
    id: 'redefining',
    number: 2,
    name: 'Word-Flip',
    shortName: 'Word-Flip',
    subtitle: 'Swap a loaded label for an empowering equivalent',
    quadrant: 'soften',
    section: 2,
    color: 'gold',
    shapeLabel: 'Label Prism',
    geometricOp: 'Replace a heavy word with a truer, constructive synonym',
    plainMeaning:
      'Keep the exact same facts on the table, but trade an emotionally loaded word for a clearer, fairer word that opens up action instead of shame or blame.',
    whenToUse:
      'When one stinging label (“stubborn,” “cheap,” “failure,” “pushy”) is hijacking the whole conversation.',
    keyQuestion: 'What more accurate, empowering word describes this exact same behavior?',
    exampleClaim: 'I completely failed during that client presentation.',
    exampleReframe:
      'You didn’t fail—you ran a live stress test that revealed the two questions clients care most about.',
    debateClaim: 'She is just being stubborn about the launch schedule.',
    debateReframe:
      'She isn’t being stubborn; she is being thorough so we don’t ship something our customers have to fix.',
    formulaTemplate: 'It isn’t [harsh label]—it’s [constructive label] that helps us [benefit].',
  },
  {
    id: 'consequence',
    number: 3,
    name: 'Domino Cast',
    shortName: 'Domino Cast',
    subtitle: 'Trace the real-world ripple effects forward',
    quadrant: 'soften',
    section: 5,
    color: 'gold',
    shapeLabel: 'Ripple Arc',
    geometricOp: 'Project the claim forward into tangible outcomes',
    plainMeaning:
      'Show where a belief or action naturally leads over time—either highlighting a hidden payoff of taking action, or the quiet cost of staying stuck in an old rule.',
    whenToUse:
      'When someone is focused only on short-term discomfort and hasn’t felt the downstream consequences of acting—or not acting.',
    keyQuestion: 'If we keep living by this belief for a year, what dominoes fall next?',
    exampleClaim: 'Speaking up in meetings makes me too nervous, so I stay quiet.',
    exampleReframe:
      'Staying quiet feels safer for ten seconds, yet over a year it trains the room to overlook your best ideas.',
    debateClaim: 'Skipping quality checks will help us ship faster today.',
    debateReframe:
      'Shipping unverified today buys two hours now and costs us two weeks of customer trust next month.',
    formulaTemplate: 'If you follow [claim] to its natural result, it leads directly to [consequence].',
  },
  {
    id: 'chunk-down',
    number: 4,
    name: 'Shatter',
    shortName: 'Shatter',
    subtitle: 'Break a giant generalization into concrete pieces',
    quadrant: 'zoom',
    section: 3,
    color: 'indigo',
    shapeLabel: 'Micro Split',
    geometricOp: 'Zoom down from broad abstraction to specific sensory detail',
    plainMeaning:
      'Take an overwhelming, all-or-nothing statement (“everything is broken,” “nobody respects me”) and slice it into exact moments, people, or steps you can actually solve.',
    whenToUse:
      'When a huge blanket claim makes a problem feel hopeless, personal, or impossible to untangle.',
    keyQuestion: 'Which exact piece, step, or moment specifically is the issue here?',
    exampleClaim: 'Our whole onboarding experience is a total disaster.',
    exampleReframe:
      'Which single screen or step is actually confusing new users—signup, setup, or the first task?',
    debateClaim: 'I’m just terrible with money.',
    debateReframe:
      'Let’s narrow that down: is it tracking subscriptions, negotiating pay, or sticking to a weekly dining budget?',
    formulaTemplate: 'Let’s zoom into the exact piece: specifically which [part/step/moment] needs attention?',
  },
  {
    id: 'chunk-up',
    number: 5,
    name: 'Ascend',
    shortName: 'Ascend',
    subtitle: 'Elevate a narrow detail into a bigger shared class',
    quadrant: 'zoom',
    section: 3,
    color: 'indigo',
    shapeLabel: 'Apex Lift',
    geometricOp: 'Zoom up from a rigid label to a broader, unifying category',
    plainMeaning:
      'Step up one or two levels of abstraction to place a sticky detail inside a larger category where agreement and new options immediately appear.',
    whenToUse:
      'When two sides are deadlocked over a narrow detail or trapped inside a limiting label like “rejection” or “expense.”',
    keyQuestion: 'What larger, shared category or principle is this really a form of?',
    exampleClaim: 'Getting rejected by three investors means my idea is dead.',
    exampleReframe:
      'Investor feedback is really just early market calibration—every serious venture uses it to sharpen the model.',
    debateClaim: 'We can’t agree on whether to work remotely on Tuesdays or Thursdays.',
    debateReframe:
      'Both of us are trying to design a rhythm that maximizes deep focus and team connection—let’s build around that.',
    formulaTemplate: 'At a higher level, [narrow claim] is really just a form of [broader unifying class].',
  },
  {
    id: 'analogy',
    number: 6,
    name: 'Mirror Leap',
    shortName: 'Mirror Leap',
    subtitle: 'Shift sideways into an unmistakable everyday parallel',
    quadrant: 'zoom',
    section: 3,
    color: 'indigo',
    shapeLabel: 'Twin Bridge',
    geometricOp: 'Map the hidden structure onto a familiar parallel domain',
    plainMeaning:
      'Borrow a clear story or comparison from everyday life that shares the exact same structure, letting the listener instantly “see” the flaw or opportunity without feeling lectured.',
    whenToUse:
      'When direct logic hits a wall and a vivid image or everyday comparison will click in two seconds.',
    keyQuestion: 'What everyday situation works the exact same way and makes the truth obvious?',
    exampleClaim: 'I shouldn’t need a coach if I’m truly talented.',
    exampleReframe:
      'Even Olympic sprinters keep coaches on the track—not because they lack talent, but because you can’t watch your own stride while running.',
    debateClaim: 'We shouldn’t spend time refactoring code when we have new features to ship.',
    debateReframe:
      'That’s like a chef refusing to wash knives during dinner rush—pretty soon every dish slows to a crawl.',
    formulaTemplate: 'That’s just like [familiar parallel]—nobody expects [absurdity], because [insight].',
  },
  {
    id: 'change-frame-size',
    number: 7,
    name: 'Time-Zoom',
    shortName: 'Time-Zoom',
    subtitle: 'Stretch or shrink the timeline, crowd, or scope',
    quadrant: 'perspective',
    section: 2,
    color: 'emerald',
    shapeLabel: 'Horizon Lens',
    geometricOp: 'Expand or contract the time, scale, or sample size',
    plainMeaning:
      'Pull the camera way back (five years from now, across the whole team) or zoom tight onto today’s tiny next step so a crisis shrinks to size or a small habit reveals its weight.',
    whenToUse:
      'When panic blows a temporary setback out of proportion, or when someone underestimates a long-term payoff.',
    keyQuestion: 'How does this look five years from now—or shrunk down to just the next ten minutes?',
    exampleClaim: 'I froze for ten seconds during my speech; my reputation is ruined.',
    exampleReframe:
      'Zoom out a month from now: nobody will remember a ten-second pause, only the clear takeaway you left them with.',
    debateClaim: 'Switching systems will disrupt our workflow all week.',
    debateReframe:
      'One bumpy week is tiny compared to saving our team six hours every single week for the next three years.',
    formulaTemplate: 'When you zoom [out to 5 years / in to the next 10 minutes], [new perspective].',
  },
  {
    id: 'another-outcome',
    number: 8,
    name: 'Scoreboard Swap',
    shortName: 'Scoreboard Swap',
    subtitle: 'Pivot attention to a more useful goal or metric',
    quadrant: 'perspective',
    section: 2,
    color: 'emerald',
    shapeLabel: 'Target Pivot',
    geometricOp: 'Replace a dead-end metric with the outcome that truly counts',
    plainMeaning:
      'Step sideways from the issue the speaker is fixated on and point to a different, more meaningful result that makes the current worry secondary.',
    whenToUse:
      'When someone is arguing over the wrong metric or obsessing over an obstacle instead of the real finish line.',
    keyQuestion: 'What is the real outcome we should be keeping score on instead?',
    exampleClaim: 'I’m not sure I can finish this project without making any mistakes.',
    exampleReframe:
      'The real goal isn’t zero mistakes—it’s learning fast enough to build something people genuinely love.',
    debateClaim: 'This tool takes twenty minutes longer to learn than the old spreadsheet.',
    debateReframe:
      'The real question isn’t how fast we click today—it’s whether we stop losing client orders every Friday.',
    formulaTemplate: 'The real issue isn’t [old focus]—it’s [more valuable outcome].',
  },
  {
    id: 'model-of-the-world',
    number: 9,
    name: 'Lens Shift',
    shortName: 'Lens Shift',
    subtitle: 'Re-evaluate the claim through another person’s eyes',
    quadrant: 'perspective',
    section: 2,
    color: 'emerald',
    shapeLabel: 'Orbit View',
    geometricOp: 'Rotate the viewpoint to a different observer or culture',
    plainMeaning:
      'Step out of a single rigid viewpoint and test how a trusted mentor, a customer, a curious newcomer, or a future version of yourself would read the exact same facts.',
    whenToUse:
      'When someone treats their personal interpretation as the only possible way to see reality.',
    keyQuestion: 'How would a customer, mentor, or neutral observer interpret this exact same moment?',
    exampleClaim: 'My manager gave me tough edits because she thinks I’m not ready.',
    exampleReframe:
      'From a seasoned leader’s perspective, heavy edits are usually a sign she’s investing time because she sees leadership potential in you.',
    debateClaim: 'Our users are complaining because they don’t understand great design.',
    debateReframe:
      'Through a busy customer’s eyes, any friction that takes three extra taps just feels like wasted time.',
    formulaTemplate: 'Seen through the eyes of [another viewpoint], this looks completely different: [insight].',
  },
  {
    id: 'reality-strategy',
    number: 10,
    name: 'Truth Audit',
    shortName: 'Truth Audit',
    subtitle: 'Check the mental evidence behind a “fact”',
    quadrant: 'test',
    section: 4,
    color: 'violet',
    shapeLabel: 'Sensor Grid',
    geometricOp: 'Inspect the sensory proof and assumptions powering the belief',
    plainMeaning:
      'Gently ask how someone actually *knows* their claim is true—distinguishing what they directly saw or heard from the story their mind stitched together afterward.',
    whenToUse:
      'When someone states a mind-read, prediction, or harsh assumption as if it were hard physical fact.',
    keyQuestion: 'How specifically do you know that’s true—what did you actually see or hear?',
    exampleClaim: 'Everyone on the team secretly thinks my idea was amateur.',
    exampleReframe:
      'How do you actually know what they’re thinking—did anyone say that, or are you reading silence as disapproval?',
    debateClaim: 'Customers will never pay a higher price for this tier.',
    debateReframe:
      'How are we testing that assumption—have we shown buyers the full ROI side by side, or are we guessing?',
    formulaTemplate: 'How specifically do you know [claim] is true—what direct evidence are you seeing?',
  },
  {
    id: 'counter-example',
    number: 11,
    name: 'Rule-Breaker',
    shortName: 'Rule-Breaker',
    subtitle: 'Surface one real exception that cracks an absolute rule',
    quadrant: 'test',
    section: 6,
    color: 'violet',
    shapeLabel: 'Fracture Point',
    geometricOp: 'Introduce a single undeniable exception to break “always/never”',
    plainMeaning:
      'Find one clear counter-instance where A happened without B—or B happened without A—proving that a rigid “always” or “never” rule is not a law of nature.',
    whenToUse:
      'When a speaker hides behind sweeping absolutes like “always,” “never,” “impossible,” or “everyone.”',
    keyQuestion: 'Has there ever been even one time when that rule didn’t hold true?',
    exampleClaim: 'People my age can never switch careers and thrive.',
    exampleReframe:
      'What about Maya in design—she switched at forty-two and led a whole studio within three years.',
    debateClaim: 'Hard feedback always ruins team morale.',
    debateReframe:
      'Remember last quarter when Elena gave us blunt feedback on the pitch? Morale actually shot up because we finally knew how to win.',
    formulaTemplate: 'Has there ever been a time when [A] happened without [B]—like [concrete exception]?',
  },
  {
    id: 'hierarchy-of-criteria',
    number: 12,
    name: 'Trump Card',
    shortName: 'Trump Card',
    subtitle: 'Outrank a smaller objection with a higher shared value',
    quadrant: 'test',
    section: 4,
    color: 'rose',
    shapeLabel: 'Crown Stack',
    geometricOp: 'Elevate a higher-priority value above the current objection',
    plainMeaning:
      'Don’t fight the person’s current concern—agree that it matters, then connect the action to a deeper value they care about *even more* (like trust, safety, freedom, or long-term growth).',
    whenToUse:
      'When an objection is genuinely valid (like cost, time, or comfort), yet a more important priority outweighs it.',
    keyQuestion: 'What do they value even more than the concern they just raised?',
    exampleClaim: 'Having that honest conversation with my partner will feel uncomfortable.',
    exampleReframe:
      'Comfort matters, yet isn’t building deep, lasting trust with each other worth ten minutes of awkwardness?',
    debateClaim: 'Training the team takes half a day off the schedule.',
    debateReframe:
      'Staying on schedule matters—and delivering reliable quality our clients rave about matters even more.',
    formulaTemplate: '[Current concern] matters—yet isn’t [higher shared value] even more important?',
  },
  {
    id: 'apply-to-self',
    number: 13,
    name: 'Boomerang',
    shortName: 'Boomerang',
    subtitle: 'Turn the speaker’s own rule gently back onto their statement',
    quadrant: 'test',
    section: 8,
    color: 'rose',
    shapeLabel: 'Loop Return',
    geometricOp: 'Evaluate the claim using the exact criterion built inside it',
    plainMeaning:
      'Apply the logic or judgment inside someone’s statement directly to the statement itself, revealing an instant self-contradiction—delivered with curiosity, never smugness.',
    whenToUse:
      'When someone drops a sweeping dismissal, cynical rule, or harsh critique that violates its own standard.',
    keyQuestion: 'What happens if we test this person’s statement by their own rule?',
    exampleClaim: 'You can’t trust anything people say in negotiations.',
    exampleReframe:
      'Wait—if we can’t trust anything said in negotiations, should I trust what you just told me right now?',
    debateClaim: 'Stop over-analyzing everything; we don’t have time for theories.',
    debateReframe:
      'Isn’t deciding we have no time to think a pretty big theory of its own—worth thirty seconds to check?',
    formulaTemplate: 'By that exact rule, doesn’t your own statement [self-referential test]?',
  },
  {
    id: 'meta-frame',
    number: 14,
    name: 'Outframe',
    shortName: 'Outframe',
    subtitle: 'Step above the claim and examine the frame creating it',
    quadrant: 'test',
    section: 8,
    color: 'rose',
    shapeLabel: 'Outer Ring',
    geometricOp: 'Draw a larger boundary around why the belief exists at all',
    plainMeaning:
      'Refuse to argue inside a rigged frame. Step one level higher and comment on *how* or *why* that belief was formed—the mood, past habit, or hidden assumption producing it.',
    whenToUse:
      'When you’re facing a self-sealing trap, circular accusation, or loaded premise where arguing “yes” or “no” makes you lose.',
    keyQuestion: 'What bigger story, mood, or past habit is causing them to frame it this way?',
    exampleClaim: 'If you disagree with me, that just proves you’re defensive.',
    exampleReframe:
      'Notice how that setup makes any honest answer look guilty—it’s only possible to feel that way when we’re already braced for a fight.',
    debateClaim: 'I’m just not a natural leader; you’re either born with it or you aren’t.',
    debateReframe:
      'That “born with it” story only sounds convincing because you’re comparing your first chapter to someone else’s tenth year.',
    formulaTemplate: 'You only see it that way right now because [bigger context/frame generating the belief].',
  },
];

export const MOVE_MAP: Record<string, FrameMove> = Object.fromEntries(
  FRAME_MOVES.map((move) => [move.id, move])
);
