import type { ForgeScenario } from '../types/game';

export const FORGE_SCENARIOS: ForgeScenario[] = [
  {
    id: 'price-objection',
    category: 'Work & Negotiation',
    title: 'Price Objection at Work',
    beliefType: 'complex-equivalence',
    partA: 'Because your proposal costs 25% more than the budget option,',
    connector: 'it means',
    partB: 'it is way too expensive for our team',
    clausePair: {
      first: 'our upfront investment is 25% higher than the bare-bones bid',
      second: 'it eliminates three months of rework and pays for itself in sixty days',
    },
    swappableSlots: [
      {
        label: 'Cost Label',
        negative: 'overpriced expense',
        neutral: 'upfront price difference',
        positive: 'high-return reliability investment',
      },
      {
        label: 'Buyer Stance',
        negative: 'being cheap and short-sighted',
        neutral: 'watching the quarterly budget',
        positive: 'protecting every dollar for real ROI',
      },
      {
        label: 'Timeline',
        negative: 'slowing down approval',
        neutral: 'reviewing the options',
        positive: 'locking in the strongest long-term partner',
      },
    ],
    logicalLevels: [
      {
        level: 'Environment',
        floor: 1,
        label: 'Floor 1 · Environment',
        reframe: 'Let’s pull both quotes onto one clean sheet so we compare identical line items side by side.',
      },
      {
        level: 'Behavior',
        floor: 2,
        label: 'Floor 2 · Behavior',
        reframe: 'The extra 25% funds live QA, dedicated onboarding, and weekly optimization—none of which appear in the basic quote.',
      },
      {
        level: 'Capabilities',
        floor: 3,
        label: 'Floor 3 · Capabilities',
        reframe: 'This gives your team turnkey capability from week one instead of burning senior engineering hours patching gaps.',
      },
      {
        level: 'Beliefs & Values',
        floor: 4,
        label: 'Floor 4 · Beliefs & Values',
        reframe: 'Smart teams don’t measure price alone—they measure total cost of ownership and peace of mind.',
      },
      {
        level: 'Identity',
        floor: 5,
        label: 'Floor 5 · Identity',
        reframe: 'You’re the kind of leader who builds durable systems rather than shopping for temporary patches.',
      },
      {
        level: 'Purpose',
        floor: 6,
        label: 'Floor 6 · Purpose',
        reframe: 'Getting this right lets your whole company deliver faster, more trustworthy experiences to every customer you serve.',
      },
    ],
    chunking: {
      up: 'At a higher level, this isn’t a debate about price—it’s smart capital allocation to guarantee a smooth launch.',
      down: 'Let’s zoom into the exact line items: which single deliverable in that 25% gap feels optional, and which ones are mission-critical?',
      sideways: 'Picking the cheapest parachute or dentist saves money for ten minutes—until the moment reliability actually counts.',
    },
    patternReframes: {
      intention:
        'I really respect how carefully you protect the team’s budget—let’s make sure every single dollar here earns back double in saved hours.',
      redefining:
        'That 25% isn’t an extra fee—it’s built-in launch insurance so you don’t pay twice to rebuild six months later.',
      consequence:
        'Going with the bare-bones quote saves $5,000 today and quietly costs $30,000 in delayed launch revenue and support firefighting.',
      'chunk-down':
        'Break that 25% down across twelve months and twenty teammates—it comes out to less than a cup of coffee per person per week.',
      'chunk-up':
        'Stepping up one level, we aren’t really discussing an expense—we’re choosing the cleanest investment in reliable growth.',
      analogy:
        'It’s like hiring a master carpenter who fixes the doorframe permanently in one visit versus a bargain patch you redo every season.',
      'change-frame-size':
        'Zoom out to eighteen months from now: a 25% upfront gap looks tiny compared to a smooth, rock-solid system scaling effortlessly.',
      'another-outcome':
        'The real scoreboard isn’t the lowest invoice on day one—it’s how fast your team hits its revenue goal without burnout.',
      'model-of-the-world':
        'Looking through your CFO’s eyes, predictable all-in costs with zero surprise overruns are actually the safest option on the table.',
      'reality-strategy':
        'How are we measuring "too expensive"—are we comparing identical scope and support hours, or comparing a full build against an incomplete estimate?',
      'counter-example':
        'Think back to the best tool your team ever bought—was it the cheapest option on the market, or the one that quietly saved you hours every week?',
      'hierarchy-of-criteria':
        'Staying lean on budget matters—yet protecting your launch date and customer reputation matters even more.',
      'apply-to-self':
        'If lowest upfront price were the only test, wouldn’t your own company have to be the cheapest brand in your industry—yet clients choose you for quality?',
      'meta-frame':
        'Sticker shock almost always shows up right before we map total ROI—once both timelines sit side by side, the real bargain becomes obvious.',
    },
  },
  {
    id: 'public-mistake',
    category: 'Inner Critic & Confidence',
    title: 'Public Mistake & Fear',
    beliefType: 'cause-effect',
    partA: 'Because I blanked out for ten seconds during my presentation,',
    connector: 'it ruined',
    partB: 'my credibility in front of leadership',
    clausePair: {
      first: 'I lost my train of thought for ten seconds on slide four',
      second: 'I recovered calmly and delivered the exact recommendation the room needed',
    },
    swappableSlots: [
      {
        label: 'The Pause',
        negative: 'humiliating freeze',
        neutral: 'brief ten-second pause',
        positive: 'composed moment of poise',
      },
      {
        label: 'Audience View',
        negative: 'secretly judging me',
        neutral: 'waiting for the next point',
        positive: 'rooting for a real human speaker',
      },
      {
        label: 'Aftermath',
        negative: 'permanent career stain',
        neutral: 'one imperfect meeting',
        positive: 'high-value live stage rep',
      },
    ],
    logicalLevels: [
      {
        level: 'Environment',
        floor: 1,
        label: 'Floor 1 · Environment',
        reframe: 'The room was noisy and the slide clicker lagged—anyone can lose a beat in that setup.',
      },
      {
        level: 'Behavior',
        floor: 2,
        label: 'Floor 2 · Behavior',
        reframe: 'You paused for ten seconds, took a steady breath, and finished the remaining fifteen minutes clearly.',
      },
      {
        level: 'Capabilities',
        floor: 3,
        label: 'Floor 3 · Capabilities',
        reframe: 'Recovering gracefully under pressure is actually a higher-level speaking skill than reciting robotically.',
      },
      {
        level: 'Beliefs & Values',
        floor: 4,
        label: 'Floor 4 · Beliefs & Values',
        reframe: 'Real credibility comes from honesty and solid substance, never flawless robotic delivery.',
      },
      {
        level: 'Identity',
        floor: 5,
        label: 'Floor 5 · Identity',
        reframe: 'You’re a composed, authentic communicator who stays steady even when the unexpected happens.',
      },
      {
        level: 'Purpose',
        floor: 6,
        label: 'Floor 6 · Purpose',
        reframe: 'Your voice was in that room to move an important project forward—and your composure helped the team see it clearly.',
      },
    ],
    chunking: {
      up: 'At a broader level, a ten-second pause is just ordinary live communication—every seasoned speaker has dozens of them.',
      down: 'Let’s zoom into the exact moment: out of a twenty-minute presentation, nineteen minutes and fifty seconds landed cleanly.',
      sideways: 'When a live musician misses one note and keeps the groove going without flinching, half the crowd doesn’t even notice and the rest respect the poise.',
    },
    patternReframes: {
      intention:
        'That tight feeling in your chest just proves how deeply you care about doing sharp, high-standard work for your team.',
      redefining:
        'You didn’t "blank out and bomb"—you paused deliberately to gather your exact phrasing before delivering your strongest point.',
      consequence:
        'Replaying ten seconds in shame will make you dread the next room, whereas laughing it off builds the exact unshakable poise executives admire.',
      'chunk-down':
        'Look at the actual math: ten seconds out of a 1,200-second talk is less than 1% of the room’s experience.',
      'chunk-up':
        'Zooming up a level, live hiccups are simply the normal texture of real human leadership—nobody hires a teleprompter to lead a team.',
      analogy:
        'It’s like tripping on one stair and catching your balance smoothly—two minutes later nobody is thinking about the stair, only where you’re headed.',
      'change-frame-size':
        'Fast-forward thirty days from today: can you even remember a ten-second pause *anyone else* had in a meeting last month?',
      'another-outcome':
        'The real goal wasn’t a spotless audition tape—it was getting alignment on your proposal, and the room left aligned.',
      'model-of-the-world':
        'From an executive’s chair, watching someone stay calm and recover after a brief pause actually builds *more* trust than slick perfection.',
      'reality-strategy':
        'How do you actually know your credibility dropped—did anyone say a negative word, or is your adrenaline replaying the pause at 10x volume?',
      'counter-example':
        'Remember when our CEO accidentally skipped two slides at the town hall and smiled through it? Everyone liked him even more afterward.',
      'hierarchy-of-criteria':
        'Sounding polished is nice—yet showing authentic courage and real-world composure under pressure earns way deeper respect.',
      'apply-to-self':
        'If one tiny ten-second pause truly ruined credibility, then nobody in human history who ever paused to think would have any credibility left!',
      'meta-frame':
        'Notice that harsh verdict only feels loud right now because of the "spotlight effect"—we always feel our own hiccups ten times sharper than the audience ever sees them.',
    },
  },
  {
    id: 'partner-blame-loop',
    category: 'Family & Relationships',
    title: 'Heated Partner Blame Loop',
    beliefType: 'cause-effect',
    partA: 'Because you walked into the other room during our disagreement,',
    connector: 'it proves',
    partB: 'you don’t care about fixing things between us',
    clausePair: {
      first: 'I stepped into the other room for ten minutes when our voices rose',
      second: 'I care too much about us to say something sharp I’d regret',
    },
    swappableSlots: [
      {
        label: 'The Pause',
        negative: 'cold stonewalling',
        neutral: 'taking a short break',
        positive: 'protecting our warmth so we can talk kindly',
      },
      {
        label: 'The Tension',
        negative: 'another pointless fight',
        neutral: 'a hard conversation',
        positive: 'a moment to understand each other deeper',
      },
      {
        label: 'Return Beat',
        negative: 'ignoring the problem',
        neutral: 'coming back later',
        positive: 'reconnecting with a clear, open heart',
      },
    ],
    logicalLevels: [
      {
        level: 'Environment',
        floor: 1,
        label: 'Floor 1 · Environment',
        reframe: 'It’s 10 PM after a brutal workday for both of us—tired kitchens are the worst place for big talks.',
      },
      {
        level: 'Behavior',
        floor: 2,
        label: 'Floor 2 · Behavior',
        reframe: 'I stepped out for ten minutes to cool down, and I should have said "I’m coming right back at 8:30" first.',
      },
      {
        level: 'Capabilities',
        floor: 3,
        label: 'Floor 3 · Capabilities',
        reframe: 'We’re learning how to hit pause cleanly so neither of us feels abandoned or cornered.',
      },
      {
        level: 'Beliefs & Values',
        floor: 4,
        label: 'Floor 4 · Beliefs & Values',
        reframe: 'Both of us prize honesty AND kindness—taking a breather is how we keep both alive.',
      },
      {
        level: 'Identity',
        floor: 5,
        label: 'Floor 5 · Identity',
        reframe: 'We’re partners on the same team, not opposing lawyers trying to win a verdict.',
      },
      {
        level: 'Purpose',
        floor: 6,
        label: 'Floor 6 · Purpose',
        reframe: 'We’re building a home where both of us feel completely safe, heard, and deeply loved.',
      },
    ],
    chunking: {
      up: 'At the core, both of us want the exact same thing right now: to feel safe, heard, and close again.',
      down: 'Let’s zoom into the exact painful moment: it wasn’t needing ten minutes to breathe—it was walking out without telling you when I’d come back.',
      sideways: 'Stepping off the stove when the pot starts boiling over isn’t abandoning dinner—it’s how you keep from burning the meal.',
    },
    patternReframes: {
      intention:
        'You’re pushing hard right now because you deeply want us close and resolved—and I want that exact closeness too.',
      redefining:
        'Stepping away wasn’t abandoning you—it was hitting pause on my own heat so I could come back and actually listen with love.',
      consequence:
        'If I stayed in the kitchen while furious, we’d trade sharp words that hurt for days; a ten-minute reset lets us solve this warmly tonight.',
      'chunk-down':
        'Let’s separate the two pieces: needing ten minutes to cool down was fine—leaving without saying "I’ll be back in ten" is the part I want to fix.',
      'chunk-up':
        'Zooming up, we aren’t fighting each other—we’re both trying to protect our bond in two different stress styles.',
      analogy:
        'It’s like calling a timeout in a close game—not because you’re quitting on your team, but because you want to regroup and play smart together.',
      'change-frame-size':
        'Look across the years we’ve built together—one rough twenty-minute evening doesn’t erase a single ounce of how deeply I care for you.',
      'another-outcome':
        'The real goal tonight isn’t proving who walked away first—it’s ending the night feeling genuinely heard and back on the same side.',
      'model-of-the-world':
        'Through your eyes, watching me walk out felt lonely and scary; through mine, my pulse was racing so fast I was terrified of snapping at you.',
      'reality-strategy':
        'I hear how loud my walking out felt—and how could you know what was inside my head when I didn’t say out loud that I was coming right back?',
      'counter-example':
        'Remember last month when we paused our budget talk for twenty minutes and took a walk? That ended up being our best conversation all year.',
      'hierarchy-of-criteria':
        'Settling this right this second feels urgent—yet speaking to each other with respect and tenderness matters even more to both of us.',
      'apply-to-self':
        'Wait—if caring means staying calm and kind, wouldn’t staying while angry actually show *less* care than taking five minutes to cool down first?',
      'meta-frame':
        'Notice the classic loop catching both of us: the more overwhelmed I feel, the quieter I get—and the quieter I get, the more abandoned you feel. Let’s break the loop right now.',
    },
  },
  {
    id: 'impostor-syndrome',
    category: 'Inner Critic & Confidence',
    title: 'Impostor Syndrome',
    beliefType: 'complex-equivalence',
    partA: 'Because I still have to look things up and ask questions in this senior role,',
    connector: 'it means',
    partB: 'I’m a fraud who is about to get found out',
    clausePair: {
      first: 'I don’t have every answer memorized off the top of my head',
      second: 'asking sharp questions and finding the real truth fast is exactly what senior leaders do',
    },
    swappableSlots: [
      {
        label: 'Not Knowing',
        negative: 'clueless fraud',
        neutral: 'still learning the domain',
        positive: 'curious, fast-adapting strategist',
      },
      {
        label: 'Asking Questions',
        negative: 'exposing my weakness',
        neutral: 'gathering context',
        positive: 'unlocking clarity for the whole room',
      },
      {
        label: 'Stretch Role',
        negative: 'lucky mistake',
        neutral: 'new level of responsibility',
        positive: 'earned frontier of growth',
      },
    ],
    logicalLevels: [
      {
        level: 'Environment',
        floor: 1,
        label: 'Floor 1 · Environment',
        reframe: 'You just stepped into a brand-new arena with bigger problems—of course the map isn’t memorized yet.',
      },
      {
        level: 'Behavior',
        floor: 2,
        label: 'Floor 2 · Behavior',
        reframe: 'Checking facts and asking clarifying questions prevents costly team mistakes every single week.',
      },
      {
        level: 'Capabilities',
        floor: 3,
        label: 'Floor 3 · Capabilities',
        reframe: 'Rapid learning and calm synthesis are literally the #1 capabilities that got you promoted here.',
      },
      {
        level: 'Beliefs & Values',
        floor: 4,
        label: 'Floor 4 · Beliefs & Values',
        reframe: 'True mastery values curiosity over pretending to know everything.',
      },
      {
        level: 'Identity',
        floor: 5,
        label: 'Floor 5 · Identity',
        reframe: 'You’re a lifelong builder expanding into a bigger room—not a finished statue.',
      },
      {
        level: 'Purpose',
        floor: 6,
        label: 'Floor 6 · Purpose',
        reframe: 'Showing up honestly and asking sharp questions models psychological safety for every junior teammate watching you.',
      },
    ],
    chunking: {
      up: 'At a higher level, looking things up isn’t fraud—it’s the scientific method in action.',
      down: 'Zoom down to the facts: name three concrete problems you already solved cleanly in the past sixty days.',
      sideways: 'Nobody calls a surgeon a fraud for checking the patient’s chart or consulting a specialist before operating—that’s what makes them great.',
    },
    patternReframes: {
      intention:
        'That anxious inner voice is actually trying to keep your standards high so you never grow complacent or sloppy.',
      redefining:
        'You aren’t a "fraud"—you’re an active learner operating right on the growth edge where real leadership happens.',
      consequence:
        'Hiding questions to look invincible leads to silent mistakes, while asking candidly builds fierce trust and rapid mastery.',
      'chunk-down':
        'Let’s get specific: which exact one or two domain gaps feel fuzzy right now so you can close them in two afternoons?',
      'chunk-up':
        'Step up a level: feeling stretched in a new role is simply what genuine career expansion feels like from the inside.',
      analogy:
        'Even airline captains run through a printed checklist before every single takeoff—not because they’re impostors, but because pros verify instead of guessing.',
      'change-frame-size':
        'Remember your very first month in your *previous* job? It felt huge then too—six months from now today’s stretch will feel second nature.',
      'another-outcome':
        'You weren’t hired to be a trivia machine—you were hired to make sharp decisions and move the team forward.',
      'model-of-the-world':
        'Seen through the hiring panel’s eyes, they interviewed twenty strong candidates and deliberately picked *you* for your judgment and trajectory.',
      'reality-strategy':
        'What concrete evidence says you’re a fraud—have you failed your reviews, or are you treating normal stretch-zone discomfort as proof of guilt?',
      'counter-example':
        'Look at the most respected senior leaders you’ve worked with—haven’t you watched them say "Great question, let’s look that up together" without losing an ounce of respect?',
      'hierarchy-of-criteria':
        'Feeling instantly omniscient is comforting—yet staying honest, curious, and getting the right answer for the team matters infinitely more.',
      'apply-to-self':
        'Wait—if you were truly a clueless fraud, how did you fool a whole panel of experienced leaders AND deliver results every quarter?',
      'meta-frame':
        'Impostor syndrome almost exclusively hits conscientious high-achievers—because the more you learn, the clearer you see how big the ocean is.',
    },
  },
  {
    id: 'skeptical-execs',
    category: 'Work & Negotiation',
    title: 'Skeptical Executive Team',
    beliefType: 'cause-effect',
    partA: 'Because changing our core workflow feels disruptive,',
    connector: 'it will derail',
    partB: 'our quarterly delivery targets',
    clausePair: {
      first: 'shifting to the streamlined workflow takes one focused sprint of adjustment',
      second: 'it doubles delivery speed across the next three quarters',
    },
    swappableSlots: [
      {
        label: 'The Change',
        negative: 'chaotic disruption',
        neutral: 'process transition',
        positive: 'controlled operational upgrade',
      },
      {
        label: 'Executive Caution',
        negative: 'stubborn resistance to progress',
        neutral: 'protecting quarterly predictability',
        positive: 'disciplined risk stewardship',
      },
      {
        label: 'Rollout Plan',
        negative: 'risky big-bang gamble',
        neutral: 'phased rollout',
        positive: 'zero-risk two-week sandbox pilot',
      },
    ],
    logicalLevels: [
      {
        level: 'Environment',
        floor: 1,
        label: 'Floor 1 · Environment',
        reframe: 'We run the pilot inside one isolated squad with zero touch on live customer pipelines.',
      },
      {
        level: 'Behavior',
        floor: 2,
        label: 'Floor 2 · Behavior',
        reframe: 'We measure cycle time daily for fourteen days and only expand if throughput beats baseline by 20%.',
      },
      {
        level: 'Capabilities',
        floor: 3,
        label: 'Floor 3 · Capabilities',
        reframe: 'This gives our teams a repeatable capability to ship cleanly without late-night heroics.',
      },
      {
        level: 'Beliefs & Values',
        floor: 4,
        label: 'Floor 4 · Beliefs & Values',
        reframe: 'Disciplined experimentation is how great companies protect predictability *and* stay ahead of the market.',
      },
      {
        level: 'Identity',
        floor: 5,
        label: 'Floor 5 · Identity',
        reframe: 'We’re an evidence-led executive team—we don’t gamble on hype, and we don’t freeze in old bottlenecks either.',
      },
      {
        level: 'Purpose',
        floor: 6,
        label: 'Floor 6 · Purpose',
        reframe: 'Clearing internal friction frees our best minds to build breakthroughs our customers rave about.',
      },
    ],
    chunking: {
      up: 'At the strategic level, we’re both protecting predictable execution—the only question is whether the old bottleneck is the real threat.',
      down: 'Instead of changing the whole org at once, let’s shatter this into one five-person pilot on a single low-risk queue.',
      sideways: 'It’s like repaving one lane of a busy highway overnight while traffic keeps flowing smoothly in the other three lanes.',
    },
    patternReframes: {
      intention:
        'I completely respect how fiercely this room guards quarterly reliability—that exact discipline is why we built a zero-risk pilot design.',
      redefining:
        'This isn’t a disruptive overhaul—it’s a surgical two-week bottleneck removal.',
      consequence:
        'Keeping the current manual handoffs feels quiet this month, yet it guarantees we hit a hard capacity wall right before Q4 peak.',
      'chunk-down':
        'We don’t need to move the whole company—which single low-risk team or workflow could test this safely for ten business days?',
      'chunk-up':
        'Zooming up, every process upgrade is really just risk management against falling behind faster competitors.',
      analogy:
        'It’s like a pit crew changing tires in three seconds—stopping briefly feels slower on lap 20, yet it’s the only reason you finish first on lap 60.',
      'change-frame-size':
        'Zoom out across the full fiscal year: five days of ramp-up buys us forty extra days of engineering capacity before December.',
      'another-outcome':
        'The real risk isn’t a mild adjustment week—it’s burning out our top builders on manual toil while competitors ship twice as fast.',
      'model-of-the-world':
        'From our frontline engineers’ seats, the current workflow is *already* disrupting delivery every single afternoon.',
      'reality-strategy':
        'How will we know whether it helps or slows us down without live numbers—let’s let fourteen days of clean metrics decide instead of guessing.',
      'counter-example':
        'Remember when we migrated our billing stack last spring? Everyone feared a dip, and our team actually beat Q2 targets by 14%.',
      'hierarchy-of-criteria':
        'Protecting this month’s smoothness matters—yet building a company that can double throughput next year matters even more.',
      'apply-to-self':
        'If avoiding every short-term adjustment were the rule, we’d still be running on our very first year-one tools—and we never would have scaled here.',
      'meta-frame':
        'Skepticism in an executive room is a healthy immune system—our job isn’t to bypass it, it’s to satisfy it with clean guardrails and hard pilot data.',
    },
  },
  {
    id: 'perfectionism-paralysis',
    category: 'Inner Critic & Confidence',
    title: 'Perfectionism Paralysis',
    beliefType: 'cause-effect',
    partA: 'If I publish my work before every detail is 100% flawless,',
    connector: 'people will think',
    partB: 'I do sloppy, amateur work',
    clausePair: {
      first: 'version one still has a few rough edges I can refine later',
      second: 'shipping it today puts real value in people’s hands and gives me real feedback to make version two brilliant',
    },
    swappableSlots: [
      {
        label: 'Version One',
        negative: 'sloppy unfinished junk',
        neutral: 'first public draft',
        positive: 'living version one ready for real impact',
      },
      {
        label: 'Polishing Delay',
        negative: 'cowardly procrastination',
        neutral: 'extended revising',
        positive: 'high craft ready to meet real readers',
      },
      {
        label: 'Feedback',
        negative: 'harsh public judgment',
        neutral: 'audience reactions',
        positive: 'free precision fuel for version two',
      },
    ],
    logicalLevels: [
      {
        level: 'Environment',
        floor: 1,
        label: 'Floor 1 · Environment',
        reframe: 'Set a crisp Friday 2 PM ship timer and share it with ten trusted readers first.',
      },
      {
        level: 'Behavior',
        floor: 2,
        label: 'Floor 2 · Behavior',
        reframe: 'Hit publish on a clean 85% draft, collect three real notes, and polish the parts readers actually care about.',
      },
      {
        level: 'Capabilities',
        floor: 3,
        label: 'Floor 3 · Capabilities',
        reframe: 'Fast iteration is how every master craftsman actually achieves world-class polish.',
      },
      {
        level: 'Beliefs & Values',
        floor: 4,
        label: 'Floor 4 · Beliefs & Values',
        reframe: 'Generous, real-world usefulness beats invisible perfection sitting in a private folder.',
      },
      {
        level: 'Identity',
        floor: 5,
        label: 'Floor 5 · Identity',
        reframe: 'You’re a bold finisher and builder—not a museum curator of unpublished drafts.',
      },
      {
        level: 'Purpose',
        floor: 6,
        label: 'Floor 6 · Purpose',
        reframe: 'Someone out there genuinely needs what you made right now, even if a tiny corner isn’t gilded yet.',
      },
    ],
    chunking: {
      up: 'At a higher level, publishing version one isn’t lowering standards—it’s entering the real learning loop.',
      down: 'Zoom down: out of ten details you’re tweaking right now, which single one actually affects the user’s experience, and which nine are invisible?',
      sideways: 'A playwright never perfects a script alone in an attic—preview nights in front of real audiences are how great plays get sharp.',
    },
    patternReframes: {
      intention:
        'Your urge to keep polishing comes from genuine pride in your craft and deep respect for the people who’ll experience it.',
      redefining:
        'Shipping at 90% isn’t "sloppy"—it’s disciplined momentum that lets real-world signal guide the final 10%.',
      consequence:
        'Polishing in private forever guarantees zero impact and slow burnout, whereas shipping weekly compounds your craft ten times faster.',
      'chunk-down':
        'List the exact three must-have criteria for "clean and genuinely helpful"—once those three check green, it’s ready to fly.',
      'chunk-up':
        'Zoom up one level: every beloved product, song, or book you admire started as a brave imperfect draft that improved in public.',
      analogy:
        'You can’t steer a parked car—rolling version one onto the road is the only way the steering wheel actually works.',
      'change-frame-size':
        'Look five projects ahead: nobody remembers the tiny kerning tweak on release 1.0, only that you actually shipped and kept improving.',
      'another-outcome':
        'The real goal isn’t dodging imaginary criticism—it’s helping real people solve a real problem today.',
      'model-of-the-world':
        'Through your audience’s eyes, a helpful tool they can use *today* beats a mythical masterpiece that arrives never.',
      'reality-strategy':
        'How do you actually know people will call it sloppy—have you shown even two real users yet, or are you letting your inner critic vote for everyone?',
      'counter-example':
        'Think of your favorite app or creator—look back at their very first release! It was rough around the edges, and people loved it anyway.',
      'hierarchy-of-criteria':
        'Flawless polish feels safe—yet making a real difference and actually living your creative mission matters infinitely more.',
      'apply-to-self':
        'Wait—isn’t keeping helpful work locked in a drawer forever actually a pretty imperfect way to pursue perfection?',
      'meta-frame':
        'Perfectionism wears the disguise of "high standards," yet most of the time it’s simply fear of judgment wearing a tuxedo.',
    },
  },
];
