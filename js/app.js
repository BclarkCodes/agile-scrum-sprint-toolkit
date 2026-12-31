import {
  computeBurndown,
  canMoveToDone,
  computeBudgetVariance,
  exportBurndownCsv,
} from './scrum-engine.js';
import {
  INITIAL_CARDS,
  buildBurndownPreset,
  BUDGET_ITEMS,
  INITIAL_RETRO,
} from './sample-data.js';

const STORAGE_KEY = 'agileScrumToolkit_v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return {
    cards: structuredClone(INITIAL_CARDS),
    tasks: buildBurndownPreset('mid_sprint'),
  };
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const node = document.getElementById('dodToast');
  if (!node) return;
  node.textContent = msg;
  node.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    node.hidden = true;
  }, 5000);
}

/* ---- TAB NAVIGATION ---- */
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    document.querySelectorAll('.tab').forEach((b) => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    document.querySelectorAll('.panel').forEach((p) => {
      const active = p.id === `tab-${target}`;
      p.classList.toggle('active', active);
      p.hidden = !active;
    });
  });
});

/* ---- TAB 1: SPRINT BOARD ---- */
function renderBoard() {
  const cols = { backlog: [], in_process: [], done: [] };
  state.cards.forEach((c) => {
    (cols[c.column] || cols.backlog).push(c);
  });

  const totalPts = state.cards.reduce((s, c) => s + (Number(c.points) || 0), 0);
  const donePts = cols.done.reduce((s, c) => s + (Number(c.points) || 0), 0);
  const dodTotal = state.cards.reduce((s, c) => s + c.dod.length, 0);
  const dodChecked = state.cards.reduce(
    (s, c) => s + c.dod.filter((d) => d.done).length,
    0
  );

  document.getElementById('boardKpis').innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Total Backlog Stories</div><div class="kpi-value">${state.cards.length}</div><div class="kpi-sub">${totalPts} story points scoped</div></div>
    <div class="kpi-card"><div class="kpi-label">Stories Done</div><div class="kpi-value">${cols.done.length} / ${state.cards.length}</div><div class="kpi-sub">${donePts} pts meeting Definition of Done</div></div>
    <div class="kpi-card"><div class="kpi-label">In Process</div><div class="kpi-value">${cols.in_process.length}</div><div class="kpi-sub">Active sprint WIP</div></div>
    <div class="kpi-card"><div class="kpi-label">DoD Checklist Pass Rate</div><div class="kpi-value">${dodTotal ? Math.round((dodChecked / dodTotal) * 100) : 0}%</div><div class="kpi-sub">${dodChecked} of ${dodTotal} criteria verified</div></div>
  `;

  ['backlog', 'in_process', 'done'].forEach((colKey) => {
    document.getElementById(`cnt-${colKey}`).textContent = cols[colKey].length;
    const host = document.getElementById(`col-${colKey}`);
    host.innerHTML = cols[colKey]
      .map((card) => {
        const dodItems = card.dod
          .map(
            (d, idx) => `
          <li>
            <label>
              <input type="checkbox" data-card="${esc(card.id)}" data-dod="${idx}" ${d.done ? 'checked' : ''} />
              <span>${esc(d.label)}</span>
            </label>
          </li>`
          )
          .join('');

        const moves = [];
        if (colKey !== 'backlog') {
          moves.push(`<button type="button" class="btn ghost small" data-move="${esc(card.id)}" data-to="backlog">← Backlog</button>`);
        }
        if (colKey !== 'in_process') {
          moves.push(`<button type="button" class="btn ghost small" data-move="${esc(card.id)}" data-to="in_process">In Process</button>`);
        }
        if (colKey !== 'done') {
          moves.push(`<button type="button" class="btn secondary small" data-move="${esc(card.id)}" data-to="done">Move to Done ✓</button>`);
        }

        return `
          <article class="story-card">
            <div class="story-meta">
              <span><strong>${esc(card.id)}</strong> · ${esc(card.role)}</span>
              <span>${card.points} pts · ${esc(card.priority)}</span>
            </div>
            <div class="story-title">${esc(card.title)}</div>
            <p class="story-summary">${esc(card.summary)}</p>
            <ul class="dod-list">${dodItems}</ul>
            <div class="card-moves">${moves.join('')}</div>
          </article>`;
      })
      .join('');
  });

  document.querySelectorAll('[data-dod]').forEach((cb) => {
    cb.addEventListener('change', (e) => {
      const card = state.cards.find((c) => c.id === e.target.dataset.card);
      if (!card) return;
      const idx = Number(e.target.dataset.dod);
      if (card.dod[idx]) {
        card.dod[idx].done = e.target.checked;
        if (!e.target.checked && card.column === 'done') {
          card.column = 'in_process';
          showToast(`${card.id} moved back to In Process because a Definition of Done item was unchecked.`);
        }
        saveState();
        renderBoard();
      }
    });
  });

  document.querySelectorAll('[data-move]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = state.cards.find((c) => c.id === btn.dataset.move);
      if (!card) return;
      const dest = btn.dataset.to;
      if (dest === 'done') {
        const gate = canMoveToDone(card);
        if (!gate.allowed) {
          showToast(`Blocked by Definition of Done (${card.id}): complete "${gate.missing[0]}" first.`);
          return;
        }
      }
      card.column = dest;
      saveState();
      renderBoard();
    });
  });
}

/* ---- TAB 2: BURNDOWN ---- */
function renderBurndownSvg(summary) {
  const w = 780;
  const h = 250;
  const pad = { top: 20, right: 26, bottom: 34, left: 48 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const maxY = Math.max(summary.totalPlannedHours, ...summary.actualRemaining, 10);
  const steps = summary.sprintDays;

  const x = (d) => pad.left + (d / steps) * plotW;
  const y = (val) => pad.top + plotH - (val / maxY) * plotH;

  const idealPts = summary.idealRemaining.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  const actualPts = summary.actualRemaining.map((v, i) => `${x(i)},${y(v)}`).join(' ');

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((pct) => {
      const val = Math.round(maxY * pct);
      const yy = y(val);
      return `<line x1="${pad.left}" y1="${yy}" x2="${w - pad.right}" y2="${yy}" stroke="#334155" stroke-dasharray="3,3" />
              <text x="${pad.left - 8}" y="${yy + 4}" fill="#94a3b8" font-size="11" text-anchor="end">${val}h</text>`;
    })
    .join('');

  const xLabels = Array.from({ length: steps + 1 }, (_, i) => {
    const lbl = i === 0 ? 'Start' : `Day ${i}`;
    return `<text x="${x(i)}" y="${h - 10}" fill="#94a3b8" font-size="11" text-anchor="middle">${lbl}</text>`;
  }).join('');

  const dots = summary.actualRemaining
    .map(
      (v, i) =>
        `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#38bdf8" /><text x="${x(i)}" y="${y(v) - 8}" fill="#e2e8f0" font-size="10" text-anchor="middle">${v}h</text>`
    )
    .join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Sprint burndown line chart">
      ${gridLines}
      ${xLabels}
      <polyline fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6,4" points="${idealPts}" />
      <polyline fill="none" stroke="#38bdf8" stroke-width="3" points="${actualPts}" />
      ${dots}
      <g transform="translate(${w - 230}, 16)">
        <line x1="0" y1="6" x2="20" y2="6" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5,3" />
        <text x="26" y="10" fill="#cbd5e1" font-size="11">Estimated (Ideal)</text>
        <line x1="125" y1="6" x2="145" y2="6" stroke="#38bdf8" stroke-width="3" />
        <text x="151" y="10" fill="#cbd5e1" font-size="11">Actual Remaining</text>
      </g>
    </svg>`;
}

function renderBurndown() {
  const s = computeBurndown(state.tasks, 6);
  const statusLabels = {
    behind: 'Behind Schedule (Scope Over-Committed)',
    ahead: 'Ahead of Schedule',
    on_track: 'On Track with Ideal Burn',
  };

  document.getElementById('burndownKpis').innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Planned Sprint Effort</div><div class="kpi-value">${s.totalPlannedHours}h</div><div class="kpi-sub">${state.tasks.length} sprint tasks × 6 days</div></div>
    <div class="kpi-card"><div class="kpi-label">Logged Effort</div><div class="kpi-value">${s.totalLoggedHours}h</div><div class="kpi-sub">${s.completionPct}% of sprint hours burned</div></div>
    <div class="kpi-card"><div class="kpi-label">Remaining at Day ${s.latestActiveDay}</div><div class="kpi-value">${s.actualRemaining[s.latestActiveDay]}h</div><div class="kpi-sub">Ideal target: ${s.idealRemaining[s.latestActiveDay]}h</div></div>
    <div class="kpi-card"><div class="kpi-label">Daily Team Velocity</div><div class="kpi-value">${s.avgDailyVelocity}h / day</div><div class="kpi-sub">${s.projectedDaysRemaining !== null ? `${s.projectedDaysRemaining} days projected left` : 'Log hours to project'}</div></div>
  `;

  const badge = document.getElementById('scheduleBadge');
  badge.textContent = statusLabels[s.scheduleStatus];
  badge.className = `status-pill ${s.scheduleStatus}`;

  document.getElementById('burndownSvgWrap').innerHTML = renderBurndownSvg(s);

  const tbody = document.getElementById('burndownTbody');
  tbody.innerHTML = state.tasks
    .map((t, tIdx) => {
      const logged = t.dailyHours.reduce((a, b) => a + (Number(b) || 0), 0);
      const dayInputs = t.dailyHours
        .map(
          (val, dIdx) =>
            `<td><input class="day-input" type="number" min="0" max="24" step="0.5" aria-label="${esc(t.title)} Day ${dIdx + 1}" data-task="${tIdx}" data-day="${dIdx}" value="${val || ''}" placeholder="0" /></td>`
        )
        .join('');
      return `<tr>
        <td><code>${esc(t.id)}</code></td>
        <td>${esc(t.title)}</td>
        <td><strong>${t.startHours}</strong></td>
        ${dayInputs}
        <td><strong>${logged}</strong></td>
      </tr>`;
    })
    .join('');

  document.getElementById('burndownTfoot').innerHTML = `
    <tr>
      <th colspan="2">Actual Remaining Hours</th>
      <th>${s.actualRemaining[0]}</th>
      ${s.actualRemaining.slice(1).map((v) => `<th>${v}</th>`).join('')}
      <th>${s.totalLoggedHours}h burned</th>
    </tr>
    <tr>
      <th colspan="2">Estimated (Ideal) Remaining Hours</th>
      <th>${s.idealRemaining[0]}</th>
      ${s.idealRemaining.slice(1).map((v) => `<th>${v}</th>`).join('')}
      <th>Target: 0h</th>
    </tr>
  `;

  tbody.querySelectorAll('.day-input').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const tIdx = Number(e.target.dataset.task);
      const dIdx = Number(e.target.dataset.day);
      state.tasks[tIdx].dailyHours[dIdx] = Math.max(0, Number(e.target.value) || 0);
      saveState();
      renderBurndown();
    });
  });
}

/* ---- TAB 3: BUDGET & RETRO ---- */
function renderBudgetAndRetro() {
  const b = computeBudgetVariance(BUDGET_ITEMS);
  const transportSaving = BUDGET_ITEMS[0].baselineCost - BUDGET_ITEMS[0].sprintCost;

  document.getElementById('budgetKpis').innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Initial Baseline Budget</div><div class="kpi-value">$${b.baselineTotal.toLocaleString()}</div><div class="kpi-sub">Pre-refinement vendor quotes</div></div>
    <div class="kpi-card"><div class="kpi-label">Refined Sprint Budget</div><div class="kpi-value">$${b.optimizedTotal.toLocaleString()}</div><div class="kpi-sub">Includes 10% contingency reserve</div></div>
    <div class="kpi-card"><div class="kpi-label">Charter Transport Savings</div><div class="kpi-value">$${transportSaving.toLocaleString()}</div><div class="kpi-sub">Pooled van fleet vs. charter coach</div></div>
    <div class="kpi-card"><div class="kpi-label">Total Cost Reduction</div><div class="kpi-value">$${b.savings.toLocaleString()} (${b.savingsPct}%)</div><div class="kpi-sub">Captured across 3 sprints</div></div>
  `;

  document.getElementById('budgetTbody').innerHTML = BUDGET_ITEMS.map((item) => {
    const delta = item.baselineCost - item.sprintCost;
    return `<tr>
      <td><strong>${esc(item.category)}</strong></td>
      <td>${esc(item.baselineOption)}</td>
      <td>$${item.baselineCost.toLocaleString()}</td>
      <td>${esc(item.sprintOption)}</td>
      <td>$${item.sprintCost.toLocaleString()}</td>
      <td style="color:${delta > 0 ? 'var(--green)' : 'var(--muted)'};font-weight:700">${delta > 0 ? `-$${delta.toLocaleString()}` : '$0'}</td>
      <td>${esc(item.note)}</td>
    </tr>`;
  }).join('');

  document.getElementById('retroWell').innerHTML = INITIAL_RETRO.wentWell
    .map((x) => `<li>${esc(x)}</li>`)
    .join('');
  document.getElementById('retroImprove').innerHTML = INITIAL_RETRO.needsImprovement
    .map((x) => `<li>${esc(x)}</li>`)
    .join('');
  document.getElementById('retroActions').innerHTML = INITIAL_RETRO.actionItems
    .map((x) => `<li>${esc(x)}</li>`)
    .join('');
}

/* ---- CONTROLS ---- */
document.getElementById('btnNewStory').addEventListener('click', () => {
  const f = document.getElementById('newStoryForm');
  f.hidden = !f.hidden;
});

document.getElementById('btnCancelStory').addEventListener('click', () => {
  document.getElementById('newStoryForm').hidden = true;
});

document.getElementById('newStoryForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('nsTitle').value.trim();
  if (!title) return;
  const dodRaw = document.getElementById('nsDod').value;
  const dod = dodRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((label) => ({ label, done: false }));

  const nextNum = state.cards.length + 1;
  state.cards.push({
    id: `US-${String(nextNum).padStart(2, '0')}`,
    title,
    role: document.getElementById('nsRole').value,
    points: Number(document.getElementById('nsPoints').value) || 3,
    priority: document.getElementById('nsPriority').value,
    column: 'backlog',
    summary: document.getElementById('nsSummary').value.trim() || 'User-defined sprint backlog story.',
    dod: dod.length ? dod : [{ label: 'Acceptance criteria verified', done: false }],
  });
  saveState();
  e.target.reset();
  document.getElementById('newStoryForm').hidden = true;
  renderBoard();
});

document.getElementById('presetMid').addEventListener('click', () => {
  state.tasks = buildBurndownPreset('mid_sprint');
  saveState();
  renderBurndown();
});

document.getElementById('presetFull').addEventListener('click', () => {
  state.tasks = buildBurndownPreset('full_velocity');
  saveState();
  renderBurndown();
});

document.getElementById('btnExportCsv').addEventListener('click', () => {
  const csv = exportBurndownCsv(state.tasks, 6);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'sprint_burndown_live_formulas.csv';
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('btnResetDemo').addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  state = loadState();
  renderBoard();
  renderBurndown();
});

renderBoard();
renderBurndown();
renderBudgetAndRetro();
