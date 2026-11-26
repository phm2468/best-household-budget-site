// data.js — every figure for the Alvarez household budget, held in one place so
// the overview, the charts, the budget table and the ledger can never disagree.
// November is the detailed month: its ledger below adds up, category by
// category, to the November "spent" column. September and October carry
// category totals only; the six-month trend reuses those same totals.

const CATEGORIES = [
  { id: 'housing',       name: 'Housing',       color: '#166534', budget: 1800 },
  { id: 'utilities',     name: 'Utilities',     color: '#2e8547', budget: 260 },
  { id: 'groceries',     name: 'Groceries',     color: '#65a30d', budget: 780 },
  { id: 'dining',        name: 'Dining out',    color: '#ea580c', budget: 320 },
  { id: 'transport',     name: 'Transport',     color: '#0f766e', budget: 420 },
  { id: 'education',     name: 'Education',     color: '#a16207', budget: 350 },
  { id: 'health',        name: 'Health',        color: '#be5a83', budget: 240 },
  { id: 'entertainment', name: 'Entertainment', color: '#6d5ba8', budget: 300 },
  { id: 'shopping',      name: 'Shopping',      color: '#b45309', budget: 380 },
  { id: 'subscriptions', name: 'Subscriptions', color: '#64748b', budget: 90 },
  { id: 'personal',      name: 'Personal care', color: '#c2703d', budget: 150 },
];

// What was actually spent per category, by month (USD).
const SPENT_BY_MONTH = {
  '2026-09': { housing: 1800, utilities: 231, groceries: 758, dining: 295, transport: 402, education: 350, health: 154, entertainment: 268, shopping: 402, subscriptions: 87, personal: 96 },
  '2026-10': { housing: 1800, utilities: 252, groceries: 771, dining: 338, transport: 395, education: 395, health: 210, entertainment: 289, shopping: 366, subscriptions: 87, personal: 131 },
  '2026-11': { housing: 1800, utilities: 243, groceries: 742, dining: 386, transport: 388, education: 350, health: 196, entertainment: 342, shopping: 355, subscriptions: 87, personal: 118 },
};

const MONTHS = [
  { key: '2026-09', label: 'September 2026' },
  { key: '2026-10', label: 'October 2026' },
  { key: '2026-11', label: 'November 2026' },
];

// Six months of totals for the trend chart. Sep–Nov match SPENT_BY_MONTH.
const TREND = [
  { label: 'Jun', spent: 5214 },
  { label: 'Jul', spent: 5389 },
  { label: 'Aug', spent: 5096 },
  { label: 'Sep', spent: 4843 },
  { label: 'Oct', spent: 5034 },
  { label: 'Nov', spent: 5007 },
];

const INCOME_MONTHLY = 6800;

const INCOME_SOURCES = [
  { name: "Marco's salary", detail: 'Paid on the 1st', amount: 4300 },
  { name: "Elena's salary", detail: 'Paid on the 1st', amount: 2300 },
  { name: 'Freelance illustration', detail: 'Elena, paid on the 15th', amount: 200 },
];

// The November ledger. Amounts are positive; `type` says which way money moved.
// Category totals of the "out" rows equal SPENT_BY_MONTH['2026-11'] exactly.
const TRANSACTIONS = [
  { date: '2026-11-01', label: "Marco's salary", category: 'income', type: 'in', amount: 4300 },
  { date: '2026-11-01', label: "Elena's salary", category: 'income', type: 'in', amount: 2300 },
  { date: '2026-11-15', label: 'Freelance illustration invoice', category: 'income', type: 'in', amount: 200 },

  { date: '2026-11-01', label: 'Maple Court rent — November', category: 'housing', type: 'out', amount: 1800 },

  { date: '2026-11-04', label: 'Electric bill', category: 'utilities', type: 'out', amount: 96 },
  { date: '2026-11-06', label: 'Water & sewer', category: 'utilities', type: 'out', amount: 54 },
  { date: '2026-11-09', label: 'Internet — fibre plan', category: 'utilities', type: 'out', amount: 60 },
  { date: '2026-11-12', label: 'Mobile phones (2 lines)', category: 'utilities', type: 'out', amount: 33 },

  { date: '2026-11-02', label: 'GreenMart supermarket', category: 'groceries', type: 'out', amount: 186 },
  { date: '2026-11-06', label: 'Farmers market', category: 'groceries', type: 'out', amount: 74 },
  { date: '2026-11-09', label: 'GreenMart supermarket', category: 'groceries', type: 'out', amount: 172 },
  { date: '2026-11-13', label: 'Bakery & dairy run', category: 'groceries', type: 'out', amount: 58 },
  { date: '2026-11-16', label: 'GreenMart supermarket', category: 'groceries', type: 'out', amount: 164 },
  { date: '2026-11-20', label: 'Corner store top-up', category: 'groceries', type: 'out', amount: 38 },
  { date: '2026-11-23', label: 'Farmers market', category: 'groceries', type: 'out', amount: 50 },

  { date: '2026-11-03', label: "Pizza night at Tony's", category: 'dining', type: 'out', amount: 64 },
  { date: '2026-11-08', label: 'Sushi lunch', category: 'dining', type: 'out', amount: 82 },
  { date: '2026-11-14', label: 'Tacos with friends', category: 'dining', type: 'out', amount: 57 },
  { date: '2026-11-19', label: 'Coffee & brunch', category: 'dining', type: 'out', amount: 48 },
  { date: '2026-11-22', label: 'Ramen dinner', category: 'dining', type: 'out', amount: 71 },
  { date: '2026-11-25', label: 'Coffee shop', category: 'dining', type: 'out', amount: 24 },
  { date: '2026-11-26', label: 'Bakery breakfast', category: 'dining', type: 'out', amount: 40 },

  { date: '2026-11-02', label: 'Fuel', category: 'transport', type: 'out', amount: 62 },
  { date: '2026-11-05', label: 'Metro cards (2)', category: 'transport', type: 'out', amount: 100 },
  { date: '2026-11-11', label: 'Fuel', category: 'transport', type: 'out', amount: 58 },
  { date: '2026-11-15', label: 'Car insurance — monthly', category: 'transport', type: 'out', amount: 118 },
  { date: '2026-11-21', label: 'Ride share', category: 'transport', type: 'out', amount: 22 },
  { date: '2026-11-24', label: 'Parking', category: 'transport', type: 'out', amount: 28 },

  { date: '2026-11-05', label: 'School fees — Lucia', category: 'education', type: 'out', amount: 260 },
  { date: '2026-11-12', label: 'Online course — Marco', category: 'education', type: 'out', amount: 45 },
  { date: '2026-11-18', label: 'Books & school supplies', category: 'education', type: 'out', amount: 45 },

  { date: '2026-11-07', label: 'Pharmacy', category: 'health', type: 'out', amount: 38 },
  { date: '2026-11-13', label: 'Dentist copay', category: 'health', type: 'out', amount: 90 },
  { date: '2026-11-20', label: 'Gym membership', category: 'health', type: 'out', amount: 45 },
  { date: '2026-11-25', label: 'Vitamins', category: 'health', type: 'out', amount: 23 },

  { date: '2026-11-08', label: 'Movie night — 4 tickets', category: 'entertainment', type: 'out', amount: 56 },
  { date: '2026-11-10', label: 'Video game', category: 'entertainment', type: 'out', amount: 70 },
  { date: '2026-11-15', label: 'Concert tickets', category: 'entertainment', type: 'out', amount: 120 },
  { date: '2026-11-21', label: 'Board game cafe', category: 'entertainment', type: 'out', amount: 36 },
  { date: '2026-11-23', label: 'Museum family pass', category: 'entertainment', type: 'out', amount: 60 },

  { date: '2026-11-04', label: 'Winter jackets for the kids', category: 'shopping', type: 'out', amount: 128 },
  { date: '2026-11-11', label: 'Shoes — Elena', category: 'shopping', type: 'out', amount: 84 },
  { date: '2026-11-17', label: 'Home goods', category: 'shopping', type: 'out', amount: 63 },
  { date: '2026-11-24', label: 'Clothes & school supplies', category: 'shopping', type: 'out', amount: 80 },

  { date: '2026-11-01', label: 'Music streaming', category: 'subscriptions', type: 'out', amount: 12 },
  { date: '2026-11-03', label: 'Cloud storage', category: 'subscriptions', type: 'out', amount: 10 },
  { date: '2026-11-09', label: 'News subscription', category: 'subscriptions', type: 'out', amount: 15 },
  { date: '2026-11-15', label: 'Streaming video', category: 'subscriptions', type: 'out', amount: 18 },
  { date: '2026-11-19', label: 'Fitness app', category: 'subscriptions', type: 'out', amount: 14 },
  { date: '2026-11-22', label: 'Password manager', category: 'subscriptions', type: 'out', amount: 8 },
  { date: '2026-11-25', label: 'Antivirus renewal', category: 'subscriptions', type: 'out', amount: 10 },

  { date: '2026-11-06', label: 'Haircut — Marco', category: 'personal', type: 'out', amount: 35 },
  { date: '2026-11-14', label: 'Hair salon — Elena', category: 'personal', type: 'out', amount: 58 },
  { date: '2026-11-21', label: 'Toiletries', category: 'personal', type: 'out', amount: 25 },
];

const GOALS = [
  { id: 'emergency', name: 'Emergency fund', note: 'Six months of essentials, kept in a high-yield savings account.', target: 15000, saved: 11400, monthly: 700 },
  { id: 'education-fund', name: "Kids' education fund", note: 'For Lucia and Mateo — school trips, instruments and courses.', target: 6000, saved: 4920, monthly: 410 },
  { id: 'vacation', name: 'Lisbon trip — spring', note: 'Flights and a week near the Alfama for the four of us.', target: 3200, saved: 2080, monthly: 260 },
  { id: 'car', name: 'New car', note: 'Replacing the 2014 hatchback before the next big repair bill.', target: 9000, saved: 3375, monthly: 300 },
];

// Recurring bills: day of month they land, and the usual amount.
const BILLS = [
  { name: 'Rent — Maple Court', category: 'housing', day: 1, amount: 1800 },
  { name: 'Music streaming', category: 'subscriptions', day: 1, amount: 12 },
  { name: 'School fees — Lucia', category: 'education', day: 5, amount: 260 },
  { name: 'Internet — fibre plan', category: 'utilities', day: 9, amount: 60 },
  { name: 'Electric bill', category: 'utilities', day: 14, amount: 96 },
  { name: 'Car insurance', category: 'transport', day: 15, amount: 118 },
  { name: 'Streaming video', category: 'subscriptions', day: 15, amount: 18 },
  { name: 'Water & sewer', category: 'utilities', day: 18, amount: 54 },
  { name: 'Gym membership', category: 'health', day: 20, amount: 45 },
  { name: 'Mobile phones (2 lines)', category: 'utilities', day: 21, amount: 33 },
  { name: 'Cloud storage', category: 'subscriptions', day: 28, amount: 10 },
];

// "Today" for the demo household: late November, so most bills show as paid.
const TODAY = { year: 2026, month: 11, day: 26 };
