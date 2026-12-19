# DOUBLE SPEAK · Mentis Labs — Product, UX & Design Systems Playbook

> **Version:** 2.0 (Clean-Slate Flagship)
> **Scope:** Authoritative product, UX, visual design, motion, gamification, and architecture specification for the entire Double Speak swarm.

---

## 1. Product Identity & Brand Voice

- **Brand:** **DOUBLE SPEAK · Mentis Labs**
- **10-Second Stranger Promise:** A 5-minute-a-day interactive brain trainer that helps everyday people turn tense arguments, unfair criticism, price pushback, and inner self-doubt into calm, disarming comebacks — without sounding scripted or robotic.
- **Voice & Tone:** Warm, razor-sharp, practical, and encouraging. Write like a world-class communication coach sitting across a café table, never like an academic textbook.
- **Zero-Baggage Editorial Policy:**
  - Every move, mental model, boss, and lesson uses original, consumer-facing **Frame-Craft** naming that tells a newcomer what the move *does* on sight (e.g., *Heart-Read*, *Word-Flip*, *Domino Cast*, *Shatter*, *Ascend*, *Mirror Leap*, *Time-Zoom*, *Scoreboard Swap*, *Lens Shift*, *Truth Audit*, *Rule-Breaker*, *Trump Card*, *Boomerang*, *Outframe*).
  - Zero author citations, source-book mentions, or chapter numbers anywhere in UI, copy, metadata, or code comments.
- **Multi-Course Vision:** Course 1 (*Frame-Craft*) ships live with 10 progressive sections. The architecture natively supports modular expansion courses (e.g., precision questioning, conversational framing, state design) in the same Skill Path, Forge, Atlas, Crucible, and Profile shell.

---

## 2. Aesthetic Direction: Modern Atelier + Midnight Luxury

Double Speak rejects cold dark-only hacker dashboards in favor of **Modern Atelier** — an editorial, museum-grade daylight experience designed for the widest consumer appeal — paired with a 1-tap **Midnight Luxury** dark mode for evening sessions.

### Color & Surface Tokens (`src/index.css`)

| Role | Modern Atelier (Default Daylight) | Midnight Luxury (`.dark`) |
|---|---|---|
| Primary Canvas (`--atelier-bg`) | Warm Museum Porcelain `#F8F6F1` | Warm Obsidian Charcoal `#0F1117` |
| Elevated Card (`--atelier-bg-elevated`) | Crisp Paper White `#FFFFFF` | Deep Slate Panel `#171A24` |
| Subtle Surface (`--atelier-bg-subtle`) | Soft Linen `#F1EDE5` | Recessed Charcoal `#1E2230` |
| Primary Ink (`--atelier-ink`) | Deep Editorial Ink `#141624` | Warm Ivory `#F5F2EB` |
| Muted Ink (`--atelier-ink-muted`) | Slate Ink `#52576E` | Cool Ash `#A4AAC0` |
| Border (`--atelier-border`) | Warm Stone `#E5DFD3` | Charcoal Line `#282D3E` |
| Hero Primary Accent | Editorial Indigo `#4F46E5` | Luminous Indigo `#818CF8` |
| Prestige / Mastery Accent | Burnished Gold `#CA8A04` | Champagne Gold `#EAB308` |

### Semantic Accent System (`AccentColor`)
Every quadrant, section, and move maps cleanly to one of 5 high-contrast semantic tokens in `ACCENT_STYLES` (`src/components/ui/Primitives.tsx`):
- **`gold`**: Soften & Redirect (*Heart-Read*, *Word-Flip*, *Domino Cast*), streaks, prestige badges, and Midnight Luxury highlights.
- **`indigo`**: Zoom & Reframe (*Shatter*, *Ascend*, *Mirror Leap*), primary navigation actions, and default CTAs.
- **`emerald`**: Shift Perspective (*Time-Zoom*, *Scoreboard Swap*, *Lens Shift*), confirmed wins, and correct answers.
- **`violet`**: Test the Logic (*Truth Audit*, *Trump Card*, *Outframe*), deep structural insights, and elite drills.
- **`rose`**: High-impact counter-moves (*Rule-Breaker*, *Boomerang*), boss pressure, focus hearts, and corrective feedback.

### Theme Persistence & Zero-Flash Boot
- Persisted under `localStorage` key **`double_speak_theme_v2`** (`'light'` | `'dark'`).
- Default is **light** (Modern Atelier Daylight) when unset.
- `index.html` runs a synchronous inline `<script>` before first paint to toggle `document.documentElement.classList` and update `<meta name="theme-color">`, guaranteeing zero white/dark flash on reload.

---

## 3. Typography Hierarchy

Three intentionally paired Google Fonts loaded in `index.html`:

1. **Editorial Display — `Instrument Serif` (`.font-editorial`)**
   - Used for hero headlines, welcome promise statements, quote callouts, boss names, and celebratory rank unlocks.
   - Always generous line-height (`1.08–1.18`) and slightly tightened tracking (`-0.01em`).
2. **Primary UI & Reading — `Plus Jakarta Sans` (default `--font-sans`)**
   - Clean geometric humanist sans for lesson prose, interactive chips, buttons, cards, and navigation.
   - Body text minimum `14px–15px` on mobile with comfortable `1.55` leading for effortless thumb reading.
3. **Structural / Blueprint — `JetBrains Mono` (`.font-mono-code`)**
   - Reserved exclusively for `[A] → [B]` belief equation plates, step counters (`03 / 05`), XP deltas (`+45 XP`), and combo multipliers.

---

## 4. Tactile 3D Button & Motion Language

### Tactile 3D Buttons (`.btn-3d-*` & `<Button3D>`)
Buttons feel like physical brass/enamel studio keys:
- **Resting state:** Subtle vertical gradient + solid `4px` bottom lip (`box-shadow: 0 4px 0 <darker-shade>`) + soft ambient shadow.
- **Pressed state (`:active`):** Translates downward `3px` while bottom lip compresses to `1px` (`95ms cubic-bezier(0.22, 1, 0.36, 1)`), paired with Web Audio `sound.playClick()`.
- **Variants:** `primary` (Indigo), `emerald` (Confirm/Win), `rose` (Challenge/Reset), `gold` (Prestige/Spark), `neutral` (Secondary studio card key).

### Motion & Audio Craft
- **Micro-transitions:** Framer Motion springs (`stiffness: 380, damping: 28`) for stage transitions, feedback drawers, chip flights, and boss HP bars.
- **Audio Synthesizer (`src/lib/sound.ts`):** Zero external audio files — synthesized Web Audio chimes for `playClick`, `playSwap`, `playSuccess`, `playCombo(streak)`, `playError`, `playBossHit`, and `playLevelUp`, respecting `soundEnabled` globally.
- **Reduced Motion:** Honors `@media (prefers-reduced-motion: reduce)` across CSS animations.

---

## 5. The 10-Second Stranger Onboarding Standard

First-time visitors (`onboardingCompleted === false`) land on a calm, crystal-clear Welcome Showcase before ever seeing a syllabus:
1. **Immediate Headline & Promise:** *"Turn tense moments into calm comebacks — in 5 minutes a day."*
2. **1-Tap Live "Aha!" Interactive Demo:** Show a relatable harsh remark (e.g., *"Your price is way too high"* or *"You always mess this up"*) with 2–3 tappable move pills (*Heart-Read*, *Word-Flip*, *Time-Zoom*). Tapping a pill immediately animates the sentence into a calm, disarming response with a 1-sentence plain-English explanation.
3. **3 Everyday Domains:** *Work & Negotiations*, *Family & Relationships*, *Your Own Inner Critic* — making value concrete in 3 seconds.
4. **One Obvious Primary CTA:** **"Play Your First 2-Minute Lesson"** (launches Stage 1 immediately and marks `onboardingCompleted = true`), plus a subtle secondary *"Skip to Skill Path"* or *"Sign In"* link.

---

## 6. Information Architecture & 5-Tab Mobile-First PWA

Designed first for **390px iPhone Safari / standalone Home Screen PWA** (`viewport-fit=cover`, `.pb-safe`, `.pt-safe`, zero horizontal overflow, thumb-zone bottom bar), expanding cleanly to centered `max-w-5xl` layouts on desktop (`1280px+`):

1. **Learn (Home):** Winding Duolingo-style vertical Skill Path grouped by progressive Sections and circular tactile Stage nodes. Includes a top compact header (streak, XP, rank pill, 1-tap Light/Dark toggle, sound toggle) and a pinned *"Continue Next Stage"* / *"Review Queue"* hero card when returning.
2. **Forge (Interactive Sandbox):** Pick from 6 everyday preset scenarios *or type any real-life sentence*. Manipulate it live across **Connective Spotlight**, **Word-Slant Dials**, **6-Floor Heat Elevator**, **Zoom Matrix (Up / Down / Sideways)**, and all **14 Frame Moves**, then save favorites directly into **The Arsenal**.
3. **Atlas (4-Quadrant Visual Strategy Map):** Replaces dense spaghetti node graphs with a calm, crystal-clear **4-Quadrant Tactical Atlas** anchored around a live claim:
   - **1. Soften & Redirect (`gold`):** *Heart-Read*, *Word-Flip*, *Domino Cast*
   - **2. Zoom & Reframe (`indigo`):** *Shatter*, *Ascend*, *Mirror Leap*
   - **3. Shift Perspective (`emerald`):** *Time-Zoom*, *Scoreboard Swap*, *Lens Shift*
   - **4. Test the Logic (`violet` / `rose`):** *Truth Audit*, *Rule-Breaker*, *Trump Card*, *Boomerang*, *Outframe*
   - **Mobile (390px):** Clean collapsible/tabbed vertical quadrant tree with zero overlapping SVG labels.
   - **Desktop (1280px):** Spacious 2×2 architectural compass framing the live claim in the center, with instant move inspection drawer featuring `<BeliefTransformDiagram />`, *"When to use this"*, *"Key question"*, and live before/after reframes.
4. **Crucible (Reflex Blitz & Frame Duels):**
   - **Reflex Blitz:** Rapid-fire move identification with streak multipliers and combo chimes.
   - **Frame Duels:** Escalating scripted boss battles (*The Iron Critic*, *The Mind-Reader*, *The Trojan Whisper*) with HP bars, hidden-trap indicators, and critical/solid/weak damage feedback.
   - **Final Boss Live Sparring (*The Sovereign Adversary*):** Open-ended live conversational arena connected to the zero-inbound Proxmox polling queue with instant built-in local evaluator fallback.
5. **Profile (Identity, Social & Mastery):** Multi-user Sign Up / Sign In / Guest upgrade, geometric `<PlayerAvatar />` picker, Rank ladder, Trophy Case achievements, 14-Move Mastery grid, Family & Friends Leaderboard, Arsenal link, and Theme/Audio controls.

---

## 7. Full-Screen Lesson Runner & 7 Kinesthetic Step Specs

Tapping any stage enters a distraction-free full-screen Stage Runner with:
- Top bar: **`✕` Exit-with-Auto-Save** (persists exact step index into `stageCheckpoints[stageId]`), glowing segmented progress bar, and Focus Hearts (5 hearts).
- Bottom anchored feedback drawer: slides up smoothly in emerald (correct + coaching insight) or rose (gentle correction + why) with a primary tactile **"Continue"** 3D button.

### The 7 Interactive Step Types (`src/types/game.ts`)
1. **`concept` (Visual Insight Card):** Clean headline, punchy plain-English body, optional Before/After comparison card, optional `<PatternGlyph>` + expandable *"Go Deeper"* drawer so beginners stay light while curious minds get full depth.
2. **`swap` (Spotlight & Clause Switcher):** Live sentence where players tap the connective (`but` → `and` → `even though`) and optionally flip clause order (`allowFlip`) to physically feel spotlight attention shift in real time.
3. **`dial` (Word-Slant Conjugation Dial):** Interactive horizontal stepped dial/selector that rotates a loaded word across `negative` → `neutral` → `positive` slants inside a live sentence, revealing instant emotional-temperature notes.
4. **`choice` (Tactical Comeback Picker):** Incoming quote bubble + 3–4 realistic conversational responses with optional move tags and rich per-option coaching feedback.
5. **`build` (Phrase-Chip Sentence Forge):** Tactile word/phrase bank (`correctSequence` + `distractorChips` shuffled deterministically) where tapping chips flies them into the comeback tray (and tapping tray chips returns them) to assemble a crisp reframe word by word.
6. **`dissect` (Live `[A] → [B]` Equation X-Ray):** Renders the interactive `[partA] [connector] [partB]` blueprint equation where players tap the vulnerable hotspot (`partA`, `connector`, or `partB`) to expose the hidden assumption.
7. **`repunctuate` (Blame-Loop Cycle Breaker):** Displays a live circular `cycleA ⇄ cycleB` feedback loop with both speakers' quotes (*"I withdraw because you nag"* vs. *"I nag because you withdraw"*) and challenges the player to pick the reframing move that breaks the loop.

---

## 8. Gamification & Retention Loop

- **XP & 9-Tier Rank Progression:** Earned from stages (`+30–100 XP`), Reflex Blitz combos, Boss victories, and Review Queue rescues.
- **Move Mastery (`moveMastery[patternId]`):** Increments every time a player nails a move in Lessons, Reflex Blitz, or Boss Duels; visualized as tiered mastery rings in Profile & Atlas.
- **Adaptive Spaced Review (`reviewQueue`):** Missed moves/stages gently queue for a 60-second refresher challenge on the Learn screen, clearing once mastered.
- **Daily Streak:** Tracks `lastActiveDate` (YYYY-MM-DD) and increments `streakDays` cleanly across consecutive active days.
- **Guest-to-Account Continuity:** Guests play immediately with zero login friction; creating an account seamlessly migrates local XP, completed stages, checkpoints, mastery, and streaks to Cloudflare D1 so the Family & Friends Leaderboard updates immediately.

---

## 9. Swarm Architecture & File Ownership Contract

- **`src/types/game.ts`:** Single source of truth for all shared TypeScript interfaces (`FrameMove`, `LessonStep`, `CoursePack`, `ForgeScenario`, `BossEncounter`, `PlayerState`, etc.).
- **`src/index.css`, `src/components/ui/Primitives.tsx`, `src/components/ui/PatternGlyph.tsx`, `src/lib/sound.ts`:** Shared Design System foundation.
- **`src/data/*`:** Full-depth Frame-Craft curriculum (10 sections, 34 stages, 175+ steps), 14 moves & 4 quadrants, 6 Forge scenarios, 20 Reflex drills, and 4 Boss encounters.
- **`migrations/*`, `worker/index.ts`, `src/lib/api.ts`:** Multi-user Cloudflare D1 persistence, PBKDF2-SHA256 auth, Leaderboard, Arsenal CRUD, and zero-inbound Proxmox live sparring bridge.
- **`src/components/*` & `src/App.tsx`:** Onboarding, Skill Path, Lesson Runner, Forge, 4-Quadrant Strategy Atlas, Crucible, and Profile UI.
