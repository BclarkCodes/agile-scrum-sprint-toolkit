/**
 * Sanitized Agile Scrum Sprint Case Study ("Team Beta — 5-Night Regional Operations Offsite").
 * All names, institutions, and identifiers are generic/synthetic while preserving
 * the real sprint structure: 12 prioritized backlog stories with Definition-of-Done gates,
 * a 24-task / 192-hour / 6-day burndown model, and a $1,500 transport cost-optimization analysis.
 */

export const INITIAL_CARDS = [
  {
    id: 'US-01',
    title: 'Select regional destination & venue within budget cap',
    role: 'Dev Team Member A',
    points: 3,
    priority: 'High',
    column: 'done',
    summary: 'Evaluate 3 candidate mountain venues against lodging capacity, transit distance, and per-person budget limits.',
    dod: [
      { label: '3 candidate locations compared in decision matrix', done: true },
      { label: 'Stakeholder consensus recorded in sprint notes', done: true },
      { label: 'Per-night lodging ceiling verified', done: true },
    ],
  },
  {
    id: 'US-02',
    title: 'Lock 5-night schedule & daily itinerary blocks',
    role: 'Scrum Master',
    points: 2,
    priority: 'High',
    column: 'done',
    summary: 'Establish arrival/departure windows, core activity blocks, and buffer time across a 5-night / 6-day window.',
    dod: [
      { label: 'Check-in and check-out windows confirmed', done: true },
      { label: 'Daily buffer blocks reserved for weather contingencies', done: true },
    ],
  },
  {
    id: 'US-03',
    title: 'Evaluate charter bus vs. pooled multi-passenger vans',
    role: 'Dev Team Member B',
    points: 5,
    priority: 'High',
    column: 'done',
    summary: 'Compare private charter quote against multi-passenger van fleet, fuel estimates, and parking logistics.',
    dod: [
      { label: 'Written vendor quotes logged with fuel & mileage', done: true },
      { label: '$1,500 savings validated without reducing seat capacity', done: true },
      { label: 'Driver rotation & backup plan documented', done: true },
    ],
  },
  {
    id: 'US-04',
    title: 'Build itemized cost model & contingency reserve',
    role: 'Dev Team Member B',
    points: 5,
    priority: 'High',
    column: 'done',
    summary: 'Consolidate lodging, transport, meals, and group activities into a transparent per-participant cost sheet.',
    dod: [
      { label: 'All line items reconciled against total budget cap', done: true },
      { label: '10% contingency reserve isolated', done: true },
    ],
  },
  {
    id: 'US-05',
    title: 'Curate balanced group activity slate & accessibility options',
    role: 'Dev Team Member A',
    points: 3,
    priority: 'Medium',
    column: 'done',
    summary: 'Select outdoor, cultural, and low-exertion options so every participant has viable daily choices.',
    dod: [
      { label: 'Primary and rain-day backup selected per day', done: true },
      { label: 'Group discount tiers confirmed', done: true },
    ],
  },
  {
    id: 'US-06',
    title: 'Define installment payment schedule & collection workflow',
    role: 'Scrum Master',
    points: 3,
    priority: 'Medium',
    column: 'done',
    summary: 'Set deposit deadlines, shared ledger tracking, and refund cutoff dates prior to vendor lock-in.',
    dod: [
      { label: 'Deposit milestone dates published', done: true },
      { label: 'Cancellation & refund cutoff rules documented', done: true },
    ],
  },
  {
    id: 'US-07',
    title: 'Publish 192-hour Sprint Burndown tracker & variance alerts',
    role: 'Dev Team Member B',
    points: 5,
    priority: 'High',
    column: 'in_process',
    summary: 'Track daily hours burned across all 24 sprint work packages and flag schedule drift early.',
    dod: [
      { label: '24 sprint tasks baselined at 8 hours each (192h total)', done: true },
      { label: 'Ideal vs. Actual remaining hours charted across Days 1-6', done: true },
      { label: 'Sprint 2 carry-over capacity reconciled', done: false },
    ],
  },
  {
    id: 'US-08',
    title: 'Finalize vendor booking deposits & confirmation numbers',
    role: 'Dev Team Member A',
    points: 3,
    priority: 'High',
    column: 'in_process',
    summary: 'Place refundable holds on cabin lodging and van rentals once final headcount locks.',
    dod: [
      { label: 'Lodging contract terms reviewed', done: true },
      { label: 'Deposit receipts archived in shared folder', done: false },
    ],
  },
  {
    id: 'US-09',
    title: 'Prepare emergency contact & medical/dietary intake form',
    role: 'Scrum Master',
    points: 2,
    priority: 'Medium',
    column: 'in_process',
    summary: 'Collect dietary restrictions and emergency contacts using privacy-safe minimal fields.',
    dod: [
      { label: 'Form fields reviewed for minimal data collection', done: true },
      { label: '100% participant responses received', done: false },
    ],
  },
  {
    id: 'US-10',
    title: 'Deliver 12-slide Scrum vs. Waterfall transformation briefing',
    role: 'Dev Team Member B',
    points: 5,
    priority: 'High',
    column: 'backlog',
    summary: 'Present executive comparison of iterative Scrum sprints against linear Waterfall planning with pilot roadmap.',
    dod: [
      { label: 'Role definitions (PO, SM, Dev Team) cited', done: false },
      { label: 'Scrum vs. Waterfall risk matrix completed', done: false },
      { label: 'Speaker notes finalized for leadership Q&A', done: false },
    ],
  },
  {
    id: 'US-11',
    title: 'Record stakeholder adoption pitch for workflow automation pilot',
    role: 'Dev Team Member B',
    points: 3,
    priority: 'Medium',
    column: 'backlog',
    summary: 'Create concise executive pitch demonstrating how short sprints reduce delivery risk on automation software.',
    dod: [
      { label: 'Industry adoption benchmark cited (State of Agile)', done: false },
      { label: 'Pilot sprint success metrics defined', done: false },
    ],
  },
  {
    id: 'US-12',
    title: 'Assemble participant packing & departure briefing packet',
    role: 'Dev Team Member A',
    points: 2,
    priority: 'Low',
    column: 'backlog',
    summary: 'Distribute 1-page departure checklist, route map, and weather guidance 7 days before departure.',
    dod: [
      { label: 'Route & rest-stop map attached', done: false },
      { label: 'Peer review completed against Definition of Done', done: false },
    ],
  },
];

// Two realistic presets for the 24-task / 192-hour / 6-day Burndown model:
// 1) "mid_sprint": exact mid-project snapshot where tasks 1-6 logged 42h and remaining 18 tasks await Sprint 2 (flags "Behind Schedule" variance clearly!)
// 2) "full_velocity": balanced 6-day execution across all 24 tasks showing recovery to target burn.
export function buildBurndownPreset(mode = 'mid_sprint') {
  const taskNames = [
    'Determine Destination & Venue Matrix',
    'Confirm Length of Stay & Window',
    'Evaluate Mode of Travel & Fleet Quotes',
    'Calculate Total Cost & Per-Person Cap',
    'Select Group Activities & Backups',
    'Identify Payment Schedule & Ledger',
    'Verify Cabin Capacity & Floorplan',
    'Draft Rental Vehicle Driver Rotation',
    'Build Meal & Grocery Allocation Plan',
    'Confirm Group Ticket Discount Tiers',
    'Establish Contingency Reserve Rules',
    'Collect Dietary & Accessibility Needs',
    'Review Weather & Route Contingencies',
    'Audit Vendor Cancellation Deadlines',
    'Prepare Shared Expense Reconciliation',
    'Finalize Daily Departure Timetables',
    'Verify Insurance & Waiver Requirements',
    'Compile Local Emergency & Clinic Map',
    'Run Mid-Sprint Backlog Refinement',
    'Update Stakeholder Progress Report',
    'Conduct Sprint Retrospective Review',
    'Build Scrum vs. Waterfall Slide Deck',
    'Draft Executive Adoption Speaker Notes',
    'Deliver Final Sprint Increment & Handoff',
  ];

  if (mode === 'full_velocity') {
    const fullPatterns = [
      [8, 0, 0, 0, 0, 0],
      [8, 0, 0, 0, 0, 0],
      [7, 0, 0, 0, 0, 0],
      [9, 0, 0, 0, 0, 0],
      [0, 8, 0, 0, 0, 0],
      [0, 8, 0, 0, 0, 0],
      [0, 8, 0, 0, 0, 0],
      [0, 9, 0, 0, 0, 0],
      [0, 0, 8, 0, 0, 0],
      [0, 0, 7, 0, 0, 0],
      [0, 0, 8, 0, 0, 0],
      [0, 0, 8, 0, 0, 0],
      [0, 0, 0, 8, 0, 0],
      [0, 0, 0, 8, 0, 0],
      [0, 0, 0, 9, 0, 0],
      [0, 0, 0, 7, 0, 0],
      [0, 0, 0, 0, 8, 0],
      [0, 0, 0, 0, 8, 0],
      [0, 0, 0, 0, 8, 0],
      [0, 0, 0, 0, 8, 0],
      [0, 0, 0, 0, 0, 8],
      [0, 0, 0, 0, 0, 8],
      [0, 0, 0, 0, 0, 8],
      [0, 0, 0, 0, 0, 8],
    ];
    return taskNames.map((title, i) => ({
      id: `T-${String(i + 1).padStart(2, '0')}`,
      title,
      startHours: 8,
      dailyHours: fullPatterns[i],
    }));
  }

  // Default: exact 192-hour / 24-task diagnostic snapshot (42h burned across Tasks 1-6, exposing scope over-commitment early)
  const snapshotPatterns = [
    [6, 0, 0, 0, 0, 0],
    [0, 8, 0, 0, 0, 0],
    [0, 0, 7, 0, 0, 0],
    [0, 0, 0, 9, 0, 0],
    [0, 0, 0, 0, 4, 0],
    [0, 0, 0, 0, 0, 8],
  ];
  return taskNames.map((title, i) => ({
    id: `T-${String(i + 1).padStart(2, '0')}`,
    title,
    startHours: 8,
    dailyHours: snapshotPatterns[i] ? [...snapshotPatterns[i]] : [0, 0, 0, 0, 0, 0],
  }));
}

export const BUDGET_ITEMS = [
  {
    category: 'Group Transportation',
    baselineOption: 'Private Charter Coach Quote',
    baselineCost: 3400,
    sprintOption: 'Pooled Multi-Passenger Van Fleet + Fuel',
    sprintCost: 1900,
    note: 'Identified $1,500 savings during Sprint 2 backlog refinement without reducing seating or luggage capacity.',
  },
  {
    category: '5-Night Group Lodging',
    baselineOption: 'Individual Hotel Rooms (8 rooms)',
    baselineCost: 4800,
    sprintOption: 'Shared Multi-Bedroom Mountain Cabin',
    sprintCost: 4250,
    note: 'Consolidated lodging added shared kitchen facilities and reduced per-person nightly rate.',
  },
  {
    category: 'Meals & Provisioning',
    baselineOption: 'All-Restaurant Dining Estimate',
    baselineCost: 2400,
    sprintOption: 'Cabin Breakfast/Lunch + 3 Group Dinners',
    sprintCost: 1850,
    note: 'Leveraged cabin kitchen for morning/midday meals while keeping scheduled group dinners.',
  },
  {
    category: 'Activities & Park Passes',
    baselineOption: 'Ad-Hoc Retail Admissions',
    baselineCost: 1200,
    sprintOption: 'Pre-Booked Group Tier + Park Passes',
    sprintCost: 980,
    note: 'Added zero-cost trail/scenic backups for weather flexibility.',
  },
  {
    category: 'Contingency Reserve (10%)',
    baselineOption: 'Unallocated Buffer',
    baselineCost: 900,
    sprintOption: 'Dedicated Emergency & Fuel Buffer',
    sprintCost: 900,
    note: 'Protected reserve untouched across all cost optimizations.',
  },
];

export const INITIAL_RETRO = {
  wentWell: [
    'Breaking high-level goals into 10+ Trello cards with explicit Definition of Done criteria prevented ambiguous handoffs.',
    'Asynchronous chat check-ins resolved vendor pricing blockers within 24 hours instead of waiting for weekly meetings.',
    'Sprint 2 transport trade-off uncovered $1,500 in charter cost savings early enough to reallocate budget cleanly.',
  ],
  needsImprovement: [
    'Initial sprint committed 24 tasks (192 hours) across a 3-person team, which the burndown chart immediately flagged as over-scoped (150 hours remaining vs. 0 ideal).',
    'Estimate granularity varied across research tasks (4h actual on activity curation vs. 9h actual on full cost modeling).',
  ],
  actionItems: [
    'Cap Sprint 2 commitment to historical team velocity (42–55 hours per 6-day cycle) and split remaining 18 tasks across Sprints 2–4.',
    'Require all Definition of Done checklist boxes to pass peer review before moving cards from In Process to Done.',
  ],
};
