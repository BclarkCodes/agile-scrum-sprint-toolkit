/**
 * Pure Agile Scrum calculation engine (no DOM dependencies).
 * Implements sprint burndown math, Definition-of-Done (DoD) gating,
 * budget trade-off variance, and Excel-formula CSV export.
 */

export function computeBurndown(tasks, sprintDays = 6) {
  if (!Array.isArray(tasks) || sprintDays < 1) {
    throw new Error('Invalid tasks list or sprintDays');
  }

  const totalPlannedHours = tasks.reduce(
    (sum, t) => sum + Math.max(0, Number(t.startHours) || 0),
    0
  );

  const dailyBurn = Array.from({ length: sprintDays }, (_, dayIdx) =>
    tasks.reduce((sum, t) => {
      const val = Array.isArray(t.dailyHours) ? Number(t.dailyHours[dayIdx]) || 0 : 0;
      return sum + Math.max(0, val);
    }, 0)
  );

  // Day 0 is sprint start; Days 1..sprintDays reflect remaining effort
  const idealRemaining = [totalPlannedHours];
  const actualRemaining = [totalPlannedHours];

  let runningRemaining = totalPlannedHours;
  for (let d = 1; d <= sprintDays; d++) {
    const ideal = Number((totalPlannedHours - (totalPlannedHours / sprintDays) * d).toFixed(2));
    idealRemaining.push(Math.max(0, ideal));
    runningRemaining = Number((runningRemaining - dailyBurn[d - 1]).toFixed(2));
    actualRemaining.push(Math.max(0, runningRemaining));
  }

  // Determine latest active day (last day with >0 logged hours, or day 0 if none)
  let latestActiveDay = 0;
  for (let i = dailyBurn.length - 1; i >= 0; i--) {
    if (dailyBurn[i] > 0) {
      latestActiveDay = i + 1;
      break;
    }
  }

  const totalLoggedHours = Number(dailyBurn.reduce((a, b) => a + b, 0).toFixed(2));
  const currentActual = actualRemaining[latestActiveDay];
  const currentIdeal = idealRemaining[latestActiveDay];
  const varianceHours = Number((currentActual - currentIdeal).toFixed(2));

  // Positive variance = more hours left than ideal = behind schedule
  let scheduleStatus = 'on_track';
  if (latestActiveDay > 0) {
    if (varianceHours > 2) scheduleStatus = 'behind';
    else if (varianceHours < -2) scheduleStatus = 'ahead';
  }

  const avgDailyVelocity =
    latestActiveDay > 0 ? Number((totalLoggedHours / latestActiveDay).toFixed(2)) : 0;
  const projectedDaysRemaining =
    avgDailyVelocity > 0 ? Number((currentActual / avgDailyVelocity).toFixed(1)) : null;

  return {
    sprintDays,
    totalPlannedHours,
    totalLoggedHours,
    dailyBurn,
    idealRemaining,
    actualRemaining,
    latestActiveDay,
    varianceHours,
    scheduleStatus,
    avgDailyVelocity,
    projectedDaysRemaining,
    completionPct:
      totalPlannedHours > 0
        ? Number(((Math.min(totalLoggedHours, totalPlannedHours) / totalPlannedHours) * 100).toFixed(1))
        : 0,
  };
}

export function canMoveToDone(card) {
  if (!card || !Array.isArray(card.dod) || card.dod.length === 0) {
    return { allowed: false, missing: ['At least one Definition of Done criterion is required'] };
  }
  const missing = card.dod.filter((item) => !item.done).map((item) => item.label);
  return {
    allowed: missing.length === 0,
    missing,
  };
}

export function computeBudgetVariance(items) {
  const baselineTotal = items.reduce((s, item) => s + (Number(item.baselineCost) || 0), 0);
  const optimizedTotal = items.reduce((s, item) => s + (Number(item.sprintCost) || 0), 0);
  const savings = Number((baselineTotal - optimizedTotal).toFixed(2));
  const savingsPct =
    baselineTotal > 0 ? Number(((savings / baselineTotal) * 100).toFixed(1)) : 0;
  return {
    baselineTotal,
    optimizedTotal,
    savings,
    savingsPct,
  };
}

export function exportBurndownCsv(tasks, sprintDays = 6) {
  const dayHeaders = Array.from({ length: sprintDays }, (_, i) => `Hours Spent - Day ${i + 1}`);
  const header = ['Task', 'Start Hours', ...dayHeaders, 'Total Hours'];
  const lines = [header.join(',')];

  // Excel column letters for C .. (C + sprintDays - 1)
  const firstDayCol = 'C';
  const lastDayCol = String.fromCharCode('C'.charCodeAt(0) + sprintDays - 1);

  tasks.forEach((t, idx) => {
    const excelRow = idx + 2;
    const safeTitle = `"${String(t.title || `Task ${idx + 1}`).replace(/"/g, '""')}"`;
    const cells = Array.from({ length: sprintDays }, (_, d) => {
      const v = Array.isArray(t.dailyHours) ? Number(t.dailyHours[d]) || 0 : 0;
      return v === 0 ? '' : String(v);
    });
    const formula = `"=SUM(${firstDayCol}${excelRow}:${lastDayCol}${excelRow})"`;
    lines.push([safeTitle, Number(t.startHours) || 0, ...cells, formula].join(','));
  });

  const lastTaskRow = tasks.length + 1;
  const actualRow = tasks.length + 3;
  const idealRow = tasks.length + 4;

  lines.push('');

  // Actual remaining row with Excel formulas matching =B28-SUM(C2:C25)
  const actualFormulas = [`"=SUM(B2:B${lastTaskRow})"`];
  for (let d = 0; d < sprintDays; d++) {
    const prevCol = String.fromCharCode('B'.charCodeAt(0) + d);
    const curCol = String.fromCharCode('C'.charCodeAt(0) + d);
    actualFormulas.push(`"=${prevCol}${actualRow}-SUM(${curCol}2:${curCol}${lastTaskRow})"`);
  }
  lines.push(['Actual Remaining Hours', ...actualFormulas, ''].join(','));

  // Ideal remaining row with Excel formulas matching =B29-(B29/6)*d
  const idealFormulas = [`"=B${actualRow}"`];
  for (let d = 1; d <= sprintDays; d++) {
    idealFormulas.push(`"=B${idealRow}-(B${idealRow}/${sprintDays})*${d}"`);
  }
  lines.push(['Estimated Remaining Hours', ...idealFormulas, ''].join(','));

  return lines.join('\n');
}
