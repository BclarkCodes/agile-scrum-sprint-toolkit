import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeBurndown,
  canMoveToDone,
  computeBudgetVariance,
  exportBurndownCsv,
} from '../js/scrum-engine.js';
import {
  INITIAL_CARDS,
  buildBurndownPreset,
  BUDGET_ITEMS,
} from '../js/sample-data.js';

test('192-hour diagnostic burndown replicates exact Excel formulas and flags Behind Schedule', () => {
  const tasks = buildBurndownPreset('mid_sprint');
  assert.equal(tasks.length, 24);
  const summary = computeBurndown(tasks, 6);

  assert.equal(summary.totalPlannedHours, 192);
  assert.equal(summary.totalLoggedHours, 42);
  assert.deepEqual(summary.idealRemaining, [192, 160, 128, 96, 64, 32, 0]);
  assert.deepEqual(summary.actualRemaining, [192, 186, 178, 171, 162, 158, 150]);
  assert.equal(summary.scheduleStatus, 'behind');
  assert.equal(summary.avgDailyVelocity, 7);
});

test('balanced 6-day velocity preset reaches 0 remaining hours and stays on track', () => {
  const tasks = buildBurndownPreset('full_velocity');
  const summary = computeBurndown(tasks, 6);
  assert.equal(summary.totalPlannedHours, 192);
  assert.equal(summary.actualRemaining[6], 0);
  assert.equal(summary.scheduleStatus, 'on_track');
});

test('Definition of Done gatekeeper blocks incomplete cards and allows complete cards', () => {
  const doneCard = INITIAL_CARDS.find((c) => c.id === 'US-03');
  const wipCard = INITIAL_CARDS.find((c) => c.id === 'US-07');

  assert.deepEqual(canMoveToDone(doneCard), { allowed: true, missing: [] });
  const gate = canMoveToDone(wipCard);
  assert.equal(gate.allowed, false);
  assert.equal(gate.missing.length, 1);
});

test('budget variance confirms $1,500 charter transport savings and total cost reduction', () => {
  const variance = computeBudgetVariance(BUDGET_ITEMS);
  assert.equal(BUDGET_ITEMS[0].baselineCost - BUDGET_ITEMS[0].sprintCost, 1500);
  assert.ok(variance.savings >= 1500);
  assert.ok(variance.savingsPct > 15);
});

test('CSV export emits valid Excel SUM and burndown formulas', () => {
  const tasks = buildBurndownPreset('mid_sprint');
  const csv = exportBurndownCsv(tasks, 6);
  assert.match(csv, /=SUM\(C2:H2\)/);
  assert.match(csv, /=B27-SUM\(C2:C25\)/);
  assert.match(csv, /=B28-\(B28\/6\)\*1/);
});

test('repository files contain no local filesystem paths, personal emails, or phone numbers', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const patterns = [
    /\/Users\/[A-Za-z0-9_-]+/,
    /[A-Za-z0-9._%+-]+@gmail\.com/i,
    /\(\d{3}\)\s*\d{3}-\d{4}/,
    /\b(?:ghp|gho|sk)_[A-Za-z0-9]{16,}\b/,
  ];

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (!entry.name.endsWith('.xlsx')) {
        const text = fs.readFileSync(full, 'utf8');
        for (const rx of patterns) {
          assert.equal(
            rx.test(text),
            false,
            `Matched sensitive pattern ${rx} in ${path.relative(root, full)}`
          );
        }
      }
    }
  }
  walk(root);
});
