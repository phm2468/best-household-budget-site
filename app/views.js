// views.js — one render function per section. Each returns an HTML string for
// the page's <main>; main.js injects it and the controls inside are wired by
// delegation there. Everything shown is computed from data.js at render time,
// so the numbers agree across sections by construction.

function catById(id) {
  return CATEGORIES.find(c => c.id === id);
}

function spentFor(monthKey) {
  return SPENT_BY_MONTH[monthKey];
}

function totalSpent(monthKey) {
  const s = spentFor(monthKey);
  return Object.keys(s).reduce((sum, k) => sum + s[k], 0);
}

function totalBudget() {
  return CATEGORIES.reduce((sum, c) => sum + c.budget, 0);
}

function monthLabel(key) {
  return MONTHS.find(m => m.key === key).label;
}

function pct(part, whole) {
  return Math.round((part / whole) * 1000) / 10;
}

function progressBar(fraction, color, over) {
  const w = Math.min(100, Math.max(0, fraction * 100));
  return '<div class="bar"><div class="bar-fill' + (over ? ' bar-over' : '') +
    '" style="width:' + w.toFixed(1) + '%;background:' + (over ? '#c2410c' : color) + '"></div></div>';
}

function monthSwitcher(state, id) {
  let opts = '';
  for (const m of MONTHS) {
    opts += '<option value="' + m.key + '"' + (m.key === state.month ? ' selected' : '') + '>' + m.label + '</option>';
  }
  return '<label class="switcher">Month <select id="' + id + '" data-month-select>' + opts + '</select></label>';
}

function overBudgetList(monthKey) {
  const spent = spentFor(monthKey);
  return CATEGORIES.filter(c => spent[c.id] > c.budget)
    .map(c => ({ cat: c, over: spent[c.id] - c.budget }));
}

// ---------- Overview ----------
function viewOverview(state) {
  const key = state.month;
  const spent = totalSpent(key);
  const saved = INCOME_MONTHLY - spent;
  const remaining = totalBudget() - spent;
  const overs = overBudgetList(key);
  const savingsSeries = TREND.map(t => ({ label: t.label, value: INCOME_MONTHLY - t.spent }));

  let alerts = '';
  if (overs.length) {
    alerts = '<div class="card alert-card"><h3>Needs a look</h3>' + overs.map(o =>
      '<p><span class="dot" style="background:' + o.cat.color + '"></span><strong>' + o.cat.name +
      '</strong> is ' + money(o.over) + ' over its ' + money(o.cat.budget) + ' budget in ' + monthLabel(key) +
      '. The budget page has sliders to rebalance it.</p>').join('') + '</div>';
  } else {
    alerts = '<div class="card alert-card"><h3>Needs a look</h3><p>Every category is inside its budget in ' + monthLabel(key) + '. Nice and boring — just how a budget should be.</p></div>';
  }

  const topCats = CATEGORIES.map(c => ({ c, v: spentFor(key)[c.id] }))
    .sort((a, b) => b.v - a.v).slice(0, 5);
  const topRows = topCats.map(t =>
    '<div class="mini-row"><span class="dot" style="background:' + t.c.color + '"></span>' +
    '<span class="mini-name">' + t.c.name + '</span><span class="mini-val">' + money(t.v) + '</span></div>').join('');

  const incomeRows = INCOME_SOURCES.map(s =>
    '<div class="mini-row"><span class="mini-name">' + s.name + '<small> · ' + s.detail + '</small></span>' +
    '<span class="mini-val">' + money(s.amount) + '</span></div>').join('');

  return '<section class="view">' +
    '<div class="view-head"><h2>' + monthLabel(key) + ' at a glance</h2>' + monthSwitcher(state, 'ov-month') + '</div>' +
    '<div class="kpis">' +
    kpi('Monthly income', money(INCOME_MONTHLY), 'Two salaries plus freelance work') +
    kpi('Spent so far', money(spent), pct(spent, INCOME_MONTHLY) + '% of income') +
    kpi('Kept as savings', money(saved), 'Savings rate ' + pct(saved, INCOME_MONTHLY) + '%') +
    kpi('Budget remaining', money(remaining), 'of a ' + money(totalBudget()) + ' spending plan') +
    '</div>' +
    '<div class="cols">' +
    '<div class="card grow"><h3>Savings by month</h3>' + lineChart(savingsSeries, '#14532d') +
    '<p class="card-note">What was left of the $6,800 income each month, June to November. July dips for the summer trip; September is the best month yet.</p></div>' +
    '<div class="card"><h3>Income</h3>' + incomeRows +
    '<h3 class="mt">Biggest categories</h3>' + topRows + '</div>' +
    '</div>' + alerts +
    '</section>';
}

function kpi(label, value, sub) {
  return '<div class="card kpi"><div class="kpi-label">' + label + '</div>' +
    '<div class="kpi-value">' + value + '</div><div class="kpi-sub">' + sub + '</div></div>';
}

// ---------- Spending analysis ----------
function viewSpending(state) {
  const key = state.month;
  const spent = spentFor(key);
  const items = CATEGORIES.map(c => ({ name: c.name, value: spent[c.id], color: c.color }));
  const total = totalSpent(key);
  const rows = items.slice().sort((a, b) => b.value - a.value).map(i =>
    '<tr><td><span class="dot" style="background:' + i.color + '"></span>' + i.name + '</td>' +
    '<td class="num">' + money(i.value) + '</td><td class="num">' + pct(i.value, total) + '%</td></tr>').join('');
  const trend = TREND.map(t => ({ label: t.label, value: t.spent, highlight: t.label === monthLabel(key).slice(0, 3) }));

  return '<section class="view">' +
    '<div class="view-head"><h2>Where the money goes</h2>' + monthSwitcher(state, 'sp-month') + '</div>' +
    '<div class="cols">' +
    '<div class="card donut-card"><h3>By category — ' + monthLabel(key) + '</h3><div class="donut-wrap">' + donutChart(items, 260) + '</div></div>' +
    '<div class="card grow"><h3>Shares</h3><table class="tbl"><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th></tr></thead>' +
    '<tbody>' + rows + '</tbody><tfoot><tr><td>Total</td><td class="num">' + money(total) + '</td><td class="num">100%</td></tr></tfoot></table></div>' +
    '</div>' +
    '<div class="card"><h3>Spending trend — last six months</h3>' + barChart(trend, { reference: INCOME_MONTHLY }) +
    '<p class="card-note">Total spending per month against the $6,800 income line. The current month is the dark green bar; switch months above to change the donut.</p></div>' +
    '</section>';
}

// ---------- Budget categories ----------
function viewBudget(state) {
  const key = state.month;
  const spent = spentFor(key);
  const rows = CATEGORIES.map(c => {
    const budget = state.budgets[c.id];
    const s = spent[c.id];
    const over = s > budget;
    const status = over
      ? '<span class="chip chip-over">' + money(s - budget) + ' over</span>'
      : '<span class="chip chip-ok">' + money(budget - s) + ' left</span>';
    return '<div class="budget-row">' +
      '<div class="budget-main"><span class="dot" style="background:' + c.color + '"></span>' +
      '<span class="budget-name">' + c.name + '</span>' + status + '</div>' +
      '<div class="budget-nums"><span>Spent <strong>' + money(s) + '</strong></span>' +
      '<span>Budget <strong id="bval-' + c.id + '">' + money(budget) + '</strong></span></div>' +
      progressBar(s / budget, c.color, over) +
      '<input type="range" class="slider" data-budget-slider="' + c.id + '" min="0" max="' +
      Math.round(c.budget * 1.6 / 10) * 10 + '" step="10" value="' + budget + '" aria-label="' + c.name + ' budget">' +
      '</div>';
  }).join('');

  return '<section class="view">' +
    '<div class="view-head"><h2>Budgets — ' + monthLabel(key) + '</h2>' + monthSwitcher(state, 'bud-month') + '</div>' +
    '<div class="card summary-strip">' +
    '<div><span class="sum-label">Total budget</span><strong id="sum-budget">' + money(state.budgetsTotal()) + '</strong></div>' +
    '<div><span class="sum-label">Spent</span><strong>' + money(totalSpent(key)) + '</strong></div>' +
    '<div><span class="sum-label">Planned savings (income − budget)</span><strong id="sum-planned">' + money(INCOME_MONTHLY - state.budgetsTotal()) + '</strong></div>' +
    '</div>' +
    '<div class="card"><p class="card-note">Drag a slider to re-plan a category. The totals above update as you go; what was actually spent stays put — that part already happened.</p>' + rows + '</div>' +
    '</section>';
}

// ---------- Transactions ----------
function viewTransactions(state) {
  const cats = ['all'].concat(CATEGORIES.map(c => c.id)).concat(['income']);
  const opts = cats.map(id => {
    const name = id === 'all' ? 'All categories' : id === 'income' ? 'Income' : catById(id).name;
    return '<option value="' + id + '"' + (state.filter === id ? ' selected' : '') + '>' + name + '</option>';
  }).join('');

  const rows = TRANSACTIONS
    .filter(t => state.filter === 'all' || t.category === state.filter)
    .slice().sort((a, b) => a.date < b.date ? -1 : 1)
    .map(t => {
      const catName = t.category === 'income' ? 'Income' : catById(t.category).name;
      const color = t.category === 'income' ? '#14532d' : catById(t.category).color;
      const amt = t.type === 'in'
        ? '<span class="amt-in">+' + money(t.amount) + '</span>'
        : '<span class="amt-out">−' + money(t.amount) + '</span>';
      return '<tr><td class="date">' + t.date.slice(5) + '</td><td>' + t.label + '</td>' +
        '<td><span class="dot" style="background:' + color + '"></span>' + catName + '</td>' +
        '<td class="num">' + amt + '</td></tr>';
    }).join('');

  const filtered = TRANSACTIONS.filter(t => state.filter === 'all' || t.category === state.filter);
  const inSum = filtered.filter(t => t.type === 'in').reduce((s, t) => s + t.amount, 0);
  const outSum = filtered.filter(t => t.type === 'out').reduce((s, t) => s + t.amount, 0);

  return '<section class="view">' +
    '<div class="view-head"><h2>November 2026 ledger</h2>' +
    '<label class="switcher">Category <select data-txn-filter>' + opts + '</select></label></div>' +
    '<div class="card"><table class="tbl"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead>' +
    '<tbody>' + rows + '</tbody>' +
    '<tfoot><tr><td colspan="3">' + filtered.length + ' entries · in ' + money(inSum) + ' · out ' + money(outSum) + '</td>' +
    '<td class="num">net ' + money(inSum - outSum) + '</td></tr></tfoot></table>' +
    '<p class="card-note">Every dollar in and out of the household accounts in November. Filter by category to check a budget line against the actual receipts — the category totals match the budget page exactly.</p></div>' +
    '</section>';
}

// ---------- Savings goals ----------
function viewGoals(state) {
  const cards = GOALS.map(g => {
    const boost = state.boost[g.id] || 0;
    const have = g.saved + boost;
    const done = have >= g.target;
    const left = Math.max(0, g.target - have);
    const months = done ? 0 : Math.ceil(left / g.monthly);
    return '<div class="card goal">' +
      '<div class="goal-head"><h3>' + g.name + '</h3>' + (done ? '<span class="chip chip-ok">Funded</span>' : '') + '</div>' +
      '<p class="goal-note">' + g.note + '</p>' +
      '<div class="goal-nums"><strong>' + money(have) + '</strong> of ' + money(g.target) +
      ' · ' + pct(have, g.target) + '%' + (boost ? ' <span class="boost-note">(includes your extra ' + money(boost) + ')</span>' : '') + '</div>' +
      progressBar(have / g.target, '#14532d', false) +
      '<div class="goal-foot"><span>' + money(g.monthly) + '/month going in' +
      (done ? ' — goal reached' : ' · about ' + months + ' month' + (months === 1 ? '' : 's') + ' to go') + '</span>' +
      (done ? '' : '<button type="button" class="btn" data-boost="' + g.id + '">Simulate +$100</button>') +
      '</div></div>';
  }).join('');

  const totalSaved = GOALS.reduce((s, g) => s + g.saved + (state.boost[g.id] || 0), 0);
  const totalTarget = GOALS.reduce((s, g) => s + g.target, 0);
  return '<section class="view"><div class="view-head"><h2>Savings goals</h2></div>' +
    '<div class="card summary-strip"><div><span class="sum-label">Saved across goals</span><strong>' + money(totalSaved) + '</strong></div>' +
    '<div><span class="sum-label">Combined target</span><strong>' + money(totalTarget) + '</strong></div>' +
    '<div><span class="sum-label">Going in each month</span><strong>' + money(GOALS.reduce((s, g) => s + g.monthly, 0)) + '</strong></div></div>' +
    '<div class="goal-grid">' + cards + '</div>' +
    '<p class="card-note page-note">The “Simulate +$100” button is a what-if: it shows how an extra one-off payment would move a goal, without touching the saved figures.</p></section>';
}

// ---------- Bills calendar ----------
function viewBills(state) {
  const year = TODAY.year, month = TODAY.month;
  const firstDow = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const billsByDay = {};
  for (const b of BILLS) (billsByDay[b.day] = billsByDay[b.day] || []).push(b);

  let cells = '';
  const dowNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  cells += dowNames.map(d => '<div class="cal-dow">' + d + '</div>').join('');
  for (let i = 0; i < firstDow; i++) cells += '<div class="cal-cell cal-empty"></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const bills = billsByDay[d] || [];
    const dots = bills.map(b => '<span class="cal-dot" style="background:' + catById(b.category).color + '" title="' + b.name + ' — ' + money(b.amount) + '"></span>').join('');
    cells += '<div class="cal-cell' + (d === TODAY.day ? ' cal-today' : '') + '"><span class="cal-day">' + d + '</span><span class="cal-dots">' + dots + '</span></div>';
  }

  const list = BILLS.slice().sort((a, b) => a.day - b.day).map(b => {
    const paid = b.day <= TODAY.day;
    return '<tr><td class="date">' + month + '/' + b.day + '</td><td>' + b.name + '</td>' +
      '<td><span class="dot" style="background:' + catById(b.category).color + '"></span>' + catById(b.category).name + '</td>' +
      '<td class="num">' + money(b.amount) + '</td>' +
      '<td>' + (paid ? '<span class="chip chip-ok">Paid</span>' : '<span class="chip chip-due">Upcoming</span>') + '</td></tr>';
  }).join('');
  const total = BILLS.reduce((s, b) => s + b.amount, 0);
  const paidTotal = BILLS.filter(b => b.day <= TODAY.day).reduce((s, b) => s + b.amount, 0);

  return '<section class="view"><div class="view-head"><h2>Bills — November 2026</h2></div>' +
    '<div class="cols"><div class="card grow"><h3>Calendar</h3><div class="cal">' + cells + '</div>' +
    '<p class="card-note">Dots mark the day a recurring bill lands; today (the 26th) is outlined. Only the cloud storage bill is still to come this month.</p></div>' +
    '<div class="card grow"><h3>Recurring bills</h3><table class="tbl"><thead><tr><th>Due</th><th>Bill</th><th>Category</th><th class="num">Amount</th><th>Status</th></tr></thead>' +
    '<tbody>' + list + '</tbody><tfoot><tr><td colspan="3">Total recurring</td><td class="num">' + money(total) + '</td><td>' + money(paidTotal) + ' paid</td></tr></tfoot></table></div></div>' +
    '</section>';
}
