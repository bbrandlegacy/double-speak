import type { BossEncounter, ReflexDrill } from '../types/game';

export const REFLEX_DRILLS: ReflexDrill[] = [
  {
    id: 'rd-01',
    incomingStatement: 'This software license is way too expensive for our department!',
    reframeResponse:
      'I can tell you’re fiercely protecting our budget so every dollar delivers real return—let’s check how quickly it pays for itself.',
    correctPatternId: 'intention',
    distractorPatternIds: ['redefining', 'chunk-down', 'counter-example'],
    explanation:
      'Heart-Read names and honors the positive protective motive ("protecting our budget") hiding underneath the sharp objection.',
    contextTag: 'Work & Negotiation',
  },
  {
    id: 'rd-02',
    incomingStatement: 'She is just being stubborn about moving the launch date.',
    reframeResponse:
      'She isn’t being stubborn—she is being steadfast so we don’t ship a buggy release our customers have to wrestle with.',
    correctPatternId: 'redefining',
    distractorPatternIds: ['analogy', 'meta-frame', 'another-outcome'],
    explanation:
      'Word-Flip keeps the exact same facts on the table while trading a stinging label ("stubborn") for a constructive equivalent ("steadfast").',
    contextTag: 'Team Dynamics',
  },
  {
    id: 'rd-03',
    incomingStatement: 'I stay quiet in meetings because speaking up makes me nervous.',
    reframeResponse:
      'Staying quiet buys ten seconds of comfort today, yet over a year it quietly trains the room to overlook your best thinking.',
    correctPatternId: 'consequence',
    distractorPatternIds: ['chunk-up', 'reality-strategy', 'apply-to-self'],
    explanation:
      'Domino Cast projects the current habit forward in time so the downstream cost becomes unmistakable.',
    contextTag: 'Inner Critic',
  },
  {
    id: 'rd-04',
    incomingStatement: 'Our entire customer onboarding is a complete disaster!',
    reframeResponse:
      'Let’s zoom into the exact friction point: is it account signup, connecting data, or the very first dashboard task?',
    correctPatternId: 'chunk-down',
    distractorPatternIds: ['chunk-up', 'change-frame-size', 'intention'],
    explanation:
      'Shatter ↓ slices a huge overwhelming generalization ("entire onboarding") into concrete, solvable pieces.',
    contextTag: 'Product Strategy',
  },
  {
    id: 'rd-05',
    incomingStatement: 'Getting turned down by three publishers means my writing failed.',
    reframeResponse:
      'Publisher rejections are really just early market calibration—every working author uses them to sharpen a book.',
    correctPatternId: 'chunk-up',
    distractorPatternIds: ['chunk-down', 'counter-example', 'apply-to-self'],
    explanation:
      'Ascend ↑ elevates a painful narrow label ("rejection") into a broader, constructive class ("market calibration").',
    contextTag: 'Creative Resilience',
  },
  {
    id: 'rd-06',
    incomingStatement: 'If I’m really good at my craft, I shouldn’t need a coach or mentor.',
    reframeResponse:
      'Even Olympic sprinters keep coaches on the track—not because they lack talent, but because you can’t watch your own stride while running.',
    correctPatternId: 'analogy',
    distractorPatternIds: ['hierarchy-of-criteria', 'model-of-the-world', 'consequence'],
    explanation:
      'Mirror Leap ↔ maps the exact same hidden structure onto an unmistakable everyday parallel from sports.',
    contextTag: 'Growth Mindset',
  },
  {
    id: 'rd-07',
    incomingStatement: 'I stumbled over one sentence during the keynote—my reputation is ruined!',
    reframeResponse:
      'Zoom out six months from today: nobody in that room will remember a three-second stumble, only the main insight you gave them.',
    correctPatternId: 'change-frame-size',
    distractorPatternIds: ['another-outcome', 'redefining', 'meta-frame'],
    explanation:
      'Time-Zoom pulls the camera back across a wider timeline so a tiny moment shrinks to its true proportion.',
    contextTag: 'Public Speaking',
  },
  {
    id: 'rd-08',
    incomingStatement: 'This new workflow takes ten minutes longer to set up than our old spreadsheet.',
    reframeResponse:
      'The real scoreboard isn’t how fast we set up on Monday—it’s stopping the billing errors that cost us two clients last month.',
    correctPatternId: 'another-outcome',
    distractorPatternIds: ['chunk-down', 'reality-strategy', 'intention'],
    explanation:
      'Scoreboard Swap steps away from a minor metric ("setup minutes") and redirects focus to the outcome that truly counts.',
    contextTag: 'Work & Negotiation',
  },
  {
    id: 'rd-09',
    incomingStatement: 'My manager left twenty comments on my memo because she thinks I’m not ready.',
    reframeResponse:
      'Seen through a busy director’s eyes, investing an hour in detailed notes is usually a sign she’s grooming you for bigger visibility.',
    correctPatternId: 'model-of-the-world',
    distractorPatternIds: ['counter-example', 'consequence', 'chunk-up'],
    explanation:
      'Lens Shift invites the speaker to step into another person’s shoes and read the exact same facts from a fresh vantage point.',
    contextTag: 'Career Clarity',
  },
  {
    id: 'rd-10',
    incomingStatement: 'Everyone on the call secretly thought my idea sounded naive.',
    reframeResponse:
      'How specifically do you know what they were thinking—did anyone say that, or are you reading quiet nods as disapproval?',
    correctPatternId: 'reality-strategy',
    distractorPatternIds: ['apply-to-self', 'analogy', 'another-outcome'],
    explanation:
      'Truth Audit gently inspects the sensory evidence behind a claim, separating raw facts from mind-reading.',
    contextTag: 'Inner Critic',
  },
  {
    id: 'rd-11',
    incomingStatement: 'Blunt feedback always destroys team morale.',
    reframeResponse:
      'Remember last quarter when Elena gave us direct notes on the deck? Morale actually jumped because everyone finally saw how to win.',
    correctPatternId: 'counter-example',
    distractorPatternIds: ['hierarchy-of-criteria', 'meta-frame', 'redefining'],
    explanation:
      'Rule-Breaker introduces one undeniable real-life exception that shatters a rigid "always/never" rule.',
    contextTag: 'Leadership',
  },
  {
    id: 'rd-12',
    incomingStatement: 'Having that honest talk with my partner is going to feel super awkward.',
    reframeResponse:
      'Comfort matters—yet isn’t building deep, lasting trust between the two of you worth ten minutes of awkwardness?',
    correctPatternId: 'hierarchy-of-criteria',
    distractorPatternIds: ['intention', 'change-frame-size', 'consequence'],
    explanation:
      'Trump Card honors the current concern (comfort) and outranks it with a higher shared value (lasting trust).',
    contextTag: 'Family & Relationships',
  },
  {
    id: 'rd-13',
    incomingStatement: 'Never trust anything anyone says during a salary negotiation.',
    reframeResponse:
      'Wait—if we shouldn’t trust anything said about negotiations, should I trust what you just told me right now?',
    correctPatternId: 'apply-to-self',
    distractorPatternIds: ['reality-strategy', 'counter-example', 'meta-frame'],
    explanation:
      'Boomerang applies the speaker’s own sweeping rule directly back onto their statement to reveal the self-contradiction.',
    contextTag: 'Negotiation',
  },
  {
    id: 'rd-14',
    incomingStatement: 'I’m just not a natural leader—you’re either born with charisma or you aren’t.',
    reframeResponse:
      'That "born with it" story only sounds convincing right now because you’re comparing your first chapter to someone else’s tenth year.',
    correctPatternId: 'meta-frame',
    distractorPatternIds: ['model-of-the-world', 'chunk-up', 'redefining'],
    explanation:
      'Outframe steps one altitude above the belief to examine *why* the illusion looks convincing in the first place.',
    contextTag: 'Inner Critic',
  },
  {
    id: 'rd-15',
    incomingStatement: 'You never listen when I bring up family finances!',
    reframeResponse:
      'You want to feel 100% certain our future is secure and your voice genuinely steers our plan—and I want that too.',
    correctPatternId: 'intention',
    distractorPatternIds: ['apply-to-self', 'chunk-down', 'analogy'],
    explanation:
      'Heart-Read bypasses the stinging accusation ("never listen") and speaks directly to the core desire underneath (security and partnership).',
    contextTag: 'Family & Relationships',
  },
  {
    id: 'rd-16',
    incomingStatement: 'We shouldn’t spend a sprint fixing tech debt while new features are waiting.',
    reframeResponse:
      'That’s like a chef refusing to sharpen knives during dinner rush—pretty soon every single plate takes twice as long.',
    correctPatternId: 'analogy',
    distractorPatternIds: ['another-outcome', 'chunk-down', 'reality-strategy'],
    explanation:
      'Mirror Leap ↔ translates technical debt into a crisp kitchen parallel everyone grasps in two seconds.',
    contextTag: 'Engineering & Product',
  },
  {
    id: 'rd-17',
    incomingStatement: 'Stopping to document our process slows us down today.',
    reframeResponse:
      'Speed today matters—yet building a playbook that lets new hires ramp in three days instead of three months matters even more.',
    correctPatternId: 'hierarchy-of-criteria',
    distractorPatternIds: ['consequence', 'chunk-up', 'model-of-the-world'],
    explanation:
      'Trump Card validates speed today while placing a higher strategic priority (scalable team ramp) cleanly above it.',
    contextTag: 'Leadership',
  },
  {
    id: 'rd-18',
    incomingStatement: 'If you’re asking questions about my plan, that just proves you don’t support me!',
    reframeResponse:
      'Notice how that setup turns any helpful check into disloyalty—it only feels that way because we’re both tense before the deadline.',
    correctPatternId: 'meta-frame',
    distractorPatternIds: ['apply-to-self', 'counter-example', 'change-frame-size'],
    explanation:
      'Outframe steps outside the self-sealing trap and names the tense context generating it instead of arguing defensively.',
    contextTag: 'Conflict Resolution',
  },
  {
    id: 'rd-19',
    incomingStatement: 'People over forty can never reinvent their careers.',
    reframeResponse:
      'What about David in design—he left accounting at forty-four and now leads an entire studio he loves?',
    correctPatternId: 'counter-example',
    distractorPatternIds: ['change-frame-size', 'reality-strategy', 'analogy'],
    explanation:
      'Rule-Breaker breaks the sweeping "never" with one concrete, relatable real-world exception.',
    contextTag: 'Career Clarity',
  },
  {
    id: 'rd-20',
    incomingStatement: 'I’m just terrible with money—always have been.',
    reframeResponse:
      'Let’s narrow that big label down: is it tracking recurring bills, asking for higher pay, or sticking to a weekend dining cap?',
    correctPatternId: 'chunk-down',
    distractorPatternIds: ['redefining', 'intention', 'another-outcome'],
    explanation:
      'Shatter ↓ dismantles a hopeless identity cloud ("terrible with money") into three specific, easily coachable habits.',
    contextTag: 'Personal Growth',
  },
];

export const BOSS_ENCOUNTERS: BossEncounter[] = [
  {
    id: 'iron-critic',
    name: 'The Iron Critic',
    title: 'VP of Harsh Verdicts',
    tagline: 'Fires sharp labels, budget pushback, and perfectionist jabs to put you on the defensive.',
    color: 'gold',
    maxHp: 100,
    xpReward: 140,
    rounds: [
      {
        id: 'ic-r1',
        bossLine:
          'Your proposal is way too expensive and takes three weeks too long. Why are we even looking at this?',
        hiddenTrap: 'Negative-framed criticism baiting you to defend price instead of honoring their protective goal.',
        options: [
          {
            id: 'a',
            patternId: 'intention',
            text: 'I can tell you’re guarding our budget and launch date tightly—how can we trim phase one into a lean 10-day pilot that proves ROI first?',
            damage: 30,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! Heart-Read + "How" Question instantly turned a blocker into a collaborator.',
          },
          {
            id: 'b',
            patternId: 'another-outcome',
            text: 'The real issue isn’t three weeks—it’s building something customers actually renew next year.',
            damage: 18,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Good Scoreboard Swap, though honoring their budget concern first hits even harder.',
          },
          {
            id: 'c',
            patternId: 'counter-example',
            text: 'Other companies pay double this without complaining.',
            damage: 6,
            effectiveness: 'weak',
            feedback: 'GLANCING BLOW! Comparing them unfavorably to other companies raises their shields.',
          },
        ],
      },
      {
        id: 'ic-r2',
        bossLine:
          'Honestly, our last volunteer initiative was a total disaster. Everyone here is just too disorganized.',
        hiddenTrap: 'Giant blanket generalization + harsh character label.',
        options: [
          {
            id: 'a',
            patternId: 'chunk-down',
            text: 'Which exact handoff broke down last time—signups, scheduling, or day-of supplies? Fixing that one bottleneck changes everything.',
            damage: 30,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! Shatter ↓ instantly turned a foggy "total disaster" into one fixable piece.',
          },
          {
            id: 'b',
            patternId: 'redefining',
            text: 'It wasn’t a disaster—it was a lively first draft that taught us what to tighten.',
            damage: 20,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Clean Word-Flip softens the sting nicely.',
          },
          {
            id: 'c',
            patternId: 'apply-to-self',
            text: 'Calling everyone disorganized sounds pretty disorganized itself.',
            damage: 5,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Snarky Boomerang bounces straight off the Iron Critic’s armor.',
          },
        ],
      },
      {
        id: 'ic-r3',
        bossLine:
          'Training the team on a new playbook costs us a full afternoon we don’t have.',
        hiddenTrap: 'Valid short-term objection trying to block a huge long-term gain.',
        options: [
          {
            id: 'a',
            patternId: 'hierarchy-of-criteria',
            text: 'Protecting our calendar matters—yet eliminating five hours of weekly fire drills for the rest of the year matters even more.',
            damage: 30,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! Trump Card outranked a valid short-term worry cleanly.',
          },
          {
            id: 'b',
            patternId: 'analogy',
            text: 'It’s like stopping to sharpen an axe before chopping firewood.',
            damage: 20,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Crisp Mirror Leap ↔ lands clearly.',
          },
          {
            id: 'c',
            patternId: 'reality-strategy',
            text: 'How do you know we don’t have an afternoon?',
            damage: 8,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Challenging a stressed leader’s calendar feels argumentative.',
          },
        ],
      },
      {
        id: 'ic-r4',
        bossLine:
          'Fine—and if this pilot hits even a single snag in week one, I’m pulling the plug!',
        hiddenTrap: 'Failure Frame treating normal early calibration as catastrophe.',
        options: [
          {
            id: 'a',
            patternId: 'redefining',
            text: 'Week-one snags aren’t failures—they’re the exact early calibration data a pilot is designed to catch before full rollout, and we’ll review the fixes together Friday.',
            damage: 30,
            effectiveness: 'critical',
            feedback: 'KNOCKOUT! You turned their threat into the exact purpose of the pilot. The Iron Critic lowers their pen and nods.',
          },
          {
            id: 'b',
            patternId: 'change-frame-size',
            text: 'Over a whole year, week one barely registers.',
            damage: 18,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Good Time-Zoom, though redefining the snags directly seals the victory cleanly.',
          },
          {
            id: 'c',
            patternId: 'model-of-the-world',
            text: 'You’re just being overly strict about perfection.',
            damage: 5,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Labeling them "strict" triggers instant backlash.',
          },
        ],
      },
    ],
  },
  {
    id: 'mind-reader',
    name: 'The Mind-Reader',
    title: 'Weaver of Assumptions & Blame Loops',
    tagline: 'Treats untested guesses as hard facts and traps conversations inside circular finger-pointing.',
    color: 'indigo',
    maxHp: 110,
    xpReward: 170,
    rounds: [
      {
        id: 'mr-r1',
        bossLine:
          'Did you see how quiet the client went on slide five? They clearly hated our direction.',
        hiddenTrap: 'Complex Equivalence (`quiet = hated it`) disguised as hard observation.',
        options: [
          {
            id: 'a',
            patternId: 'reality-strategy',
            text: 'Wait—how do we actually know they hated it? Did they say a negative word, or could they have been mentally checking how to pitch it to their board?',
            damage: 32,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! Truth Audit exposed the mind-read instantly.',
          },
          {
            id: 'b',
            patternId: 'model-of-the-world',
            text: 'Through a buyer’s eyes, quiet often means intense concentration.',
            damage: 22,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Nice Lens Shift opens a healthier interpretation.',
          },
          {
            id: 'c',
            patternId: 'consequence',
            text: 'If you think negatively, we’ll definitely lose the deal.',
            damage: 7,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Scolding someone for worrying doesn’t test the assumption.',
          },
        ],
      },
      {
        id: 'mr-r2',
        bossLine:
          'I only double-check all your work because you never update me—and you only hide updates because you resent my standards!',
        hiddenTrap: 'Self-reinforcing circular blame loop + mind-reading motive.',
        options: [
          {
            id: 'a',
            patternId: 'meta-frame',
            text: 'Notice the loop trapping both of us: frequent checks make me clam up, and my silence makes you check more. Let’s break the cycle with one crisp Thursday 2 PM summary.',
            damage: 34,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! Outframe + Repunctuation shattered the circular loop in one breath.',
          },
          {
            id: 'b',
            patternId: 'intention',
            text: 'I know you care deeply about spotless quality—let’s agree on a cleaner check-in rhythm.',
            damage: 22,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Heart-Read cools the heat nicely.',
          },
          {
            id: 'c',
            patternId: 'counter-example',
            text: 'I sent you an update last Tuesday, remember?!',
            damage: 6,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Arguing single timestamps keeps the blame war spinning.',
          },
        ],
      },
      {
        id: 'mr-r3',
        bossLine:
          'There’s no point offering flexible coaching sessions—our busy clients will NEVER book them.',
        hiddenTrap: 'Untested absolute prediction ("NEVER") treated as universal law.',
        options: [
          {
            id: 'a',
            patternId: 'counter-example',
            text: 'Didn’t three of our busiest enterprise directors literally ask for 20-minute async check-ins last quarter? Let’s test a 2-week slot before ruling it out.',
            damage: 32,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! Rule-Breaker cracked the "NEVER" wide open with lived proof.',
          },
          {
            id: 'b',
            patternId: 'reality-strategy',
            text: 'How do we know they won’t book if we haven’t put one invite link in front of them yet?',
            damage: 24,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Sharp Truth Audit.',
          },
          {
            id: 'c',
            patternId: 'chunk-up',
            text: 'Coaching is basically just human learning.',
            damage: 6,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Too abstract to counter a concrete market doubt.',
          },
        ],
      },
      {
        id: 'mr-r4',
        bossLine:
          'You’re only being calm right now because you secretly think my concerns don’t matter!',
        hiddenTrap: 'Inverted mind-read weaponizing your composure.',
        options: [
          {
            id: 'a',
            patternId: 'redefining',
            text: 'Staying calm isn’t brushing you off—it’s how I make sure I actually hear every word of your concern without getting defensive. Walk me through your #1 worry first.',
            damage: 34,
            effectiveness: 'critical',
            feedback: 'KNOCKOUT! Clean Word-Flip + transparent warmth dissolved the Mind-Reader’s final illusion.',
          },
          {
            id: 'b',
            patternId: 'apply-to-self',
            text: 'Wait—are you mind-reading my calmness as disrespect?',
            damage: 18,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Points out the move, though pairing warmth works even better.',
          },
          {
            id: 'c',
            patternId: 'change-frame-size',
            text: 'None of this will matter next year anyway.',
            damage: 5,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Sounding dismissive accidentally confirms their fear!',
          },
        ],
      },
    ],
  },
  {
    id: 'trojan-whisper',
    name: 'The Trojan Whisper',
    title: 'Architect of Self-Sealing Traps & Inner Doubt',
    tagline: 'Smuggles hidden presuppositions, impostor spells, and Identity-level burns under silky phrasing.',
    color: 'violet',
    maxHp: 125,
    xpReward: 210,
    rounds: [
      {
        id: 'tw-r1',
        bossLine:
          'Why do you keep sabotaging your own biggest launches right before the finish line?',
        hiddenTrap: 'Loaded Presupposition ("you keep sabotaging") disguised as a helpful question.',
        options: [
          {
            id: 'a',
            patternId: 'meta-frame',
            text: 'Hold on—I’m not sabotaging launches. I’m hitting normal pre-launch quality checks, and refining my final week’s checklist fixes the real bottleneck.',
            damage: 30,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! You refused the loaded premise cleanly instead of confessing to "sabotage."',
          },
          {
            id: 'b',
            patternId: 'chunk-down',
            text: 'Specifically, only one launch slipped by three days last year.',
            damage: 20,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Good Shatter ↓ shrinks the exaggeration.',
          },
          {
            id: 'c',
            patternId: 'intention',
            text: 'Well, I guess I sabotage myself because I’m scared of success.',
            damage: 4,
            effectiveness: 'weak',
            feedback: 'TRAPPED! Answering "why" accepted the smuggled accusation as true.',
          },
        ],
      },
      {
        id: 'tw-r2',
        bossLine:
          'Look around this room—every real leader here already knows all the answers without checking notes. You clearly don’t belong.',
        hiddenTrap: 'Worthlessness Wall + Floor 5 Identity attack.',
        options: [
          {
            id: 'a',
            patternId: 'analogy',
            text: 'Airline captains check printed checklists before every single flight—verifying facts isn’t being an impostor, it’s how real pros lead safely.',
            damage: 30,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! Mirror Leap ↔ blew the impostor myth to pieces.',
          },
          {
            id: 'b',
            patternId: 'counter-example',
            text: 'Even the CEO checked her notes three times during the Q2 keynote.',
            damage: 24,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Sharp Rule-Breaker.',
          },
          {
            id: 'c',
            patternId: 'consequence',
            text: 'If I keep thinking this way I’ll definitely quit.',
            damage: 6,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Reinforcing fear feeds the Trojan Whisper.',
          },
        ],
      },
      {
        id: 'tw-r3',
        bossLine:
          'You can never trust anyone who sounds confident in a negotiation—confidence is always a cover for manipulation.',
        hiddenTrap: 'Sweeping self-contradictory cynicism.',
        options: [
          {
            id: 'a',
            patternId: 'apply-to-self',
            text: 'You sounded awfully confident saying that—by your own rule, shouldn’t I doubt that cynical rule too? Clear confidence can also come from knowing a deal is genuinely fair.',
            damage: 32,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! Warm Boomerang folded the trap right back onto itself.',
          },
          {
            id: 'b',
            patternId: 'redefining',
            text: 'Confidence isn’t manipulation—it’s preparation.',
            damage: 20,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Crisp Word-Flip.',
          },
          {
            id: 'c',
            patternId: 'another-outcome',
            text: 'Let’s just skip negotiating and pick a random number.',
            damage: 5,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Avoiding negotiation hands over all your leverage.',
          },
        ],
      },
      {
        id: 'tw-r4',
        bossLine:
          'If you push back against my doubt, that just proves you’re hiding something—and if you stay silent, you admit I’m right!',
        hiddenTrap: 'Classic Double-Bind Self-Sealing Mental Trap.',
        options: [
          {
            id: 'a',
            patternId: 'meta-frame',
            text: 'Step back and look at that riddle: you built a frame where both "yes" and "no" look guilty. Let’s drop the courtroom game and look straight at the verifiable facts together.',
            damage: 34,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! Signature Outframe dismantled the double-bind without breaking a sweat.',
          },
          {
            id: 'b',
            patternId: 'model-of-the-world',
            text: 'From a neutral observer’s chair, that feels like a pretty unfair catch-22.',
            damage: 22,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! 3rd Position perspective helps step outside.',
          },
          {
            id: 'c',
            patternId: 'reality-strategy',
            text: 'I swear I’m not hiding anything, check my laptop!',
            damage: 5,
            effectiveness: 'weak',
            feedback: 'TRAPPED! Scrambling to prove innocence plays directly inside their rigged game.',
          },
        ],
      },
      {
        id: 'tw-r5',
        bossLine:
          'Why bother changing your old habits now? You’ve believed this story for ten years—it’s just who you are.',
        hiddenTrap: 'Permanent Identity trap blocking the Museum of Old Beliefs.',
        options: [
          {
            id: 'a',
            patternId: 'change-frame-size',
            text: 'That old story protected me for a past season—and just like training wheels, honoring what it used to do lets me retire it to the Museum and step into the next ten years free.',
            damage: 35,
            effectiveness: 'critical',
            feedback: 'KNOCKOUT! You retired the Trojan Whisper cleanly to the Museum of Old Beliefs.',
          },
          {
            id: 'b',
            patternId: 'hierarchy-of-criteria',
            text: 'Familiarity feels cozy, yet growing into who I’m meant to be matters more.',
            damage: 24,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Strong Trump Card.',
          },
          {
            id: 'c',
            patternId: 'chunk-up',
            text: 'Ten years is just a bunch of days.',
            damage: 7,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Too flat to dissolve deep identity attachment.',
          },
        ],
      },
    ],
  },
  {
    id: 'sovereign-adversary',
    name: 'The Sovereign Adversary',
    title: 'Live Adaptive Master · Final Boss',
    tagline: 'Tests your real-time fluency in open-ended live sparring—scored on frame agility, ecology, and variety.',
    color: 'rose',
    maxHp: 140,
    xpReward: 320,
    unlockRequirement: 'Complete Course 1 or reach 900 XP',
    isLiveSparring: true,
    rounds: [
      {
        id: 'sa-r1',
        bossLine:
          'You’ve practiced fourteen tidy moves in a game—yet under real live pressure, people freeze and revert to old habits. Why should anyone believe this sticks?',
        hiddenTrap: 'Outcome Expectancy challenge + Cynical Generalization.',
        options: [
          {
            id: 'a',
            patternId: 'analogy',
            text: 'Musicians practice scales in calm rooms precisely so their fingers find the chord under bright stage lights—live fluency is built through small active reps, not wishing.',
            damage: 38,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! Mirror Leap ↔ + Feedback Pillar lands cleanly.',
          },
          {
            id: 'b',
            patternId: 'counter-example',
            text: 'Every calm negotiator I admire started by freezing once and drilling the exact patterns until they turned automatic.',
            damage: 26,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Strong Rule-Breaker.',
          },
          {
            id: 'c',
            patternId: 'redefining',
            text: 'It’s not a game, it’s very serious training.',
            damage: 8,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Defending the format misses the real objection.',
          },
        ],
      },
      {
        id: 'sa-r2',
        bossLine:
          'Isn’t reframing just a slick way to dodge accountability and spin mistakes into pretty words?',
        hiddenTrap: 'Ethical Ecology test disguised as a loaded question.',
        options: [
          {
            id: 'a',
            patternId: 'hierarchy-of-criteria',
            text: 'Real accountability matters deeply—and spin hides from facts. True Frame-Craft owns the exact facts first, drops shame and blame, and puts 100% of our energy on making it right.',
            damage: 40,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! Ecology + Trump Card separates genuine mastery from spin.',
          },
          {
            id: 'b',
            patternId: 'intention',
            text: 'I respect how much you care about straight honesty—and I hate fake spin too.',
            damage: 26,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Strong Heart-Read builds instant rapport.',
          },
          {
            id: 'c',
            patternId: 'apply-to-self',
            text: 'Calling reframing "spin" is itself a spin!',
            damage: 10,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Clever wordplay doesn’t reassure someone worried about honesty.',
          },
        ],
      },
      {
        id: 'sa-r3',
        bossLine:
          'Even if YOU stay calm, half the people you deal with won’t play fair—they’ll interrupt, stack traps, and push harder.',
        hiddenTrap: 'Helplessness & Requisite Variety stress test.',
        options: [
          {
            id: 'a',
            patternId: 'meta-frame',
            text: 'That’s exactly why Requisite Variety works: when someone only knows how to push harder, staying steady and switching quadrants—Heart-Read, Shatter, or Outframe—quietly sets the rhythm of the whole room.',
            damage: 40,
            effectiveness: 'critical',
            feedback: 'CRITICAL HIT! Sovereign composure turns someone else’s heat into your clearest advantage.',
          },
          {
            id: 'b',
            patternId: 'another-outcome',
            text: 'My goal isn’t controlling their mood—it’s staying clear and fair no matter what they throw.',
            damage: 28,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Clean Scoreboard Swap.',
          },
          {
            id: 'c',
            patternId: 'chunk-down',
            text: 'Just avoid talking to difficult people whenever possible.',
            damage: 6,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Avoidance leaves you vulnerable when high stakes arrive.',
          },
        ],
      },
      {
        id: 'sa-r4',
        bossLine:
          'One final test, Sovereign: I’m going to disagree with whatever you say next just to prove frames can’t move a stubborn mind. Your move.',
        hiddenTrap: 'Ultimate Self-Sealing Trap.',
        options: [
          {
            id: 'a',
            patternId: 'apply-to-self',
            text: 'Then you’re welcome to disagree with this: you’re a sharp thinker who genuinely cares about testing ideas rigorously—and I’m glad we just spared together. Your turn!',
            damage: 42,
            effectiveness: 'critical',
            feedback: 'SOVEREIGN VICTORY! A warm, ecological paradox checkmate—disagreeing now means arguing against their own sharpness! The Sovereign Adversary bows in respect.',
          },
          {
            id: 'b',
            patternId: 'model-of-the-world',
            text: 'Notice how deciding to disagree in advance proves you’re testing the frame itself.',
            damage: 26,
            effectiveness: 'solid',
            feedback: 'SOLID HIT! Cool composure under the ultimate trap.',
          },
          {
            id: 'c',
            patternId: 'consequence',
            text: 'If you refuse to listen, we can’t have a conversation.',
            damage: 10,
            effectiveness: 'weak',
            feedback: 'WEAK HIT! Walking into the stalemate lets the trap stand.',
          },
        ],
      },
    ],
  },
];
