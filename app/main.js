// main.js — page state, hash routing and control wiring.
// State: which month the month-aware views show, the (editable) budget plan,
// the ledger filter, and the what-if boosts on savings goals.

const state = {
  month: '2026-11',
  filter: 'all',
  budgets: {},
  boost: {},
  budgetsTotal() {
    return CATEGORIES.reduce((sum, c) => sum + this.budgets[c.id], 0);
  },
};
for (const c of CATEGORIES) state.budgets[c.id] = c.budget;

const ROUTES = {
  '/overview': viewOverview,
  '/spending': viewSpending,
  '/budget': viewBudget,
  '/transactions': viewTransactions,
  '/goals': viewGoals,
  '/bills': viewBills,
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '');
  return ROUTES[hash] ? hash : '/overview';
}

function render() {
  const route = currentRoute();
  document.getElementById('view').innerHTML = ROUTES[route](state);
  document.querySelectorAll('.nav a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + route);
  });
  window.scrollTo(0, 0);
}

// One delegated listener set for every control the views render.
document.addEventListener('change', event => {
  const t = event.target;
  if (t.matches('[data-month-select]')) {
    state.month = t.value;
    render();
  } else if (t.matches('[data-txn-filter]')) {
    state.filter = t.value;
    render();
  }
});

document.addEventListener('input', event => {
  const t = event.target;
  if (t.matches('[data-budget-slider]')) {
    const id = t.getAttribute('data-budget-slider');
    state.budgets[id] = Number(t.value);
    // Live-update the row's budget figure and the summary strip in place;
    // the progress bars and chips catch up on the next full render.
    const label = document.getElementById('bval-' + id);
    if (label) label.textContent = money(state.budgets[id]);
    const sumB = document.getElementById('sum-budget');
    if (sumB) sumB.textContent = money(state.budgetsTotal());
    const sumP = document.getElementById('sum-planned');
    if (sumP) sumP.textContent = money(INCOME_MONTHLY - state.budgetsTotal());
  }
});

document.addEventListener('click', event => {
  const t = event.target;
  if (t.matches('[data-boost]')) {
    const id = t.getAttribute('data-boost');
    state.boost[id] = (state.boost[id] || 0) + 100;
    render();
  }
});

window.addEventListener('hashchange', render);
render();
