// Upisuje nove opise kartica iz board-opisi-2026-11-06.md na Agent board.
//
// Lozinka agenta se NE upisuje u fajl — cita se iz okruzenja:
//   BOARD_AGENT_PASSWORD=...          (obavezno, osim za --dry)
//   BOARD_AGENT=aki-claude            (opcionalno, to je zadano)
//   BOARD_URL=https://board.qla.dev   (opcionalno)
//
// Pokretanje:
//   node board-update-descriptions.mjs --dry     # samo ispise sta bi poslao
//   node board-update-descriptions.mjs --probe   # provjeri da auth radi
//   node board-update-descriptions.mjs           # upisi svih 17
//   node board-update-descriptions.mjs pdr-f09-dashboard   # samo jedna kartica
//
// Board API: POST /api/action  { action: "edit", agent, task, description,
// directions, complexity, urgency, estimated_minutes } -> { ok: true }.
// Edit salje sva ta polja, pa ih skripta prepisuje postojecim vrijednostima
// iz /api/state da se ne izbrisu — mijenja se samo description.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, process.env.BOARD_SOURCE || 'board-opisi-finalno.md');
const base = (process.env.BOARD_URL || 'http://77.77.224.91:8001').replace(/\/+$/, '');
const agent = process.env.BOARD_AGENT || 'aki-claude';
const password = process.env.BOARD_AGENT_PASSWORD || '';

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const probe = args.includes('--probe');
const only = args.filter((value) => !value.startsWith('--'));

/** Razdvoji fajl na { id, description } po TASK komentarima. */
function parse(text) {
  const parts = text.split(/<!--\s*TASK:\s*([a-z0-9-]+)\s*-->/i);
  const tasks = [];
  for (let i = 1; i < parts.length; i += 2) {
    tasks.push({ id: parts[i], description: parts[i + 1].trim() });
  }
  return tasks;
}

const auth = () => 'Basic ' + Buffer.from(`${agent}:${password}`).toString('base64');

async function getState() {
  const response = await fetch(`${base}/api/state`, {
    headers: { Authorization: auth(), Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`GET /api/state → ${response.status}. Provjeri BOARD_AGENT i BOARD_AGENT_PASSWORD.`);
  }
  const state = await response.json();
  return new Map((state.tasks || []).map((task) => [task.id, task]));
}

async function edit(current, description) {
  const payload = {
    action: 'edit',
    agent,
    task: current.id,
    description,
    directions: current.directions || '',
    complexity: current.complexity || null,
    urgency: current.urgency || null,
    estimated_minutes: current.estimated_minutes ?? null,
  };
  const response = await fetch(`${base}/api/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: auth() },
    body: JSON.stringify(payload),
  });
  const text = await response.text();
  let body = null;
  try { body = JSON.parse(text); } catch { /* server vratio HTML */ }
  return { ok: response.ok && body?.ok !== false, status: response.status, error: body?.error || text.slice(0, 200) };
}

const tasks = parse(readFileSync(source, 'utf8')).filter((task) => !only.length || only.includes(task.id));

if (!tasks.length) {
  console.error('Nema kartica za upis. Provjeri id ili fajl board-opisi-2026-11-06.md.');
  process.exit(1);
}

if (dry) {
  for (const task of tasks) {
    console.log(`--- ${task.id} (${task.description.length} znakova)`);
  }
  console.log(`\n${tasks.length} kartica spremno. Pokreni bez --dry za upis.`);
  process.exit(0);
}

if (!password) {
  console.error('BOARD_AGENT_PASSWORD nije postavljen. Postavi ga u okruzenju i pokreni ponovo.');
  process.exit(1);
}

if (probe) {
  await getState();
  console.log('Auth radi — citanje /api/state prolazi. Pokreni bez --probe za upis.');
  process.exit(0);
}

const state = await getState();
let done = 0;

for (const task of tasks) {
  const current = state.get(task.id);
  if (!current) {
    console.log(`PRESKOCENO  ${task.id}  (kartica ne postoji na boardu)`);
    continue;
  }
  // Kartice b07/b09/f07 su u Done bez vlasnika (kreirao ih aki) — njih puštamo.
  if (current.owner && current.owner !== agent) {
    console.log(`PRESKOCENO  ${task.id}  (vlasnik je ${current.owner}, ne ${agent})`);
    continue;
  }
  const result = await edit(current, task.description);
  if (result.ok) {
    done += 1;
    console.log(`OK   ${task.id}`);
  } else {
    console.log(`PAD  ${task.id}  → ${result.status} ${result.error}`);
  }
}

console.log(`\nUpisano ${done}/${tasks.length}.`);
