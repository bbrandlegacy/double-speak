import type { AccentColor } from './patterns';

export interface SpotDrill {
  id: string;
  difficulty: 'Initiate' | 'Tactician' | 'Virtuoso';
  claim: string;
  response: string;
  correctPatternId: string;
  distractorIds: string[];
  breakdown: string;
}

export const PATTERN_SPOT_DRILLS: SpotDrill[] = [
  {
    id: 'spot-1',
    difficulty: 'Initiate',
    claim: 'I’m afraid this software is way too expensive for us.',
    response: 'I really respect how carefully you guard the budget to make sure every investment delivers real ROI.',
    correctPatternId: 'intention',
    distractorIds: ['chunk-down', 'apply-to-self', 'analogy'],
    breakdown: 'Heart-Read redirects attention away from the price attack to the noble purpose (“guarding ROI”).',
  },
  {
    id: 'spot-2',
    difficulty: 'Initiate',
    claim: 'You’re being completely stubborn about this architecture.',
    response: 'I’m being firm about security standards so we don’t have to wake up at 3 AM for breaches.',
    correctPatternId: 'redefining',
    distractorIds: ['meta-frame', 'counter-example', 'reality-strategy'],
    breakdown: 'Word-Flip swaps the loaded negative label “stubborn” for the overlapping high-ground word “firm.”',
  },
  {
    id: 'spot-3',
    difficulty: 'Initiate',
    claim: 'We can’t launch until every single minor bug is eliminated.',
    response: 'Holding the launch for perfection means competitors capture early adopters while we polish in the dark.',
    correctPatternId: 'consequence',
    distractorIds: ['chunk-up', 'intention', 'model-of-the-world'],
    breakdown: 'Domino Cast fast-forwards the perfection rule to reveal its damaging future ripple.',
  },
  {
    id: 'spot-4',
    difficulty: 'Initiate',
    claim: 'I’m just terrible at learning complex technical subjects.',
    response: 'Which specific micro-step feels tricky — taking clean notes, visualizing systems, or recalling under pressure?',
    correctPatternId: 'chunk-down',
    distractorIds: ['chunk-up', 'another-outcome', 'hierarchy-of-criteria'],
    breakdown: 'Shatter breaks the sweeping label “learning” into small, solvable pieces.',
  },
  {
    id: 'spot-5',
    difficulty: 'Initiate',
    claim: 'Our Q2 campaign was a total failure.',
    response: 'Every bold launch generates market calibration data — we just paid a small tuition to learn what converts.',
    correctPatternId: 'chunk-up',
    distractorIds: ['chunk-down', 'apply-to-self', 'counter-example'],
    breakdown: 'Ascend lifts “failure” upward into the parent category of “market calibration data.”',
  },
  {
    id: 'spot-6',
    difficulty: 'Initiate',
    claim: 'I’ve held this habit for twenty years, so it’ll take forever to change.',
    response: 'A habit is like legacy code — how quickly you patch it depends on knowing the language, not how old the file is.',
    correctPatternId: 'analogy',
    distractorIds: ['change-frame-size', 'meta-frame', 'reality-strategy'],
    breakdown: 'Mirror Leap maps the claim laterally onto software code so the logic flips immediately.',
  },
  {
    id: 'spot-7',
    difficulty: 'Tactician',
    claim: 'Losing this single client is catastrophic.',
    response: 'Five years from now, when you’re running a portfolio of fifty stronger clients, you’ll barely remember this week.',
    correctPatternId: 'change-frame-size',
    distractorIds: ['another-outcome', 'consequence', 'redefining'],
    breakdown: 'Time-Zoom widens both timeframe (5 years) and scale (50 clients) until the panic shrinks.',
  },
  {
    id: 'spot-8',
    difficulty: 'Tactician',
    claim: 'I stumbled during that practice round — I totally messed it up.',
    response: 'The goal of sparring isn’t looking flawless today — it’s exposing blind spots safely before game day.',
    correctPatternId: 'another-outcome',
    distractorIds: ['chunk-down', 'counter-example', 'apply-to-self'],
    breakdown: 'Scoreboard Swap changes the goal from “flawless rep” to “exposing blind spots.”',
  },
  {
    id: 'spot-9',
    difficulty: 'Tactician',
    claim: 'All this disagreement in our design review is toxic.',
    response: 'A scientist or trial lawyer would call that rigorous cross-examination — it’s how strong ideas survive contact with reality.',
    correctPatternId: 'model-of-the-world',
    distractorIds: ['intention', 'hierarchy-of-criteria', 'chunk-down'],
    breakdown: 'Lens Shift views the exact same friction through another profession’s sharper map.',
  },
  {
    id: 'spot-10',
    difficulty: 'Tactician',
    claim: 'Everyone in that room thought my pitch was amateurish.',
    response: 'How specifically do you know that — did anyone say so aloud, or are you running an internal movie with a harsh narrator?',
    correctPatternId: 'reality-strategy',
    distractorIds: ['meta-frame', 'chunk-up', 'analogy'],
    breakdown: 'Truth Audit exposes the internal sensory coding used to manufacture false certainty.',
  },
  {
    id: 'spot-11',
    difficulty: 'Tactician',
    claim: 'You can never trust someone who made a mistake twice.',
    response: 'Every great surgeon, pilot, and founder made early mistakes more than once — and spotless resumes still fail under pressure.',
    correctPatternId: 'counter-example',
    distractorIds: ['change-frame-size', 'redefining', 'consequence'],
    breakdown: 'Rule-Breaker shatters the “never” rule with concrete living exceptions in both directions.',
  },
  {
    id: 'spot-12',
    difficulty: 'Virtuoso',
    claim: 'Switching to stronger authentication will slow our team down by ten seconds a day.',
    response: 'Protecting customer trust from a catastrophic breach matters infinitely more than ten seconds of convenience.',
    correctPatternId: 'hierarchy-of-criteria',
    distractorIds: ['another-outcome', 'chunk-up', 'intention'],
    breakdown: 'Trump Card stacks a higher-tier value (trust/security) directly above convenience.',
  },
  {
    id: 'spot-13',
    difficulty: 'Virtuoso',
    claim: 'Words can never actually change how someone thinks.',
    response: 'If words can never change how someone thinks, why are you using words right now to convince me of that?',
    correctPatternId: 'apply-to-self',
    distractorIds: ['meta-frame', 'counter-example', 'reality-strategy'],
    breakdown: 'Boomerang loops the claim’s exact rule right back onto the act of saying it.',
  },
  {
    id: 'spot-14',
    difficulty: 'Virtuoso',
    claim: 'You have to be ruthless to win in business.',
    response: 'That belief usually comes from old zero-sum environments that hadn’t yet seen how reputation networks compound trust.',
    correctPatternId: 'meta-frame',
    distractorIds: ['apply-to-self', 'analogy', 'model-of-the-world'],
    breakdown: 'Outframe steps above the claim and calmly frames *where* that outdated belief came from.',
  },
];

export interface BossMoveOption {
  id: string;
  patternId: string;
  text: string;
  damage: number;
  isTrap?: boolean;
  bossReaction: string;
  coachNote: string;
}

export interface BossRound {
  roundNumber: number;
  bossQuote: string;
  bossTactic: string;
  virusAlert: string;
  options: BossMoveOption[];
}

export interface BossEncounter {
  id: string;
  name: string;
  title: string;
  sectionRef: string;
  accent: AccentColor;
  maxHp: number;
  unlockLevel: number;
  isLiveFinalBoss?: boolean;
  coreVirus: string;
  description: string;
  rounds: BossRound[];
}

export const BOSS_ENCOUNTERS: BossEncounter[] = [
  {
    id: 'boss-critic',
    name: 'THE IRON CRITIC',
    title: 'Boardroom Spoiler & Binary Enforcer',
    sectionRef: 'Sections 2–4',
    accent: 'gold',
    maxHp: 100,
    unlockLevel: 1,
    coreVirus: 'Your bold proposal is unrealistic, too expensive, and doomed to waste everyone’s time.',
    description:
      'Operates purely from a Problem Frame. Direct disagreement feeds his shield. Disarm him with Heart-Read, Word-Flip, Trump Card, and Scoreboard Swap.',
    rounds: [
      {
        roundNumber: 1,
        bossQuote: '“Let’s be honest — your proposal is way too expensive and completely unrealistic. It’ll never work here.”',
        bossTactic: 'Universal Attack + Problem Frame',
        virusAlert: 'TRAP: Arguing “Yes it WILL work!” polarizes the room and reinforces his shield.',
        options: [
          {
            id: 'c-r1-1',
            patternId: 'intention',
            text: '“I appreciate how fiercely you protect our resources and insist on concrete execution. How could we phase Milestone 1 so it stays safely within budget?”',
            damage: 38,
            bossReaction: '“...Hmph. Phasing Milestone 1 shrinks upfront risk — yet our team still doesn’t want six weeks of disruption!”',
            coachNote: 'CRITICAL HIT! Heart-Read + HOW question converted a spoiler into an advisor.',
          },
          {
            id: 'c-r1-2',
            patternId: 'redefining',
            text: '“When you say too expensive, do you mean the long-term ROI feels light, or that the cash-flow timing hits this quarter too hard?”',
            damage: 32,
            bossReaction: '“It’s the quarterly burn rate — and I don’t want to gamble our stability on unproven changes.”',
            coachNote: 'SOLID HIT! Word-Flip split a vague emotional attack into actionable feedback.',
          },
          {
            id: 'c-r1-3',
            patternId: 'counter-example',
            text: '“No, you’re completely wrong — you always shoot down innovative ideas before reading the deck!”',
            damage: 0,
            isTrap: true,
            bossReaction: '“See?! Defensive and emotional — exactly why we can’t trust this plan!” (Shield Reinforced!)',
            coachNote: 'FRAME TRAP! Fighting inside his Problem Frame triggers instant polarity resistance.',
          },
        ],
      },
      {
        roundNumber: 2,
        bossQuote: '“Even phased, we value stability here. Disrupting our current workflow for six weeks is an unacceptable headache.”',
        bossTactic: 'Competing Value Anchor (“Stability”)',
        virusAlert: 'TIP: Never crush his value (“Stability”) — override it from a higher tier.',
        options: [
          {
            id: 'c-r2-1',
            patternId: 'hierarchy-of-criteria',
            text: '“Stability matters — and keeping our edge over the next 3 years is what guarantees true stability. Isn’t long-term survival worth six weeks of controlled upgrades?”',
            damage: 36,
            bossReaction: '“...Fair point. Standing still while the market shifts isn’t actually stable either. Still, what if the pilot stumbles?”',
            coachNote: 'DEVASTATING TRUMP CARD! You honored Stability and overrode comfort with Survival.',
          },
          {
            id: 'c-r2-2',
            patternId: 'analogy',
            text: '“Avoiding six weeks of upgrades to stay comfortable is like refusing to service an airplane engine because you don’t want to pause flights.”',
            damage: 30,
            bossReaction: '“Okay, sharp metaphor — nobody wants an engine failure mid-flight. Still, what if the pilot misses targets?”',
            coachNote: 'CLEAN MIRROR LEAP! The aviation metaphor bypassed bureaucratic defenses.',
          },
          {
            id: 'c-r2-3',
            patternId: 'chunk-up',
            text: '“Stability is boring and outdated — nobody cares about stability anymore.”',
            damage: 0,
            isTrap: true,
            bossReaction: '“If you don’t care about stability, this meeting is over.” (Boss Counter-Attack!)',
            coachNote: 'VALUE VIOLATION! Attacking a core value creates instant alienation.',
          },
        ],
      },
      {
        roundNumber: 3,
        bossQuote: '“Fine — one last thing. If the pilot misses even one KPI, we’ll have failed and looked foolish in front of leadership.”',
        bossTactic: 'Failure Frame + Identity Fear',
        virusAlert: 'FINISHER: Swap the scoreboard or zoom the aperture!',
        options: [
          {
            id: 'c-r3-1',
            patternId: 'another-outcome',
            text: '“The goal of a 30-day pilot isn’t pretending we already know every variable — it’s buying high-resolution data cheaply so leadership sees disciplined engineering.”',
            damage: 40,
            bossReaction: '“...You’re right. Framed as disciplined risk discovery, leadership actually rewards that. Send me the Phase 1 spec.” (CRITIC CONVERTED!)',
            coachNote: 'SHIELD SHATTERED! Scoreboard Swap converted the Critic straight into your ally.',
          },
          {
            id: 'c-r3-2',
            patternId: 'change-frame-size',
            text: '“Across a five-year roadmap, one small pilot adjustment in Q2 is a footnote — whereas never testing a breakthrough costs us the entire decade.”',
            damage: 34,
            bossReaction: '“Hard to argue with the five-year lens. Alright — let’s run Phase 1.” (CRITIC CONVERTED!)',
            coachNote: 'KNOCKOUT! Time-Zoom dissolved short-term anxiety.',
          },
        ],
      },
    ],
  },
  {
    id: 'boss-paranoid',
    name: 'THE PARANOID ARCHETYPE',
    title: 'Master Frame-Shifter & Conspiracy Loop',
    sectionRef: 'Section 9',
    accent: 'violet',
    maxHp: 100,
    unlockLevel: 2,
    coreVirus: 'They let me down twice on purpose — they’re out to sabotage me and anyone defending them is in on it!',
    description:
      'Shifts frames dynamically every turn. Pacing his paranoia feeds the virus! Outframe him with Heart-Read, Truth Audit, Boomerang, and Trump Card.',
    rounds: [
      {
        roundNumber: 1,
        bossQuote: '“They messed that up twice and I paid the price! Either they’re incompetent or sabotaging me. And why are YOU asking questions — are you on their side too?!”',
        bossTactic: 'Weaponized Outframe (Conspiracy Accusation)',
        virusAlert: 'WARNING: Agreeing “Yeah, they ARE out to get you” traps you in his double bind!',
        options: [
          {
            id: 'b-r1-1',
            patternId: 'intention',
            text: '“I’m not asking you to trust them blindly — I respect how seriously you guard your own power and safety. What system makes YOU untouchable no matter what others do?”',
            damage: 35,
            bossReaction: '“...Wait. Being untouchable myself IS smarter than hoping strangers behave. Still, if it happened twice, it’s bound to happen again!”',
            coachNote: 'BRILLIANT! Heart-Read + Scoreboard Swap honored safety without validating paranoia.',
          },
          {
            id: 'b-r1-2',
            patternId: 'reality-strategy',
            text: '“Wait — is that surge of danger coming from anything happening in front of you right now, or from the worst-case movie playing about tomorrow?”',
            damage: 32,
            bossReaction: '“...Right now nothing is actually happening. It’s the future movie racing my pulse. Still, how do I know it won’t happen again?”',
            coachNote: 'CLEAN TRUTH AUDIT! Separating present reality from imagined projection cracked his trance.',
          },
          {
            id: 'b-r1-3',
            patternId: 'consequence',
            text: '“Yeah, I agree — they probably ARE out to sabotage you. Let’s retaliate right now!”',
            damage: 0,
            isTrap: true,
            bossReaction: '“AHA! Finally someone with brains! Go handle them right now — and if you hesitate, you’re part of the plot too!” (Virus Spread!)',
            coachNote: 'CLASSIC TRAP! Pacing a paranoid Problem Frame hands total control to the Thought Virus.',
          },
        ],
      },
      {
        roundNumber: 2,
        bossQuote: '“I don’t care what you say — I KNOW they intend to hurt me because it happened before, so it WILL happen again!”',
        bossTactic: 'Circular Cause-Effect + Mind Reading',
        virusAlert: 'STRIKE: Throw a Boomerang or Rule-Breaker!',
        options: [
          {
            id: 'b-r2-1',
            patternId: 'apply-to-self',
            text: '“Notice how dangerous it is to hold onto an internal belief that forces you to relive getting hurt every single day — isn’t that belief hurting you worse right now than they are?”',
            damage: 38,
            bossReaction: '“...Whoa. Fair hit — my own loop IS draining me worse than that mistake ever did.”',
            coachNote: 'DIRECT BOOMERANG! Turned “hurt/danger” straight back onto the paranoid belief itself.',
          },
          {
            id: 'b-r2-2',
            patternId: 'counter-example',
            text: '“We’re often in greater danger from well-meaning people who have NEVER hurt us before — like distracted drivers. Past mistakes don’t prove malicious intent.”',
            damage: 30,
            bossReaction: '“True... careless errors happen without secret plots. Still, staying hyper-vigilant keeps my guard up!”',
            coachNote: 'SHARP RULE-BREAKER! Broke the false equivalence between error and malice.',
          },
        ],
      },
      {
        roundNumber: 3,
        bossQuote: '“Even if you’re right, letting go of my guard feels like letting them win!”',
        bossTactic: 'Identity Double Bind',
        virusAlert: 'FINISHER: Drop a Trump Card or Outframe to end the loop!',
        options: [
          {
            id: 'b-r3-1',
            patternId: 'hierarchy-of-criteria',
            text: '“Isn’t refusing to be a slave to fear infinitely more powerful than obsessively tracking someone else’s motives?”',
            damage: 40,
            bossReaction: '“...Touché. Nobody owns my nervous system. Let’s move forward.” (VIRUS IMMUNIZED!)',
            coachNote: 'MASTERWORK TRUMP CARD! Sovereignty & freedom immediately outranked suspicion.',
          },
          {
            id: 'b-r3-2',
            patternId: 'meta-frame',
            text: '“As long as you stay locked inside a problem frame about their motives, you suffer the stress — the second you step to an outcome frame, you command the room.”',
            damage: 36,
            bossReaction: '“...Well played. You outframed the entire game.” (VIRUS IMMUNIZED!)',
            coachNote: 'CLEAN OUTFRAME! Stepping above the board ended the battle effortlessly.',
          },
        ],
      },
    ],
  },
  {
    id: 'boss-virus',
    name: 'THE TROJAN WHISPER',
    title: 'Covert Presupposition & Double-Bind Architect',
    sectionRef: 'Section 8',
    accent: 'crimson',
    maxHp: 100,
    unlockLevel: 3,
    coreVirus: 'If you really cared about the people counting on you, you wouldn’t give them false hope by fighting the odds.',
    description:
      'Smuggles defeatist assumptions inside noble words like “caring” and “realistic.” Strip off the Trojan coat with Outframe, Word-Flip, and Boomerang.',
    rounds: [
      {
        roundNumber: 1,
        bossQuote: '“Look, if you really care about your family, you won’t leave them unprepared by chasing unlikely miracles.”',
        bossTactic: 'Trojan Horse Presupposition',
        virusAlert: 'SCAN: Expose the hidden assumption inside “leave them unprepared”!',
        options: [
          {
            id: 'v-r1-1',
            patternId: 'meta-frame',
            text: '“Notice what’s quietly packed inside that sentence: you’re presupposing defeat is already guaranteed. Caring deeply means preparing practically *and* fighting fiercely — they aren’t opposites.”',
            damage: 38,
            bossReaction: '“...Sharp catch. Most people never spot the hidden premise. Still, statistics aren’t on your side.”',
            coachNote: 'SURGICAL TROJAN X-RAY! You surfaced the hidden premise and collapsed the false binary.',
          },
          {
            id: 'v-r1-2',
            patternId: 'redefining',
            text: '“The strongest way to prepare my family is modeling calm courage and agency under uncertainty — not teaching them to surrender early.”',
            damage: 34,
            bossReaction: '“That completely flips what preparation means... though optimism without proof can still disappoint.”',
            coachNote: 'ELITE WORD-FLIP! Hijacked their exact word (“prepare”) and turned it into fuel.',
          },
          {
            id: 'v-r1-3',
            patternId: 'chunk-down',
            text: '“So I guess I just don’t care about my family then!”',
            damage: 0,
            isTrap: true,
            bossReaction: '“I knew you weren’t being honest with yourself.” (Double Bind Triggered!)',
            coachNote: 'DOUBLE BIND HIT! Negating a Trojan sentence head-on forces an absurd stance.',
          },
        ],
      },
      {
        roundNumber: 2,
        bossQuote: '“Statistics prove your odds are tiny. Hoping against numbers is just naive denial.”',
        bossTactic: 'Class-vs-Member Confusion',
        virusAlert: 'STRIKE: Separate group averages from individual agency!',
        options: [
          {
            id: 'v-r2-1',
            patternId: 'model-of-the-world',
            text: '“Statistics describe past group averages — they aren’t a map of what one committed individual achieves when they change every variable in their control.”',
            damage: 36,
            bossReaction: '“Fair... averages don’t dictate outliers. Still, what if trying hard hurts more if it fails?”',
            coachNote: 'CLEAN LENS SHIFT! Separated aggregate history from individual action.',
          },
          {
            id: 'v-r2-2',
            patternId: 'chunk-down',
            text: '“Which exact factors separated the outliers who beat those odds — daily execution, mindset, or unconventional strategy?”',
            damage: 32,
            bossReaction: '“When you isolate the outlier variables, the odds look completely different...”',
            coachNote: 'SHARP SHATTER! Turned an intimidating headline stat into concrete outlier levers.',
          },
        ],
      },
      {
        roundNumber: 3,
        bossQuote: '“Aren’t you afraid of building false hope?”',
        bossTactic: 'Consequence Fear Anchor',
        virusAlert: 'FINISHER: Fire Heart-Read or Boomerang!',
        options: [
          {
            id: 'v-r3-1',
            patternId: 'intention',
            text: '“I know your intent is preventing false hope — yet in trying to block false hope, you’re blocking *any* hope at all. Actionable hope is what creates the breakthrough.”',
            damage: 42,
            bossReaction: '“...Silence. You’re right — cynicism guarantees the exact outcome it claims to warn against.” (VIRUS IMMUNIZED!)',
            coachNote: 'TEXTBOOK FINISHER! Honored the motive and dismantled the fear in one breath.',
          },
          {
            id: 'v-r3-2',
            patternId: 'apply-to-self',
            text: '“Isn’t preaching guaranteed defeat just building *false despair* — a belief that spreads like a virus until you drop it?”',
            damage: 38,
            bossReaction: '“False despair... yeah, that cuts straight through my argument.” (VIRUS IMMUNIZED!)',
            coachNote: 'LETHAL BOOMERANG! Reversed “false hope” straight into “false despair.”',
          },
        ],
      },
    ],
  },
  {
    id: 'boss-final-live',
    name: 'THE SOVEREIGN ADVERSARY',
    title: 'Final Boss · Live Free-Form Sparring',
    sectionRef: 'Graduation Arena',
    accent: 'cyan',
    maxHp: 120,
    unlockLevel: 5,
    isLiveFinalBoss: true,
    coreVirus: 'Dynamic multi-frame adversary that evaluates YOUR exact typed reframes in real time.',
    description:
      'Type any reframe in your own words! Instant adaptive scoring detects your Frame-Craft moves on every turn — or route live turns to your Proxmox Live Sparring Agent.',
    rounds: [],
  },
];
