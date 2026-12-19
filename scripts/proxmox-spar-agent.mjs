#!/usr/bin/env node
/**
 * Double Speak · Proxmox Linux VM Live-Sparring Worker (Pull-Based / Zero Inbound Ports)
 *
 * Runs on your Proxmox VM just like a GitHub Actions self-hosted runner:
 *  - Makes ONLY outbound HTTPS requests to your Cloudflare Worker (zero open ports!)
 *  - Authenticates with Bearer PROXMOX_WORKER_TOKEN (set via `wrangler secret put PROXMOX_WORKER_TOKEN`)
 *  - Polls `/api/proxmox/next`, runs your preferred CLI/LLM command, and posts structured JSON back.
 *
 * Usage on Proxmox VM:
 *   DOUBLESPEAK_URL="https://doublespeak.mentislabs.com" \
 *   PROXMOX_WORKER_TOKEN="your-random-64-char-secret" \
 *   AGENT_CMD="your-cli-agent-command" \
 *   node scripts/proxmox-spar-agent.mjs
 */

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const BASE_URL = (process.env.DOUBLESPEAK_URL || 'http://localhost:5173').replace(/\/$/, '');
const TOKEN = process.env.PROXMOX_WORKER_TOKEN || '';
const POLL_MS = Number(process.env.POLL_MS || 1500);

if (!TOKEN) {
  console.error('[Proxmox Agent] Missing PROXMOX_WORKER_TOKEN env var.');
  process.exit(1);
}

function buildSystemPrompt(job) {
  return [
    'You are the Final Boss in DOUBLE SPEAK (Mentis Labs) — a master of Robert Dilts Sleight of Mouth.',
    `Boss Persona: ${job.bossId}`,
    'Evaluate the user\'s conversational reframe against the 14 Sleight of Mouth patterns.',
    'Return ONLY valid JSON with keys:',
    '{ "bossResponse": string, "detectedPattern": string, "frameShiftScore": 0-100, "critique": string, "bossDamage": 0-35, "bossCounterPattern": string }',
    '',
    'Conversation History:',
    JSON.stringify(job.history, null, 2),
    '',
    `User's Reframe: ${job.userMessage}`,
  ].join('\n');
}

async function runAgent(job) {
  const prompt = buildSystemPrompt(job);
  const customCmd = process.env.AGENT_CMD;

  if (customCmd) {
    // Runs your local CLI agent (e.g., claude, gemini, codex, or custom wrapper)
    const [bin, ...args] = customCmd.split(/\s+/);
    const { stdout } = await execFileAsync(bin, [...args, prompt], {
      timeout: 45_000,
      maxBuffer: 2 * 1024 * 1024,
    });
    const match = stdout.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('Agent output did not contain JSON');
    return JSON.parse(match[0]);
  }

  // Fallback simulation response if AGENT_CMD is not configured yet
  return {
    bossResponse: `Interesting pivot — you tried to outframe my premise, yet notice how you still accepted my timeframe. What happens when we zoom out ten years?`,
    detectedPattern: 'Redefining / Meta Frame',
    frameShiftScore: 78,
    critique: 'Strong reframe! To deal critical damage, explicitly name the positive intention before pivoting the outcome.',
    bossDamage: 22,
    bossCounterPattern: 'Change Frame Size',
  };
}

async function loop() {
  console.log(`[Proxmox Agent] Connected (outbound-only) -> ${BASE_URL}`);
  while (true) {
    try {
      const res = await fetch(`${BASE_URL}/api/proxmox/next`, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });
      if (res.ok) {
        const { job } = await res.json();
        if (job) {
          console.log(`[Proxmox Agent] Claimed spar job ${job.id} (${job.bossId})`);
          try {
            const reply = await runAgent(job);
            await fetch(`${BASE_URL}/api/proxmox/complete/${job.id}`, {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${TOKEN}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ status: 'completed', reply }),
            });
            console.log(`[Proxmox Agent] Completed job ${job.id}`);
          } catch (err) {
            await fetch(`${BASE_URL}/api/proxmox/complete/${job.id}`, {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${TOKEN}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ status: 'failed', error: String(err) }),
            });
          }
          continue;
        }
      }
    } catch (err) {
      console.error('[Proxmox Agent] Poll error:', err.message);
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}

loop();
