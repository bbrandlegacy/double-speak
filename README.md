# DOUBLE SPEAK · Mentis Labs

Interactive Mind-Craft PWA for mastering Robert B. Dilts' *Sleight of Mouth: The Magic of Conversational Belief Change* — built for **Cloudflare Workers + Static Assets + D1** with a zero-inbound **Proxmox Linux VM Live-Sparring Bridge**.

## Features
- **10-Chapter Interactive Walkthrough**: Every chapter distilled with case studies, bespoke hands-on labs (Connective Swapper, Critic-to-Advisor Forge, Punctuation Console, Value Chaining Bridge, 5-Belief Motivation Radar, Counter-Example 2×2, Belief Change Cycle, Presupposition X-Ray, Bandler 1980 Transcript Decoder, and Meta-Structure Reconnector) + Mastery Gate checks.
- **Sentence Workbench**: Take any book, debate, or custom `[A] means/causes [B]` statement and manipulate it across 5 lenses: all 14 Sleight of Mouth patterns (with animated glowing SVG geometric transformations), Connectives & Clause Reversal, Bertrand Russell Word-Swap Dials, Neuro-Logical Levels Elevator, and Chunking Zoom (`↑ ↓ ↔`).
- **Interactive Mind Map Constellation**: Zoomable glowing neural map linking every chapter, belief equation, all 14 patterns (with live D1 mastery rings), and the upcoming Phase 2 NLP Expansion Wing.
- **Pattern Blitz & Thought-Virus Boss Arena**: Combo-multiplier pattern spotting drills, 3 scripted Thought-Virus Boss Fights, and **The Sovereign Adversary (Final Boss)** with free-form sparring (instant local evaluator + Proxmox VM live agent bridge).
- **Web Audio Mind-Craft Synth**: Built-in tactile clicks, swaps, combo arpeggios, boss shield shatters, and level-up chords.

## Local Development
```bash
npm install
npm run db:migrate:local
npm run dev
```

## Deploying to Cloudflare (`mentislabs`)
1. Create your production D1 database:
   ```bash
   npx wrangler d1 create double-speak-db
   ```
2. Paste the returned `database_id` into `wrangler.jsonc`.
3. Apply migrations remotely:
   ```bash
   npm run db:migrate:remote
   ```
4. (Optional) Set your personal access PIN & Proxmox worker secret:
   ```bash
   npx wrangler secret put APP_ACCESS_PIN
   npx wrangler secret put PROXMOX_WORKER_TOKEN
   ```
5. Build & deploy:
   ```bash
   npm run deploy
   ```
6. Open your deployed URL on iPhone Safari → **Share → Add to Home Screen** for full-screen standalone PWA mode!

## Connecting Your Proxmox Linux VM Live-Sparring Worker (Zero Inbound Ports)
Run `scripts/proxmox-spar-agent.mjs` on your Proxmox Linux VM. It makes **outbound-only** HTTPS requests to `/api/proxmox/next` and posts results back to `/api/proxmox/complete/:id` using your `PROXMOX_WORKER_TOKEN`:
```bash
DOUBLESPEAK_URL="https://doublespeak.mentislabs.com" \
PROXMOX_WORKER_TOKEN="your-secret-token" \
AGENT_CMD="your-cli-agent" \
node scripts/proxmox-spar-agent.mjs
```
