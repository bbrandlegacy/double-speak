export interface SwappableSlot {
  id: string;
  original: string;
  options: Array<{
    word: string;
    slant: 'positive' | 'neutral' | 'negative';
    shiftNote: string;
  }>;
}

export interface WorkbenchSentence {
  id: string;
  category: 'Core Belief' | 'Negotiation & Debate' | 'Self-Mastery' | 'Thought Virus';
  title: string;
  beliefType: 'Cause-Effect' | 'Complex Equivalence';
  partA: string;
  connector: string;
  partB: string;
  clausePair: {
    first: string;
    second: string;
    connectiveNotes: {
      but: string;
      and: string;
      evenThough: string;
    };
    normalOrderNote: string;
    reversedOrderNote: string;
  };
  swappableSlots: SwappableSlot[];
  logicalLevels: {
    environment: string;
    behavior: string;
    capability: string;
    beliefs: string;
    identity: string;
  };
  chunking: {
    targetWord: string;
    up: string[];
    down: string[];
    lateral: string[];
  };
  patternReframes: Record<string, string>;
}

export const WORKBENCH_SENTENCES: WorkbenchSentence[] = [
  {
    id: 'long-held-belief',
    category: 'Core Belief',
    title: 'The Entrenched Habit',
    beliefType: 'Cause-Effect',
    partA: 'I have held this belief for such a long time',
    connector: 'therefore',
    partB: 'it will be difficult to change',
    clausePair: {
      first: 'I want to change this belief',
      second: 'I have held it for a very long time',
      connectiveNotes: {
        but: 'Discounts your desire to change — pushes “held it a long time” into the glowing foreground as an obstacle.',
        and: 'Places both facts side by side with equal weight — neutral, objective, zero automatic blockage.',
        evenThough: 'Locks “I want to change” in the foreground while demoting age of the belief into harmless background context.',
      },
      normalOrderNote: 'Foregrounds the outcome (“I want to change”), treating history as background context.',
      reversedOrderNote: 'Foregrounds the obstacle (“held it a long time”), making change feel like an uphill fight.',
    },
    swappableSlots: [
      {
        id: 'held',
        original: 'held this belief for a long time',
        options: [
          { word: 'practiced this old habit for years', slant: 'positive', shiftNote: 'Turns a permanent trait into a practiced skill you can un-practice.' },
          { word: 'held onto this boundary tenaciously', slant: 'neutral', shiftNote: 'Highlights active agency — if you are holding it, you can let go.' },
          { word: 'been trapped in this belief forever', slant: 'negative', shiftNote: 'Deepens helplessness by framing yourself as a prisoner.' },
        ],
      },
      {
        id: 'difficult',
        original: 'difficult to change',
        options: [
          { word: 'unfamiliar at first to update', slant: 'positive', shiftNote: 'Shifts from hard/impossible to merely “new” — like upgrading software.' },
          { word: 'challenging to let go of', slant: 'neutral', shiftNote: 'Acknowledges effort without closing the door.' },
          { word: 'impossible to escape', slant: 'negative', shiftNote: 'Locks the mind into an Impossibility Frame.' },
        ],
      },
    ],
    logicalLevels: {
      environment: 'This old environment kept reinforcing that outdated assumption.',
      behavior: 'I have repeated that particular reaction many times in the past.',
      capability: 'I haven’t yet practiced the mental tools to update it quickly.',
      beliefs: 'I currently believe long-held habits require a long time to shift.',
      identity: 'I am a rigid person who can’t change who I am.',
    },
    chunking: {
      targetWord: 'changing a belief',
      up: ['evolving a form of knowledge', 'natural life-cycle adaptation', 'updating a mental map'],
      down: ['questioning one assumption', 'testing one living exception', 'swapping a single connective word'],
      lateral: ['patching legacy code once you know the language', 'repealing an old law with one decisive vote', 'a sudden overnight shift in climate'],
    },
    patternReframes: {
      intention: 'I admire your desire to be realistic and honest with yourself — let’s look realistically at the quickest lever to update it.',
      redefining: 'Yes, a familiar boundary you’ve held onto tenaciously can initially feel strange to step beyond.',
      consequence: 'Anticipating that something will be difficult often makes it feel surprisingly easy once you start.',
      'chunk-down': 'Instead of changing the entire belief all at once, what if you just shifted one tiny piece of it today?',
      'chunk-up': 'The past does not dictate the future. Any form of knowledge updates rapidly once reconnected to new feedback.',
      analogy: 'A belief is like software code — its age doesn’t matter, only whether you know the programming language.',
      'change-frame-size': 'Ten years from now, you’ll barely remember you ever held this belief — and your future self will thank you.',
      'another-outcome': 'The goal isn’t “changing a belief” — it’s making your map congruent with who you are becoming now.',
      'model-of-the-world': 'Most people don’t even realize their limits are editable beliefs — from their map, you’re already miles ahead.',
      'reality-strategy': 'What specific qualities in the pictures or tone of voice in your head make changing it feel “difficult”?',
      'counter-example': 'Old memories actually grow *weaker* and easier to rewrite over time — and people shift lifelong beliefs in a single moment of insight.',
      'hierarchy-of-criteria': 'Whether a belief serves your mission and integrity is far more important than how many years you’ve owned it.',
      'apply-to-self': 'How difficult would it be to change your belief that long-held beliefs are difficult to change?',
      'meta-frame': 'Perhaps you only believe it’s hard to change because until now you hadn’t practiced a structured toolkit.',
    },
  },
  {
    id: 'too-expensive',
    category: 'Negotiation & Debate',
    title: 'The Price Objection',
    beliefType: 'Complex Equivalence',
    partA: 'This proposal costs more than we planned',
    connector: 'means',
    partB: 'it is too expensive and unrealistic',
    clausePair: {
      first: 'This proposal solves our core bottleneck',
      second: 'it costs more than our initial estimate',
      connectiveNotes: {
        but: 'Erases the solution — leaves the room staring only at the price tag.',
        and: 'Balances value and cost equally so both can be engineered.',
        evenThough: 'Keeps the core breakthrough front-and-center while treating price as a solvable detail.',
      },
      normalOrderNote: 'Leads with solving the bottleneck — frames the budget as an investment toward an outcome.',
      reversedOrderNote: 'Leads with cost — puts the listener into a defensive scarcity frame immediately.',
    },
    swappableSlots: [
      {
        id: 'expensive',
        original: 'too expensive',
        options: [
          { word: 'a high-leverage strategic investment', slant: 'positive', shiftNote: 'Moves from “loss” to “asset/ROI” frame.' },
          { word: 'above our current line-item budget', slant: 'neutral', shiftNote: 'Turns an accusation (“overpriced”) into a solvable cash-flow puzzle.' },
          { word: 'a blatant rip-off', slant: 'negative', shiftNote: 'Triggers polarization and forces an adversarial fight.' },
        ],
      },
      {
        id: 'unrealistic',
        original: 'unrealistic',
        options: [
          { word: 'ambitious until we phase the milestones', slant: 'positive', shiftNote: 'Transforms a killer criticism into a constructive HOW question.' },
          { word: 'requiring concrete proof points', slant: 'neutral', shiftNote: 'Moves Critic from Spoiler to Advisor.' },
          { word: 'completely naive fantasy', slant: 'negative', shiftNote: 'Attacks competence and shuts down collaboration.' },
        ],
      },
    ],
    logicalLevels: {
      environment: 'This quarter’s budget line is tight.',
      behavior: 'This specific pricing tier wasn’t structured for phased payments.',
      capability: 'We haven’t yet mapped out how to finance this cleanly.',
      beliefs: 'We value disciplined ROI and avoiding wasteful spend.',
      identity: 'We aren’t the kind of team that can afford top-tier solutions.',
    },
    chunking: {
      targetWord: 'expense',
      up: ['capital allocation', 'cash-flow considerations', 'energy invested for growth'],
      down: ['onboarding fee', 'monthly seat cost', 'engineering hours saved per week'],
      lateral: ['buying premium brakes for a mountain highway', 'the caloric energy required to build muscle'],
    },
    patternReframes: {
      intention: 'I appreciate how fiercely you protect our resources and insist on real value for every dollar.',
      redefining: 'Is it that you think the proposal is overpriced, or are you concerned about cash-flow timing this quarter?',
      consequence: 'Choosing the cheapest patch today usually costs three times as much in rework and churn next year.',
      'chunk-down': 'Strip out base maintenance — the only part costing extra is the automation engine that pays for itself in 90 days.',
      'chunk-up': 'This isn’t an isolated expense; it’s a capital-allocation choice between recurring drag and compounding leverage.',
      analogy: 'Calling this “too expensive” is like saying a gym membership wastes energy — the energy is what builds the strength.',
      'change-frame-size': 'Spread across 36 months and 200 users, it works out to less than a cup of coffee per person per week.',
      'another-outcome': 'The question isn’t how to minimize today’s invoice — it’s how to maximize net margin by Q4.',
      'model-of-the-world': 'A CFO looking at five-year unit economics would call this our highest-yield line item.',
      'reality-strategy': 'What specific benchmark or number are you comparing this against to feel it’s “too high”?',
      'counter-example': 'We paid double this for cloud infrastructure last year — and nobody called it expensive because uptime paid back 10x.',
      'hierarchy-of-criteria': 'Protecting our market lead and customer trust is far more critical than hitting an arbitrary initial estimate.',
      'apply-to-self': 'Can we really *afford* to keep holding onto a budget ceiling that costs us growth every month?',
      'meta-frame': 'Initial sticker shock usually happens when a proposal is judged against yesterday’s baseline instead of tomorrow’s scale.',
    },
  },
  {
    id: 'ai-argument',
    category: 'Negotiation & Debate',
    title: 'The Modern Debate (AI & Edge)',
    beliefType: 'Cause-Effect',
    partA: 'AI automates creative and analytical work',
    connector: 'causes',
    partB: 'humans to lose their edge and relevance',
    clausePair: {
      first: 'AI handles routine execution faster than humans',
      second: 'human taste and judgment still steer the direction',
      connectiveNotes: {
        but: 'Makes human judgment dominate and frames AI speed as secondary.',
        and: 'Creates a true partnership model — speed plus direction.',
        evenThough: 'Locks AI’s speed in the foreground while acknowledging human steering.',
      },
      normalOrderNote: 'Leads with AI execution power, then qualifies with human judgment.',
      reversedOrderNote: 'Leads with human judgment as the driver, framing AI as an amplifier.',
    },
    swappableSlots: [
      {
        id: 'automates',
        original: 'automates creative work',
        options: [
          { word: 'accelerates drafting and exploration', slant: 'positive', shiftNote: 'Frames AI as an exoskeleton rather than a replacement.' },
          { word: 'handles repetitive pattern generation', slant: 'neutral', shiftNote: 'Shatters the claim down to what AI mechanically does.' },
          { word: 'erases human artistry', slant: 'negative', shiftNote: 'Inflames identity threat and fear.' },
        ],
      },
      {
        id: 'relevance',
        original: 'lose their edge and relevance',
        options: [
          { word: 'shift upward to higher-level synthesis', slant: 'positive', shiftNote: 'Frames change as an elevation of skill level.' },
          { word: 'redefine which skills are scarce', slant: 'neutral', shiftNote: 'Objective economic feedback frame.' },
          { word: 'become completely obsolete', slant: 'negative', shiftNote: 'Triggers hopelessness and panic.' },
        ],
      },
    ],
    logicalLevels: {
      environment: 'New AI tools have flooded our industry this year.',
      behavior: 'Some routine drafts are now generated by prompts instead of typed by hand.',
      capability: 'Learning to direct, critique, and integrate AI outputs is a learnable skill.',
      beliefs: 'We believe craftsmanship and original thinking matter deeply.',
      identity: 'Humans are becoming obsolete thinkers.',
    },
    chunking: {
      targetWord: 'creative work',
      up: ['human meaning-making', 'cultural evolution', 'problem-solving'],
      down: ['framing the right question', 'generating rough drafts', 'curating taste', 'taking responsibility for truth'],
      lateral: ['photography liberating painters to invent modern art', 'calculators elevating mathematicians beyond long division'],
    },
    patternReframes: {
      intention: 'You clearly care deeply about human mastery and making sure people stay sharp and meaningful.',
      redefining: 'It doesn’t replace thinking — it automates raw drafting so humans can focus on judgment and taste.',
      consequence: 'Believing AI makes you irrelevant is a self-fulfilling prophecy that stops you from learning how to wield it.',
      'chunk-down': 'Which exact part of creativity is threatened — framing the problem, lived taste, or typing the first rough draft?',
      'chunk-up': 'Every cognitive tool in history — from writing to computers — has expanded the scale of what one mind can create.',
      analogy: 'Photography didn’t kill painting — it freed painters from copying reality and sparked modern art.',
      'change-frame-size': 'Fifty years from now, we’ll view AI literacy the same way we view reading and spreadsheets today.',
      'another-outcome': 'The real game isn’t competing with machines on speed — it’s deciding what is worth building in the first place.',
      'model-of-the-world': 'A film director doesn’t feel obsolete because they don’t grind camera lenses — they orchestrate the vision.',
      'reality-strategy': 'When you picture “losing relevance,” are you looking at real high-leverage practitioners, or an imagined worst-case movie?',
      'counter-example': 'Chess engines beat humans 25 years ago, yet more humans play and study chess at a higher level today than ever in history.',
      'hierarchy-of-criteria': 'Amplifying human impact and solving harder problems matters more than preserving old manual workflows.',
      'apply-to-self': 'Isn’t outsourcing your outlook on the future to a rigid fear the exact way a person loses their edge?',
      'meta-frame': 'Fear of obsolescence is a predictable transition reaction whenever society upgrades its primary cognitive tool.',
    },
  },
  {
    id: 'not-speaking-up',
    category: 'Self-Mastery',
    title: 'The Identity Verdict',
    beliefType: 'Complex Equivalence',
    partA: 'Not speaking up in confrontation',
    connector: 'means',
    partB: 'I am a coward',
    clausePair: {
      first: 'I stayed calm and kept the situation safe',
      second: 'I didn’t confront them immediately',
      connectiveNotes: {
        but: 'Dismisses your composure and makes hesitation feel like failure.',
        and: 'Recognizes both the calm state and the unfinished conversation.',
        evenThough: 'Honors your emotional regulation while keeping confrontation as a future choice.',
      },
      normalOrderNote: 'Foregrounds emotional control and safety first.',
      reversedOrderNote: 'Foregrounds the missed confrontation, pulling attention into regret.',
    },
    swappableSlots: [
      {
        id: 'not-speaking',
        original: 'not speaking up',
        options: [
          { word: 'choosing my timing strategically', slant: 'positive', shiftNote: 'Turns hesitation into tactical deliberation.' },
          { word: 'pausing before responding', slant: 'neutral', shiftNote: 'Removes harsh self-judgment.' },
          { word: 'backing down in silence', slant: 'negative', shiftNote: 'Reinforces a victim frame.' },
        ],
      },
      {
        id: 'coward',
        original: 'a coward',
        options: [
          { word: 'someone sharpening assertive phrasing', slant: 'positive', shiftNote: 'Drops Identity heat down to learnable Capability!' },
          { word: 'cautious and aware of stakes', slant: 'neutral', shiftNote: 'Reframes hesitation as awareness of consequences.' },
          { word: 'spineless', slant: 'negative', shiftNote: 'Identity-level killer label.' },
        ],
      },
    ],
    logicalLevels: {
      environment: 'That room was heated and high-stakes.',
      behavior: 'In that specific 30-second moment, I stayed silent.',
      capability: 'I haven’t yet drilled crisp verbal pushback scripts under pressure.',
      beliefs: 'I value harmony and want to avoid escalating unnecessary conflict.',
      identity: 'I am a coward.',
    },
    chunking: {
      targetWord: 'speaking up',
      up: ['communicating boundaries', 'acting with congruence', 'navigating social power'],
      down: ['breathing steadily', 'naming the positive motive', 'asking one calm HOW question'],
      lateral: ['a martial artist stepping off the line of force before countering', 'a chess player pausing to calculate three moves ahead'],
    },
    patternReframes: {
      intention: 'Your silence was trying to protect peace, dignity, and avoid making a reactive mess.',
      redefining: 'You weren’t being cowardly — you were being deliberate until you had the cleanest words.',
      consequence: 'Caution stops you from rushing blindly — it makes you far more strategic in the long run.',
      'chunk-down': 'You kept composure and didn’t lose your temper — the only piece missing was one boundary sentence.',
      'chunk-up': 'Pausing under pressure is an adaptive stress response, not a character flaw.',
      analogy: 'Even the sharpest debaters take a beat before answering — stepping back isn’t surrender, it’s aiming.',
      'change-frame-size': 'Everyone freezes in a few high-stakes moments; one quiet minute doesn’t define your decade.',
      'another-outcome': 'The outcome isn’t proving you’re “loud” — it’s acting with congruence, wisdom, and self-respect.',
      'model-of-the-world': 'A diplomat would call holding your fire in a heated room disciplined statesmanship.',
      'reality-strategy': 'How specifically do you replay that memory — zooming in on one silence while muting every time you *have* stood up?',
      'counter-example': 'Think of a time you stayed quiet out of pure wisdom, or a time you *did* speak up clearly — both break the “coward” rule.',
      'hierarchy-of-criteria': 'Acting with wisdom and long-term effectiveness matters more than reacting loudly in the heat of the moment.',
      'apply-to-self': 'Isn’t blindly accepting a harsh label about yourself without questioning it the real thing to push back on?',
      'meta-frame': 'Calling yourself a “coward” is just an old shortcut your mind uses when you haven’t rehearsed a sharper move yet.',
    },
  },
  {
    id: 'thought-virus-prepare',
    category: 'Thought Virus',
    title: 'The Trojan Horse Trap',
    beliefType: 'Cause-Effect',
    partA: 'You really care about the people counting on you',
    connector: 'therefore',
    partB: 'you shouldn’t give them false hope by fighting the odds',
    clausePair: {
      first: 'I care deeply about the people counting on me',
      second: 'I will keep fighting for the strongest possible outcome',
      connectiveNotes: {
        but: 'Creates a false conflict between caring and fighting.',
        and: 'Unites deep care with relentless determination.',
        evenThough: 'Anchors love and loyalty regardless of uncertainty.',
      },
      normalOrderNote: 'Aligns care directly with fighting forward.',
      reversedOrderNote: 'Shows fighting forward as the expression of caring.',
    },
    swappableSlots: [
      {
        id: 'leave',
        original: 'give them false hope',
        options: [
          { word: 'model courage and clear-eyed agency', slant: 'positive', shiftNote: 'Shatters the Trojan assumption that defeat is guaranteed.' },
          { word: 'pair practical prep with fierce determination', slant: 'neutral', shiftNote: 'Breaks the false binary (either/or double bind).' },
          { word: 'set them up for crushing disappointment', slant: 'negative', shiftNote: 'Amplifies guilt to force submission.' },
        ],
      },
    ],
    logicalLevels: {
      environment: 'This is a high-stakes, uncertain situation.',
      behavior: 'Handling practical logistics takes a few organized hours.',
      capability: 'We can plan prudently *and* pursue every breakthrough at once.',
      beliefs: 'Caring deeply means showing up with both wisdom and courage.',
      identity: 'If I keep pushing forward, I am selfish and unrealistic.',
    },
    chunking: {
      targetWord: 'prepared',
      up: ['acting responsibly with love', 'building lasting resilience'],
      down: ['organizing logistics on Tuesday', 'modeling calm optimism daily', 'exploring every option'],
      lateral: ['a captain checking the lifeboats *while* steering boldly through the storm'],
    },
    patternReframes: {
      intention: 'I hear that your real motive is making sure everyone is protected and cared for responsibly.',
      redefining: 'The greatest way to prepare the people I love is modeling courage, clarity, and refusing to surrender early.',
      consequence: 'Accepting defeat prematurely drains the very energy and clarity that creates breakthroughs.',
      'chunk-down': 'Practical contingency plans take one afternoon — the other 99% of my energy belongs to winning.',
      'chunk-up': 'True care encompasses both wise planning and fierce hope; neither excludes the other.',
      analogy: 'A pilot runs the emergency checklist *and* flies the plane safely home — preparing doesn’t mean planning to crash.',
      'change-frame-size': 'What lesson do I want people carrying for the next 30 years — surrender or steady resilience?',
      'another-outcome': 'The goal isn’t bracing for the worst — it’s expanding every real avenue toward the best outcome.',
      'model-of-the-world': 'Notice you’re speaking from past group averages, not what one committed person can build.',
      'reality-strategy': 'What makes you treat the worst outcome as already fixed rather than one probability among many?',
      'counter-example': 'Countless outliers planned practically *and* stayed fiercely committed — outperforming every grim forecast.',
      'hierarchy-of-criteria': 'Teaching the people I love how to face adversity with agency matters more than conforming to pessimism.',
      'apply-to-self': 'If we truly want to avoid false illusions, shouldn’t we avoid preaching *false despair* too?',
      'meta-frame': 'That sentence packs an unspoken assumption inside a noble value — once we separate caring from giving up, the trap dissolves.',
    },
  },
];
