// HomeLedger data: the Rivera household, November 2026.
// Every figure on the site comes from here, so the dashboard, the expense
// table, the goals and the 50/30/20 guide always agree with each other.
// All amounts are US dollars per month unless a note says otherwise.

export const HOUSEHOLD = {
  name: 'The Rivera household',
  members: 'Maya & Dan Rivera, plus Sofia (9) and Leo (6)',
  month: 'November 2026',
  note: 'Figures are the Riveras\u2019 real November plan and spending so far.',
};

export const INCOME = [
  { source: 'Maya Rivera \u2014 registered nurse, take-home pay', amount: 4200 },
  { source: 'Dan Rivera \u2014 electrician, take-home pay', amount: 2650 },
];
// Total take-home pay: $6,850.

export const CATEGORIES = [
  // group: needs | wants
  { id: 'mortgage', name: 'Mortgage', group: 'needs', planned: 1850, actual: 1850, color: '#2f6f4f' },
  { id: 'utilities', name: 'Utilities', group: 'needs', planned: 320, actual: 342, color: '#3a7ca5' },
  { id: 'groceries', name: 'Groceries', group: 'needs', planned: 720, actual: 698, color: '#7a9a3a' },
  { id: 'transport', name: 'Car & gas', group: 'needs', planned: 480, actual: 512, color: '#5b6abf' },
  { id: 'childcare', name: 'After-school care', group: 'needs', planned: 900, actual: 900, color: '#a55b8a' },
  { id: 'insurance', name: 'Home & auto insurance', group: 'needs', planned: 410, actual: 410, color: '#4a7a6f' },
  { id: 'health', name: 'Health & pharmacy', group: 'needs', planned: 220, actual: 186, color: '#b07a2a' },
  { id: 'dining', name: 'Dining out', group: 'wants', planned: 240, actual: 268, color: '#c25e4b' },
  { id: 'entertainment', name: 'Entertainment & streaming', group: 'wants', planned: 180, actual: 164, color: '#8a6fc0' },
  { id: 'subscriptions', name: 'Subscriptions', group: 'wants', planned: 65, actual: 65, color: '#6f9a9a' },
  { id: 'clothing', name: 'Clothing', group: 'wants', planned: 150, actual: 121, color: '#a08a3a' },
  { id: 'personal', name: 'Personal care', group: 'wants', planned: 160, actual: 178, color: '#c07a9a' },
  { id: 'misc', name: 'Gifts & misc', group: 'wants', planned: 120, actual: 96, color: '#7a7a7a' },
];
// Planned total: $5,815 (needs $4,900 + wants $915). Actual so far: $5,790.
// Take-home $6,850 - planned $5,815 = $1,035 a month left to save (15.1%).

export const MONTHLY_SPENDING = [
  { month: 'Jun', spent: 5640 },
  { month: 'Jul', spent: 5920 },
  { month: 'Aug', spent: 6110 },
  { month: 'Sep', spent: 5720 },
  { month: 'Oct', spent: 5860 },
  { month: 'Nov', spent: 5790 },
];
// Six-month average: $5,840. August is the peak: back-to-school costs.

// October 2026, what the same categories actually cost the month before.
// The per-category figures add up to October's $5,860 total above, so the
// Insights page can compare November against October line by line.
export const OCTOBER = [
  { id: 'mortgage', actual: 1850 },
  { id: 'utilities', actual: 318 },
  { id: 'groceries', actual: 755 },
  { id: 'transport', actual: 488 },
  { id: 'childcare', actual: 900 },
  { id: 'insurance', actual: 410 },
  { id: 'health', actual: 201 },
  { id: 'dining', actual: 302 },
  { id: 'entertainment', actual: 171 },
  { id: 'subscriptions', actual: 65 },
  { id: 'clothing', actual: 148 },
  { id: 'personal', actual: 166 },
  { id: 'misc', actual: 86 },
];
// October total: $5,860. November so far: $5,790 — $70 less than October.

// The recurring bills inside November's spending. Amounts match the
// categories above (mortgage $1,850, childcare $900, insurance $410,
// utilities $342, subscriptions $65, streaming $164): the six bills total
// $3,731 of the $5,790 spent so far, the rest is day-to-day spending.
// status: 'paid' or 'scheduled'. Only the streaming renewal is still to come.
export const BILLS = [
  { id: 'mortgage', name: 'Mortgage', amount: 1850, due: 'Nov 1', method: 'Autopay', status: 'paid' },
  { id: 'childcare', name: 'After-school care', amount: 900, due: 'Nov 1', method: 'Autopay', status: 'paid' },
  { id: 'insurance', name: 'Home & auto insurance', amount: 410, due: 'Nov 10', method: 'Autopay', status: 'paid' },
  { id: 'subscriptions', name: 'Subscriptions', amount: 65, due: 'Nov 12', method: 'Autopay', status: 'paid' },
  { id: 'utilities', name: 'Utilities', amount: 342, due: 'Nov 15', method: 'Manual', status: 'paid' },
  { id: 'entertainment', name: 'Streaming services', amount: 164, due: 'Nov 28', method: 'Autopay', status: 'scheduled' },
];
// Paid so far: $3,567. Still scheduled: $164.

export const PAYDAYS = [
  { who: 'Maya Rivera', when: '1st and 15th', amount: 2100 },
  { who: 'Dan Rivera', when: '7th and 21st', amount: 1325 },
];
// $2,100 + $2,100 + $1,325 + $1,325 = $6,850 take-home pay.

export const GOALS = [
  {
    id: 'emergency',
    name: 'Emergency fund',
    detail: 'Six months of essential costs, kept in a high-yield savings account.',
    target: 12000,
    saved: 7400,
    monthly: 550,
  },
  {
    id: 'vacation',
    name: 'Family vacation \u2014 Florida, July',
    detail: 'Flights, a week by the beach, and spending money for the kids.',
    target: 2800,
    saved: 1150,
    monthly: 200,
  },
  {
    id: 'car',
    name: 'Next car down payment',
    detail: 'Trade in the 2016 sedan and put $6,000 down on a used SUV.',
    target: 6000,
    saved: 2300,
    monthly: 285,
  },
];
// Monthly contributions: $550 + $200 + $285 = $1,035, exactly the planned leftover.

export const RECENT_EXPENSES = [
  { date: 'Nov 24', description: 'Weekly shop \u2014 FreshMart', category: 'groceries', amount: 148 },
  { date: 'Nov 23', description: 'Gas \u2014 Shell, Route 9', category: 'transport', amount: 46 },
  { date: 'Nov 22', description: 'Kids\u2019 haircuts', category: 'personal', amount: 52 },
  { date: 'Nov 21', description: 'Pizza night \u2014 Tony\u2019s', category: 'dining', amount: 41 },
  { date: 'Nov 20', description: 'Electric bill', category: 'utilities', amount: 132 },
  { date: 'Nov 19', description: 'Winter coats \u2014 Sofia & Leo', category: 'clothing', amount: 89 },
  { date: 'Nov 18', description: 'Pharmacy \u2014 Leo\u2019s inhaler', category: 'health', amount: 35 },
  { date: 'Nov 17', description: 'Movie night \u2014 streaming rental', category: 'entertainment', amount: 14 },
];

// The 50/30/20 rule, worked out for this household's take-home pay of $6,850.
export const RULE_503020 = [
  {
    name: 'Needs',
    targetPct: 50,
    targetAmount: 3425,
    actualPct: 71.5,
    actualAmount: 4900,
    note: 'Mortgage ($1,850) plus after-school care ($900) alone are 40% of take-home pay. Needs run high for a family with two young kids \u2014 the rule is a compass, not a verdict.',
  },
  {
    name: 'Wants',
    targetPct: 30,
    targetAmount: 2055,
    actualPct: 13.4,
    actualAmount: 915,
    note: 'Already lean: dining out, streaming, clothing and personal care together are only $915. There is little left to squeeze here without cutting things the family actually enjoys.',
  },
  {
    name: 'Saving & debt',
    targetPct: 20,
    targetAmount: 1370,
    actualPct: 15.1,
    actualAmount: 1035,
    note: '$1,035 a month goes straight to the three goals on payday, automatically. That is 15.1% \u2014 below the 20% target, but steady every month beats a big plan that never happens.',
  },
];

export const TIPS = [
  {
    title: 'Pay the goals first',
    text: 'The $1,035 moves to savings on payday, before anything is spent. What is left in checking is what the month can spend \u2014 no willpower required.',
  },
  {
    title: 'One weekly shop, one list',
    text: 'Groceries came in $22 under plan this month. A single list, one trip a week, and no mid-week top-ups cut the Riveras\u2019 grocery bill by about $90 a month.',
  },
  {
    title: 'Cap the four leakiest taps',
    text: 'Dining out (+$28), car costs (+$32), utilities (+$22) and personal care (+$18) are the four categories over plan. A $200 monthly dining cap and one fewer takeout night a week would close the biggest gap.',
  },
  {
    title: 'Revisit childcare in September',
    text: 'Leo starts full-day school in September, which ends the $900 after-school bill. That alone frees $900 a month \u2014 the plan is to send it straight to the emergency fund.',
  },
  {
    title: 'Keep one fun line sacred',
    text: 'The $180 entertainment line stays, even in tight months. A budget the kids hate is a budget nobody follows.',
  },
];

export function money(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function totalIncome() {
  return INCOME.reduce((sum, row) => sum + row.amount, 0);
}

export function totalPlanned() {
  return CATEGORIES.reduce((sum, row) => sum + row.planned, 0);
}

export function totalActual() {
  return CATEGORIES.reduce((sum, row) => sum + row.actual, 0);
}

export function groupTotals(group) {
  return CATEGORIES.filter((row) => row.group === group).reduce(
    (sum, row) => ({ planned: sum.planned + row.planned, actual: sum.actual + row.actual }),
    { planned: 0, actual: 0 },
  );
}
